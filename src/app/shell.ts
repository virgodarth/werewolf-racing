// The app shell (A-126, A-127, A-129, A-130): boots, loads the roster, owns the one Game and the one arena, and
// shows the screen that snapshot().state names. Every command's events and the arena's onEvents go through one path.
import rosterUrl from '../../docs/discovery/werewolf-chase/role-roster-195.json?url';
import { createArena, preloadArt, type ArenaHandle } from '../arena';
import { createGame, type Game, type GameEvent, type GameState, type Role, type Snapshot } from '../engine';
import type { AppContext, Screen } from './context';
import { loadRoster } from './registry';
import { createArenaScreen } from './screens/arena';
import { createRevealScreen } from './screens/reveal';
import { createSetupScreen } from './screens/setup';
import { createWinnerScreen } from './screens/winner';
import { debugSeed, drawSeed, nextSeed } from './seed';
import { strings, type Lang } from './strings';
import { createToggles } from './toggles';
import '../styles/tokens.css';
import '../styles/fonts.css';
import '../styles/app.css';

export type ScreenName = 'setup' | 'reveal' | 'arena' | 'winner';

export function screenFor(state: GameState): ScreenName {
  switch (state) {
    case 'SETUP':
      return 'setup';
    case 'ROLE_SHUFFLING':
    case 'CHARACTER_REVEAL':
    case 'READY':
      return 'reveal';
    case 'START_COUNTDOWN':
    case 'RACING':
    case 'FINISHED':
      return 'arena';
    case 'WINNER_CELEBRATION':
      return 'winner';
  }
}

export interface Shell {
  sync(): void;
  /** Runs the handler over the events, then sync(); logs and never re-throws (A-126). */
  apply(events: GameEvent[]): void;
  /** A command: its returned events take the same path as onEvents (AC-FE-10 c). */
  command(run: (game: Game) => GameEvent[]): void;
  readonly current: ScreenName | null;
}

export function createShell(opts: {
  game: Game;
  screens: Record<ScreenName, Screen>;
  arena: { setActive(on: boolean): void } | null;
  onEvent(e: GameEvent): void;
  initial?: ScreenName;
  /** Told every snapshot sync() reads; the page marks its state for tests and styling. */
  onSync?(snap: Snapshot): void;
}): Shell {
  const { game, screens, arena, onEvent } = opts;
  let current: ScreenName | null = opts.initial ?? null;
  const sync = () => {
    const snap = game.snapshot();
    const want = screenFor(snap.state); // the snapshot alone picks the screen (AC-FE-10 a)
    opts.onSync?.(snap);
    arena?.setActive(want === 'arena');
    if (want === current) {
      screens[want].update(snap);
      return;
    }
    if (current) screens[current].hide();
    current = null; // if show throws, the next sync shows it again
    screens[want].show(snap);
    current = want;
  };
  const apply = (events: GameEvent[]) => {
    try {
      for (const e of events) onEvent(e);
    } catch (e) {
      console.error('shell: event handler failed', e);
    }
    try {
      sync();
    } catch (e) {
      console.error('shell: screen update failed', e);
    }
  };
  return {
    sync,
    apply,
    command: (run) => apply(run(game)),
    get current() {
      return current;
    },
  };
}

/** A-129: a debug seed seeds the first deal and nextSeed follows it; otherwise every seed is drawn. */
export function seedSequence(debug: number | null, draw: () => number): () => number {
  let last: number | null = null;
  return () => {
    const s: number = last === null ? (debug ?? draw()) : debug !== null ? nextSeed(last) : draw();
    last = s;
    return s;
  };
}

/** The SETUP snapshot shown while the roster loads, before the Game exists. */
const BOOT: Snapshot = { state: 'SETUP', seed: null, clockSeconds: null, remainingMs: 0, participants: [], positions: [], top10: [], finishedCount: 0, lastRaceStopped: false };

let started = false;

export function startApp(root: HTMLElement): void {
  if (started) throw new Error('startApp: the app is already running');
  started = true;
  const lang: Lang = 'vi'; // A-61; a reload returns to it, nothing is persisted
  document.documentElement.lang = lang;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let shell: Shell | null = null;
  let game: Game | null = null;
  const nextRaceSeed = seedSequence(debugSeed(location.search), drawSeed);

  const run = (cmd: (g: Game) => GameEvent[]) => game && shell?.command(cmd);
  const ctx: AppContext = {
    roles: new Map(),
    rosterSize: 0,
    lang,
    strings: strings[lang],
    roster: { status: 'loading', errors: [] },
    art: { loaded: 0, total: 0, running: false, failed: new Set() },
    noticeDismissed: false,
    startedAt: null,
    reducedMotion: () => reduced.matches,
    placeToggles: (host) => host.append(toggles.root),
    act: {
      deal: (names, clockSeconds) => run((g) => g.confirmSetup({ names, clockSeconds, seed: nextRaceSeed() })),
      revealDone: () => run((g) => g.revealDone()),
      start: () =>
        run((g) => {
          const t = performance.now();
          const events = g.startRace(t);
          if (events.length > 0) ctx.startedAt = t; // a second press returns [] and changes nothing (FR-14)
          return events;
        }),
      stop: () => run((g) => g.stopRace(performance.now())),
      raceAgain: () => run((g) => g.restart(nextRaceSeed())),
      newRace: () => run((g) => g.newRace()),
    },
  };

  const setLang = (next: Lang) => {
    if (next === ctx.lang) return;
    ctx.lang = next;
    ctx.strings = strings[next];
    document.documentElement.lang = next;
    toggles.setLang(next);
    for (const s of Object.values(screens)) s.setLang(ctx.strings, next);
    arena?.setStrings(ctx.strings, next);
  };
  const toggles = createToggles(lang, setLang);
  const arenaScreen = createArenaScreen(root, ctx);
  const screens: Record<ScreenName, Screen> = {
    setup: createSetupScreen(root, ctx),
    reveal: createRevealScreen(root, ctx),
    arena: arenaScreen,
    winner: createWinnerScreen(root, ctx),
  };
  let arena: ArenaHandle | null = null;
  screens.setup.show(BOOT);

  const onEvent = (e: GameEvent) => {
    if (e.type === 'winner') arenaScreen.closeDialog(); // a finish beat the stop (FR-41)
    if (e.type === 'stopped') ctx.noticeDismissed = false;
    if (e.type === 'setupRejected') console.error('shell: setup rejected', e.errors);
  };

  void loadRoster(rosterUrl).then((r) => {
    if (r.kind === 'unavailable') {
      console.error(`shell: role data unavailable: ${r.reason}`);
      ctx.roster.status = 'unavailable';
    } else if (r.kind === 'invalid') {
      ctx.roster = { status: 'invalid', errors: r.errors };
    } else {
      ctx.roles = new Map(r.roles.map((role: Role) => [role.id, role]));
      ctx.rosterSize = r.roles.length;
      const g = createGame(r.roles);
      try {
        // A-127: the one call site outside src/arena; created once, never destroyed in this work item (Q-01).
        arena = createArena(arenaScreen.host, {
          game: g,
          roles: r.roles,
          strings: ctx.strings,
          lang: ctx.lang,
          onEvents: (events) => shell?.apply(events),
          onFinishShown: () => shell?.command((x) => x.celebrationStarted()),
        });
        arenaScreen.attach(arena);
        game = g;
        ctx.roster.status = 'ok';
        shell = createShell({ game: g, screens, arena, onEvent, initial: 'setup', onSync: (snap) => (root.dataset.state = snap.state) });
        preload(r.roles);
      } catch (e) {
        if ((e as { code?: string }).code !== 'WEBGL_UNAVAILABLE') throw e;
        ctx.roster.status = 'webgl'; // A-130: blocking panel, Deal the roles stays off
      }
    }
    root.dataset.roster = ctx.roster.status;
    if (shell) shell.sync();
    else screens.setup.update(BOOT);
  });

  /** Art loads behind Setup from page load (A-68, A-135); progress shows on Reveal while it runs. */
  function preload(roles: readonly Role[]): void {
    ctx.art = { loaded: 0, total: roles.length, running: true, failed: new Set() };
    const refresh = () => {
      if (shell?.current === 'reveal') shell.sync();
    };
    void preloadArt(
      roles.map((x) => x.id),
      (a, b) => {
        ctx.art.loaded = a;
        ctx.art.total = b;
        refresh();
      },
    ).then((res) => {
      ctx.art = { loaded: res.loaded, total: roles.length, running: false, failed: new Set(res.failed) };
      refresh();
    });
  }
}

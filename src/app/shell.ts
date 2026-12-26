// The app shell (A-126, A-127, A-129, A-130, R-017): boots, loads the roster, owns the one Game and the one arena, and
// shows the screen that the flow state names (flowFor over the snapshot and the host's beats). Every command's events and the arena's onEvents go through one path.
import rosterUrl from '../../docs/discovery/werewolf-chase/role-roster-195.json?url';
import { artGeneration, createArena, layers, onIndexState, preloadArt, retryArtTheme, setArtTheme, type ArenaFlow, type ArenaHandle } from '../arena';
import { normalTheme, themeById, withoutParts, type Theme } from '../styles/themes';
import { createGame, type Game, type GameEvent, type GameState, type Role, type Snapshot } from '../engine';
import type { Audio } from './audio';
import { cueView, type Hint } from './audio/cues';
import { isFileTrack } from './audio/tunes';
import type { AppContext, Screen } from './context';
import { finalStretchDue, flowFor, type Beats, type Flow } from './flow';
import { loadRoster } from './registry';
import { createArenaScreen } from './screens/arena';
import { createRevealScreen } from './screens/reveal';
import { createCancelledScreen } from './screens/cancelled';
import { createPodiumScreen } from './screens/podium';
import { createResultsScreen } from './screens/results';
import { createRulesScreen } from './screens/rules';
import { createSetupScreen } from './screens/setup';
import { createVerificationScreen } from './screens/verification';
import { createOptions } from './options';
import { debugSeed, drawSeed, nextSeed } from './seed';
import { strings, type AppStrings, type Lang } from './strings';
import { picture, pickLook, sceneUrl, shapeOf, standUrl, type Look } from './scene';
import { createToggles } from './toggles';
import '../styles/tokens.css';
import '../styles/fonts.css';
import '../styles/app.css';
import '../styles/glass.css';

export type ScreenName = 'rules' | 'setup' | 'reveal' | 'arena' | 'verification' | 'podium' | 'results' | 'cancelled';

/** AC-FE-17 a: the screen for a flow state; Assembly is Setup in SETUP and the Reveal after the deal. */
export function screenFor(flow: Flow, state: GameState): ScreenName {
  switch (flow) {
    case 'Rules':
      return 'rules';
    case 'Assembly':
      return state === 'SETUP' ? 'setup' : 'reveal';
    case 'Ready':
    case 'Countdown':
    case 'Racing':
    case 'FinalStretch':
    case 'Finishing':
      return 'arena';
    case 'Verification':
      return 'verification';
    case 'Podium':
      return 'podium';
    case 'Results':
      return 'results';
    case 'Cancelled':
      return 'cancelled';
  }
}

/** A-601: the only screens that take a theme's words, greeting line and décor; every other screen keeps ctx.strings. */
export const DRESSED = ['setup', 'podium', 'results'] as const satisfies readonly ScreenName[];

/** FR-201, BR-32: `s` with the theme's words in `lang` spread over it while its wording part is on, else `s` itself. */
export const worded = (s: AppStrings, theme: Theme, lang: Lang): AppStrings => (theme.parts.wording && theme.wording ? { ...s, ...theme.wording[lang] } : s);
/** A-601: the strings one screen gets: worded on the dressed screens, `s` itself on every other (RV-cr-1-03). */
export const stringsFor = (name: ScreenName, s: AppStrings, theme: Theme, lang: Lang): AppStrings =>
  // WI-20261224-01 design spec "Cancelled": with the suite its New race button takes the theme's words too
  (DRESSED as readonly string[]).includes(name) || (name === 'cancelled' && theme.suite) ? worded(s, theme, lang) : s;

/** Screens the shell refreshes every frame (the clock, the count, the timed beats); the others on a change only. */
const LIVE: ReadonlySet<ScreenName> = new Set(['arena', 'verification', 'cancelled']);

export interface ShellArena {
  setActive(on: boolean): void;
  setFlow?(flow: ArenaFlow): void;
  showStill?(positions: readonly number[] | null): void;
}

export interface Shell {
  sync(): void;
  /** Once per frame: fires FinalStretch (D20-2) and the timed beats, refreshing the live screens. */
  tick(): void;
  /** Runs the handler over the events, then sync(); logs and never re-throws (A-126). */
  apply(events: GameEvent[]): void;
  /** A command: its returned events take the same path as onEvents (A-126). */
  command(run: (game: Game) => GameEvent[]): void;
  /** What the host's actions set; the shell reads them on every sync (R-017). */
  readonly beats: Omit<Beats, 'now'>;
  readonly current: ScreenName | null;
  readonly flow: Flow | null;
}

export const freshBeats = (rules: boolean): Omit<Beats, 'now'> => ({
  rules,
  atStartLine: false,
  finalStretch: false,
  verificationAt: null,
  resultsShown: false,
  cancelledAt: null,
});

export function createShell(opts: {
  game: Game;
  screens: Record<ScreenName, Screen>;
  arena: ShellArena | null;
  onEvent(e: GameEvent): void;
  /** performance.now() in the app; injected so the beats are testable. */
  now(): number;
  initial?: ScreenName;
  /** Told every snapshot and flow sync() reads; the page marks them for tests and styling. */
  onSync?(snap: Snapshot, flow: Flow): void;
}): Shell {
  const { game, screens, arena, onEvent } = opts;
  let current: ScreenName | null = opts.initial ?? null;
  let flow: Flow | null = null;
  const beats = freshBeats(false);
  const sync = (snap = game.snapshot()) => {
    flow = flowFor(snap, { ...beats, now: opts.now() });
    const want = screenFor(flow, snap.state);
    try {
      opts.onSync?.(snap, flow);
    } catch (e) {
      console.error('shell: onSync failed', e); // A-361: the screens still update for this sync
    }
    arena?.setActive(want === 'arena' || want === 'verification');
    arena?.setFlow?.(flow === 'Rules' || flow === 'Assembly' ? 'Ready' : flow);
    if (want === current) {
      screens[want].update(snap);
      return;
    }
    if (current === 'verification') arena?.showStill?.(null);
    if (current) screens[current].hide();
    current = null; // if show throws, the next sync shows it again
    // A-212: Verification draws the deciding step, capped at the finish by the arena.
    if (want === 'verification') arena?.showStill?.(snap.decidingPositions ?? snap.positions);
    screens[want].show(snap);
    current = want;
  };
  const safeSync = (snap?: Snapshot) => {
    try {
      sync(snap);
    } catch (e) {
      console.error('shell: screen update failed', e);
    }
  };
  const apply = (events: GameEvent[]) => {
    try {
      for (const e of events) onEvent(e);
    } catch (e) {
      console.error('shell: event handler failed', e);
    }
    safeSync();
  };
  return {
    sync: () => sync(),
    tick() {
      const snap = game.snapshot();
      if (snap.state === 'RACING' && !snap.winner && !beats.finalStretch && snap.clockSeconds !== null && finalStretchDue(snap.remainingMs, snap.clockSeconds))
        beats.finalStretch = true; // once per race, never after a winner (AC-FE-17 b)
      const next = flowFor(snap, { ...beats, now: opts.now() });
      // current is null after a show that threw: retry it (RV-FE-S4-03).
      if (next !== flow || current === null || LIVE.has(current)) safeSync(snap);
    },
    apply,
    command: (run) => apply(run(game)),
    beats,
    get current() {
      return current;
    },
    get flow() {
      return flow;
    },
  };
}

/** AC-FE-23 a: a confirmed stop catches up, keeps that snapshot for the standings, then stops at the same t. */
export function stopStep(game: Game, t: number): { events: GameEvent[]; kept: Snapshot; cancelled: boolean } {
  const caught = game.advance(t);
  const kept = game.snapshot();
  const stopped = game.stopRace(t);
  return { events: [...caught, ...stopped], kept, cancelled: stopped.some((e) => e.type === 'stopped') };
}

/**
 * A-362, RV-B-02: Xem kết quả. `skipped` is true only for a skip in effect: [] is a refusal, and a catch-up that reached
 * the clock's end finished the race by expiry first (remainingMs 0), which is C9's, not C10's.
 */
export function skipStep(game: Game, t: number): { events: GameEvent[]; skipped: boolean } {
  const events = game.skipToResults(t);
  return { events, skipped: events.length > 0 && game.snapshot().remainingMs > 0 };
}

/**
 * A-211, AC-FE-19 c, d: Đếm lại. Catch up first; only still in the countdown, stop and deal again with the same
 * names, clock and seed, then back to READY. The `stopped` event is dropped: no notice, no Cancelled.
 */
export function restartStep(game: Game, t: number): GameEvent[] {
  const caught = game.advance(t);
  const snap = game.snapshot();
  if (snap.state !== 'START_COUNTDOWN' || snap.seed === null || snap.clockSeconds === null) return caught;
  const setup = { names: snap.participants.map((p) => p.name), clockSeconds: snap.clockSeconds, seed: snap.seed };
  const events = [...caught, ...game.stopRace(t), ...game.confirmSetup(setup), ...game.revealDone()];
  return events.filter((e) => e.type !== 'stopped');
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

/**
 * A-361, AC-FE-07 e: the page's part of each sync. The flow and the dataset come first; the audio call comes last in
 * its own try, so a throw there never leaves the screens reading a stale ctx.flow.
 */
export function syncPage(snap: Snapshot, flow: Flow, ctx: Pick<AppContext, 'flow'>, root: { dataset: DOMStringMap }, audio: ((snap: Snapshot, flow: Flow) => void) | null): void {
  ctx.flow = flow;
  root.dataset.state = snap.state;
  root.dataset.flow = flow;
  try {
    audio?.(snap, flow);
  } catch (e) {
    console.error('shell: audio update failed', e);
  }
}

type UnlockTarget = Pick<Document, 'addEventListener' | 'removeEventListener'>;
const UNLOCK_EVENTS = ['pointerdown', 'touchend', 'keydown'] as const;

/**
 * FR-72, A-231, Q-21: one context for the page, created or resumed on the first gesture by a capture-phase passive
 * listener, so a gesture before the audio chunk loads still unlocks. It never prevents or stops the event, and it
 * removes itself once the context runs. A context that cannot be created leaves nothing attached (Q-12).
 */
export function listenForUnlock(doc: UnlockTarget, make: () => BaseAudioContext, onContext: (ctx: BaseAudioContext) => void): { readonly ctx: BaseAudioContext | null } {
  let ctx: BaseAudioContext | null = null;
  const opts = { capture: true, passive: true } as const;
  const done = () => UNLOCK_EVENTS.forEach((t) => doc.removeEventListener(t, handler, opts));
  function handler() {
    try {
      if (!ctx) {
        ctx = make();
        onContext(ctx);
      }
      if (ctx.state === 'running') return done();
      void (ctx as AudioContext)
        .resume?.()
        .then(() => ctx?.state === 'running' && done())
        .catch(() => {});
    } catch (e) {
      console.error('shell: no audio context', e);
      done();
    }
  }
  UNLOCK_EVENTS.forEach((t) => doc.addEventListener(t, handler, opts));
  return {
    get ctx() {
      return ctx;
    },
  };
}

/** The SETUP snapshot shown while the roster loads, before the Game exists. */
const BOOT: Snapshot = { state: 'SETUP', seed: null, clockSeconds: null, remainingMs: 0, participants: [], positions: [], top10: [], crossedAtMs: [], finishedCount: 0, lastRaceStopped: false };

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
  const options = createOptions();
  /** A-362: the host command that took effect, set inside the command and consumed by the next view. */
  let hint: Hint | null = null;
  let audio: Audio | null = null;
  let soundOn = true;
  /** WI-20261216-01: the session's track, read in one place; it goes to the audio module only (BR-20). */
  const picked = () => options.get().tune;
  /** v2 AC-FE-12 b: no audio module or no context, so a file track can never load; its status line says so. */
  let noAudio = false;
  /** WI-20261223-02 FR-232, FR-284: the Setup notices; the setup screen re-reads ctx. */
  const showNotices = (patch: Partial<AppContext['notices']>) => {
    Object.assign(ctx.notices, patch);
    screens.setup.update(BOOT);
  };
  onIndexState((failed) => showNotices({ theme: failed ? 'shown' : 'none' }));
  const showMusic = (status: AppContext['musicStatus']) => {
    ctx.musicStatus = status;
    screens.setup.update(BOOT); // the setup screen re-reads ctx; it ignores the snapshot
  };
  const audioGone = () => {
    noAudio = true;
    if (isFileTrack(picked())) showMusic('failed');
  };
  /**
   * A-413: hands the session's track to the audio module (idempotent there). RV-fe-2-01: with no audio a file track
   * could never decode, so it is not handed over (no download) and its status stays failed.
   */
  const tellAudio = () => {
    if (typeof AudioContext === 'undefined') noAudio = true; // Q-10, A-510: nothing could decode the default fetched at load
    if (noAudio && isFileTrack(picked())) return void (ctx.musicStatus === 'failed' || showMusic('failed'));
    audio?.setTune(picked());
  };
  const unlock = listenForUnlock(
    document,
    () => {
      try {
        return new AudioContext();
      } catch (e) {
        audioGone();
        throw e;
      }
    },
    (c) => audio?.attach(c),
  );
  // A-308: loaded by dynamic import(); a gesture first hands over the context here, a chunk first gets it by attach().
  void import('./audio')
    .then((m) => {
      const a = m.createAudio(unlock.ctx, !soundOn);
      a.onTrackStatus = (t, status) => t === picked() && showMusic(status);
      audio = a;
      tellAudio(); // a pick made before the chunk loaded starts its fetch now (Q-11)
    })
    .catch((e: unknown) => {
      console.error('shell: audio unavailable', e);
      audioGone();
    });
  const playCues = (_snap: Snapshot, flow: Flow) => {
    const h = hint;
    hint = null; // cleared before the call, so a throw cannot leave it set
    tellAudio(); // A-413: the session's track, before each update; audio only (BR-20)
    audio?.update(cueView(flow, h));
  };
  /** Before the roster loads: the Rules card, then Setup (FR-53); the shell takes over once the Game exists. */
  let bootRules = options.get().showRules;

  const run = (cmd: (g: Game) => GameEvent[]) => game && shell?.command(cmd);
  /** Resets the beats for a new deal or race; `rules` from the option (FR-53). */
  const resetBeats = (patch: Partial<Shell['beats']> = {}) => shell && Object.assign(shell.beats, freshBeats(false), patch);
  /** RV-fe-1-04, RV-fe-2-01: a Try again that succeeded after the deal, held until New race; Race again keeps its strips. */
  let retried: (() => boolean) | null = null;
  const applyRetried = () => {
    const apply = retried;
    retried = null;
    if (!apply?.()) return; // none, or a later pick owns the art
    arena?.resetArt();
    preload(rosterRoles);
  };
  const toSetupBeats = () => resetBeats({ rules: options.get().showRules });
  const ctx: AppContext = {
    roles: new Map(),
    rosterSize: 0,
    lang,
    strings: strings[lang],
    roster: { status: 'loading', errors: [] },
    art: { loaded: 0, total: 0, running: false, failed: new Set() },
    theme: normalTheme(),
    look: { scene: null, stand: null },
    still: false,
    options,
    musicStatus: 'idle',
    notices: { theme: 'none', scenery: false },
    standings: null,
    flow: null,
    startedAt: null,
    reducedMotion: () => reduced.matches,
    placeToggles: (host) => host.append(toggles.root),
    act: {
      continue: () => {
        bootRules = false;
        if (shell) {
          shell.beats.rules = false;
          shell.sync();
        } else showBoot();
      },
      deal: (names, clockSeconds) => {
        resetBeats();
        run((g) => g.confirmSetup({ names, clockSeconds, seed: nextRaceSeed() }));
      },
      revealDone: () => run((g) => g.revealDone()),
      toLine: () => {
        if (!shell) return;
        shell.beats.atStartLine = true;
        shell.sync();
      },
      start: () =>
        run((g) => {
          const t = performance.now();
          const events = g.startRace(t);
          if (events.length > 0) {
            ctx.startedAt = t; // a second press returns [] and changes nothing (FR-14)
            options.lock(); // A-152: locked from Start the race until the result or the standings
          }
          return events;
        }),
      restartCountdown: () =>
        run((g) => {
          const events = restartStep(g, performance.now());
          if (g.snapshot().state === 'READY') {
            hint = 'restartCountdown';
            ctx.startedAt = null;
            options.unlock();
          }
          return events;
        }),
      stop: () =>
        run((g) => {
          const r = stopStep(g, performance.now());
          if (r.cancelled) hint = 'stop';
          if (r.cancelled && shell) {
            ctx.standings = r.kept;
            shell.beats.cancelledAt = performance.now();
            options.unlock();
          }
          return r.events;
        }),
      skip: () =>
        run((g) => {
          const r = skipStep(g, performance.now());
          if (r.skipped) hint = 'skip';
          return r.events;
        }),
      showResults: () => {
        if (!shell) return;
        shell.beats.resultsShown = true;
        shell.sync();
      },
      raceAgain: () => {
        nextLook();
        resetBeats({ atStartLine: true });
        run((g) => {
          hint = 'raceAgain';
          return g.restart(nextRaceSeed());
        });
      },
      pickMusic: () => {
        tellAudio();
      },
      pickTheme: () => applyTheme(),
      pickNight: () => arena?.setNight(options.get().nightRace),
      retryTheme: () => {
        showNotices({ theme: 'busy' });
        void retryArtTheme().then((apply) => {
          if (!apply) return; // onIndexState re-shows the notice (ruling G-04)
          retried = apply;
          // only while no roles are dealt; by the engine's state, since the Reveal's flow is Assembly too (RV-fe-2-01)
          if (!game || game.snapshot().state === 'SETUP') applyRetried();
        });
      },
      newRace: () => {
        ctx.standings = null;
        applyRetried();
        nextLook();
        toSetupBeats();
        // From the standings the engine is already in SETUP; newRace() then returns [] and the sync shows Rules or Setup.
        run((g) => {
          hint = 'newRace';
          return g.newRace();
        });
      },
    },
  };

  const setLang = (next: Lang) => {
    if (next === ctx.lang) return;
    ctx.lang = next;
    ctx.strings = strings[next];
    document.documentElement.lang = next;
    toggles.setLang(next);
    for (const [name, s] of Object.entries(screens) as [ScreenName, Screen][]) s.setLang(stringsFor(name, ctx.strings, dressTheme, next), next);
    arena?.setStrings(ctx.strings, next);
  };
  const toggles = createToggles(lang, setLang, (on) => {
    soundOn = on; // held for an audio module that has not loaded yet (A-365)
    audio?.setMuted(!on);
  });
  const arenaScreen = createArenaScreen(root, ctx);
  const screens: Record<ScreenName, Screen> = {
    rules: createRulesScreen(root, ctx),
    setup: createSetupScreen(root, ctx),
    reveal: createRevealScreen(root, ctx),
    arena: arenaScreen,
    verification: createVerificationScreen(arenaScreen, ctx),
    podium: createPodiumScreen(root, ctx),
    results: createResultsScreen(root, ctx),
    cancelled: createCancelledScreen(root, ctx),
  };
  let arena: ArenaHandle | null = null;
  /** The picked theme less any `?parts=-<key>` (A-614), as the dressed screens and the arena get it. */
  let dressTheme: Theme = normalTheme();
  /** Q-05: words, greeting and décor follow the pick at once, with or without an arena (FR-198, A-578). */
  const dressScreens = (t: Theme) => {
    dressTheme = t;
    for (const name of [...DRESSED, 'rules', 'cancelled'] as const) {
      screens[name].setTheme?.(t);
      screens[name].setLang(stringsFor(name, ctx.strings, t, ctx.lang), ctx.lang);
    }
  };
  let rosterRoles: readonly Role[] = [];
  let artTheme = '';
  /** FR-412, FR-413: the last look picked under each theme, so a second pick of that theme on Setup keeps its race's. */
  const looks: Record<string, Look> = {};
  /** Sets a race's look, fetches its scene and stand before the first screen needs it, and hands the arena the night option. */
  const setLook = (look: Look) => {
    ctx.look = looks[ctx.theme.id] = look;
    if (look.scene) void picture(sceneUrl(ctx.theme, look.scene, shapeOf(innerWidth, innerHeight)));
    if (look.stand) void picture(standUrl(ctx.theme, look.stand));
    arena?.setNight(options.get().nightRace);
  };
  /** New race and Race again: another scene and another stand than the last race's. */
  const nextLook = () => setLook(pickLook(ctx.theme, ctx.look));
  let bootShown: ScreenName | null = null;
  applyTheme(); // setup's first paint already wears the picked theme
  const showBoot = () => {
    const want: ScreenName = bootRules ? 'rules' : 'setup';
    if (want === bootShown) return screens[want].update(BOOT);
    if (bootShown) screens[bootShown].hide();
    screens[want].show(BOOT);
    bootShown = want;
    root.dataset.flow = ctx.flow = bootRules ? 'Rules' : 'Assembly';
  };
  showBoot();

  const onEvent = (e: GameEvent) => {
    if (e.type === 'winner') arenaScreen.closeDialog(); // a finish beat the stop (FR-41)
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
          onFinishShown: () => {
            if (!shell) return;
            shell.beats.verificationAt = performance.now(); // A-204: the finish beat ended; Verification for 2.5 s
            options.unlock();
            shell.command((x) => x.celebrationStarted());
          },
        });
        arenaScreen.attach(arena);
        game = g;
        ctx.roster.status = 'ok';
        shell = createShell({
          game: g,
          screens,
          arena,
          onEvent,
          now: () => performance.now(),
          initial: bootShown ?? undefined,
          onSync: (snap, flow) => syncPage(snap, flow, ctx, root, playCues),
        });
        shell.beats.rules = bootRules;
        rosterRoles = r.roles;
        applyTheme();
        const frame = () => {
          shell?.tick();
          requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      } catch (e) {
        if ((e as { code?: string }).code !== 'WEBGL_UNAVAILABLE') throw e;
        ctx.roster.status = 'webgl'; // A-130: blocking panel, Deal the roles stays off
      }
    }
    root.dataset.roster = ctx.roster.status;
    if (shell) shell.sync();
    else showBoot();
  });

  /**
   * WI-20261222-01 FR-173, FR-175: the picked theme, at load (the list default) and on each pick: the strip caches and
   * the arena's textures switch to it and its strips load behind Setup. The theme already shown: nothing happens.
   */
  function applyTheme(): void {
    const picked = themeById(options.get().theme);
    if (!picked) return;
    const t = withoutParts(picked, location.search);
    // WI-20261223-02 FR-224: a theme with ornaments sets its greeting line's ink and place (app.css); none otherwise
    root.toggleAttribute('data-ornament', !!t.ornament);
    if (t.ornament) root.style.setProperty('--greeting-ink', t.ornament.ivory);
    else root.style.removeProperty('--greeting-ink');
    ctx.theme = t;
    setLook(looks[t.id] ?? pickLook(t, ctx.look));
    dressScreens(t);
    if (!arena || t.id === artTheme) return;
    artTheme = t.id;
    setArtTheme(t);
    showNotices({ theme: 'none', scenery: false }); // a pick clears both; its own loads report again
    // WI-20261223-02 FR-269: the theme's image layers fetch behind Setup, never awaited; a file that failed its retry
    // shows the scenery notice (FR-284)
    void layers.load(t).then(() => {
      if (artTheme === t.id && layers.failed().length) showNotices({ scenery: true });
    });
    arena.setTheme(t);
    preload(rosterRoles);
  }

  /** Art loads behind Setup from page load (A-68, A-135); progress shows on Reveal while it runs. */
  function preload(roles: readonly Role[]): void {
    const gen = artGeneration(); // Q-02: a later pick's load owns ctx.art; this one's progress and result are dropped
    delete root.dataset.stripsReady;
    ctx.art = { loaded: 0, total: roles.length, running: true, failed: new Set() };
    const refresh = () => {
      if (shell?.current === 'reveal') shell.sync();
    };
    void preloadArt(
      roles.map((x) => x.id),
      (a, b) => {
        if (gen !== artGeneration()) return;
        ctx.art.loaded = a;
        ctx.art.total = b;
        refresh();
      },
    ).then((res) => {
      if (gen !== artGeneration()) return;
      ctx.art = { loaded: res.loaded, total: roles.length, running: false, failed: new Set(res.failed) };
      root.dataset.stripsReady = artTheme; // G-02: every strip of the picked theme loaded or fell back
      refresh();
    });
  }
}

// The shell's seam (A-126, AC-FE-17, AC-FE-19, AC-FE-23 a, TC-16): fake screens, no DOM; the stop and restart steps on the real engine.
import { afterEach, describe, expect, it, vi } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Game, type GameEvent, type GameState, type Role, type Snapshot } from '../engine';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { createShell, DRESSED, restartStep, screenFor, seedSequence, skipStep, stopStep, stringsFor, syncPage, worded } = await import('./shell');
const { normalTheme, themeById, withoutParts } = await import('../styles/themes');
const { strings } = await import('./strings');
type ScreenName = ReturnType<typeof screenFor>;

const snap = (state: GameState, extra: Partial<Snapshot> = {}): Snapshot =>
  ({ state, seed: 1, clockSeconds: 60, remainingMs: 0, participants: [], positions: [], top10: [], crossedAtMs: [], finishedCount: 0, lastRaceStopped: false, ...extra }) as Snapshot;

function fakeGame(start: GameState) {
  let state = start;
  const calls: string[] = [];
  const to = (s: GameState, ...more: GameEvent[]): GameEvent[] => {
    state = s;
    return [{ type: 'state', state: s }, ...more];
  };
  const game: Game = {
    confirmSetup: () => (calls.push('confirmSetup'), to('CHARACTER_REVEAL')),
    revealDone: () => (calls.push('revealDone'), to('READY')),
    startRace: (t) => (calls.push(`startRace ${t}`), to('START_COUNTDOWN')),
    advance: () => [],
    stopRace: (t) => (calls.push(`stopRace ${t}`), to('SETUP', { type: 'stopped' })),
    skipToResults: () => [],
    celebrationStarted: () => (calls.push('celebrationStarted'), to('WINNER_CELEBRATION')),
    restart: (s) => (calls.push(`restart ${s}`), to('READY')),
    newRace: () => (calls.push('newRace'), to('SETUP')),
    snapshot: () => snap(state),
  };
  return { game, calls, set: (s: GameState) => (state = s) };
}

function fakeScreens() {
  const log: string[] = [];
  const make = (name: ScreenName) => ({
    show: vi.fn((s: Snapshot) => log.push(`show ${name} ${s.state}`)),
    update: vi.fn((s: Snapshot) => log.push(`update ${name} ${s.state}`)),
    hide: vi.fn(() => log.push(`hide ${name}`)),
    setLang: vi.fn(),
  });
  const names: ScreenName[] = ['rules', 'setup', 'reveal', 'arena', 'verification', 'podium', 'results', 'cancelled'];
  return { log, screens: Object.fromEntries(names.map((n) => [n, make(n)])) as Record<ScreenName, ReturnType<typeof make>> };
}

const fakeArena = () => ({ setActive: vi.fn(), setFlow: vi.fn(), showStill: vi.fn() });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('screenFor (AC-FE-17 a, R-017)', () => {
  it('maps every flow state to one screen; Assembly splits on SETUP', () => {
    expect(screenFor('Rules', 'SETUP')).toBe('rules');
    expect(screenFor('Assembly', 'SETUP')).toBe('setup');
    expect(screenFor('Assembly', 'CHARACTER_REVEAL')).toBe('reveal');
    expect(screenFor('Assembly', 'READY')).toBe('reveal');
    for (const f of ['Ready', 'Countdown', 'Racing', 'FinalStretch', 'Finishing'] as const) expect(screenFor(f, 'RACING')).toBe('arena');
    expect(screenFor('Verification', 'WINNER_CELEBRATION')).toBe('verification');
    expect(screenFor('Podium', 'WINNER_CELEBRATION')).toBe('podium');
    expect(screenFor('Results', 'WINNER_CELEBRATION')).toBe('results');
    expect(screenFor('Cancelled', 'SETUP')).toBe('cancelled');
  });
});

describe('createShell (A-126, AC-FE-17)', () => {
  it('RV-FE-S4-03: a show that throws is retried on the next tick', () => {
    const g = fakeGame('SETUP');
    const { screens } = fakeScreens();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let fail = true;
    screens.setup.show.mockImplementation(() => {
      if (fail) throw new Error('boom');
      return 0;
    });
    const shell = createShell({ game: g.game, screens, arena: null, onEvent: () => {}, now: () => 0 });
    shell.tick();
    expect(shell.current).toBeNull();
    fail = false;
    shell.tick();
    expect(shell.current).toBe('setup');
  });

  it('sync chooses the screen from the snapshot and the beats, hiding the old one first', () => {
    const g = fakeGame('SETUP');
    const { log, screens } = fakeScreens();
    const shell = createShell({ game: g.game, screens, arena: null, onEvent: () => {}, now: () => 0 });
    shell.beats.rules = true;
    shell.sync();
    shell.beats.rules = false;
    shell.sync();
    g.set('READY');
    shell.sync();
    shell.beats.atStartLine = true;
    shell.sync();
    expect(log).toEqual(['show rules SETUP', 'hide rules', 'show setup SETUP', 'hide setup', 'show reveal READY', 'hide reveal', 'show arena READY']);
    expect(shell.current).toBe('arena');
  });

  it('the arena is active on the arena and Verification screens only, and is told each flow', () => {
    const g = fakeGame('READY');
    const { screens } = fakeScreens();
    const arena = fakeArena();
    let t = 0;
    const shell = createShell({ game: g.game, screens, arena, onEvent: () => {}, now: () => t });
    shell.beats.atStartLine = true;
    const seen: [boolean, string][] = [];
    const step = (s: GameState) => {
      g.set(s);
      shell.sync();
      seen.push([arena.setActive.mock.lastCall?.[0] as boolean, arena.setFlow.mock.lastCall?.[0] as string]);
    };
    step('READY');
    step('START_COUNTDOWN');
    step('RACING');
    step('FINISHED');
    shell.beats.verificationAt = 0;
    step('WINNER_CELEBRATION');
    t = 2500;
    step('WINNER_CELEBRATION');
    expect(seen).toEqual([
      [true, 'Ready'],
      [true, 'Countdown'],
      [true, 'Racing'],
      [true, 'Finishing'],
      [true, 'Verification'],
      [false, 'Podium'],
    ]);
  });

  it('A-212: Verification shows the still from decidingPositions and clears it when it ends', () => {
    const g = fakeGame('WINNER_CELEBRATION');
    g.game.snapshot = () => snap('WINNER_CELEBRATION', { decidingPositions: [1.2, 0.5] });
    const { screens } = fakeScreens();
    const arena = fakeArena();
    let t = 0;
    const shell = createShell({ game: g.game, screens, arena, onEvent: () => {}, now: () => t });
    shell.beats.verificationAt = 0;
    shell.sync();
    expect(arena.showStill.mock.lastCall).toEqual([[1.2, 0.5]]);
    t = 2499;
    shell.tick();
    expect(shell.current).toBe('verification');
    t = 2500;
    shell.tick();
    expect(shell.current).toBe('podium');
    expect(arena.showStill.mock.lastCall).toEqual([null]);
  });

  it('AC-FE-17 b: tick starts FinalStretch once, before a winner only', () => {
    const g = fakeGame('RACING');
    let remainingMs = 30_000;
    let winner: Snapshot['winner'];
    g.game.snapshot = () => snap('RACING', { clockSeconds: 60, remainingMs, winner });
    const { screens } = fakeScreens();
    const shell = createShell({ game: g.game, screens, arena: null, onEvent: () => {}, now: () => 0 });
    shell.tick();
    expect(shell.flow).toBe('Racing');
    remainingMs = 16_000;
    shell.tick();
    expect([shell.flow, shell.beats.finalStretch]).toEqual(['FinalStretch', true]);
    winner = { lane: 0, method: 'finish', atMs: 1 };
    shell.tick();
    expect(shell.flow).toBe('Finishing');
    shell.beats.finalStretch = false;
    remainingMs = 1000;
    shell.tick();
    expect(shell.beats.finalStretch).toBe(false); // never after a winner
  });

  it('events returned by a command go through the same handler as onEvents, then sync', () => {
    const g = fakeGame('RACING');
    const { log, screens } = fakeScreens();
    const handled: GameEvent[] = [];
    const shell = createShell({ game: g.game, screens, arena: null, onEvent: (e) => handled.push(e), now: () => 0 });
    shell.sync();
    shell.command((game) => game.stopRace(1234));
    expect(g.calls).toEqual(['stopRace 1234']);
    expect(handled).toEqual([{ type: 'state', state: 'SETUP' }, { type: 'stopped' }]);
    expect(log.at(-1)).toBe('show setup SETUP');
    shell.apply([{ type: 'winner', lane: 0, method: 'finish', atMs: 1 }]); // the arena's onEvents path
    expect(handled.at(-1)).toEqual({ type: 'winner', lane: 0, method: 'finish', atMs: 1 });
  });

  it('TC-16: a throwing handler and a throwing show() are logged, and the next sync shows Verification', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const g = fakeGame('RACING');
    const { screens } = fakeScreens();
    screens.arena.show.mockImplementationOnce(() => {
      throw new Error('show failed');
    });
    const shell = createShell({
      game: g.game,
      screens,
      arena: null,
      onEvent: (e) => {
        if (e.type === 'winner') throw new Error('handler failed');
      },
      now: () => 0,
    });
    g.set('FINISHED');
    expect(() => shell.apply([{ type: 'winner', lane: 0, method: 'finish', atMs: 20000 }, { type: 'state', state: 'FINISHED' }])).not.toThrow();
    expect(error).toHaveBeenCalledTimes(2);
    expect(shell.current).toBeNull();
    shell.beats.verificationAt = 0;
    expect(() => shell.command((game) => game.celebrationStarted())).not.toThrow();
    expect(shell.current).toBe('verification');
  });
});

const ROLES = (roster as { roles: Role[] }).roles;
const setupOf = (n: number, seed: number) => ({ names: Array.from({ length: n }, (_, i) => `Người ${i + 1}`), clockSeconds: 30, seed });
function readyGame(n = 8, seed = 77): Game {
  const game = createGame(ROLES);
  game.confirmSetup(setupOf(n, seed));
  game.revealDone();
  return game;
}

describe('stopStep (AC-FE-23 a)', () => {
  it('advance(t), keeps the snapshot, then stopRace(t) with the same t', () => {
    const game = readyGame();
    game.startRace(1000);
    for (let t = 1016; t <= 9000; t += 16) game.advance(t);
    const calls: string[] = [];
    const seen: Game = { ...game, advance: (t) => (calls.push(`advance ${t}`), game.advance(t)), stopRace: (t) => (calls.push(`stop ${t}`), game.stopRace(t)) };
    const r = stopStep(seen, 9500);
    expect(calls).toEqual(['advance 9500', 'stop 9500']);
    expect(r.cancelled).toBe(true);
    expect(r.kept.state).toBe('RACING');
    expect(r.kept.positions.some((p) => p > 0)).toBe(true);
    expect(game.snapshot().state).toBe('SETUP');
  });
});

describe('skipStep (RV-B-02, A-362: the skip hint is set only for a skip in effect)', () => {
  /** Seed 4602, 8 runners at 30 s: the clock ends with a runner still running (e2e TC-01). Runs until P = 3 have crossed. */
  function threeAcross(): { game: Game; t: number } {
    const game = readyGame(8, 4602);
    game.startRace(0);
    let t = 0;
    while (game.snapshot().finishedCount < 3) game.advance((t += 1000 / 60));
    return { game, t };
  }

  it('accepted: the places are decided and the clock has time left, so skipped is true', () => {
    const { game, t } = threeAcross();
    const r = skipStep(game, t + 16);
    expect(r.events.length).toBeGreaterThan(0);
    expect(game.snapshot().remainingMs).toBeGreaterThan(0);
    expect(r.skipped).toBe(true);
  });

  it('a skip whose catch-up reaches the clock\'s end finishes by expiry: events, but not a skip (C9, not C10)', () => {
    const { game } = threeAcross();
    const r = skipStep(game, 3000 + 30_000 + 2000);
    expect(r.events.length).toBeGreaterThan(0);
    expect(game.snapshot().remainingMs).toBe(0);
    expect(r.skipped).toBe(false);
  });

  it('refused before P runners crossed: no events, not a skip', () => {
    const game = readyGame(8, 4602);
    game.startRace(0);
    for (let t = 16; t < 8000; t += 16) game.advance(t);
    const r = skipStep(game, 8000);
    expect(r).toEqual({ events: [], skipped: false });
    expect(game.snapshot().state).toBe('RACING');
  });
});

describe('restartStep (AC-FE-19 c, d; A-211)', () => {
  it('before race time 0: back in READY with the same names, roles, clock and seed, and no stop notice', () => {
    const game = readyGame(12, 4242);
    const before = game.snapshot();
    game.startRace(1000);
    const ev = restartStep(game, 2500);
    const after = game.snapshot();
    expect(after.state).toBe('READY');
    expect(after.seed).toBe(4242);
    expect(after.participants).toEqual(before.participants);
    expect(after.clockSeconds).toBe(before.clockSeconds);
    expect(after.lastRaceStopped).toBe(false);
    expect(ev.some((e) => e.type === 'stopped')).toBe(false);
  });

  it('at or after race time 0 it changes nothing but the catch-up', () => {
    const game = readyGame();
    game.startRace(1000);
    restartStep(game, 4100);
    expect(game.snapshot().state).toBe('RACING');
  });
});

describe('seedSequence (A-129)', () => {
  it('with a debug seed: the first is it, every later one is nextSeed of the last; nothing is drawn', () => {
    const draw = vi.fn(() => 7);
    const next = seedSequence(12345, draw);
    expect([next(), next(), next()]).toEqual([12345, 1200724404, expect.any(Number)]);
    expect(draw).not.toHaveBeenCalled();
  });

  it('without one: every seed is drawn', () => {
    let n = 0;
    const next = seedSequence(null, () => ++n);
    expect([next(), next(), next()]).toEqual([1, 2, 3]);
  });
});

describe('A-361, AC-FE-07 e: a throwing onSync or audio call never stops a sync', () => {
  it('createShell: a throwing onSync is logged and the screens still update through tick(), apply() and sync()', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const g = fakeGame('SETUP');
    const { log, screens } = fakeScreens();
    const shell = createShell({
      game: g.game,
      screens,
      arena: null,
      onEvent: () => {},
      now: () => 0,
      onSync: () => {
        throw new Error('onSync failed');
      },
    });
    shell.tick();
    expect(log).toEqual(['show setup SETUP']);
    shell.apply([]);
    shell.sync();
    expect(log).toEqual(['show setup SETUP', 'update setup SETUP', 'update setup SETUP']);
    expect(error).toHaveBeenCalledTimes(3);
  });

  it('syncPage: the flow and the dataset are set first; a throwing audio call is logged and changes neither', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const page = { flow: null as string | null };
    const root = { dataset: {} as DOMStringMap };
    syncPage(snap('RACING'), 'FinalStretch', page as never, root, () => {
      expect([page.flow, root.dataset.state, root.dataset.flow]).toEqual(['FinalStretch', 'RACING', 'FinalStretch']);
      throw new Error('update failed');
    });
    expect([page.flow, root.dataset.state, root.dataset.flow]).toEqual(['FinalStretch', 'RACING', 'FinalStretch']);
    expect(error).toHaveBeenCalledWith('shell: audio update failed', expect.any(Error));
  });
});

describe('worded (AC-FE-15, FR-201, BR-32, A-601)', () => {
  const xmas = themeById('christmas')!;
  const KEYS = ['setup_title', 'deal', 'podium', 'race_again', 'new_race'];
  it('AC-FE-15: under a theme with wording on, exactly the 5 keys change, in the interface language; final and field labels stay', () => {
    for (const lang of ['vi', 'en'] as const) {
      const s = strings[lang];
      const w = worded(s, xmas, lang);
      const changed = Object.keys(s).filter((k) => w[k as keyof typeof s] !== s[k as keyof typeof s]);
      expect(changed.sort()).toEqual([...KEYS].sort());
      for (const k of KEYS) expect(w[k as keyof typeof s]).toBe(xmas.wording![lang][k as keyof NonNullable<typeof xmas.wording>["vi"]]);
      expect(w.final).toBe(s.final);
      expect(w.names_label).toBe(s.names_label);
      expect(w.clock_label).toBe(s.clock_label);
    }
  });
  it('AC-FE-15: Normal, and wording switched off, give the strings themselves', () => {
    expect(worded(strings.vi, normalTheme(), 'vi')).toBe(strings.vi);
    expect(worded(strings.en, withoutParts(xmas, '?parts=-wording'), 'en')).toBe(strings.en);
  });
  it('AC-FE-15: only setup, podium and results are dressed; the arena, Reveal and Cancelled keep Normal words', () => {
    expect([...DRESSED]).toEqual(['setup', 'podium', 'results']);
    // RV-cr-1-03: what each screen's setLang receives; worded strings sent to every screen would fail here
    const all: ScreenName[] = ['rules', 'setup', 'reveal', 'arena', 'verification', 'podium', 'results', 'cancelled'];
    for (const lang of ['vi', 'en'] as const) {
      for (const name of all) {
        const got = stringsFor(name, strings[lang], xmas, lang);
        if ((DRESSED as readonly string[]).includes(name)) expect(got.new_race, `${name} ${lang}`).toBe(xmas.wording![lang].new_race);
        else expect(got, `${name} ${lang}`).toBe(strings[lang]);
      }
    }
    expect(stringsFor('reveal', strings.vi, xmas, 'vi').new_race).toBe('Cuộc đua mới');
    expect(stringsFor('cancelled', strings.en, xmas, 'en').new_race).toBe('New race');
    expect(worded(strings.vi, xmas, 'vi')).not.toBe(strings.vi); // the defect the loop catches: worded strings on Reveal
  });
});

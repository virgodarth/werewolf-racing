// The shell's seam (A-126, AC-FE-05 d, AC-FE-06, AC-FE-10, TC-16), with a fake Game and fake screens: no DOM.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Game, GameEvent, GameState, Snapshot } from '../engine';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { createShell, screenFor, seedSequence } = await import('./shell');
type ScreenName = ReturnType<typeof screenFor>;

const snap = (state: GameState, extra: Partial<Snapshot> = {}): Snapshot =>
  ({ state, seed: 1, clockSeconds: 60, remainingMs: 0, participants: [], positions: [], top10: [], lastRaceStopped: false, ...extra }) as Snapshot;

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
  return { log, screens: { setup: make('setup'), reveal: make('reveal'), arena: make('arena'), winner: make('winner') } };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('screenFor', () => {
  it('maps every state to one of four screens', () => {
    const want: Record<GameState, ScreenName> = {
      SETUP: 'setup',
      ROLE_SHUFFLING: 'reveal',
      CHARACTER_REVEAL: 'reveal',
      READY: 'reveal',
      START_COUNTDOWN: 'arena',
      RACING: 'arena',
      FINISHED: 'arena',
      WINNER_CELEBRATION: 'winner',
    };
    for (const [s, name] of Object.entries(want)) expect(screenFor(s as GameState)).toBe(name);
  });
});

describe('createShell (A-126)', () => {
  it('AC-FE-10 a: sync chooses the screen from snapshot().state alone, hiding the old one first', () => {
    const g = fakeGame('SETUP');
    const { log, screens } = fakeScreens();
    const shell = createShell({ game: g.game, screens, arena: null, onEvent: () => {} });
    shell.sync();
    g.set('READY');
    shell.sync();
    shell.sync();
    expect(log).toEqual(['show setup SETUP', 'hide setup', 'show reveal READY', 'update reveal READY']);
    expect(shell.current).toBe('reveal');
  });

  it('AC-FE-05 d: the arena is active on the arena screen and inactive on every other', () => {
    const g = fakeGame('READY');
    const { screens } = fakeScreens();
    const arena = { setActive: vi.fn() };
    const shell = createShell({ game: g.game, screens, arena, onEvent: () => {} });
    const seen: boolean[] = [];
    for (const s of ['READY', 'START_COUNTDOWN', 'RACING', 'FINISHED', 'WINNER_CELEBRATION', 'SETUP'] as GameState[]) {
      g.set(s);
      shell.sync();
      seen.push(arena.setActive.mock.lastCall?.[0] as boolean);
    }
    expect(seen).toEqual([false, true, true, true, false, false]);
  });

  it('AC-FE-10 c: events returned by a command go through the same handler as onEvents, then sync', () => {
    const g = fakeGame('RACING');
    const { log, screens } = fakeScreens();
    const handled: GameEvent[] = [];
    const shell = createShell({ game: g.game, screens, arena: null, onEvent: (e) => handled.push(e) });
    shell.sync();
    shell.command((game) => game.stopRace(1234));
    expect(g.calls).toEqual(['stopRace 1234']);
    expect(handled).toEqual([{ type: 'state', state: 'SETUP' }, { type: 'stopped' }]);
    expect(log.at(-1)).toBe('show setup SETUP');
    shell.apply([{ type: 'winner', lane: 0, method: 'finish', atMs: 1 }]); // the arena's onEvents path
    expect(handled.at(-1)).toEqual({ type: 'winner', lane: 0, method: 'finish', atMs: 1 });
  });

  it('a command that returns [] (wrong state, double click) changes nothing but a sync (Q-03)', () => {
    const g = fakeGame('READY');
    const { screens } = fakeScreens();
    const onEvent = vi.fn();
    const shell = createShell({ game: g.game, screens, arena: null, onEvent });
    shell.sync();
    shell.command(() => []);
    expect(onEvent).not.toHaveBeenCalled();
    expect(shell.current).toBe('reveal');
  });

  it('TC-16, AC-FE-10 b: a throwing handler and a throwing show() are logged, and the next sync shows Winner', () => {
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
    });
    g.set('FINISHED');
    expect(() => shell.apply([{ type: 'winner', lane: 0, method: 'finish', atMs: 20000 }, { type: 'state', state: 'FINISHED' }])).not.toThrow();
    expect(error).toHaveBeenCalledTimes(2);
    expect(shell.current).toBeNull(); // show threw: nothing is recorded as shown
    // onFinishShown: celebrationStarted, then the same path
    expect(() => shell.command((game) => game.celebrationStarted())).not.toThrow();
    expect(shell.current).toBe('winner');
    expect(screens.winner.show).toHaveBeenCalledOnce();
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

import { describe, expect, it } from 'vitest';
import { createGame } from './index';
import { makeNames, ROSTER, runToFinish, runToWinner, toReady, traceRace } from './test-support/harness';
import { createTestGame, streamDrawCounts } from './testing';
import type { Game, GameEvent, GameState, Setup } from './types';

const SETUP: Setup = { names: makeNames(8), clockSeconds: 60, seed: 11 };

function testGame(setup: Setup = SETUP): Game {
  const game = createTestGame(ROSTER);
  toReady(game, setup);
  return game;
}
/** A game RACING with no winner: startRace at 0 and advance every 16 ms up to 9984 ms (TC-16). */
function racing(): Game {
  const game = testGame();
  game.startRace(0);
  for (let t = 16; t <= 9984; t += 16) game.advance(t);
  expect(game.snapshot().state).toBe('RACING');
  expect(game.snapshot().winner).toBeUndefined();
  return game;
}
const types = (ev: GameEvent[]) => ev.map((e) => (e.type === 'state' ? `state:${e.state}` : e.type));

describe('stopRace (AC-FE-16, FR-39 to FR-41; WI-20261210-01 AC-FE-05)', () => {
  it('AC-FE-16 a, AC-FE-05 a: accepted only in START_COUNTDOWN and RACING before a winner (TC-06)', () => {
    const inState: Record<string, () => Game> = {
      SETUP: () => createTestGame(ROSTER),
      CHARACTER_REVEAL: () => {
        const g = createTestGame(ROSTER);
        g.confirmSetup(SETUP);
        return g;
      },
      READY: () => testGame(),
      RACING: () => {
        const g = testGame(); // RACING with the winner recorded (A-198)
        runToWinner(g, { gapMs: 16 });
        return g;
      },
      FINISHED: () => {
        const g = testGame();
        runToFinish(g, { gapMs: 16 });
        return g;
      },
      WINNER_CELEBRATION: () => {
        const g = testGame();
        runToFinish(g, { gapMs: 16 });
        g.celebrationStarted();
        return g;
      },
    };
    for (const [state, make] of Object.entries(inState)) {
      const game = make();
      expect(game.snapshot().state).toBe(state as GameState);
      const before = game.snapshot();
      const counts = streamDrawCounts(game);
      expect(game.stopRace(1_000_000)).toEqual([]);
      expect(game.snapshot()).toEqual(before);
      expect(streamDrawCounts(game)).toEqual(counts);
    }
  });

  it('AC-FE-16 b, AC-FE-05 b: a winner recorded by the catch-up discards the stop and the race runs on (TC-06)', () => {
    const reference = testGame();
    const crossMs = runToWinner(reference, { gapMs: 16 }).winners[0]!.atMs;
    const game = testGame();
    game.startRace(0);
    const last = 3000 + Math.floor(crossMs) - 100; // race time 0.1 s before the crossing
    for (let t = 16; t < last; t += 16) game.advance(t);
    expect(game.advance(last)).toEqual([]);
    const ev = game.stopRace(last + 200); // race time 0.1 s after it
    expect(types(ev)).toEqual(['winner']);
    expect(ev[0]).toEqual({ type: 'winner', ...reference.snapshot().winner, method: 'finish' });
    expect(game.snapshot().state).toBe('RACING');
    expect(game.snapshot().lastRaceStopped).toBe(false);
    expect(game.stopRace(last + 400)).toEqual([]); // and every later stop is refused
    expect(game.snapshot().state).toBe('RACING');
  });

  it('AC-FE-16 c: otherwise stopped then SETUP, no winner, lastSetup kept, lastRaceStopped until the next accepted setup (TC-16)', () => {
    const game = racing();
    expect(game.stopRace(10_000)).toEqual([{ type: 'stopped' }, { type: 'state', state: 'SETUP' }]);
    const s = game.snapshot();
    expect(s.state).toBe('SETUP');
    expect(s.winner).toBeUndefined();
    expect(s.rankings).toBeUndefined();
    expect(s.lastSetup).toEqual({ names: SETUP.names, clockSeconds: 60 });
    expect(s.lastRaceStopped).toBe(true);
    // a rejected setup keeps the notice; an accepted one clears it
    game.confirmSetup({ ...SETUP, clockSeconds: 5 });
    expect(game.snapshot().lastRaceStopped).toBe(true);
    game.confirmSetup({ ...SETUP, seed: 12 });
    expect(game.snapshot().lastRaceStopped).toBe(false);
  });

  it('AC-FE-16 c: a stop during START_COUNTDOWN gives stopped then SETUP (TC-17)', () => {
    const game = testGame();
    game.startRace(0);
    expect(game.stopRace(1000)).toEqual([{ type: 'stopped' }, { type: 'state', state: 'SETUP' }]);
    expect(game.snapshot().lastRaceStopped).toBe(true);
  });

  it('AC-FE-16 d: the stop adds no draw: counts equal a twin after advance(nowMs), and do not move for an equal nowMs (TC-16)', () => {
    const game = racing();
    const twin = racing();
    twin.advance(10_000);
    game.stopRace(10_000);
    expect(streamDrawCounts(game)).toEqual(streamDrawCounts(twin));

    const same = racing();
    const before = streamDrawCounts(same);
    same.stopRace(9984);
    expect(streamDrawCounts(same)).toEqual(before);

    // a stop after a long stall makes exactly the draws of the capped catch-up
    const stalled = racing();
    const stalledTwin = racing();
    stalledTwin.advance(60_000);
    stalled.stopRace(60_000);
    expect(streamDrawCounts(stalled)).toEqual(streamDrawCounts(stalledTwin));
  });

  it('AC-FE-16 d (RV-02): with a backlog, stopRace(lastNowMs) draws exactly what advance(lastNowMs) would', () => {
    const game = racing();
    const twin = racing();
    game.advance(60_000); // 300 steps simulated; most of the stall is still a backlog
    twin.advance(60_000);
    const before = streamDrawCounts(game);
    expect(game.stopRace(60_000)).toEqual([{ type: 'stopped' }, { type: 'state', state: 'SETUP' }]);
    twin.advance(60_000);
    expect(streamDrawCounts(game)).toEqual(streamDrawCounts(twin));
    // the catch-up moved the counts: "do not change at all" holds only with no backlog (AC wording sent to the strategist)
    expect(streamDrawCounts(game).movement).toBeGreaterThan(before.movement);
  });

  it('a stop with a nowMs lower than the last call simulates nothing and still applies (FAQ Q-18)', () => {
    const game = racing();
    const before = streamDrawCounts(game);
    expect(game.stopRace(5000)).toEqual([{ type: 'stopped' }, { type: 'state', state: 'SETUP' }]);
    expect(streamDrawCounts(game)).toEqual(before);
  });

  it('AC-FE-06 d: a stop with a nowMs that is not finite or is negative changes nothing', () => {
    const game = racing();
    const snap = game.snapshot();
    for (const bad of [NaN, -1, Infinity, -Infinity]) {
      expect(game.stopRace(bad)).toEqual([]);
      expect(game.snapshot()).toEqual(snap);
    }
  });

  it('AC-FE-16 e: after a stop, advance returns [] (TC-16)', () => {
    const game = racing();
    game.stopRace(10_000);
    expect(game.advance(10_016)).toEqual([]);
    expect(game.advance(100_000)).toEqual([]);
  });

  it('AC-FE-16 f: a stopped game set up with seed S2 replays a new game with S2 (TC-16, BR-08)', () => {
    const game = racing();
    game.stopRace(10_000);
    toReady(game, { ...SETUP, seed: 12 });
    const after = traceRace(game);
    const fresh = createGame(ROSTER);
    toReady(fresh, { ...SETUP, seed: 12 });
    const expected = traceRace(fresh);
    expect(after.roleIds).toEqual(expected.roleIds);
    expect(after.winner).toEqual(expected.winner);
    expect(after.positions).toEqual(expected.positions);
    expect(game.snapshot().lastRaceStopped).toBe(false);
  });
});

describe('test hooks (FAQ Q-20)', () => {
  it('createTestGame accepts only a finite baseCrossSeconds above 20, and defaults to pacing as createGame (A-199)', () => {
    for (const bad of [20, 19, 0, -1, NaN, Infinity]) expect(() => createTestGame(ROSTER, { baseCrossSeconds: bad })).toThrow(RangeError);
    const a = createTestGame(ROSTER);
    const b = createGame(ROSTER);
    toReady(a, SETUP);
    toReady(b, SETUP);
    expect(traceRace(a)).toEqual(traceRace(b));
  });

  it('streamDrawCounts works only on games createTestGame built', () => {
    expect(() => streamDrawCounts(createGame(ROSTER))).toThrow();
    expect(streamDrawCounts(createTestGame(ROSTER))).toEqual({ deal: 0, movement: 0, tieBreak: 0, timeout: 0 });
  });
});

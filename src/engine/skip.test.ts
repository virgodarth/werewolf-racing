import { describe, expect, it } from 'vitest';
import { createTestGame, streamDrawCounts } from './testing';
import { makeNames, ROSTER, runToFinish, toReady } from './test-support/harness';
import type { Game, GameEvent, Setup } from './types';

const SETUP20: Setup = { names: makeNames(20), clockSeconds: 60, seed: 31 };
const types = (ev: GameEvent[]) => ev.map((e) => (e.type === 'state' ? `state:${e.state}` : e.type));

function ready(setup: Setup = SETUP20, baseCrossSeconds?: number): Game {
  const game = createTestGame(ROSTER, baseCrossSeconds === undefined ? {} : { baseCrossSeconds });
  toReady(game, setup);
  return game;
}

/** Advances every 16 ms from startRace(0) until `until(game)` holds; returns the last nowMs. */
function raceUntil(game: Game, until: (g: Game) => boolean): number {
  game.startRace(0);
  let t = 0;
  while (!until(game)) {
    if (game.snapshot().state === 'FINISHED' || t > 2_000_000) throw new Error('raceUntil: the race ended first');
    game.advance((t += 16));
  }
  return t;
}

describe('skipToResults (AC-FE-04, FR-70, A-206)', () => {
  it('AC-FE-04 a: refused before P crossings, outside RACING and when every runner crossed (TC-05)', () => {
    const game = ready();
    expect(game.skipToResults(0)).toEqual([]); // READY
    const t = raceUntil(game, (g) => g.snapshot().finishedCount >= 2);
    expect(game.snapshot().finishedCount).toBe(2);
    const before = game.snapshot();
    const counts = streamDrawCounts(game);
    expect(game.skipToResults(t)).toEqual([]);
    expect(game.snapshot()).toEqual(before);
    expect(streamDrawCounts(game)).toEqual(counts);

    const done = ready();
    runToFinish(done, { gapMs: 16 });
    const snap = done.snapshot();
    expect(done.skipToResults(1_000_000)).toEqual([]);
    expect(done.snapshot()).toEqual(snap);
    done.celebrationStarted();
    expect(done.skipToResults(1_000_000)).toEqual([]);

    const countdown = ready();
    countdown.startRace(0);
    expect(countdown.skipToResults(1000)).toEqual([]);
    expect(countdown.snapshot().state).toBe('START_COUNTDOWN');
  });

  it('AC-FE-04 c: after P crossings every running runner is DNF; places and crossing times are unchanged (TC-05)', () => {
    const game = ready();
    const twin = ready();
    const t = raceUntil(game, (g) => g.snapshot().finishedCount >= 3);
    raceUntil(twin, (g) => g.snapshot().finishedCount >= 3);
    const ev = game.skipToResults(t);
    expect(types(ev)).toEqual(['places', 'state:FINISHED']);
    const s = game.snapshot();
    expect(s.state).toBe('FINISHED');
    expect(s.finishedCount).toBe(twin.snapshot().finishedCount);
    // the twin runs on to its own end: the same first three, at the same times
    runToFinishFrom(twin, t);
    expect(s.places).toEqual(twin.snapshot().places);
    const crossed = s.rankings!.filter((r) => !r.dnf);
    expect(crossed.map((r) => [r.lane, r.crossedAtMs])).toEqual(twin.snapshot().rankings!.slice(0, crossed.length).map((r) => [r.lane, r.crossedAtMs]));
    expect(s.rankings!.filter((r) => r.dnf)).toHaveLength(20 - s.finishedCount);
    expect(s.places!.every((p) => p.method === 'finish')).toBe(true);
    expect(s.remainingMs).toBe(60_000 - (Math.floor(((t - 3000) * 60) / 1000) * 1000) / 60);
  });

  it('AC-FE-04 b: it catches up exactly as advance would, then ends at the last simulated step', () => {
    const game = ready();
    const twin = ready();
    const t = raceUntil(game, (g) => g.snapshot().finishedCount >= 3);
    raceUntil(twin, (g) => g.snapshot().finishedCount >= 3);
    const evTwin = twin.advance(t + 200); // 12 steps, the pack still running
    expect(twin.snapshot().state).toBe('RACING');
    const ev = game.skipToResults(t + 200);
    expect(game.snapshot().positions).toEqual(twin.snapshot().positions);
    expect(game.snapshot().finishedCount).toBe(twin.snapshot().finishedCount);
    expect(types(ev)).toEqual([...types(evTwin), 'places', 'state:FINISHED']);
  });

  it('AC-FE-04 b: a race that ends on its own in the catch-up returns those events and nothing more (FAQ Q-03)', () => {
    const game = ready({ names: makeNames(4), clockSeconds: 60, seed: 3 });
    const twin = ready({ names: makeNames(4), clockSeconds: 60, seed: 3 });
    const t = raceUntil(game, (g) => g.snapshot().finishedCount >= 3);
    raceUntil(twin, (g) => g.snapshot().finishedCount >= 3);
    // far enough for the 4th runner to cross inside the catch-up
    const evTwin = twin.advance(t + 4000);
    expect(twin.snapshot().state).toBe('FINISHED');
    expect(game.skipToResults(t + 4000)).toEqual(evTwin);
    expect(game.snapshot()).toEqual(twin.snapshot());
  });

  it('AC-FE-04 d: the skip draws nothing beyond the catch-up', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const setup = { ...SETUP20, seed };
      const game = ready(setup);
      const twin = ready(setup);
      const t = raceUntil(game, (g) => g.snapshot().finishedCount >= 3);
      raceUntil(twin, (g) => g.snapshot().finishedCount >= 3);
      game.skipToResults(t + 500);
      twin.advance(t + 500);
      expect(streamDrawCounts(game)).toEqual(streamDrawCounts(twin));
      // a skip at the same nowMs as the last call simulates nothing new (FU-01)
      const again = ready(setup);
      const t2 = raceUntil(again, (g) => g.snapshot().finishedCount >= 3);
      const counts = streamDrawCounts(again);
      again.skipToResults(t2);
      expect(streamDrawCounts(again)).toEqual(counts);
    }
  });

  it('AC-FE-04 a: a nowMs that is not finite or is negative changes nothing', () => {
    const game = ready();
    raceUntil(game, (g) => g.snapshot().finishedCount >= 3);
    const snap = game.snapshot();
    for (const bad of [NaN, -1, Infinity]) expect(game.skipToResults(bad)).toEqual([]);
    expect(game.snapshot()).toEqual(snap);
  });
});

function runToFinishFrom(game: Game, t: number): void {
  while (game.snapshot().state !== 'FINISHED') game.advance((t += 16));
}

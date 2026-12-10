import { describe, expect, it } from 'vitest';
import { createTestGame, streamDrawCounts } from './testing';
import { makeNames, ROSTER, runToFinish, toReady } from './test-support/harness';
import type { Game, GameEvent, Setup } from './types';

const SETUP8: Setup = { names: makeNames(8), clockSeconds: 60, seed: 11 };
const types = (ev: GameEvent[]) => ev.map((e) => (e.type === 'state' ? `state:${e.state}` : e.type));

function ready(setup: Setup = SETUP8, baseCrossSeconds?: number): Game {
  const game = createTestGame(ROSTER, baseCrossSeconds === undefined ? {} : { baseCrossSeconds });
  toReady(game, setup);
  return game;
}

/** Drives a READY game one step per call (step k at wall 3000 + ceil(k * 1000 / 60)) until FINISHED. */
function stepwise(game: Game, each: (k: number, nowMs: number, ev: GameEvent[]) => void): void {
  game.startRace(0);
  for (let k = 1; game.snapshot().state !== 'FINISHED' && k < 100_000; k++) {
    const nowMs = 3000 + Math.ceil((k * 1000) / 60);
    each(k, nowMs, game.advance(nowMs));
  }
}

describe('run-on after the winner (AC-FE-01, D19, D20-3)', () => {
  it('AC-FE-01 a, b, c, g: one winner, RACING until every runner crossed, then places and FINISHED (TC-01)', () => {
    const game = ready();
    const all: GameEvent[] = [];
    let winnerStep = -1;
    let finishedCount = 0;
    stepwise(game, (k, _now, ev) => {
      all.push(...ev);
      const s = game.snapshot();
      if (ev.some((e) => e.type === 'winner')) winnerStep = k;
      if (s.state !== 'FINISHED' && winnerStep > 0) expect(s.state).toBe('RACING');
      expect(s.finishedCount).toBeGreaterThanOrEqual(finishedCount);
      finishedCount = s.finishedCount;
      expect(s.finishedCount).toBe(s.positions.filter((p) => p >= 1).length);
    });
    expect(all.filter((e) => e.type === 'winner')).toHaveLength(1);
    expect(types(all).slice(-2)).toEqual(['places', 'state:FINISHED']);
    const s = game.snapshot();
    expect(s.finishedCount).toBe(8);
    // every crossing keeps its own interpolated time, in place order
    const times = s.rankings!.map((r) => r.crossedAtMs as number);
    expect(times.every((t) => typeof t === 'number')).toBe(true);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(new Set(times).size).toBe(8);
    expect(s.places!.map((p) => p.lane)).toEqual(s.rankings!.slice(0, 3).map((r) => r.lane));
    expect(s.places![0]).toMatchObject({ place: 1, lane: s.winner!.lane, method: 'finish', atMs: s.winner!.atMs });
  });

  it('AC-FE-01 c, d: at T the runners not yet crossed are DNF', () => {
    // base 60 s on a 30 s clock: nobody crosses
    const game = ready({ names: makeNames(8), clockSeconds: 30, seed: 5 }, 60);
    const all: GameEvent[] = [];
    stepwise(game, (_k, _n, ev) => all.push(...ev));
    expect(types(all).slice(-3)).toEqual(['winner', 'places', 'state:FINISHED']);
    const s = game.snapshot();
    expect(s.finishedCount).toBe(0);
    expect(s.rankings!.every((r) => r.dnf)).toBe(true);
    expect(s.places!.map((p) => p.method)).toEqual(['timeout', 'timeout', 'timeout']);
    expect(s.places!.map((p) => p.pool)).toEqual([8, 7, 6]);
    expect(s.remainingMs).toBe(0);
  });

  it('AC-FE-01 e: decidingPositions are the positions after the deciding step, kept until restart or newRace', () => {
    const game = ready();
    let atWinner: number[] | null = null;
    stepwise(game, (_k, _n, ev) => {
      if (ev.some((e) => e.type === 'winner')) atWinner = game.snapshot().positions;
      if (!atWinner) expect(game.snapshot().decidingPositions).toBeUndefined();
      else expect(game.snapshot().decidingPositions).toEqual(atWinner);
    });
    expect(atWinner).not.toBeNull();
    game.celebrationStarted();
    expect(game.snapshot().decidingPositions).toEqual(atWinner);
    game.restart(3);
    expect(game.snapshot().decidingPositions).toBeUndefined();
    expect(game.snapshot().places).toBeUndefined();
    expect(game.snapshot().finishedCount).toBe(0);
  });

  it('AC-FE-01 e: for a timeout pick decidingPositions are the positions after the step at T', () => {
    const game = ready({ names: makeNames(8), clockSeconds: 30, seed: 5 }, 60);
    stepwise(game, () => {});
    expect(game.snapshot().decidingPositions).toEqual(game.snapshot().positions);
  });

  it('AC-FE-01 f: remainingMs keeps falling after the winner, and holds clock minus the end time at FINISHED', () => {
    const game = ready();
    let won = false;
    let lastNow = 0;
    stepwise(game, (k, nowMs, ev) => {
      if (ev.some((e) => e.type === 'winner')) won = true;
      const s = game.snapshot();
      if (won && s.state === 'RACING') expect(s.remainingMs).toBe(Math.max(0, 60_000 - (nowMs - 3000)));
      lastNow = k;
    });
    expect(won).toBe(true);
    expect(game.snapshot().remainingMs).toBe(60_000 - (lastNow * 1000) / 60);
  });

  it('AC-FE-01 h: a call whose catch-up records the winner and ends the race returns winner, places, FINISHED', () => {
    const one = ready({ names: makeNames(1), clockSeconds: 60, seed: 2 });
    one.startRace(0);
    const ev: GameEvent[] = [];
    for (let t = 3000; one.snapshot().state !== 'FINISHED'; t += 5000) ev.push(...one.advance(t));
    expect(types(ev).slice(-3)).toEqual(['winner', 'places', 'state:FINISHED']);

    const slow = ready({ names: makeNames(8), clockSeconds: 30, seed: 9 }, 60);
    slow.startRace(0);
    for (let i = 0; i < 10; i++) slow.advance(30_000); // race time 27 s, the backlog caught up 300 steps a call
    const last = slow.advance(34_000); // past T
    expect(types(last)).toEqual(['winner', 'places', 'state:FINISHED']);
  });

  it('AC-FE-01 i: crossed runners keep moving and movement draws per step do not depend on who crossed', () => {
    const game = ready();
    let prev = 0;
    let winnerLane = -1;
    let winnerPos = 0;
    stepwise(game, (k, _n) => {
      const d = streamDrawCounts(game).movement;
      const delta = d - prev;
      prev = d;
      // the movement stream draws for every lane at step 1 and every 30 steps; a uint32 per float draw
      expect(delta === 0 || delta % 8 === 0).toBe(true);
      expect(delta > 0).toBe(k === 1 || (k - 1) % 30 === 0);
      const s = game.snapshot();
      if (s.winner && winnerLane < 0) {
        winnerLane = s.winner.lane;
        winnerPos = s.positions[winnerLane]!;
      }
    });
    expect(game.snapshot().positions[winnerLane]!).toBeGreaterThan(winnerPos);
  });

  it('runToFinish drives a paced race to FINISHED with one winner', () => {
    const game = ready();
    const run = runToFinish(game, { gapMs: 16 });
    expect(run.winners).toHaveLength(1);
    expect(game.snapshot().state).toBe('FINISHED');
  });
});

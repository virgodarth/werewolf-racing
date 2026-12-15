import { describe, expect, it } from 'vitest';
import { fillPlaces, orderCrossings, placesFor } from './places';
import { createStream, nextInt, STREAM_TIE_BREAK, STREAM_TIMEOUT } from './rng';
import { scan } from './test-support/lexer';
import placesSource from './places.ts?raw';
import type { Place } from './types';

const tie = (seed = 1) => createStream(seed, STREAM_TIE_BREAK);
const timeout = (seed = 1) => createStream(seed, STREAM_TIMEOUT);
const fin = (place: number, lane: number, atMs: number): Place => ({ place, lane, method: 'finish', atMs });

describe('places (AC-FE-02, D20-3)', () => {
  it("AC-FE-02 a: one step's crossings are ordered by time, with no draw when no times tie", () => {
    const s = tie();
    const order = orderCrossings([{ lane: 4, t: 30.5 }, { lane: 1, t: 30.2 }, { lane: 2, t: 30.9 }], 3, s);
    expect(order.map((c) => c.lane)).toEqual([1, 4, 2]);
    expect(s.draws).toBe(0);
  });

  it('AC-FE-02 b: 30.205 s takes the earlier place over 30.210 s in one step (TC-02)', () => {
    const order = orderCrossings([{ lane: 3, t: 30.21 }, { lane: 7, t: 30.205 }], 3, tie());
    expect(order.map((c) => c.lane)).toEqual([7, 3]);
  });

  it('AC-FE-02 b: an exact tie is a tie-break draw among the tied runners, in lane order', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      const s = tie(seed);
      const order = orderCrossings([{ lane: 6, t: 30.5 }, { lane: 2, t: 30.5 }, { lane: 5, t: 30.5 }], 3, s);
      // the first draw indexes the tied lanes [2, 5, 6] exactly as decideWinner's single draw does
      expect(order[0]!.lane).toBe([2, 5, 6][nextInt(tie(seed), 3)]);
      expect(s.draws).toBeGreaterThan(0);
      seen.add(order.map((c) => c.lane).join(','));
    }
    expect(seen.size).toBe(6); // every order of three tied runners occurs
  });

  it('no tie draw once every place is decided', () => {
    const s = tie();
    const order = orderCrossings([{ lane: 6, t: 30.5 }, { lane: 2, t: 30.5 }], 0, s);
    expect(order.map((c) => c.lane)).toEqual([2, 6]);
    expect(s.draws).toBe(0);
  });

  it('AC-FE-02 c: open places at T are timeout draws over the unplaced runners, in lane order, keeping the pool size', () => {
    for (let seed = 0; seed < 50; seed++) {
      const places = fillPlaces([fin(1, 3, 20_000)], 8, 30_000, timeout(seed));
      const ref = timeout(seed);
      const pool2 = [0, 1, 2, 4, 5, 6, 7];
      const lane2 = pool2[nextInt(ref, 7)]!;
      const pool3 = pool2.filter((l) => l !== lane2);
      const lane3 = pool3[nextInt(ref, 6)]!;
      expect(places).toEqual([
        fin(1, 3, 20_000),
        { place: 2, lane: lane2, method: 'timeout', atMs: null, pool: 7 },
        { place: 3, lane: lane3, method: 'timeout', atMs: null, pool: 6 },
      ]);
    }
  });

  it("AC-FE-02 d: with no crossing, place 1 is version 4's timeout pick for the same seed", () => {
    for (let seed = 0; seed < 100; seed++) {
      const places = fillPlaces([], 8, 30_000, timeout(seed));
      expect(places[0]).toEqual({ place: 1, lane: nextInt(timeout(seed), 8), method: 'timeout', atMs: null, pool: 8 });
      expect(places).toHaveLength(3);
    }
  });

  it('AC-FE-02 a: P crossings fill every place and draw nothing', () => {
    const s = timeout();
    const order = [fin(1, 2, 1), fin(2, 0, 2), fin(3, 1, 3)];
    expect(fillPlaces(order, 8, 30_000, s)).toEqual(order);
    expect(s.draws).toBe(0);
  });

  it('AC-FE-02 e: 2 runners give 2 places, 1 runner 1 place', () => {
    expect([1, 2, 3, 200].map(placesFor)).toEqual([1, 2, 3, 3]);
    expect(fillPlaces([], 2, 30_000, timeout())).toHaveLength(2);
    expect(fillPlaces([], 1, 30_000, timeout())).toEqual([{ place: 1, lane: 0, method: 'timeout', atMs: null, pool: 1 }]);
  });

  it('AC-FE-02 f: places.ts imports no role code and has no identifier `name`', () => {
    const s = scan(placesSource);
    expect(s.identifiers).not.toContain('name');
    expect(s.importSources.some((i) => i.includes('roles'))).toBe(false);
  });
});

describe('RV-FE-S1-01 (Virgo, 2026-12-11): Place.atMs is null for a timeout pick', () => {
  it('fillPlaces and the facade give null for random places; the winner keeps T', async () => {
    for (const p of fillPlaces([], 4, 30_000, timeout(3))) expect(p.atMs).toBeNull();
    const { createTestGame } = await import('./testing');
    const { makeNames, ROSTER, runToFinish, toReady } = await import('./test-support/harness');
    const game = createTestGame(ROSTER, { baseCrossSeconds: 10_000 });
    toReady(game, { names: makeNames(4), clockSeconds: 30, seed: 5 });
    runToFinish(game, { gapMs: 1000 });
    const s = game.snapshot();
    expect(s.places?.map((p) => p.atMs)).toEqual([null, null, null]);
    expect(s.winner).toMatchObject({ method: 'timeout', atMs: 30_000 });
  });
});

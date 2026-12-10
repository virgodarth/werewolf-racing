import { describe, expect, it } from 'vitest';
import { rank, top10 } from './leaderboard';
import type { Place } from './types';

const ms = (steps: number) => (steps * 1000) / 60;

describe('leaderboard (AC-FE-06, A-196)', () => {
  it('top10 lists the 10 leading lanes by position, equal positions by lane, while nobody has crossed', () => {
    const positions = Float64Array.from([0.1, 0.9, 0.5, 0.5, 0.95, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.05]);
    expect(top10(positions, new Float64Array(12).fill(NaN))).toEqual([4, 1, 10, 9, 8, 2, 3, 7, 6, 5]);
    expect(top10(Float64Array.from([0.2, 0.3]), Float64Array.from([NaN, NaN]))).toEqual([1, 0]);
  });

  it('AC-FE-06 a: in RACING crossed runners come first by crossing time, then running runners (TC-08)', () => {
    // lane 0 crossed before lane 2, though lane 2 is now further along; lane 1 is still running
    const positions = Float64Array.from([1.02, 0.97, 1.08, 1.02]);
    const crossedAt = Float64Array.from([1200.1, NaN, 1200.6, 1200.1]);
    expect(top10(positions, crossedAt)).toEqual([0, 3, 2, 1]);
  });

  it('AC-FE-06 b: at FINISHED places 1 to P, then the other crossers by time, then DNF by position, ties by lane', () => {
    const positions = Float64Array.from([0.5, 1.01, 0.7, 1.002, 0.7, 0.9]);
    const crossedAt = Float64Array.from([NaN, 1200.5, NaN, 1200.9, NaN, NaN]);
    const places: Place[] = [
      { place: 1, lane: 1, method: 'finish', atMs: ms(1200.5) },
      { place: 2, lane: 3, method: 'finish', atMs: ms(1200.9) },
      { place: 3, lane: 0, method: 'timeout', atMs: 30_000, pool: 4 },
    ];
    const r = rank(positions, crossedAt, places);
    expect(r.map((e) => e.lane)).toEqual([1, 3, 0, 5, 2, 4]);
    expect(r[0]).toEqual({ lane: 1, position: 1.01, crossedAtMs: ms(1200.5), dnf: false, place: 1, method: 'finish' });
    expect(r[2]).toEqual({ lane: 0, position: 0.5, crossedAtMs: null, dnf: true, place: 3, method: 'timeout' });
    expect(r[3]).toEqual({ lane: 5, position: 0.9, crossedAtMs: null, dnf: true });
  });

  it('AC-FE-06 b: crossers beyond the places come by crossing time before any DNF runner', () => {
    const positions = Float64Array.from([1.1, 1.05, 1.2, 1.01, 0.4]);
    const crossedAt = Float64Array.from([10, 11, 12, 13, NaN]);
    const places: Place[] = [0, 1, 2].map((l) => ({ place: l + 1, lane: l, method: 'finish', atMs: ms(10 + l) }));
    expect(rank(positions, crossedAt, places).map((e) => [e.lane, e.dnf])).toEqual([[0, false], [1, false], [2, false], [3, false], [4, true]]);
  });

  it('AC-FE-06 c: a runner placed by a random pick appears once, in its place', () => {
    const positions = Float64Array.from([0.8, 0.6, 0.8, 0.9]);
    const places: Place[] = [
      { place: 1, lane: 1, method: 'timeout', atMs: 30_000, pool: 4 },
      { place: 2, lane: 2, method: 'timeout', atMs: 30_000, pool: 3 },
      { place: 3, lane: 3, method: 'timeout', atMs: 30_000, pool: 2 },
    ];
    const r = rank(positions, new Float64Array(4).fill(NaN), places);
    expect(r.map((e) => e.lane)).toEqual([1, 2, 3, 0]);
    expect(r[3]?.place).toBeUndefined();
  });
});

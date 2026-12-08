import { describe, expect, it } from 'vitest';
import { rank, top10 } from './leaderboard';

describe('leaderboard (AC-FE-13)', () => {
  it('AC-FE-13 a: top10 lists the 10 leading lanes by position, equal positions by lane', () => {
    const positions = Float64Array.from([0.1, 0.9, 0.5, 0.5, 0.95, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.05]);
    expect(top10(positions)).toEqual([4, 1, 10, 9, 8, 2, 3, 7, 6, 5]);
    expect(top10(Float64Array.from([0.2, 0.3]))).toEqual([1, 0]);
  });

  it('AC-FE-13 b: crossed runners by crossing time, then the rest by position, equal positions by lane', () => {
    const positions = Float64Array.from([0.5, 1.01, 0.7, 1.002, 0.7, 0.9]);
    const crossedAt = Float64Array.from([NaN, 1200.5, NaN, 1200.9, NaN, NaN]); // steps
    const r = rank(positions, crossedAt, { lane: 1, method: 'finish' });
    expect(r.map((e) => e.lane)).toEqual([1, 3, 5, 2, 4, 0]);
    expect(r[0]).toEqual({ lane: 1, position: 1.01, crossedAtMs: (1200.5 * 1000) / 60, method: 'finish' });
    expect(r[1]).toEqual({ lane: 3, position: 1.002, crossedAtMs: (1200.9 * 1000) / 60 });
    expect(r[2]).toEqual({ lane: 5, position: 0.9, crossedAtMs: null });
  });

  it('a tie-broken finisher is first among equal crossing times', () => {
    const r = rank(Float64Array.from([1.01, 1.01]), Float64Array.from([600.5, 600.5]), { lane: 1, method: 'finish' });
    expect(r.map((e) => e.lane)).toEqual([1, 0]);
  });

  it('AC-FE-13 c: a timeout-picked winner is first and marked timeout (TC-12)', () => {
    const positions = Float64Array.from([0.8, 0.6, 0.8, 0.9]);
    const crossedAt = new Float64Array(4).fill(NaN);
    const r = rank(positions, crossedAt, { lane: 1, method: 'timeout' });
    expect(r.map((e) => e.lane)).toEqual([1, 3, 0, 2]);
    expect(r[0]).toEqual({ lane: 1, position: 0.6, crossedAtMs: null, method: 'timeout' });
    expect(r[1]?.method).toBeUndefined();
  });
});

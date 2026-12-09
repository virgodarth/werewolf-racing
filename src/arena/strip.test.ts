import { describe, expect, it } from 'vitest';
import { planCamera } from './camera';
import { BINS, planStrip } from './strip';

const snap = (positions: number[]) => ({
  state: 'RACING' as const,
  positions,
  top10: positions
    .map((_, l) => l)
    .sort((a, b) => positions[b]! - positions[a]! || a - b)
    .slice(0, 10),
});

describe('planStrip (AC-FE-05)', () => {
  it('a: 100 bins whose counts sum to the runner count, for 1, 2, 199 and 200 runners, at 0 and past the finish', () => {
    expect(BINS).toBe(100);
    for (const n of [1, 2, 199, 200]) {
      for (const at of [0, 0.5, 1, 1.07]) {
        const positions = Array.from({ length: n }, (_, l) => (l % 2 ? at : l / n));
        const s = planStrip(snap(positions), null, { start: 0, end: 0.1 });
        expect(s.bins).toHaveLength(100);
        expect(s.bins.reduce((a, b) => a + b, 0)).toBe(n);
      }
    }
    const start = planStrip(snap(new Array(200).fill(0)), null, { start: 0, end: 0.1 });
    expect(start.bins[0]).toBe(200);
  });

  it('b: top-10 dots at the top 10 lanes positions', () => {
    const positions = Array.from({ length: 30 }, (_, l) => l / 30);
    const s = planStrip(snap(positions), null, { start: 0, end: 0.1 });
    expect(s.dots.map((d) => d.lane)).toEqual([29, 28, 27, 26, 25, 24, 23, 22, 21, 20]);
    expect(s.dots[0]!.at).toBeCloseTo(29 / 30, 10);
  });

  it('c: the found runner pin; label right, flipped left within 15% of the finish', () => {
    const s = (p: number) => planStrip(snap([p, 0.1]), 0, { start: 0, end: 0.1 }).pin;
    expect(s(0.5)).toEqual({ lane: 0, at: 0.5, labelSide: 'right' });
    expect(s(0.85)).toEqual({ lane: 0, at: 0.85, labelSide: 'right' });
    expect(s(0.86)!.labelSide).toBe('left');
    expect(planStrip(snap([0.5]), null, { start: 0, end: 0.1 }).pin).toBeNull();
  });

  it("d: the bracket matches planCamera's span", () => {
    const positions = Array.from({ length: 50 }, (_, l) => l / 60);
    const cam = planCamera({ state: 'RACING', positions }, null);
    expect(planStrip(snap(positions), null, cam.span).bracket).toEqual(cam.span);
  });
});

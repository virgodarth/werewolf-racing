import { describe, expect, it } from 'vitest';
import { BASELINES, CAMERA_OPTIONS, DEFAULT_CAMERA, planCamera, rankLanes, SCALE_FOCUS, SCALE_OTHER, X_MAX, X_MIN } from './camera';

const snap = (positions: number[], state: 'RACING' | 'START_COUNTDOWN' | 'READY' = 'RACING') => ({ state, positions });

describe('planCamera (AC-FE-04)', () => {
  // 200 runners: 14 bunched near the front, the rest far behind.
  const positions = Array.from({ length: 200 }, (_, l) => (l < 14 ? 0.6 - l * 0.005 : 0.1 + (l % 7) * 0.001));

  it('a: at most 10 lanes, the highest-ranked inside 15% ending 0.8% ahead of the leader, ties by lane', () => {
    const p = planCamera(snap(positions), null);
    expect(p.span.end).toBeCloseTo(0.608, 10);
    expect(p.span.start).toBeCloseTo(0.458, 10);
    expect(p.drawn.map((d) => d.lane)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const tied = planCamera(snap([0.5, 0.5, 0.5, 0.2]), null);
    expect(tied.drawn.map((d) => d.lane)).toEqual([0, 1, 2]); // lane 3 is outside the span
    expect(rankLanes([0.1, 0.3, 0.3, 0.2])).toEqual([1, 2, 3, 0]);
  });

  it('b: at race time 0 the first 10 by lane', () => {
    for (const st of ['READY', 'START_COUNTDOWN', 'RACING'] as const) {
      expect(planCamera(snap(new Array(200).fill(0), st), null).drawn.map((d) => d.lane)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    }
  });

  it('c: a cut ends the span 1% ahead of the target; an undrawn target replaces the lowest-ranked drawn lane', () => {
    const p = planCamera(snap(positions), { lane: 150 });
    expect(p.span.end).toBeCloseTo(positions[150]! + 0.01, 10);
    expect(p.drawn).toHaveLength(10);
    expect(p.drawn.map((d) => d.lane)).toContain(150);
    // Inside the re-centred span: no replacement; lane 0 is now 0.5% ahead of the span end, so it leaves.
    const q = planCamera(snap(positions), { lane: 3 });
    expect(q.drawn.map((d) => d.lane)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('d: the leader, or the cut target, at 1.0; every other drawn lane at 0.75', () => {
    const p = planCamera(snap(positions), null);
    expect(p.drawn.map((d) => d.scale)).toEqual([SCALE_FOCUS, ...new Array(9).fill(SCALE_OTHER)]);
    expect([SCALE_FOCUS, SCALE_OTHER]).toEqual([1, 0.75]);
    const c = planCamera(snap(positions), { lane: 3 });
    expect(c.drawn.filter((d) => d.scale === 1).map((d) => d.lane)).toEqual([3]);
    expect(c.focus).toBe(3);
  });

  it('e: depth row is lane mod 4 with baselines 282, 314, 346, 378; back rows drawn first', () => {
    expect(BASELINES).toEqual([282, 314, 346, 378]);
    const p = planCamera(snap(positions), null);
    for (const d of p.drawn) {
      expect(d.row).toBe(d.lane % 4);
      expect(d.baseline).toBe(BASELINES[d.lane % 4]);
    }
    const rows = p.drawOrder.map((l) => l % 4);
    expect(rows).toEqual([...rows].sort((a, b) => a - b));
  });

  it('f: x stays within stage 70 to 890', () => {
    expect([X_MIN, X_MAX]).toEqual([70, 890]);
    for (const cut of [null, { lane: 199 }, { lane: 0 }]) {
      for (const d of planCamera(snap(positions), cut).drawn) {
        expect(d.x).toBeGreaterThanOrEqual(70);
        expect(d.x).toBeLessThanOrEqual(890);
      }
    }
  });

  it('g: takes no role or name and does not change the snapshot', () => {
    const s = { ...snap(positions), participants: [{ lane: 0, name: 'A', roleId: 'V001' }] };
    const frozen = structuredClone(s);
    const a = planCamera(s, null);
    const other = { ...s, participants: [{ lane: 0, name: 'Z', roleId: 'W076' }] };
    const b = planCamera(other, null);
    expect(a).toEqual(b);
    expect(s).toEqual(frozen);
  });

  it('T-FE-14: the default is option B (Virgo, 2026-12-09): the spec numbers plus a 76 px minimum gap', () => {
    expect(CAMERA_OPTIONS.A).toEqual({ span: 0.15, scaleOther: 0.75, minGap: 0 });
    expect(CAMERA_OPTIONS.B).toEqual({ span: 0.15, scaleOther: 0.75, minGap: 76 });
    expect(DEFAULT_CAMERA).toBe(CAMERA_OPTIONS.B);
    expect(planCamera(snap(positions), null, CAMERA_OPTIONS.B)).toEqual(planCamera(snap(positions), null));
    const xs = planCamera(snap(new Array(200).fill(0), 'START_COUNTDOWN'), null).drawn.map((d) => d.x);
    for (let i = 1; i < xs.length; i++) expect(xs[i - 1]! - xs[i]!).toBeGreaterThanOrEqual(76 - 1e-9); // the start is spread
    const c = planCamera(snap(positions), null, CAMERA_OPTIONS.C);
    expect(c.span.end - c.span.start).toBeCloseTo(CAMERA_OPTIONS.C.span, 10);
    const d = planCamera(snap(positions), null, CAMERA_OPTIONS.D);
    expect(d.drawn.slice(1).every((x) => x.scale === CAMERA_OPTIONS.D.scaleOther)).toBe(true);
  });

  it('T-FE-14: a minimum gap spreads equal positions, the start included, and keeps x in 70 to 890', () => {
    const start = planCamera(snap(new Array(200).fill(0), 'START_COUNTDOWN'), null, CAMERA_OPTIONS.B);
    const xs = start.drawn.map((d) => d.x);
    for (let i = 1; i < xs.length; i++) expect(xs[i - 1]! - xs[i]!).toBeGreaterThanOrEqual(CAMERA_OPTIONS.B.minGap - 1e-9);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(X_MIN);
      expect(x).toBeLessThanOrEqual(X_MAX);
    }
    expect(xs[0]).toBe(planCamera(snap(new Array(200).fill(0), 'START_COUNTDOWN'), null, CAMERA_OPTIONS.A).drawn[0]!.x); // the leader keeps its place
  });

  it('a one-runner race draws one character at 1.0x', () => {
    const p = planCamera(snap([0.3]), null);
    expect(p.drawn).toEqual([expect.objectContaining({ lane: 0, scale: 1 })]);
  });
});

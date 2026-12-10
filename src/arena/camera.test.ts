import { describe, expect, it } from 'vitest';
import { BASELINES, planCamera, rankLanes, SCALE_FOCUS, SCALE_OTHER, X_MAX, X_MIN } from './camera';
import { CameraView, screenX, viewTarget } from './camera';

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
    // RV-FE-16: the 9 highest-ranked lanes inside the span stay; only the 10th gives way to the target.
    const inSpan = p.ranked.filter((l) => positions[l]! >= p.span.start && positions[l]! <= p.span.end);
    expect(inSpan.slice(0, 10)).not.toContain(150);
    expect(p.drawn.map((d) => d.lane)).toEqual(p.ranked.filter((l) => [...inSpan.slice(0, 9), 150].includes(l)));
    expect(p.drawn.find((d) => d.lane === 150)!.scale).toBe(SCALE_FOCUS); // an undrawn target is drawn at 1.0x
    expect(p.drawn.filter((d) => d.scale === SCALE_FOCUS)).toHaveLength(1);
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

  it('e: depth row is lane mod 4 with baselines 282, 314, 346, 378 (arena.ts draws with setDepth(row))', () => {
    expect(BASELINES).toEqual([282, 314, 346, 378]);
    const p = planCamera(snap(positions), null);
    for (const d of p.drawn) {
      expect(d.row).toBe(d.lane % 4);
      expect(d.baseline).toBe(BASELINES[d.lane % 4]);
    }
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

  it('camera A (Virgo, 2026-12-09, "Free overlap"): x follows position alone, so equal positions share one x', () => {
    const xs = planCamera(snap(new Array(200).fill(0), 'START_COUNTDOWN'), null).drawn.map((d) => d.x);
    expect(new Set(xs).size).toBe(1);
  });

  it('a one-runner race draws one character at 1.0x', () => {
    const p = planCamera(snap([0.3]), null);
    expect(p.drawn).toEqual([expect.objectContaining({ lane: 0, scale: 1 })]);
  });
});

describe('version 5 camera view (AC-FE-11, A-171, A-172, A-160)', () => {
  const AREA = { x0: 0, w: 1280 };
  const at = (pos: number, v: { center: number; span: number }) => screenX(pos, v, AREA.x0, AREA.w);

  it('AC-FE-11 a: the followed runner sits at 40% of the race-area width', () => {
    const v = viewTarget({ followedPos: 0.5, candidatePositions: [0.5], finalStretch: false });
    expect(at(0.5, v)).toBeCloseTo(0.4 * 1280, 9);
  });

  it('AC-FE-11 b: at least 5%, widening to 15% until every candidate fits with 3% to spare', () => {
    expect(viewTarget({ followedPos: 0.5, candidatePositions: [0.5, 0.51], finalStretch: false }).span).toBe(0.05);
    const v = viewTarget({ followedPos: 0.5, candidatePositions: [0.5, 0.45, 0.56], finalStretch: false });
    for (const p of [0.45, 0.56]) {
      expect(at(p, v)).toBeGreaterThanOrEqual(0.03 * 1280 - 1e-6);
      expect(at(p, v)).toBeLessThanOrEqual(0.97 * 1280 + 1e-6);
    }
    expect(v.span).toBeGreaterThan(0.05);
    expect(viewTarget({ followedPos: 0.5, candidatePositions: [0.5, 0.1], finalStretch: false }).span).toBe(0.15);
  });

  it('AC-FE-11 b: span changes ease over 600 ms and never reorder x', () => {
    const cam = new CameraView();
    cam.step({ center: 0.5, span: 0.05 }, 1, 16, false);
    cam.step({ center: 0.5, span: 0.15 }, 1, 300, false);
    expect(cam.view.span).toBeGreaterThan(0.05);
    expect(cam.view.span).toBeLessThan(0.15);
    cam.step({ center: 0.5, span: 0.15 }, 1, 300, false);
    expect(cam.view.span).toBeCloseTo(0.15, 9);
    const xs = [0.41, 0.45, 0.5, 0.52].map((p) => at(p, cam.view));
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });

  it('AC-FE-11 c: a change of followed runner pans in 400 ms; under reduced motion it cuts', () => {
    const cam = new CameraView();
    cam.step({ center: 0.5, span: 0.05 }, 1, 16, false);
    cam.step({ center: 0.3, span: 0.05 }, 2, 200, false);
    expect(cam.view.center).toBeGreaterThan(0.3);
    expect(cam.view.center).toBeLessThan(0.5);
    cam.step({ center: 0.3, span: 0.05 }, 2, 200, false);
    expect(cam.view.center).toBeCloseTo(0.3, 9);
    const reduced = new CameraView();
    reduced.step({ center: 0.5, span: 0.05 }, 1, 16, true);
    reduced.step({ center: 0.3, span: 0.05 }, 2, 16, true);
    expect(reduced.view.center).toBe(0.3);
  });

  it('AC-FE-11 d: FinalStretch sets the minimum span to 3.5%', () => {
    expect(viewTarget({ followedPos: 0.5, candidatePositions: [0.5], finalStretch: true }).span).toBe(0.035);
  });

  it('AC-FE-11 e: within 10% of the finish the camera stops with the finish line at 40%', () => {
    const v = viewTarget({ followedPos: 0.92, candidatePositions: [0.92, 0.93], finalStretch: false });
    expect(at(1, v)).toBeCloseTo(0.4 * 1280, 9);
    expect(viewTarget({ followedPos: 1.3, candidatePositions: [1.3], finalStretch: false }).center).toBe(1);
  });
});

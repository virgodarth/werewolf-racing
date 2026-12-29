import { describe, expect, it } from 'vitest';
import { atOf, CameraView, courseK, MAX_SPAN, MIN_SPAN, MIN_SPAN_FINAL, screenX, stretchTightens, viewTarget, worldAt, type View } from './camera';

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
    expect(0.15 - cam.view.span).toBeLessThanOrEqual(0.06 * 0.1); // about 95% of the step after 600 ms (RV-FE2-01)
    const xs = [0.41, 0.45, 0.5, 0.52].map((p) => at(p, cam.view));
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });

  it('RV-FE-S2-02: a span target that drifts every frame is still reached, at 60 Hz and 120 Hz', () => {
    for (const dt of [1000 / 60, 1000 / 120]) {
      const cam = new CameraView();
      cam.step({ center: 0.5, span: 0.05 }, 1, dt, false);
      let to = 0.1;
      for (let t = 0; t < 3000; t += dt) {
        to += 0.00001 * dt; // the pack spreads slowly: 0.1 to about 0.13 over 3 s
        cam.step({ center: 0.5, span: to }, 1, dt, false);
      }
      expect(Math.abs(cam.view.span - to)).toBeLessThan(0.01); // within one 600 ms ease of drift (0.006)
      for (let t = 0; t < 600 + dt; t += dt) cam.step({ center: 0.5, span: to }, 1, dt, false);
      expect(cam.view.span).toBeCloseTo(to, 9); // a held target is reached in 600 ms
    }
  });

  it('RV-FE2-01: a step in the target during drift never jumps in one frame and is done within about 600 ms', () => {
    const dt = 1000 / 60;
    for (const startAt of [100, 300, 500, 580]) {
      const cam = new CameraView();
      cam.step({ center: 0.5, span: 0.05 }, 1, dt, false);
      let to = 0.06;
      for (let t = 0; t < startAt; t += dt) {
        to += 0.000005 * dt;
        cam.step({ center: 0.5, span: to }, 1, dt, false);
      }
      const before = cam.view.span;
      const gap = 0.15 - before;
      let prev = before;
      let t = 0;
      for (; t < 600; t += dt) {
        cam.step({ center: 0.5, span: 0.15 }, 1, dt, false);
        expect((cam.view.span - prev) / gap, `step at ${startAt} ms, frame at ${t.toFixed(0)} ms`).toBeLessThanOrEqual(0.1);
        prev = cam.view.span;
      }
      expect((0.15 - cam.view.span) / gap, `left after 600 ms, step at ${startAt} ms`).toBeLessThanOrEqual(0.06);
    }
  });

  it('RV-cr-1-01: at 600 s the referee still frames places 0.05 of the course behind the line, which the Marathon scale would cut', () => {
    const still = { followedPos: 1, candidatePositions: [1, 0.98, 0.95], finalStretch: false };
    const k = courseK(600);
    expect(at(0.95, viewTarget(still, Math.max(k, 1)))).toBeGreaterThan(0);
    expect(at(0.95, viewTarget(still, k)), 'the Marathon scale').toBeLessThan(0);
  });

  it('RV-fe-1-02: the final-stretch zoom ends without a last-frame jump at every long clock', () => {
    const dt = 1000 / 60;
    /** The largest one-frame change of the view width, as a share of it, over the last third of the zoom. */
    const lastJump = (k: number, passed = k) => {
      const cam = new CameraView();
      cam.step({ center: 0.9, span: MIN_SPAN * k }, 1, dt, false, passed);
      let worst = 0;
      for (let t = 0; t < 2000; t += dt) {
        const was = cam.view.span;
        cam.step({ center: 0.9, span: MIN_SPAN_FINAL * k }, 1, dt, false, passed);
        if (t > 400) worst = Math.max(worst, (was - cam.view.span) / was);
      }
      expect(cam.view.span).toBe(MIN_SPAN_FINAL * k);
      return worst;
    };
    const at180 = lastJump(1);
    for (const clock of [300, 600]) expect(lastJump(courseK(clock)), `${clock} s`).toBeLessThanOrEqual(at180 * 1.05);
    expect(lastJump(courseK(600), 1), 'the unscaled distance jumps').toBeGreaterThan(at180 * 2);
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

  it('AC-FE-11 e (amended 2026-12-11, handoff row 39, "Follow to the line"): the camera follows the followed runner to the line, then holds with the line at 40%, with no jump', () => {
    const v = viewTarget({ followedPos: 0.92, candidatePositions: [0.92, 0.93], finalStretch: false });
    expect(at(0.92, v)).toBeCloseTo(0.4 * 1280, 9); // still followed inside the last 10%
    expect(viewTarget({ followedPos: 0.999, candidatePositions: [0.999], finalStretch: false }).center).toBe(0.999);
    const held = viewTarget({ followedPos: 1.3, candidatePositions: [1.3], finalStretch: false });
    expect(held.center).toBe(1);
    expect(at(1, held)).toBeCloseTo(0.4 * 1280, 9);
    // no jump: from 0.85 past the line, the centre never moves more in a frame than the runner does
    let prev = viewTarget({ followedPos: 0.85, candidatePositions: [0.85], finalStretch: false }).center;
    for (let p = 0.85; p <= 1.05; p += 0.001) {
      const c = viewTarget({ followedPos: p, candidatePositions: [p], finalStretch: false }).center;
      expect(Math.abs(c - prev)).toBeLessThanOrEqual(0.001 + 1e-12);
      prev = c;
    }
  });
});

/** The merge base's viewTarget (8f6256a), verbatim: at k = 1 the new rule must give its outputs. */
function mergeBaseViewTarget(input: { followedPos: number; candidatePositions: readonly number[]; finalStretch: boolean }): View {
  const center = input.followedPos > 1 ? 1 : input.followedPos;
  const min = input.finalStretch ? 0.035 : 0.05;
  let span = min;
  for (const p of input.candidatePositions) {
    const q = p > 1 ? 1 : p;
    const need = q < center ? (center - q) / (0.4 - 0.03) : (q - center) / (1 - 0.4 - 0.03);
    if (need > span) span = need;
  }
  return { center, span: span > 0.15 ? 0.15 : span };
}

describe('WI-20261223-03 same speed at every clock (AC-FE-03, FR-240, FR-241, FR-250)', () => {
  const W = 1280;

  it('AC-FE-03: span limits scale with k', () => {
    expect([30, 60, 90, 120, 180, 300, 600].map(courseK)).toEqual([6, 3, 2, 1.5, 1, 0.6, 0.3]);
    const close = { followedPos: 0.5, candidatePositions: [0.5, 0.49, 0.51], finalStretch: false };
    const wide = { followedPos: 0.6, candidatePositions: [0.6, 0.55, 0.5], finalStretch: false }; // fit 0.1 / 0.37
    const far = { followedPos: 0.9, candidatePositions: [0.9, 0.2], finalStretch: false }; // fit 0.7 / 0.37
    const fitWide = 0.1 / 0.37;
    // k = 6 (30 s): the limits grow 6×, the fit itself is not scaled
    expect(viewTarget(close, 6).span).toBeCloseTo(MIN_SPAN * 6, 12);
    expect(viewTarget({ ...close, finalStretch: true }, 6).span).toBeCloseTo(MIN_SPAN_FINAL * 6, 12);
    expect(viewTarget(wide, 6).span).toBeCloseTo(MIN_SPAN * 6, 12); // 0.27 < 0.3
    expect(viewTarget({ ...far, candidatePositions: [0.9, 0.6] }, 6).span).toBeCloseTo(0.3 / 0.37, 12);
    expect(viewTarget(far, 6).span).toBeCloseTo(MAX_SPAN * 6, 12);
    // k = 1 (180 s): the version 5 limits
    expect(viewTarget(close, 1).span).toBe(MIN_SPAN);
    expect(viewTarget(wide, 1).span).toBe(MAX_SPAN);
    expect(viewTarget({ ...close, finalStretch: true }).span).toBe(MIN_SPAN_FINAL);
    // k = 0.3 (600 s): limits and fit both scale by 0.3
    expect(viewTarget(close, 0.3).span).toBeCloseTo(MIN_SPAN * 0.3, 12);
    expect(viewTarget({ ...close, finalStretch: true }, 0.3).span).toBeCloseTo(MIN_SPAN_FINAL * 0.3, 12);
    expect(viewTarget({ ...wide, candidatePositions: [0.6, 0.59] }, 0.3).span).toBeCloseTo(MIN_SPAN * 0.3, 12); // fit × 0.3 = 0.0081
    expect(viewTarget({ ...wide, candidatePositions: [0.6, 0.55] }, 0.3).span).toBeCloseTo((0.05 / 0.37) * 0.3, 12);
    // FR-241's out-of-view case: the top 10 spread over 0.1 of the track at k = 0.3. fit × 0.3 = 0.081 > MAX × 0.3,
    // so the span is 0.045 and the rear runners fall outside the view (the progress strip still shows them).
    const top10 = Array.from({ length: 10 }, (_, i) => 0.6 - (i * 0.1) / 9);
    const v = viewTarget({ followedPos: 0.6, candidatePositions: top10, finalStretch: false }, 0.3);
    expect(fitWide * 0.3).toBeGreaterThan(MAX_SPAN * 0.3);
    expect(v.span).toBeCloseTo(0.045, 12);
    expect(screenX(0.5, v, 0, W)).toBeLessThan(0);
    expect(screenX(0.6, v, 0, W)).toBeCloseTo(0.4 * W, 9);
    // the followed runner stays at 40% at every k
    for (const k of [6, 1, 0.3]) expect(screenX(0.6, viewTarget(wide, k), 0, W)).toBeCloseTo(0.4 * W, 9);
  });

  it('AC-FE-03: at k = 1 a table of 50 inputs gives the merge base\'s outputs, with and without the argument', () => {
    let x = 20261223;
    const next = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 2 ** 32);
    for (let i = 0; i < 50; i++) {
      const followedPos = next() * 1.1;
      const candidatePositions = Array.from({ length: 1 + Math.floor(next() * 10) }, () => next() * 1.2);
      const input = { followedPos, candidatePositions, finalStretch: i % 3 === 0 };
      const want = mergeBaseViewTarget(input);
      expect(viewTarget(input, 1), `input ${i}`).toEqual(want);
      expect(viewTarget(input), `input ${i}, default k`).toEqual(want);
    }
  });

  it('AC-FE-03: the FinalStretch minimum waits for the leader at 85% (FR-250)', () => {
    expect(stretchTightens(false, 0.9)).toBe(false);
    expect(stretchTightens(true, 0.6)).toBe(false);
    expect(stretchTightens(true, 0.8499)).toBe(false);
    expect(stretchTightens(true, 0.85)).toBe(true);
    expect(stretchTightens(true, 1)).toBe(true);
    expect(stretchTightens(true, 1.2)).toBe(true); // min(leaderPos, 1)
    expect(stretchTightens(false, 1.2)).toBe(false);
  });
});

describe('where the followed runner stands (WI-20261227-01 AC-FE-01)', () => {
  const v: View = { center: 0.5, span: 0.1 };

  it('a view without `at` is drawn as before, at 40%', () => {
    expect(atOf(v)).toBe(0.4);
    for (const p of [0.45, 0.5, 0.55]) expect(screenX(p, v, 0, 1280)).toBe(1280 * (0.4 + (p - 0.5) / 0.1));
  });

  it('`at` places the centre; worldAt stays the inverse of screenX', () => {
    const wide = { ...v, at: 0.65 };
    expect(screenX(0.5, wide, 0, 1280)).toBeCloseTo(0.65 * 1280, 9);
    for (const p of [0.45, 0.5, 0.55]) expect(worldAt(screenX(p, wide, 0, 1280), wide, 0, 1280)).toBeCloseTo(p, 12);
  });

  it('the zoom does not depend on it: viewTarget gives no `at`', () => {
    expect(viewTarget({ followedPos: 0.5, candidatePositions: [0.5, 0.45], finalStretch: false })).not.toHaveProperty('at');
  });
});

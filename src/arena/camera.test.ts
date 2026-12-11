import { describe, expect, it } from 'vitest';
import { CameraView, screenX, viewTarget } from './camera';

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

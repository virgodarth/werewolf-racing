import { describe, expect, it } from 'vitest';
import { ambientAt, ANCHOR_PX, anchorsIn, WOLF_CYCLE_MS, WOLF_FADE_MS, WOLF_SHOWN_MS } from './ambient';
import { SCENERY_PX } from './scenery';

describe('ambient details (AC-FE-06 a, AC-FE-03 c, FR-95, A-336, A-362)', () => {
  it('one anchor per 300 strip-layer scenery px (1,200 px at 1080p)', () => {
    expect(ANCHOR_PX).toBeCloseTo(300 * SCENERY_PX, 9);
    expect(ANCHOR_PX * (1080 / 720)).toBeCloseTo(1200, 9);
  });

  it('at most 2 instances in a 1,280 stage px view, wherever the layer stands', () => {
    for (let left = -5000; left < 50_000; left += 37) {
      const a = anchorsIn(left, 1280);
      expect(a.length).toBeLessThanOrEqual(2);
      for (const x of a) expect(x >= left && x <= left + 1280).toBe(true);
    }
  });

  it('AC-FE-03 c: placement reads world position only; the wall-clock phase moves the animation, never the anchor', () => {
    for (const x of [0, 777, 12_345, 99_999]) {
      const a = ambientAt(x, 0, false);
      const b = ambientAt(x, 5_432, false);
      const c = ambientAt(x, 5_432, true);
      expect([b.anchorX, b.variant]).toEqual([a.anchorX, a.variant]);
      expect([c.anchorX, c.variant]).toEqual([a.anchorX, a.variant]);
      expect(ambientAt(x, 0, false)).toEqual(a); // equal inputs, equal output
    }
    expect(anchorsIn(0, 4000)).toEqual(anchorsIn(0, 4000));
  });

  it('phase runs on wall-clock time in [0, 1); under reduced motion every detail is still (phase 0)', () => {
    const a = ambientAt(1000, 0, false);
    const b = ambientAt(1000, 1000, false);
    expect(a.phase).not.toBe(b.phase);
    expect(a.phase).toBeGreaterThanOrEqual(0);
    expect(a.phase).toBeLessThan(1);
    expect(ambientAt(1000, 1000, true).phase).toBe(0);
    expect(ambientAt(1000, 9999, true).phase).toBe(0);
  });

  it('the wolf shows for 2 s of an 8 s wall-clock cycle, and is drawn still and visible under reduced motion', () => {
    expect([WOLF_CYCLE_MS, WOLF_SHOWN_MS]).toEqual([8000, 2000]);
    let shown = 0;
    for (let t = 0; t < WOLF_CYCLE_MS; t += 10) if (ambientAt(3000, t, false).wolfVisible) shown += 10;
    expect(shown).toBe(WOLF_SHOWN_MS);
    expect(ambientAt(3000, 0, true).wolfVisible).toBe(true);
    expect(ambientAt(3000, 0, true).wolfAlpha).toBe(1);
  });

  it('RV-UX-Sa-09: the wolf fades over 300 ms at each end of its 2 s, with no one-frame pop', () => {
    let prev = 0;
    for (let t = 0; t < WOLF_CYCLE_MS * 2; t += 16) {
      const a = ambientAt(3000, t, false).wolfAlpha;
      expect(Math.abs(a - prev)).toBeLessThanOrEqual(16 / WOLF_FADE_MS + 1e-9);
      prev = a;
    }
  });
});

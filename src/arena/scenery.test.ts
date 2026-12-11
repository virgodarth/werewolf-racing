import { describe, expect, it } from 'vitest';
import { ditherSpecks, PARALLAX_FAR, PARALLAX_FORE, PARALLAX_MID, PARALLAX_NEAR, planScenery, REDUCED_STEP, SCENERY_PX, SCENERY_TEXTURE_BYTES } from './scenery';
import scenerySource from './scenery.ts?raw';

const AREA = { x0: 0, y0: 48, w: 1280, h: 608 };

describe('scenery (AC-FE-13, A-155, A-182)', () => {
  it('AC-FE-13 a: 4 screen px per scenery pixel at 1080p; far and near layers at parallax 0.15 and 0.5', () => {
    expect(SCENERY_PX * (1080 / 720)).toBeCloseTo(4, 9);
    const p = planScenery({ center: 0.5, span: 0.1 }, AREA, false);
    expect(p.far).toBeCloseTo(-p.scroll * PARALLAX_FAR, 9);
    expect(p.near).toBeCloseTo(-p.scroll * PARALLAX_NEAR, 9);
    expect([PARALLAX_FAR, PARALLAX_NEAR]).toEqual([0.15, 0.5]);
  });

  it('AC-FE-13 a (amended, row 34): more landscape: a mid layer at 0.3 and a foreground below the rows at 1.0', () => {
    const p = planScenery({ center: 0.5, span: 0.1 }, AREA, false);
    expect([PARALLAX_MID, PARALLAX_FORE]).toEqual([0.3, 1]);
    expect(p.mid).toBeCloseTo(-p.scroll * PARALLAX_MID, 9);
    expect(p.fore).toBeCloseTo(-p.scroll, 9);
  });

  it('AC-FE-13 a: a marker every 10% of the track at its screen x, the start and the finish lines when in view', () => {
    const p = planScenery({ center: 0.5, span: 0.15 }, AREA, false);
    expect(p.markers.map((m) => m.pct)).toEqual([50]);
    expect(p.markers[0]!.x).toBeCloseTo(0.4 * 1280, 6);
    const start = planScenery({ center: 0, span: 0.05 }, AREA, false);
    expect(start.startX).toBeCloseTo(0.4 * 1280, 6);
    expect(start.finishX).toBeNull();
    const end = planScenery({ center: 1, span: 0.05 }, AREA, false);
    expect(end.finishX).toBeCloseTo(0.4 * 1280, 6);
    expect(planScenery({ center: 0.5, span: 0.15 }, AREA, false).markers).toHaveLength(1);
    expect(planScenery({ center: 0.35, span: 0.15 }, AREA, false).markers.map((m) => m.pct)).toEqual([30, 40]);
  });

  it('AC-FE-13 c: no scenery texture; AC-FE-13 b: no image file is referenced', () => {
    expect(SCENERY_TEXTURE_BYTES).toBeLessThanOrEqual(16 * 1024 * 1024);
    expect(scenerySource).not.toMatch(/\.png|\.webp|\.jpg|load\.image/);
  });

  it('AC-FE-13 d: under reduced motion the parallax layers stay still and the track scrolls in steps', () => {
    const a = planScenery({ center: 0.5, span: 0.1 }, AREA, true);
    const b = planScenery({ center: 0.5001, span: 0.1 }, AREA, true);
    expect(a.far).toBe(0);
    expect(a.near).toBe(0);
    expect(a.mid).toBe(0);
    expect(a.fore).toBe(0);
    expect(a.scroll % REDUCED_STEP).toBe(0);
    expect(b.scroll).toBe(a.scroll);
  });

  it('the dither is world-fixed: the same world column gives the same speck after a scroll', () => {
    const s0 = ditherSpecks(1000, AREA, 10);
    const s1 = ditherSpecks(1000 + SCENERY_PX * 6, AREA, 10);
    expect(s1[0]!.y).toBe(s0[1]!.y);
    expect(s1[0]!.x).toBeCloseTo(s0[1]!.x - SCENERY_PX * 6, 9);
  });

  it('AC-FE-13 e: scenery reads only the camera view', () => {
    expect(scenerySource.replace(/\/\/[^\n]*/g, '')).not.toMatch(/snapshot|positions|engine/);
  });
});

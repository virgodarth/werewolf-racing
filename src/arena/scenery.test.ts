import { describe, expect, it } from 'vitest';
import { ditherSpecks, finishLook, TrackScroll, PARALLAX_FAR, PARALLAX_FORE, PARALLAX_MID, PARALLAX_NEAR, planScenery, REDUCED_STEP, SCENERY_PX, SCENERY_TEXTURE_BYTES } from './scenery';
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

  it('WI-20261211-01 AC-FE-02 e (A-335): the fence is world-anchored at parallax 1.0, stepped with the track under reduced motion', () => {
    const t = new TrackScroll();
    const a = planScenery({ center: 0.5, span: 0.1 }, AREA, false, t.at({ center: 0.5, span: 0.1 }, AREA.w));
    expect(a.fence).toBeCloseTo(-a.scroll, 9);
    const b = planScenery({ center: 0.5, span: 0.15 }, AREA, false, t.at({ center: 0.5, span: 0.15 }, AREA.w));
    expect(b.fence).toBe(a.fence); // world-fixed through a span ease
    const r = planScenery({ center: 0.5, span: 0.1 }, AREA, true, 1000);
    expect(r.fence).toBe(-r.scroll);
    expect(r.scroll % REDUCED_STEP).toBe(0);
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

  it('RV-FE-S2-04: a span change moves no layer or speck; the ground moves with the runners while the camera travels', () => {
    const t = new TrackScroll();
    const a = planScenery({ center: 0.5, span: 0.05 }, AREA, false, t.at({ center: 0.5, span: 0.05 }, AREA.w));
    const b = planScenery({ center: 0.5, span: 0.15 }, AREA, false, t.at({ center: 0.5, span: 0.15 }, AREA.w));
    expect(b.scroll).toBe(a.scroll);
    expect([b.far, b.mid, b.near, b.fore]).toEqual([a.far, a.mid, a.near, a.fore]);
    expect(ditherSpecks(b.scroll, AREA, 10)).toEqual(ditherSpecks(a.scroll, AREA, 10));
    // the ground moves d × W / span, as a runner at a fixed track position does on screen
    const c = t.at({ center: 0.51, span: 0.15 }, AREA.w);
    expect(c - b.scroll).toBeCloseTo((0.01 * AREA.w) / 0.15, 6);
    // a jump wider than the view (a new race, the Verification still) starts afresh at the world x of the left edge
    expect(t.at({ center: 1, span: 0.1 }, AREA.w)).toBeCloseTo(((1 - 0.04) * AREA.w) / 0.1, 6);
    t.reset();
    expect(t.at({ center: 0.2, span: 0.05 }, AREA.w)).toBeCloseTo(((0.2 - 0.02) * AREA.w) / 0.05, 6);
    // reduced motion still steps whatever scroll it is given
    expect(planScenery({ center: 0.5, span: 0.1 }, AREA, true, 1000).scroll % REDUCED_STEP).toBe(0);
  });

  it('WI-20261227-01 AC-FE-01, Q-263: the ground moves with the markers while the leader goes from 65% to 40%', () => {
    const t = new TrackScroll();
    const marker = (v: { center: number; span: number; at: number }) => planScenery(v, AREA, false, 0).markers.find((m) => m.pct === 90)!.x;
    let v = { center: 0.88, span: 0.1, at: 0.65 };
    let scroll = t.at(v, AREA.w);
    expect(scroll).toBeCloseTo(((0.88 - 0.065) * AREA.w) / 0.1, 6);
    for (let i = 0; i < 10; i++) {
      const next = { center: v.center + 0.002, span: 0.1, at: v.at - 0.025 };
      const s = t.at(next, AREA.w);
      expect(s - scroll).toBeCloseTo(marker(v) - marker(next), 6);
      [v, scroll] = [next, s];
    }
  });

  it('RV-FE-S5-02, RV-UX-SB-04: the race draws the checkered line; Verification a signal line, or none when every place is random', () => {
    expect(finishLook(false, undefined)).toBe('checker');
    expect(finishLook(true, [{ method: 'finish' }, { method: 'timeout' }])).toBe('signal');
    expect(finishLook(true, [{ method: 'timeout' }, { method: 'timeout' }, { method: 'timeout' }])).toBe('none');
  });
});

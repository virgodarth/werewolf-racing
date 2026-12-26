// WI-20261224-01 AC-FE-06 (FR-317, NFR-172, requirements §4d): the sky passes of all seven clocks.
import { describe, expect, it } from 'vitest';
import { FW_KEEP_OUT, lionAt } from './market';
import { passAt, passItems, passMs, passStarts, PASS_W } from './passes';

const TABLE: Record<number, number[]> = {
  30: [0],
  60: [18],
  90: [18, 58],
  120: [18, 38, 58],
  180: [18, 58, 98, 138],
  300: [18, 58, 98, 138, 178, 218],
  600: Array.from({ length: 13 }, (_, i) => 18 + 40 * i),
};
const CLOCKS = Object.keys(TABLE).map(Number);

describe('sky passes (AC-FE-06)', () => {
  it('start exactly at the times of §4d; dragon, lanterns and kites in turn; the 30 s dragon flies from 0 to 8 s', () => {
    for (const c of CLOCKS) {
      expect(passStarts(c).map((p) => p.atMs / 1000), `${c} s`).toEqual(TABLE[c]);
      expect(passStarts(c).map((p) => p.kind)).toEqual(TABLE[c]!.map((_, i) => ['dragon', 'skyLanterns', 'kites'][i % 3]));
    }
    expect(passMs(30)).toBe(8000);
    expect(passAt(0, 30, false)).toMatchObject({ kind: 'dragon', x: -290 });
    expect(passAt(7999, 30, false)!.x).toBeGreaterThan(1279);
    expect(passAt(8000, 30, false)).toBeNull();
  });

  it('none shares a moment with the lion dance, or runs once the panel is due', () => {
    for (const c of CLOCKS)
      for (let ms = 0; ms <= c * 1000; ms += 50) {
        if (!passAt(ms, c, false)) continue;
        expect(lionAt(ms, c, false)?.x ?? 1280, `${c} s at ${ms}`).toBeGreaterThanOrEqual(1280); // its last moment is off screen
        expect(ms).toBeLessThan(900 * c - 10_000);
      }
  });

  it('cross from fully off the left edge to fully off the right at a steady speed; the dragon`s wave has 8 frames', () => {
    for (const { atMs, kind } of passStarts(180)) {
      expect(passAt(atMs, 180, false)!.x).toBe(-PASS_W[kind]);
      const step = passAt(atMs + 1000, 180, false)!.x - passAt(atMs, 180, false)!.x;
      for (let s = 1; s < 9; s++) expect(passAt(atMs + (s + 1) * 1000, 180, false)!.x - passAt(atMs + s * 1000, 180, false)!.x).toBeCloseTo(step, 6);
      for (const [ms, side] of [[0, 'left'], [9999.99, 'right']] as const)
        for (const i of passItems(passAt(atMs + ms, 180, false)!, ms)) {
          const half = kind === 'dragon' ? 0 : kind === 'kites' ? 32 : 18;
          if (side === 'left') expect(i.x + (kind === 'dragon' ? 290 : half)).toBeLessThanOrEqual(0.01);
          else expect(i.x - half).toBeGreaterThanOrEqual(1279.9);
        }
    }
    expect(new Set(Array.from({ length: 40 }, (_, i) => passAt(18_000 + i * 60, 60, false)!.frame))).toEqual(new Set([0, 1, 2, 3, 4, 5, 6, 7]));
  });

  it('the same place on 1,000 calls', () => {
    const one = passAt(23_456, 60, false);
    for (let i = 0; i < 1000; i++) expect(passAt(23_456, 60, false)).toEqual(one);
  });

  it('under still the dragon stands for the whole race, 8 px clear of the panel and Top 10', () => {
    const p = passAt(0, 600, true)!;
    for (const c of CLOCKS) for (const ms of [0, 9000, c * 1000]) expect(passAt(ms, c, true)).toEqual(p);
    // UX-02: it leaves the sky to the finale
    for (const c of CLOCKS) expect(passAt(c * 900, c, true, true)).toBeNull();
    for (const k of FW_KEEP_OUT) expect(p.x + PASS_W.dragon + 8 <= k.x0 || p.x - 8 >= k.x1).toBe(true);
  });

  it('lanterns: 12 in two sizes at y 60 to 100; kites: 4, 98 px apart at y 66 and 71', () => {
    const at = (kind: 'skyLanterns' | 'kites', ms: number) => passItems({ kind, x: 0, frame: 0 }, ms);
    for (let ms = 0; ms < 3000; ms += 100) for (const l of at('skyLanterns', ms)) expect(l.y >= 60 && l.y <= 100).toBe(true);
    expect(at('skyLanterns', 0)).toHaveLength(12);
    expect(new Set(at('skyLanterns', 0).map((l) => l.frame)).size).toBe(2);
    expect(at('kites', 0).map((q) => [q.x, q.y, q.frame])).toEqual([[32, 66, 0], [130, 71, 1], [228, 66, 2], [326, 71, 3]]);
  });
});

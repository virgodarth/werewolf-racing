// WI-20261223-02 night parts on a recording graphics stub. Each part's tests use the New Year entry with every part
// forced on (Brief §5 "Unit tests"), so they pass whatever the gates ship.
import { describe, expect, it } from 'vitest';
import type Phaser from 'phaser';
import { hex } from '../styles/scene';
import { NIGHT_PART_KEYS, SEASONS, themeById, type NightParts, type Season, type Theme } from '../styles/themes';
import { ARCH_KEEP, BURST_BOTTOM, BURST_TOP, bursts, MIST_BOTTOM, MIST_TOP, MOON } from './decor-night';
import nightSource from './decor-night.ts?raw';
import { settingAt } from './journey';
import { drawScenery, TRACK_END, TRACK_TOP } from './scenery-draw';
import { screenX } from './camera';

interface Fill {
  c: number;
  a: number;
  x: number;
  y: number;
  w: number;
  h: number;
  circle?: boolean;
}
function recorder() {
  const fills: Fill[] = [];
  let c = 0;
  let a = 1;
  const g = {
    clear: () => ((fills.length = 0), g),
    fillStyle: (colour: number, alpha = 1) => ((c = colour), (a = alpha), g),
    fillRect: (x: number, y: number, w: number, h: number) => (fills.push({ c, a, x, y, w, h }), g),
    fillCircle: (x: number, y: number, r: number) => (fills.push({ c, a, x: x - r, y: y - r, w: r * 2, h: r * 2, circle: true }), g),
  };
  return { g: g as unknown as Phaser.GameObjects.Graphics, fills };
}
const SHIPPED = themeById('newyear')!;
const ALL_ON: NightParts = { ...SHIPPED.nightParts, ...Object.fromEntries(NIGHT_PART_KEYS.map((k) => [k, true])), fireworksSparse: false, greeting: true };
const forced = (parts: Partial<NightParts> = {}): Theme => ({ ...SHIPPED, nightParts: { ...ALL_ON, ...parts } });
const N = SHIPPED.decorColors!.night!;
const draw = (t: Theme, center: number, phaseMs = 0, reduced = true, season: Season | null = SEASONS[0]!) => {
  const { g, fills } = recorder();
  drawScenery(g, { center, span: 0.05 }, reduced, 0, 'checker', phaseMs, false, t, season);
  return fills.slice();
};
const of = (fills: Fill[], colour: string) => fills.filter((f) => f.c === hex(colour));
const CENTERS = [0.1, 0.3, 0.45, 0.7, 0.9, 0.99];
const sweep = (fn: (center: number, phase: number) => void) => {
  for (let c = 0.005; c < 1; c += 0.0125) for (const ph of [0, 250, 700, 1400, 2600, 3900]) fn(c, ph);
};

describe('sky, fireworks, mist (AC-FE-04, FR-223, FR-229)', () => {
  it('AC-FE-04: indigo bands and the moon at (236, 76) in every setting; the moon stays with fireworks off', () => {
    for (const t of [forced(), forced({ fireworks: false })]) {
      for (const c of CENTERS) {
        const fills = draw(t, c);
        for (const band of ['#0B0E2A', '#10143A', '#171C4A']) expect(of(fills, band).some((f) => f.w === 1280), `${c} ${band}`).toBe(true);
        const moon = of(fills, N.moon).filter((f) => f.circle && f.a === 1);
        expect(moon.map((f) => [f.x + f.w / 2, f.y + f.h / 2, f.w / 2]), `${c}`).toEqual([[MOON.x, MOON.y, MOON.r]]);
      }
    }
  });

  it('AC-FE-04: bursts stay in the sky band (y - r ≥ 50, y + r ≤ 131), at most 1 / 2 / 2 / 2 / 6 in view in S1 to S5, at most 3 with cut step 1', () => {
    const MAX = [1, 2, 2, 2, 6];
    const seen = [0, 0, 0, 0, 0];
    sweep((center, ph) => {
      for (const reduced of [false, true]) {
        const view = { center, span: 0.05 };
        const b = bursts(view, ph, reduced, false);
        const s = settingAt(center);
        expect(b.length, `S${s + 1} at ${center}`).toBeLessThanOrEqual(MAX[s]!);
        seen[s] = Math.max(seen[s]!, b.length);
        expect(bursts(view, ph, reduced, true).length).toBeLessThanOrEqual(3);
        for (const x of b) {
          expect(x.y - x.r).toBeGreaterThanOrEqual(BURST_TOP);
          expect(x.y + x.r).toBeLessThanOrEqual(BURST_BOTTOM);
          expect(x.r).toBeGreaterThanOrEqual(14);
          expect(x.r).toBeLessThanOrEqual(24);
        }
      }
    });
    // the caps are reached (S5 shows 5 under reduced motion, where the far layer stands still), so the pattern is not empty
    expect(seen.slice(0, 4)).toEqual(MAX.slice(0, 4));
    expect(seen[4]).toBeGreaterThanOrEqual(5);
  });

  it('AC-FE-04: cut step 1 keeps a subset of the full pattern (even cells)', () => {
    sweep((center, ph) => {
      const key = (x: { x: number; y: number }) => `${x.x}|${x.y}`;
      const all = new Set(bursts({ center, span: 0.05 }, ph, true, false).map(key));
      for (const x of bursts({ center, span: 0.05 }, ph, true, true)) expect(all.has(key(x))).toBe(true);
    });
  });

  it('AC-FE-04: no burst centre within r + 8 px of an arch board', () => {
    for (let c = 0.9; c <= 1.05; c += 0.002) {
      const view = { center: c, span: 0.05 };
      for (const at of [0, 1]) {
        const ax = screenX(at, view, 0, 1280);
        for (const b of bursts(view, 0, true, false)) {
          const dx = Math.max(ax - ARCH_KEEP.half - b.x, 0, b.x - ax - ARCH_KEEP.half);
          const dy = Math.max(ARCH_KEEP.top - b.y, 0, b.y - ARCH_KEEP.bottom);
          expect(Math.hypot(dx, dy)).toBeGreaterThanOrEqual(b.r + 8);
        }
      }
    }
  });

  it('AC-FE-04: the same inputs give the same output; no Math.random, clock or performance.now in decor-night.ts', () => {
    sweep((center, ph) => expect(bursts({ center, span: 0.08 }, ph, false, false)).toEqual(bursts({ center, span: 0.08 }, ph, false, false)));
    expect(draw(forced(), 0.95, 1234, false)).toEqual(draw(forced(), 0.95, 1234, false));
    expect(nightSource).not.toMatch(/Math\.random|\bDate\b|performance\.now/);
  });

  it('AC-FE-04: reduced motion draws every shown burst fully open in place: two phases give the same frame', () => {
    sweep((center, ph) => {
      const b = bursts({ center, span: 0.05 }, ph, true, false);
      expect(b.every((x) => x.stage === 'open')).toBe(true);
      expect(b).toEqual(bursts({ center, span: 0.05 }, ph + 1000, true, false));
    });
    for (const c of CENTERS) expect(draw(forced(), c, 0, true)).toEqual(draw(forced(), c, 1000, true));
    // without reduced motion bursts ring, open and fade
    const stages = new Set<string>();
    sweep((center, ph) => bursts({ center, span: 0.05 }, ph, false, false).forEach((x) => stages.add(x.stage)));
    expect([...stages].sort()).toEqual(['fade', 'open', 'ring']);
  });

  it('AC-FE-04: the fireworks switch alone removes the bursts', () => {
    const on = draw(forced(), 0.95);
    const off = draw(forced({ fireworks: false }), 0.95);
    expect(on.length - off.length).toBeGreaterThan(30);
    expect(of(off, '#EBA94A').length + of(off, '#E6E9F5').length).toBe(0);
  });

  it('AC-FE-04: mist only between y 232 and 248, never in the track rows; translucent, ≤ 26% (30% in S3)', () => {
    for (const c of CENTERS) {
      const mist = of(draw(forced(), c), N.mist);
      expect(mist.length, `${c}`).toBe(2);
      for (const f of mist) {
        expect(f.y).toBeGreaterThanOrEqual(MIST_TOP);
        expect(f.y + f.h).toBeLessThanOrEqual(MIST_BOTTOM);
        expect(f.y + f.h).toBeLessThanOrEqual(TRACK_TOP);
      }
      const core = 1 - mist.reduce((p, f) => p * (1 - f.a), 1);
      expect(core).toBeLessThanOrEqual(c === 0.45 ? 0.3 : 0.26);
      expect(of(draw(forced({ mist: false }), c), N.mist)).toEqual([]);
    }
    expect(TRACK_END).toBeGreaterThan(TRACK_TOP);
  });
});

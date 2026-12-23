// WI-20261223-02 night parts on a recording graphics stub. Each part's tests use the New Year entry with every part
// forced on (Brief §5 "Unit tests"), so they pass whatever the gates ship.
import { describe, expect, it } from 'vitest';
import type Phaser from 'phaser';
import { hex } from '../styles/scene';
import { NIGHT_PART_KEYS, SEASONS, themeById, type NightParts, type Season, type Theme } from '../styles/themes';
import { ARCH_KEEP, BURST_BOTTOM, BURST_TOP, bursts, MIST_BOTTOM, MIST_TOP, MOON, propKind } from './decor-night';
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
const draw = (t: Theme, center: number, phaseMs = 0, reduced = true, season: Season | null = SEASONS[0]!, travel = 0) => {
  const { g, fills } = recorder();
  drawScenery(g, { center, span: 0.05 }, reduced, travel, 'checker', phaseMs, false, t, season);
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

const fkey = (f: Fill) => `${f.c}|${f.a}|${f.x.toFixed(2)}|${f.y.toFixed(2)}|${f.w.toFixed(2)}|${f.h.toFixed(2)}`;
/**
 * The fills a part adds: `on` with `off`'s fills taken out in order. Throws unless `off` is `on` with some fills removed
 * and nothing else changed (AC-FE-07: a switch off leaves every other call as it was).
 */
function partFills(on: Fill[], off: Fill[]): Fill[] {
  const out: Fill[] = [];
  let j = 0;
  for (const f of on) {
    if (j < off.length && fkey(off[j]!) === fkey(f)) j++;
    else out.push(f);
  }
  if (j !== off.length) throw new Error(`switch-off changed other calls at ${j}: ${fkey(off[j]!)}`);
  return out;
}
/** Settings by course share: S1 to S5 centres, away from the blends. */
const IN_SETTING = [[0.03, 0.08, 0.13], [0.23, 0.28, 0.33], [0.43, 0.46, 0.53], [0.63, 0.68, 0.73], [0.83, 0.88, 0.93]];
const TRAVELS = [0, 137, 411, 977, 1555, 2333, 3001];
/** The road parts drawn in each setting, design spec course table (FR-225; lanterns and blossoms also on the fence and curb everywhere). */
const ROAD: Record<string, number[]> = { lanterns: [0, 4], marketStalls: [0], blossoms: [0, 2, 4], koiPond: [2], pines: [1, 3], braziers: [1], wishTree: [1], drumStage: [3], mortarCrates: [3, 4] };
const EVERYWHERE = new Set(['lanterns', 'blossoms']); // fence ties and the foreground pots

describe('road props (AC-FE-05, FR-225, FR-227, FR-229)', () => {
  const partIn = (k: keyof NightParts, s: number, phase = 0) =>
    IN_SETTING[s]!.flatMap((c) => TRAVELS.flatMap((tr) => partFills(draw(forced(), c, phase, false, SEASONS[0]!, tr), draw(forced({ [k]: false }), c, phase, false, SEASONS[0]!, tr))));
  const behindFence = (f: Fill) => f.y + f.h <= TRACK_TOP + 1e-6;

  for (const [k, settings] of Object.entries(ROAD)) {
    it(`AC-FE-05: ${k} stands in ${settings.map((s) => `S${s + 1}`).join(', ')} only, never in the track rows; tops at y ≥ 192 except lantern strings`, () => {
      for (let s = 0; s < 5; s++) {
        const fills = partIn(k as keyof NightParts, s);
        const road = fills.filter(behindFence);
        if (settings.includes(s)) expect(road.length, `${k} in S${s + 1}`).toBeGreaterThan(0);
        else if (!EVERYWHERE.has(k)) expect(fills, `${k} not in S${s + 1}`).toEqual([]);
        for (const f of fills) expect(behindFence(f) || f.y >= TRACK_END, `${k} S${s + 1} ${fkey(f)} outside the track rows`).toBe(true);
        if (k !== 'lanterns') for (const f of road) expect(f.y, `${k} S${s + 1} top`).toBeGreaterThanOrEqual(192);
      }
    });
  }

  it('AC-FE-05: one prop per 240 px cell at offset 180, its kind from a hash of the cell over the setting list', () => {
    const LISTS = [['stall', 'dao'], ['brazier', 'pine', 'wishTree'], ['mai'], ['drum', 'crates', 'pine'], ['mai', 'dao', 'crates']];
    for (let s = 0; s < 5; s++) {
      const kinds = new Set(Array.from({ length: 60 }, (_, k) => propKind(s, k)));
      expect([...kinds].sort(), `S${s + 1}`).toEqual([...LISTS[s]!].sort());
      for (let k = -5; k < 60; k++) expect(propKind(s, k)).toBe(propKind(s, k));
    }
  });

  it('AC-FE-05: the koi pond with its bridge once per 1,280 px of the tall-prop layer', () => {
    const fills = partIn('koiPond', 2).filter((f) => f.c === hex(N.pond));
    expect(fills.length).toBeGreaterThan(0);
    for (const c of [0.43, 0.46]) {
      const one = partFills(draw(forced(), c, 0, true), draw(forced({ koiPond: false }), c, 0, true));
      const xs = one.filter((f) => f.c === hex(N.pond)).map((f) => f.x + f.w / 2);
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(1); // one pond in view
    }
  });

  it('AC-FE-05: the same calls at two phases (props hold no clock); nothing reacts to runners or input', () => {
    // the shipped ambient details move with the phase, so each road part's own calls are compared
    for (const k of Object.keys(ROAD) as (keyof NightParts)[]) {
      for (let s = 0; s < 5; s++) expect(partIn(k, s, 0), `${k} S${s + 1}`).toEqual(partIn(k, s, 2345));
    }
    expect(nightSource).not.toMatch(/from '[^']*engine|addEventListener|pointer|keydown|snapshot\(/);
  });
});

describe('finish (AC-FE-06, FR-224 arch dressing, FR-225, FR-226)', () => {
  const VIEW = 0.99;
  const ax = screenX(1, { center: VIEW, span: 0.05 }, 0, 1280);
  const part = (k: keyof NightParts, base: Partial<NightParts> = {}, season: Season | null = SEASONS[0]!) =>
    partFills(draw(forced(base), VIEW, 0, true, season), draw(forced({ ...base, [k]: false }), VIEW, 0, true, season));
  const span = (fills: Fill[]) => ({ x0: Math.min(...fills.map((f) => f.x)), x1: Math.max(...fills.map((f) => f.x + f.w)), y0: Math.min(...fills.map((f) => f.y)), y1: Math.max(...fills.map((f) => f.y + f.h)) });

  it('AC-FE-06: the cổng chào (provisional greeting switch): crimson pillars at arch x ± 43, a crimson-deep board edged in gold, two lanterns', () => {
    const f = part('greeting');
    const pillars = f.filter((x) => x.c === hex(N.crimson) && x.h >= 150);
    expect(pillars.map((p) => p.x + p.w / 2 - ax).sort((a, b) => a - b)).toEqual([-43, 43]);
    const board = f.filter((x) => x.c === hex(N.crimsonDeep));
    expect(span(board).x1 - span(board).x0).toBeCloseTo(108, 0);
    expect(f.some((x) => x.c === hex(N.gold) && Math.abs(x.y - 66.67) < 0.5 && x.w >= 110)).toBe(true);
    for (const p of pillars) expect(p.y + p.h).toBeLessThanOrEqual(TRACK_TOP);
  });

  it('AC-FE-06: the clocktower at arch x + 125; its box clears the greeting chip (arch x + 56.2) by ≥ 50 px', () => {
    const f = part('clocktower', { midnightClock: false }); // A-666: with the tower off the dial moves to its post
    const b = span(f);
    expect((b.x0 + b.x1) / 2 - ax).toBeCloseTo(125, 0);
    expect(b.x0 - (ax + 56.2)).toBeGreaterThanOrEqual(50);
    expect(b.y1).toBeLessThanOrEqual(TRACK_TOP);
  });

  const dial = (f: Fill[]) => f.filter((x) => x.circle && x.c === hex(N.paper));
  it('AC-FE-06: the midnight dial with both hands on 12 and no digits; the year sign from the season row', () => {
    const f = part('midnightClock');
    const [d] = dial(f);
    expect(d).toBeDefined();
    const cx = d!.x + d!.w / 2;
    const cy = d!.y + d!.h / 2;
    expect(cx - ax).toBeCloseTo(125, 0);
    const hands = f.filter((x) => x.c === hex(N.ink) && x.h >= 6 && Math.abs(x.x + x.w / 2 - cx) < 0.01);
    expect(hands).toHaveLength(2);
    for (const h of hands) expect(h.y + h.h).toBeLessThanOrEqual(cy + 0.01); // both point up, to 12
    const sign = f.filter((x) => x.c === hex(N.crimsonDeep) && x.w === 34 && x.h === 12);
    expect(sign).toHaveLength(1);
    expect(f.filter((x) => x.c === hex(N.paper) && !x.circle && x.y >= sign[0]!.y && x.y + x.h <= sign[0]!.y + 12).length).toBeGreaterThan(8); // "2027" in pixel glyphs
    const none = part('midnightClock', {}, null);
    expect(none.filter((x) => x.c === hex(N.crimsonDeep) && x.w === 34)).toEqual([]);
    expect(dial(none)).toHaveLength(1); // the clock stays without a season row
  });

  it('AC-FE-06: the champagne table at arch x + 76, bottles clear of the right pillar (+ 46)', () => {
    const f = part('midnightClock');
    const table = f.filter((x) => x.c === hex(N.crimson) && x.w === 32);
    expect(table.map((t) => t.x + 16 - ax)).toEqual([76]);
    const bottles = f.filter((x) => x.c === hex(N.jadeDeep));
    expect(span(bottles).x0 - ax).toBeGreaterThanOrEqual(52);
    expect(span(bottles).x1 - ax).toBeLessThanOrEqual(102);
  });

  it('AC-FE-06: with the clocktower off the dial stands on a post beside the champagne, top at y 192', () => {
    const f = part('midnightClock', { clocktower: false });
    const [d] = dial(f);
    expect(d!.y - 2).toBeCloseTo(192, 5); // the gold ring's top
    expect(d!.x + d!.w / 2 - ax).toBeGreaterThan(102);
    expect(f.some((x) => x.w === 2 && x.c === hex(N.wood) && x.y + x.h >= 247)).toBe(true);
  });

  it('AC-FE-06: the Goat at arch x - 173 from the season row, absent with none', () => {
    const f = part('goat');
    const b = span(f);
    expect(b.x0 - ax).toBeCloseTo(-173, 0);
    expect(b.x1 - b.x0).toBeLessThanOrEqual(26);
    expect(b.y1 - b.y0).toBeLessThanOrEqual(26);
    expect(part('goat', {}, null)).toEqual([]);
  });

  it('AC-FE-06: no brand text: the draw code writes no text at all (A-698)', () => {
    expect(nightSource).not.toMatch(/\.text\(|fillText|add\.text/);
  });
});

describe('switches and cut order (AC-FE-07, FR-222, FR-227, A-704)', () => {
  const VIEWS7 = [0.03, 0.1, 0.23, 0.3, 0.41, 0.46, 0.5, 0.63, 0.7, 0.83, 0.9, 0.97, 0.99];
  it('AC-FE-07: each of the 14 switches turned off alone leaves every other part\'s draw calls unchanged', () => {
    for (const k of NIGHT_PART_KEYS) {
      // A-666: the clocktower off moves the midnight dial to its post, so the tower is checked with the clock part off
      const base: Partial<NightParts> = k === 'clocktower' ? { midnightClock: false } : {};
      const none = Object.fromEntries(NIGHT_PART_KEYS.map((j) => [j, false])) as Partial<NightParts>;
      let removed = 0;
      for (const c of VIEWS7) {
        for (const [reduced, tr, ph] of [[true, 0, 0], [false, 977, 700]] as const) {
          const at = (p: Partial<NightParts>) => draw(forced(p), c, ph, reduced, SEASONS[0]!, tr);
          const mine = partFills(at(base), at({ ...base, [k]: false })); // throws if any other call changed
          // the same calls as the part draws alone, so its drawing depends on no other switch and no other on it
          // A-666: the dial stands on the tower when it is on, so the clock part alone is drawn with the tower on
          const rest = k === 'midnightClock' ? { ...none, clocktower: true } : none;
          const alone = partFills(at({ ...rest, [k]: true }), at(rest));
          expect(mine.map(fkey), `${k} at ${c}`).toEqual(alone.map(fkey));
          removed += mine.length;
        }
      }
      expect(removed, `${k} draws something`).toBeGreaterThan(0);
    }
  });

  it('AC-FE-07: with the clock part on, the clocktower off changes only the tower and the dial\'s place (A-666)', () => {
    const on = draw(forced(), 0.99);
    const off = draw(forced({ clocktower: false }), 0.99);
    const offOnly = draw(forced({ clocktower: false, midnightClock: false }), 0.99);
    expect(() => partFills(off, offOnly)).not.toThrow();
    expect(() => partFills(on, draw(forced({ midnightClock: false }), 0.99))).not.toThrow();
  });

  it('AC-FE-07: cut step 1 sets fireworksSparse: the bursts thin to even cells and nothing else changes', () => {
    for (const c of VIEWS7) {
      const full = draw(forced(), c, 0, true);
      const sparse = draw(forced({ fireworksSparse: true }), c, 0, true);
      expect(() => partFills(full, sparse)).not.toThrow();
    }
  });
});

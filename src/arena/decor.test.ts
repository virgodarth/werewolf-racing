// WI-20261222-01 AC-FE-05, AC-FE-06, AC-FE-15 on a recording graphics stub: what each landscape part draws, where,
// whether it holds still, and that each part falls back to Normal alone through the theme entry.
import { describe, expect, it } from 'vitest';
import type Phaser from 'phaser';
import { hex, SCENE } from '../styles/scene';
import { themeById, type DecorSwitches, type Theme } from '../styles/themes';
import { dressArch, drawLights, drawStars, drawTrees, flakes } from './decor';
import decorSource from './decor.ts?raw';
import { AREA, BAND_Y, drawScenery, FENCE_TOP, SKY_END, TRACK_TOP, W } from './scenery-draw';
import { planScenery } from './scenery';

interface Fill {
  c: number;
  x: number;
  y: number;
  w: number;
  h: number;
}
function recorder() {
  const fills: Fill[] = [];
  let c = 0;
  const g = {
    clear: () => ((fills.length = 0), g),
    fillStyle: (colour: number) => ((c = colour), g),
    fillRect: (x: number, y: number, w: number, h: number) => (fills.push({ c, x, y, w, h }), g),
    fillCircle: (x: number, y: number, r: number) => (fills.push({ c, x: x - r, y: y - r, w: r * 2, h: r * 2 }), g),
  };
  return { g: g as unknown as Phaser.GameObjects.Graphics, fills };
}
const NORMAL = themeById('normal')!;
const SHIPPED = themeById('christmas')!;
/** Night sky bands for a forced-on entry when the shipped one has fallen back to Normal's sky (AC-FE-05 sky clause). */
const NIGHT: readonly [string, string, string] = ['#0A0F2C', '#101838', '#172045'];
const ALL_ON: DecorSwitches = { snowCaps: true, stars: true, trees: true, lights: true, arch: true, snow: true };
/** Christmas with every switch forced on, so a part switched off later (FAQ Q-13) leaves these tests passing. */
const FORCED: Theme = {
  ...SHIPPED,
  decor: ALL_ON,
  palettes: SHIPPED.palettes.map((p, i) => (SHIPPED.decor.stars ? p : { ...p, sky: NIGHT })) as unknown as Theme['palettes'],
};
const CENTER = [0.1, 0.3, 0.45, 0.7, 0.9];
const VIEWS = [...CENTER, 0.5, 0.99];
const draw = (t: Theme, center: number, phaseMs = 0, reduced = true) => {
  const { g, fills } = recorder();
  drawScenery(g, { center, span: 0.05 }, reduced, 0, 'checker', phaseMs, false, t);
  return fills.slice();
};
const D = FORCED.decorColors!;
const of = (fills: Fill[], colour: string) => fills.filter((f) => f.c === hex(colour));
const lum = (c: string) => {
  const l = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const n = hex(c);
  return 0.2126 * l((n >> 16) & 255) + 0.7152 * l((n >> 8) & 255) + 0.0722 * l(n & 255);
};
const key = (f: Fill) => `${f.c}|${f.x.toFixed(2)}|${f.y.toFixed(2)}|${f.w.toFixed(2)}|${f.h.toFixed(2)}`;
/** Multiset difference a - b by key; throws if b holds a fill a lacks. */
function minus(a: Fill[], b: Fill[]): string[] {
  const m = new Map<string, number>();
  for (const f of a) m.set(key(f), (m.get(key(f)) ?? 0) + 1);
  for (const f of b) {
    const n = m.get(key(f)) ?? 0;
    if (n === 0) throw new Error(`not in a: ${key(f)}`);
    m.set(key(f), n - 1);
  }
  return [...m].flatMap(([k, n]) => Array<string>(n).fill(k)).sort();
}
const sorted = (fills: Fill[]) => fills.map(key).sort();
const GEO = { w: W, skyTop: AREA.y0, skyEnd: SKY_END, fenceTop: FENCE_TOP, trackTop: TRACK_TOP, bottom: BAND_Y };

describe('snowy night settings (AC-FE-05)', () => {
  it('AC-FE-05: each of S1 to S5 draws from the theme palette; caps on hills, roofs, trees and the fence; stars in the sky band only', () => {
    CENTER.forEach((c, s) => {
      const fills = draw(FORCED, c);
      const P = FORCED.palettes[s]!;
      for (const k of [P.far[0], P.ground[0], P.fence]) expect(of(fills, k).length, `S${s + 1} ${k}`).toBeGreaterThan(0);
      const caps = of(fills, D.snow);
      expect(caps.filter((f) => f.y < SKY_END).length, `S${s + 1} hill and roof caps`).toBeGreaterThan(5);
      expect(caps.some((f) => f.y >= TRACK_TOP - SCENE_PX * 4 && f.y < TRACK_TOP), `S${s + 1} fence caps`).toBe(true);
      const stars = of(fills, D.star);
      expect(stars.length, `S${s + 1} stars`).toBeGreaterThan(10);
      for (const f of stars) expect(f.y >= AREA.y0 && f.y + f.h <= SKY_END, `star at ${f.x},${f.y} ${f.w}x${f.h}`).toBe(true);
    });
    // roofs (S1 houses) and trees (S1 banyan, S3 tree): caps above the strip's top
    expect(of(draw(FORCED, 0.1), D.snow).some((f) => f.y > SKY_END && f.y < FENCE_TOP)).toBe(true);
  });

  it('AC-FE-05: the same star and cap rectangles at two phases 5 s apart, with and without reduced motion', () => {
    const still: Theme = { ...FORCED, decor: { ...ALL_ON, snow: false } };
    for (const c of VIEWS) {
      for (const reduced of [true, false]) {
        const a = draw(still, c, 0, reduced);
        const b = draw(still, c, 5000, reduced);
        expect(sorted([...of(b, D.star), ...of(b, D.snow)])).toEqual(sorted([...of(a, D.star), ...of(a, D.snow)]));
      }
    }
  });

  it('AC-FE-05: under Normal no cap, star, tree, light or arch dressing is drawn', () => {
    for (const c of VIEWS) {
      const cs = new Set(draw(NORMAL, c).map((f) => f.c));
      // a decoration colour Normal's own drawing also uses (white) is left out: it proves nothing either way
      for (const k of [D.snow, D.star, D.tree, D.trunk, D.garland, D.bow, ...D.lights].filter((x) => !SCENE_NORMAL.has(hex(x)))) expect(cs.has(hex(k)), `${c} ${k}`).toBe(false);
    }
  });

  it('AC-FE-05 sky clause (A-567): every sky band the shipped Christmas entry defines has luminance ≤ 0.05, or equals Normal when fallen back', () => {
    SHIPPED.palettes.forEach((p, i) => {
      if (SHIPPED.decor.stars) for (const b of p.sky) expect(lum(b), `S${i + 1} ${b}`).toBeLessThanOrEqual(0.05);
      else expect(p.sky).toEqual(NORMAL.palettes[i]!.sky);
    });
  });
});

describe('trees, lights, arch (AC-FE-06)', () => {
  it('AC-FE-06: trees and lights along the far side and the fence in every setting; trees between the S5 lantern poles; S5 lanterns stay', () => {
    CENTER.forEach((c, s) => {
      const fills = draw(FORCED, c);
      const trees = of(fills, D.tree);
      expect(trees.length, `S${s + 1} trees`).toBeGreaterThan(0);
      for (const f of trees) expect(f.y + f.h <= FENCE_TOP + 0.01 && f.y > SKY_END - 40, `tree at ${f.y}`).toBe(true);
      const lights = fills.filter((f) => D.lights.map(hex).includes(f.c) && f.y >= TRACK_TOP - SCENE_PX * 3 && f.y < TRACK_TOP);
      expect(lights.length, `S${s + 1} lights`).toBeGreaterThan(50);
    });
    const s5 = draw(FORCED, 0.9);
    const [pole, red, orange] = FORCED.palettes[4]!.props;
    expect(of(s5, red!).length).toBeGreaterThan(0);
    expect(of(s5, orange!).length).toBeGreaterThan(0);
    const poles = of(s5, pole!).filter((f) => f.h > 100).map((f) => f.x).sort((a, b) => a - b);
    const trees = [...new Set(of(s5, D.trunk).map((f) => f.x + SCENE_PX))];
    const between = trees.filter((x) => poles.some((p, i) => i + 1 < poles.length && x > p && x < poles[i + 1]!));
    expect(between.length).toBeGreaterThan(0);
  });

  it('AC-FE-06: the finish arch gets a garland, lights and a wreath; not the start arch', () => {
    const fin = draw(FORCED, 0.99);
    expect(of(fin, D.garland).length).toBeGreaterThanOrEqual(2);
    expect(of(fin, D.bow).length).toBeGreaterThan(0);
    expect(of(draw(FORCED, 0.02), D.bow)).toEqual([]);
  });

  it('AC-FE-06: lights draw the same at any two phases and under reduced motion', () => {
    for (const c of VIEWS) {
      // the fence string and the arch's lights (the S1 and S5 figures' white shirts move with phase)
      const L = (f: Fill[]) => sorted(f.filter((x) => D.lights.map(hex).includes(x.c) && x.h === SCENE_PX && x.w === SCENE_PX));
      expect(L(draw(FORCED, c, 0, false))).toEqual(L(draw(FORCED, c, 7300, false)));
      expect(L(draw(FORCED, c, 0, true))).toEqual(L(draw(FORCED, c, 7300, true)));
    }
  });

  it('AC-FE-06: no colour a theme other than Normal defines for itself is #FFD23F (R-019)', () => {
    const own = (t: Theme) => {
      const n = NORMAL;
      const out: string[] = [];
      t.palettes.forEach((p, i) => {
        const q = n.palettes[i]!;
        for (const k of ['sky', 'far', 'ground', 'props'] as const) p[k].forEach((c, j) => c !== q[k][j] && out.push(c));
        if (p.fence !== q.fence) out.push(p.fence);
      });
      for (const [k, v] of Object.entries(t.colors)) if (v !== n.colors[k as keyof Theme['colors']]) out.push(v);
      if (t.decorColors) out.push(...Object.values(t.decorColors).flat());
      return out.map((c) => c.toUpperCase());
    };
    for (const t of [SHIPPED, FORCED]) expect(own(t)).not.toContain('#FFD23F');
  });
});

describe('part fallback (AC-FE-15, FR-187)', () => {
  const plan = (c: number) => planScenery({ center: c, span: 0.05 }, AREA, true, 0);
  /** What one part draws on its own, by the same function drawScenery calls. */
  const alone = (part: 'trees' | 'lights' | 'arch', c: number) => {
    const { g, fills } = recorder();
    const p = plan(c);
    if (part === 'trees') drawTrees(g, p.near, GEO, D);
    if (part === 'lights') drawLights(g, p.fence, GEO, D);
    if (part === 'arch') {
      const f = draw({ ...FORCED, decor: { ...ALL_ON, arch: false } }, c);
      // the finish arch's dressing sits at its post: find it from the arch's board edge plate
      const edge = f.find((x) => x.c === hex(SCENE.landmark.boardEdge));
      if (edge) dressArch(g, edge.x + edge.w / 2, edge.y + 1, edge.w - 2, SCENE_PX * 5, D);
    }
    return fills;
  };

  for (const part of ['trees', 'lights', 'arch'] as const) {
    it(`AC-FE-15: ${part} off: only that part's calls go (Normal draws none of them); the other parts unchanged`, () => {
      for (const c of VIEWS) {
        const full = draw(FORCED, c);
        const off = draw({ ...FORCED, decor: { ...ALL_ON, [part]: false } }, c);
        expect(minus(full, off), `${part} at ${c}`).toEqual(sorted(part === 'arch' && c !== 0.99 ? [] : alone(part, c)));
      }
    });
  }

  it('AC-FE-15: snow off: the flakes go and nothing else changes', () => {
    for (const c of VIEWS) {
      const full = draw(FORCED, c, 1234, false);
      const off = draw({ ...FORCED, decor: { ...ALL_ON, snow: false } }, c, 1234, false);
      const gone = minus(full, off);
      for (const k of gone) expect(k.startsWith(`${hex(D.snow)}|`), k).toBe(true);
    }
  });

  it("AC-FE-15: stars off with Normal's sky: no star, the sky bands are Normal's, the rest unchanged", () => {
    const t: Theme = { ...FORCED, decor: { ...ALL_ON, stars: false }, palettes: FORCED.palettes.map((p, i) => ({ ...p, sky: NORMAL.palettes[i]!.sky })) as unknown as Theme['palettes'] };
    CENTER.forEach((c, s) => {
      const full = draw(FORCED, c);
      const off = draw(t, c);
      expect(of(off, D.star)).toEqual([]);
      expect(off.slice(1, 4).map((f) => f.c)).toEqual(NORMAL.palettes[s]!.sky.map(hex));
      const rest = (f: Fill[]) => f.filter((x, i) => i > 3 && x.c !== hex(D.star));
      expect(sorted(rest(off))).toEqual(sorted(rest(full)));
    });
  });

  it("AC-FE-15: snow caps off with Normal's palettes and scenery colours: the settings draw as Normal's, the other parts unchanged", () => {
    const t: Theme = {
      ...FORCED,
      decor: { ...ALL_ON, snowCaps: false, snow: false },
      colors: NORMAL.colors,
      palettes: FORCED.palettes.map((p, i) => ({ ...NORMAL.palettes[i]!, sky: p.sky })) as unknown as Theme['palettes'],
    };
    for (const c of VIEWS) {
      const off = draw(t, c);
      expect(of(off, D.snow), `${c}`).toEqual([]);
      const parts = [...alone('trees', c), ...alone('lights', c), ...(c === 0.99 ? alone('arch', c) : []), ...of(off, D.star)];
      const sky = (f: Fill[]) => f.filter((_, i) => i < 1 || i > 3);
      expect(minus(sky(off), parts), `${c}`).toEqual(sorted(sky(draw({ ...NORMAL, tagRim: true }, c)))); // the rim is FR-188's, not a landscape part
    }
  });
});

describe('falling snow (AC-FE-07)', () => {
  const view = { center: 0.3, span: 0.05 };
  it('AC-FE-07: 180 to 220 flakes over the 1280x720 stage, a pure function of index, world position and phase', () => {
    for (const ms of [0, 1000, 5000, 61_234]) {
      const f = flakes(view, ms, false);
      expect(f.length).toBeGreaterThanOrEqual(180);
      expect(f.length).toBeLessThanOrEqual(220);
      for (const x of f) expect(x.x >= 0 && x.x < W && x.y >= AREA.y0 && x.y + x.size <= BAND_Y && x.size > 0).toBe(true);
      expect(flakes(view, ms, false)).toEqual(f);
    }
    expect(flakes(view, 1000, false)).not.toEqual(flakes(view, 0, false)); // they fall
    expect(flakes({ center: 0.6, span: 0.05 }, 0, false)).not.toEqual(flakes(view, 0, false)); // by world position
    expect(decorSource).not.toMatch(/Math\.random|Date\.now|performance\.now/);
  });

  it('AC-FE-07: under reduced motion the flakes do not change with phase', () => {
    expect(flakes(view, 4321, true)).toEqual(flakes(view, 0, true));
    const a = draw(FORCED, 0.3, 0, true);
    expect(draw(FORCED, 0.3, 9999, true)).toEqual(a);
  });

  it('AC-FE-07: flakes are drawn last on the scenery graphics', () => {
    for (const c of VIEWS) {
      const f = draw(FORCED, c, 2500, false);
      const n = flakes({ center: c, span: 0.05 }, 2500, false).length;
      const tail = f.slice(-n);
      expect(tail.every((x) => x.c === hex(D.snow))).toBe(true);
      expect(sorted(tail)).toEqual(sorted(flakes({ center: c, span: 0.05 }, 2500, false).map((x) => ({ c: hex(D.snow), x: x.x, y: x.y, w: x.size, h: x.size }))));
    }
  });
});

const SCENE_PX = (4 * 720) / 1080;
/** Colours Normal's own drawing uses anywhere (a decoration colour may coincide with one, e.g. white). */
const SCENE_NORMAL = new Set(VIEWS.flatMap((c) => draw(NORMAL, c).map((f) => f.c)));

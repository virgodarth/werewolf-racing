// WI-20261222-01 AC-FE-05, AC-FE-06, AC-FE-15 on a recording graphics stub: what each landscape part draws, where,
// whether it holds still, and that each part falls back to Normal alone through the theme entry.
import { describe, expect, it } from 'vitest';
import type Phaser from 'phaser';
import { hex, SCENE } from '../styles/scene';
import { themeById, type DecorSwitches, type Theme } from '../styles/themes';
import { dressArch, drawLights, drawStars, drawTrees, flakes, sleighAt, sleighPasses, SLEIGH_H, SLEIGH_W } from './decor';
import decorSource from './decor.ts?raw';
import trackFixture from './track-scenery.fixture.json';
import { AREA, BAND_Y, drawScenery, elapsedOf, FENCE_TOP, SKY_END, TRACK_TOP, W } from './scenery-draw';
import arenaSource from './arena.ts?raw';
import { planScenery } from './scenery';
import { planJourney } from './journey';
import { courseK } from './camera';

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
  parts: NORMAL.parts, // the version 12 look: WI-20261223-01's parts are tested on PARTS below
  palettes: SHIPPED.palettes.map((p, i) => (SHIPPED.decor.stars ? p : { ...p, sky: NIGHT })) as unknown as Theme['palettes'],
};
const CENTER = [0.1, 0.3, 0.45, 0.7, 0.9];
const VIEWS = [...CENTER, 0.5, 0.99];
// WI-20261223-03: at the 180 s clock (k = 1), so blends and snow drift are the version 12 ones these cases assert
const draw = (t: Theme, center: number, phaseMs = 0, reduced = true) => {
  const { g, fills } = recorder();
  drawScenery(g, { center, span: 0.05 }, reduced, 0, 'checker', phaseMs, false, t, null, 180);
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

describe('WI-20261223-03 snow at every clock (AC-FE-04, FR-246)', () => {
  it('AC-FE-04: snow drift per scroll pixel is the same at every preset', () => {
    // at preset k the span is k × s, so 10 scroll px move the centre by 10 × k × s / W; the flakes must drift alike
    const s = 0.05;
    const drift = (k: number) => {
      const span = k * s;
      const a = flakes({ center: 0.4, span }, 0, true, undefined, k);
      const b = flakes({ center: 0.4 + (10 * span) / W, span }, 0, true, undefined, k);
      return a.map((f, i) => ({ from: f.x, dx: b[i]!.x - f.x })).filter((f) => f.from > 20 && f.from < W - 20);
    };
    const at180 = drift(1);
    expect(at180.length).toBeGreaterThan(100);
    expect(Math.abs(at180[0]!.dx)).toBeGreaterThan(1); // it does drift
    for (const clock of [30, 60, 90, 120, 300, 600]) {
      const k = courseK(clock);
      const got = drift(k);
      for (const f of got) expect(f.dx, `${clock} s`).toBeCloseTo(at180[0]!.dx, 6);
    }
    // drawScenery derives k from its clock: at 30 s the drawn flakes are flakes(…, k = 6)
    const { g, fills } = recorder();
    drawScenery(g, { center: 0.3, span: 0.3 }, true, 0, 'checker', 0, false, FORCED, null, 30);
    const n = flakes({ center: 0.3, span: 0.3 }, 0, true, undefined, 6).map((x) => ({ c: hex(D.snow), x: x.x, y: x.y, w: x.size, h: x.size }));
    expect(sorted(fills.slice(-n.length))).toEqual(sorted(n));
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
/** RV-fe-1-03: version 12 decor with the five-lane track (see the fixture's `params`), as hashes per view. */
const TRACK = trackFixture as { ref: string; views: Record<'normal' | 'themed', Record<string, { n: number; hash: string }>> };
const sceneryHash = (fills: Fill[]) => {
  const text = fills.map((f) => key(f)).join('\n');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return { n: fills.length, hash: h.toString(16).padStart(8, '0') };
};
/** Colours Normal's own drawing uses anywhere (a decoration colour may coincide with one, e.g. white). */
const SCENE_NORMAL = new Set(VIEWS.flatMap((c) => draw(NORMAL, c).map((f) => f.c)));

// ---- WI-20261223-01: the Christmas Eve parts, on Christmas with every part forced on (Tasks rule: they pass whatever ships)
const ALL_PARTS = { ...FORCED.parts, sleigh: true, eveSky: true, greeting: true, props: true, setupDecor: true, podiumDecor: true, resultsDecor: true, wording: true };
const PARTS: Theme = { ...FORCED, parts: ALL_PARTS };
const only = (k: keyof Theme['parts']): Theme => ({ ...FORCED, parts: { ...NORMAL.parts, [k]: true } });
const drawAt = (t: Theme, center: number, elapsedMs: number | null, clock = 60, reduced = false, phaseMs = 0) => {
  const { g, fills } = recorder();
  const out = drawScenery(g, { center, span: 0.05 }, reduced, 0, 'checker', phaseMs, false, t, elapsedMs, clock);
  return { fills: fills.slice(), out };
};

describe('sleigh timing (AC-FE-03)', () => {
  it('AC-FE-03: 8 s passes from 6 s, every 24 s (12 s on a 30 s clock), none past the clock: 2, 2, 4, 5, 7, 12', () => {
    expect([30, 60, 90, 120, 180, 300].map((c) => sleighPasses(c).length)).toEqual([2, 2, 4, 5, 7, 12]);
    expect(sleighPasses(60)).toEqual([6000, 30000]);
    expect(sleighPasses(30)).toEqual([6000, 18000]);
    expect(sleighAt(5999, 60, false)).toBeNull();
    expect(sleighAt(6000, 60, false)).toEqual({ x: -SLEIGH_W, y: 54 });
    expect(sleighAt(10000, 60, false)!.y).toBeCloseTo(50);
    expect(sleighAt(14000, 60, false)).toBeNull();
    expect(sleighAt(20000, 60, false)).toBeNull();
    expect(sleighAt(54000, 60, false)).toBeNull(); // a third pass would end at 62 s
    expect(sleighAt(null, 60, false)).toBeNull();
    expect(sleighAt(null, 60, true)).toBeNull();
  });
  it('AC-FE-03: left to right; 1,000 calls at one input give one output; no clock or randomness of its own', () => {
    const xs = Array.from({ length: 80 }, (_, i) => sleighAt(6000 + i * 100, 60, false)!.x);
    for (let i = 1; i < xs.length; i++) expect(xs[i]!).toBeGreaterThan(xs[i - 1]!);
    const one = new Set(Array.from({ length: 1000 }, () => JSON.stringify(sleighAt(31234, 90, false))));
    expect(one.size).toBe(1);
    expect(sleighAt.length).toBe(3);
    expect(decorSource).not.toMatch(/Math\.random|new Date|Date\.now|performance\.now/);
  });
  it('AC-FE-03: arena.ts passes elapsedOf(snap) while RACING, else null, and nothing else from the snapshot', () => {
    expect(elapsedOf({ state: 'RACING', clockSeconds: 60, remainingMs: 50_000 })).toBe(10_000);
    for (const state of ['READY', 'COUNTDOWN', 'FINISHED', 'WINNER_CELEBRATION']) expect(elapsedOf({ state, clockSeconds: 60, remainingMs: 50_000 })).toBeNull();
    // WI-20261223-02 (T-FE-12): the call goes through drawSceneryAndLayers, whose RaceClock carries the same two values
    const call = /drawScenery\(scene\.scenery,[^;]*\)/.exec(arenaSource)![0];
    expect(call).toContain('theme, race.elapsedMs, race.clockSeconds,');
    expect(call).not.toMatch(/snap\./);
    expect(arenaSource).toContain('elapsedMs: elapsedOf(snap),\n            clockSeconds: snap.clockSeconds ?? 0,');
  });
});

describe('sleigh draw and still (AC-FE-04)', () => {
  const sleighColours = [D.sleigh, D.santa, D.reindeer, D.antler, D.harness, D.sack, D.face].map(hex);
  const sleighFills = (fills: Fill[]) => fills.filter((f) => sleighColours.includes(f.c) && f.y < SKY_END);
  it('AC-FE-04: Santa, sleigh and a reindeer team in the sky band, inside the traced box, before the flakes', () => {
    const { fills, out } = drawAt(PARTS, 0.3, 10_000);
    const box = out.sleigh!;
    expect(box).toEqual({ x: sleighAt(10_000, 60, false)!.x, y: sleighAt(10_000, 60, false)!.y, width: SLEIGH_W, height: SLEIGH_H });
    for (const c of [D.sleigh, D.santa, D.reindeer, D.antler, D.face]) expect(of(fills, c).length, c).toBeGreaterThan(0);
    const mine = sleighFills(fills);
    expect(of(fills, D.reindeer).length).toBeGreaterThanOrEqual(4 * 3);
    for (const f of mine) {
      expect(f.x >= box.x - 0.01 && f.x + f.w <= box.x + box.width + 0.01, `x ${f.x}`).toBe(true);
      expect(f.y >= box.y - 0.01 && f.y + f.h <= box.y + box.height + 0.01 && f.y + f.h <= SKY_END, `y ${f.y}`).toBe(true);
      expect(f.y).toBeGreaterThanOrEqual(AREA.y0);
    }
    // no red nose: the lead reindeer's nose cell is its body colour (BR-33, A-609)
    expect(mine.some((f) => f.c === hex(D.santa) && f.x > box.x + 13 * 4)).toBe(false);
  });
  it('AC-FE-04: not drawn with parts.sleigh off, under Normal, or outside RACING', () => {
    expect(drawAt({ ...PARTS, parts: { ...ALL_PARTS, sleigh: false } }, 0.3, 10_000).out.sleigh).toBeNull();
    expect(drawAt(NORMAL, 0.3, 10_000).out.sleigh).toBeNull();
    expect(drawAt(PARTS, 0.3, null).out.sleigh).toBeNull();
    expect(drawAt(PARTS, 0.3, null, 60, true).out.sleigh).toBeNull();
    expect(sleighFills(drawAt(NORMAL, 0.3, 10_000).fills).filter((f) => f.c === hex(D.reindeer))).toEqual([]);
    // the sleigh part alone adds only sleigh fills to the version 12 drawing
    const v12 = drawAt(FORCED, 0.3, null).fills; // the same 60 s clock as the sleigh cases (WI-20261223-03: k = 3 on both sides)
    const add = minus(drawAt(only('sleigh'), 0.3, 10_000).fills, v12);
    expect(add.length).toBeGreaterThan(20);
    expect(minus(drawAt(only('sleigh'), 0.3, 20_000).fills, v12)).toEqual([]);
  });
  it('AC-FE-04: under reduced motion it stands at the same place at every 100 ms of a 300 s clock, beside the moon', () => {
    const at = new Set<string>();
    for (let t = 0; t <= 300_000; t += 100) at.add(JSON.stringify(sleighAt(t, 300, true)));
    expect([...at]).toEqual([JSON.stringify({ x: 8, y: 54 })]);
    const { out } = drawAt(PARTS, 0.3, 40_000, 60, true);
    expect(out.sleigh!.x + out.sleigh!.width).toBeLessThanOrEqual(220 - 20); // the moon's disc starts at x 220
    expect(sorted(drawAt(PARTS, 0.3, 5_000, 60, true).fills.filter((f) => sleighColours.includes(f.c)))).toEqual(sorted(drawAt(PARTS, 0.3, 40_000, 60, true).fills.filter((f) => sleighColours.includes(f.c))));
  });
});

describe('Christmas Eve sky (AC-FE-05)', () => {
  const moonish = (fills: Fill[]) => fills.filter((f) => [D.moon, D.moonShade, D.brightStar].map(hex).includes(f.c) && f.y < SKY_END - 20);
  it('AC-FE-05: every setting draws a full moon and one bright star, fixed on the stage, beside the version 12 stars', () => {
    const ref = sorted(moonish(drawAt(only('eveSky'), 0.1, null).fills));
    expect(ref.length).toBeGreaterThanOrEqual(6);
    for (const c of [...CENTER, 0.5, 0.99]) {
      for (const phase of [0, 4321]) {
        const { fills } = drawAt(only('eveSky'), c, null, 60, false, phase);
        expect(sorted(moonish(fills)), `view ${c} phase ${phase}`).toEqual(ref);
        expect(of(fills, D.star).length, `v12 stars at ${c}`).toBeGreaterThan(10);
      }
    }
    const disc = of(drawAt(only('eveSky'), 0.3, null).fills, D.moon).find((f) => f.w === 32)!;
    expect(disc).toMatchObject({ x: 220, y: 60, w: 32, h: 32 }); // centre (236, 76), r 16
    const star = of(drawAt(only('eveSky'), 0.3, null).fills, D.brightStar);
    expect(star.length).toBe(3); // one plus with its core
  });
  it('AC-FE-05: lit windows on S1 houses and the communal house and on S5 roofs, warm and not #FFD23F, same at any phase', () => {
    expect(hex(D.window)).not.toBe(0xffd23f);
    for (const [c, setting] of [[0.1, 'S1'], [0.9, 'S5']] as const) {
      const a = of(drawAt(only('eveSky'), c, null, 60, false, 0).fills, D.window);
      expect(a.length, setting).toBeGreaterThan(3);
      for (const f of a) expect(f.y >= SKY_END - 40 && f.y < FENCE_TOP, `${setting} window at ${f.y}`).toBe(true);
      expect(sorted(of(drawAt(only('eveSky'), c, null, 60, false, 7777).fills, D.window))).toEqual(sorted(a));
    }
    // the communal house's openings sit under its far-layer roof, above the strip
    expect(of(drawAt(only('eveSky'), 0.1, null).fills, D.window).some((f) => f.y < SKY_END)).toBe(true);
    // S2 to S4 draw no buildings, so no windows
    for (const c of [0.3, 0.45, 0.7]) expect(of(drawAt(only('eveSky'), c, null).fills, D.window)).toEqual([]);
  });
  it('AC-FE-05: with eveSky off (and every other new part off) the calls equal the five-lane fixture, at every view', () => {
    for (const c of VIEWS) expect(sceneryHash(drawAt({ ...PARTS, parts: { ...ALL_PARTS, eveSky: false, sleigh: false, greeting: false, props: false } }, c, null, 180).fills), `view ${c}`).toEqual(TRACK.views.themed[String(c)]);
  });
});

describe('props (AC-FE-08)', () => {
  const propColours = [D.reindeer, D.antler, D.coal, D.carrot, D.brass, D.cane, ...D.presents, D.trim].map(hex);
  it('AC-FE-08: reindeer, snowmen, bells behind the fence and presents, candy canes in the foreground, never on the track rows', () => {
    const kinds = new Set<string>();
    for (const c of [...VIEWS, 0.2, 0.6, 0.8]) {
      const add = minus(drawAt(only('props'), c, null).fills, drawAt(FORCED, c, null).fills); // one clock on both sides
      expect(add.length, `view ${c}`).toBeGreaterThan(0);
      for (const k of add) {
        const [col, x, y, w, h] = k.split('|').map(Number) as [number, number, number, number, number];
        expect(y + h <= FENCE_TOP + 0.01 || y >= 619, `prop at ${x},${y} ${w}x${h} between the fence line and the foreground strip`).toBe(true);
        expect(col).not.toBe(0xffd23f);
        if (col === hex(D.reindeer)) kinds.add('reindeer');
        if (col === hex(D.carrot)) kinds.add('snowman');
        if (col === hex(D.brass)) kinds.add('bells');
        if (D.presents.map(hex).includes(col)) kinds.add('present');
        if (col === hex(D.cane) && y >= 619) kinds.add('cane');
      }
    }
    expect([...kinds].sort()).toEqual(['bells', 'cane', 'present', 'reindeer', 'snowman']);
  });
  it('AC-FE-08: the same calls at two phases, and no reindeer has a red nose', () => {
    const noSnow: Theme = { ...only('props'), decor: { ...ALL_ON, snow: false } }; // flakes share the props' white
    for (const c of VIEWS) {
      const a = drawAt(noSnow, c, null, 60, false, 0).fills.filter((f) => propColours.includes(f.c));
      expect(sorted(drawAt(noSnow, c, null, 60, false, 6543).fills.filter((f) => propColours.includes(f.c))), `view ${c}`).toEqual(sorted(a));
    }
    // a red cell touching a reindeer prop's head would be a nose: the reindeer draw uses body and antler colours only
    expect(decorSource).toMatch(/export function drawReindeer[\s\S]*?\n}/);
    const body = /export function drawReindeer[\s\S]*?\n}/.exec(decorSource)![0];
    expect(body).not.toMatch(/santa|bow|cane|sleigh|red/i);
  });
  it('AC-FE-08: one big tree beside the finish arch, clear of the arch board and its chips', () => {
    const { fills, out } = drawAt(only('props'), 0.99, null);
    const ax = out.arches.find((a) => a.kind === 'finish')!.x;
    const v12 = drawAt(FORCED, 0.99, null).fills; // one clock on both sides
    const tree = minus(fills, v12).map((k) => k.split('|').map(Number) as [number, number, number, number, number]).filter(([, x, y]) => x > ax - 140 && x < ax - 50 && y < FENCE_TOP);
    expect(tree.length).toBeGreaterThan(10);
    const x0 = Math.min(...tree.map(([, x]) => x));
    const x1 = Math.max(...tree.map(([, x, , w]) => x + w));
    const y0 = Math.min(...tree.map(([, , y]) => y));
    expect(x1).toBeLessThanOrEqual(ax - 50 - 10); // the greeting chip spans about ± 50 of the arch (100 px VI)
    expect(x0).toBeGreaterThanOrEqual(ax - 130);
    expect(y0).toBeGreaterThan(92.67); // below the arch board and the FINISH chip's row
    for (const [c] of tree) expect(c).not.toBe(0xffd23f);
  });
  it('AC-FE-08: with props off (and every other new part off) the calls equal the five-lane fixture, at every view', () => {
    for (const c of VIEWS) expect(sceneryHash(drawAt({ ...PARTS, parts: { ...ALL_PARTS, props: false, sleigh: false, greeting: false, eveSky: false } }, c, null, 180).fills), `view ${c}`).toEqual(TRACK.views.themed[String(c)]);
  });
});

describe('drawScenery hands the course factor to the journey plan (WI-20261223-03 RV-fe-1-03)', () => {
  it('at 30 s and 600 s the drawn plan is the plan at that clock, not the 180 s one', () => {
    for (const [clock, c] of [[30, 0.34], [600, 0.385]] as const) {
      const drawn = drawAt(NORMAL, c, null, clock).out.plan;
      const v = { center: c, span: 0.1 };
      expect(drawn.w, `${clock} s`).toBeCloseTo(planJourney(v, false, courseK(clock)).w, 9);
      expect(planJourney(v, false, 1).w, `${clock} s differs at k = 1`).not.toBeCloseTo(drawn.w, 3);
    }
  });
});

describe('each part switch removes exactly its own draw calls (RV-fe-1-03)', () => {
  it('the fixture guard: Normal and Christmas with every new part off draw as in the five-lane fixture', () => {
    expect(TRACK.ref).toBe('five-lanes');
    for (const c of VIEWS) {
      // WI-20261223-03: the version 12 record is at k = 1, the 180 s clock
      expect(sceneryHash(drawAt(NORMAL, c, null, 180).fills), `normal ${c}`).toEqual(TRACK.views.normal[String(c)]);
      expect(sceneryHash(drawAt(FORCED, c, null, 180).fills), `themed ${c}`).toEqual(TRACK.views.themed[String(c)]);
    }
    // a planted change is caught: one extra call alters the record
    const extra = [...drawAt(FORCED, 0.3, null, 180).fills, { c: 1, x: 0, y: 0, w: 1, h: 1 }];
    expect(sceneryHash(extra)).not.toEqual(TRACK.views.themed['0.3']);
  });
  for (const k of ['sleigh', 'eveSky', 'greeting', 'props'] as const) {
    it(`all on minus ${k}: the calls removed are exactly the ones ${k} alone adds to version 12, at every view`, () => {
      let seen = 0;
      for (const c of [...VIEWS, 0.25, 0.75]) {
        const all = drawAt(PARTS, c, 10_000).fills; // RACING at 10 s: the sleigh is mid-pass
        const removed = minus(all, drawAt({ ...PARTS, parts: { ...ALL_PARTS, [k]: false } }, c, 10_000).fills);
        const own = minus(drawAt(only(k), c, 10_000).fills, drawAt(FORCED, c, 10_000).fills);
        expect(removed, `${k} at ${c}`).toEqual(own);
        seen += own.length;
      }
      expect(seen, `${k} draws somewhere`).toBeGreaterThan(0);
    });
  }
});

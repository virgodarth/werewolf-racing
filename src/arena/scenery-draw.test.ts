import { describe, expect, it } from 'vitest';
import type Phaser from 'phaser';
import { hex, SCENE } from '../styles/scene';
import { blendFront, COLOR, drawScenery, FENCE_TOP, LANDSCAPE_SQUASH, LOW_TRACK_TOP, LANES_TOP, ROW_PITCH, TRACK_END, TRACK_TOP, W } from './scenery-draw';
import { normalTheme, themeById } from '../styles/themes';
import arenaSource from './arena.ts?raw';
import { SCENERY_PX } from './scenery';

/** A Graphics stand-in that records every fill with its colour. */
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
// WI-20261223-03: at the 180 s clock (k = 1), where the blends are the 4% ones these cases assert
const draw = (center: number, travel: number, reduced = false, span = 0.05) => {
  const { g, fills } = recorder();
  drawScenery(g, { center, span }, reduced, travel, 'checker', 0, false, normalTheme(), null, 180);
  return fills.slice();
};
const key = (f: Fill, dx: number) => `${f.c}|${(f.x + dx).toFixed(2)}|${f.y.toFixed(2)}|${f.w.toFixed(2)}|${f.h.toFixed(2)}`;
/** The area of colour c on screen, clipped to [0, W). */
const area = (fills: Fill[], c: number) => fills.filter((f) => f.c === c).reduce((a, f) => a + Math.max(0, Math.min(f.x + f.w, W) - Math.max(f.x, 0)) * f.h, 0);

/** A view centre inside each setting, away from the blends and the bridge (whose rail shares S3's bark colour). */
const CENTER = [0.1, 0.3, 0.45, 0.7, 0.9];
/** A colour of each parallax layer, unique to it inside its setting, with the layer's speed. */
const LAYERS: [setting: number, colour: string, k: number][] = [
  [0, SCENE.s1.far[0], 0.15], [0, SCENE.s1.props[0], 0.3], [0, SCENE.s1.props[5], 0.5],
  [1, SCENE.s2.far[0], 0.15], [1, SCENE.s2.far[1], 0.15], [1, SCENE.s2.props[2], 0.3], [1, SCENE.s2.props[4], 0.5],
  [2, SCENE.s3.far[0], 0.15], [2, SCENE.s3.far[1], 0.15], [2, SCENE.s3.props[1], 0.3], [2, SCENE.s3.props[3], 0.5],
  [3, SCENE.s4.far[0], 0.15], [3, SCENE.s4.far[1], 0.15], [3, SCENE.s4.ground[0], 0.3], [3, SCENE.s4.props[1], 0.5],
  [4, SCENE.s5.far[0], 0.15], [4, SCENE.s5.far[1], 0.15], [4, SCENE.s5.props[0], 0.5], [4, SCENE.s5.props[1], 0.5],
];

describe('scenery layers are world-fixed (RV-FE-S1-01, RV-UX-Sa-02, AC-FE-05 a)', () => {
  it('every layer moves by exactly its parallax share of the travel, across every wrap of the old modulo', () => {
    const step = 3;
    for (const [s, colour, k] of LAYERS) {
      const c = hex(colour);
      const center = CENTER[s] as number;
      let prev = draw(center, 0).filter((f) => f.c === c);
      expect(prev.length).toBeGreaterThan(0);
      for (let t = step; t <= 1500; t += step) {
        const next = draw(center, t).filter((f) => f.c === c);
        // inside [100, W - 100] every rect of the previous frame is in this one, moved by -k * step, and back
        const inner = (f: Fill) => f.x > 100 && f.x + f.w < W - 100;
        const now = new Set(next.map((f) => key(f, 0)));
        const was = new Set(prev.map((f) => key(f, -k * step)));
        for (const f of prev.filter(inner)) expect(now.has(key(f, -k * step)), `S${s + 1} ${colour} at travel ${t}`).toBe(true);
        for (const f of next.filter(inner)) expect(was.has(key(f, 0)), `S${s + 1} ${colour} at travel ${t}`).toBe(true);
        prev = next;
      }
    }
  });
});

describe('props and landmarks leave the screen smoothly (RV-FE-S1-02, RV-FE-S1-03)', () => {
  it('a tall prop\'s overhang never vanishes at once: each layer colour\'s area moves by a sliver per 0.5 px of travel', () => {
    // 0.1 px of travel moves a 0.5 layer 0.05 px: a 200 px tall culm entering at each edge adds 20 px² at most
    for (const [s, colour] of LAYERS.filter(([, , k]) => k > 0.15)) {
      const c = hex(colour);
      const center = CENTER[s] as number;
      let prev = area(draw(center, 0), c);
      for (let t = 0.1; t <= 600; t += 0.1) {
        const a = area(draw(center, t), c);
        expect(Math.abs(a - prev), `S${s + 1} ${colour} at travel ${t}`).toBeLessThan(25);
        prev = a;
      }
    }
  });

  it('in a blend, the setting going out never paints past the dithered edge, its round crowns included', () => {
    // at the 0.5 point the edge spans 0.4 W ± 24 scenery px; S1's banyan crowns, S2's wheel and S3's tree crowns are discs
    const hi = 0.4 * W + SCENERY_PX * 24 + 1e-6;
    for (const [center, colours] of [[0.2, [SCENE.s1.props[5], SCENE.s1.props[0]]], [0.4, [SCENE.s2.props[2], SCENE.s2.props[4]]], [0.6, [SCENE.s3.props[2], SCENE.s3.props[3]]]] as const) {
      for (let t = 0; t < 1200; t += 4) {
        const out = draw(center, t).filter((f) => colours.map(hex).includes(f.c) && f.y + f.h < TRACK_TOP);
        for (const f of out) expect(f.x + f.w, `centre ${center} travel ${t}`).toBeLessThanOrEqual(hi);
      }
    }
  });

  it('FR-91, WI-20261227-01: the front stands at the followed runner at the 0.5 point and is off the screen at both ends', () => {
    const half = (SCENERY_PX * 48) / 2;
    for (const at of [0.4, 0.5, 0.65]) {
      expect(blendFront(0.5, at)).toBeCloseTo(at * W, 9);
      expect(blendFront(0, at) - half, `at ${at}, w 0: left end of the edge`).toBeGreaterThanOrEqual(W);
      expect(blendFront(1, at) + half, `at ${at}, w 1: right end of the edge`).toBeLessThanOrEqual(0);
    }
    // a view at 40% is drawn as before, to the last bit
    for (let i = 0; i <= 1000; i++) {
      const w = i / 1000;
      expect(blendFront(w, 0.4)).toBe((0.4 + (0.5 - w) * 1.2) * W + (0.5 - w) * (SCENERY_PX * 48));
    }
    // and the scenery follows the view's `at`: S1's props reach past 40%, up to the leader
    const { g, fills } = recorder();
    drawScenery(g, { center: 0.2, span: 0.05, at: 0.65 }, false, 0, 'checker', 0, false, normalTheme(), null, 180);
    const going = [SCENE.s1.props[5], SCENE.s1.props[0]].map(hex);
    const right = Math.max(...fills.filter((f) => going.includes(f.c) && f.y + f.h < TRACK_TOP).map((f) => f.x + f.w));
    expect(right).toBeGreaterThan(0.4 * W + half); // S1 still stands between 40% and the leader
    expect(right).toBeLessThanOrEqual(0.65 * W + half + 1e-6);
  });

  it('the bridge deck and the finish board shrink smoothly as they cross the screen edges', () => {
    const deck = hex(SCENE.bridge.deck);
    const edge = hex(SCENE.landmark.boardEdge);
    const span = 0.05;
    // 50% crosses x = 0 as the centre passes 0.5 + 0.4 span; 100% crosses x = W as it passes 1 - 0.6 span
    let prev = area(draw(0.5 + 0.35 * span, 0, false, span), deck);
    expect(prev).toBeGreaterThan(0);
    for (let c = 0.5 + 0.35 * span; c < 0.5 + 0.5 * span; c += 0.00002) {
      const a = area(draw(c, 0, false, span), deck);
      expect(Math.abs(a - prev), `bridge at centre ${c}`).toBeLessThan(40);
      prev = a;
    }
    prev = area(draw(1 - 0.58 * span, 0, false, span), edge);
    expect(prev).toBeGreaterThan(0);
    expect(area(draw(1 - 0.66 * span, 0, false, span), edge)).toBe(0);
    for (let c = 1 - 0.58 * span; c > 1 - 0.66 * span; c -= 0.00002) {
      const a = area(draw(c, 0, false, span), edge);
      expect(Math.abs(a - prev), `finish arch at centre ${c}`).toBeLessThan(40);
      prev = a;
    }
  });
});

describe('the blend front (RV-FE-S1-04, RV-UX-Sa-01, decision 36)', () => {
  const s5Ground = hex(SCENE.s5.ground[0]);
  const s5Far = [hex(SCENE.s5.far[0]), hex(SCENE.s5.far[1])];
  const s4Far = [hex(SCENE.s4.far[0]), hex(SCENE.s4.far[1])];

  it('the dithered edge enters from off-screen: nothing of the next setting shows as the blend starts', () => {
    const fills = draw(0.78 + 1e-6, 0);
    expect(fills.filter((f) => f.c === s5Ground || s5Far.includes(f.c)).filter((f) => f.x < W)).toHaveLength(0);
  });

  it('the far silhouettes are dithered too: at the 0.5 point the two settings\' far columns interleave, not cut on one line', () => {
    const fills = draw(0.8, 0);
    const front = 0.4 * W;
    const inEdge = (f: Fill) => f.x + f.w > front - SCENERY_PX * 24 && f.x < front + SCENERY_PX * 24 && f.y < FENCE_TOP;
    const four = fills.filter((f) => inEdge(f) && s4Far.includes(f.c));
    const five = fills.filter((f) => inEdge(f) && s5Far.includes(f.c));
    expect(five.some((b) => four.some((a) => b.x + 0.01 < a.x))).toBe(true); // an S5 column left of an S4 one
  });

  it('decision 36: under reduced motion the blend is a cut at its 0.5 point; no frame shows both settings', () => {
    for (let c = 0.775; c <= 0.825; c += 0.0005) {
      const fills = draw(c, 0, true).filter((f) => f.y < TRACK_TOP);
      const four = fills.some((f) => s4Far.includes(f.c));
      const five = fills.some((f) => s5Far.includes(f.c));
      expect(four && five, `centre ${c}`).toBe(false);
      expect(four || five).toBe(true);
    }
    expect(draw(0.799, 0, true).some((f) => s4Far.includes(f.c))).toBe(true);
    expect(draw(0.801, 0, true).some((f) => s5Far.includes(f.c))).toBe(true);
  });
});

describe('WI-20261222-01 scenery by theme (FR-186, CH-01)', () => {
  const XMAS = themeById('christmas')!;
  const NORMAL = themeById('normal')!;
  it('AC-FE-09: the Verification finish line is signal yellow under every theme; the ring centre reads the theme road', () => {
    for (const t of [NORMAL, XMAS]) {
      const { g, fills } = recorder();
      drawScenery(g, { center: 0.99, span: 0.05 }, true, 0, 'signal', 0, false, t);
      const line = fills.filter((f) => f.y === TRACK_TOP && f.w === SCENERY_PX && f.c === COLOR.signal);
      expect(line.length, t.id).toBe(1);
    }
    expect(arenaSource).not.toMatch(/COLOR\.road\b/);
  });

  it('AC-FE-09: the track, lane lines, dither and foreground take the theme colours; Normal draws as before', () => {
    const fillsOf = (t?: typeof XMAS) => {
      const { g, fills } = recorder();
      drawScenery(g, { center: 0.3, span: 0.05 }, true, 0, 'checker', 0, false, t);
      return fills;
    };
    expect(fillsOf(NORMAL)).toEqual(fillsOf());
    const x = fillsOf(XMAS).map((f) => f.c);
    for (const k of ['road', 'roadDark', 'laneLine', 'field', 'treeDark'] as const) {
      expect(x, k).toContain(hex(XMAS.colors[k]));
      expect(x, k).not.toContain(hex(NORMAL.colors[k]));
    }
    expect(x).toContain(hex(XMAS.palettes[1].ground[0]));
  });
});

describe('WI-20261222-01 canvas rims (AC-FE-08 a, FR-188, A-566)', () => {
  const XMAS = themeById('christmas')!;
  const NORMAL = themeById('normal')!;
  const rims = (t: typeof XMAS, center: number) => {
    const { g, fills } = recorder();
    drawScenery(g, { center, span: 0.05 }, true, 0, 'checker', 0, false, t);
    return fills.filter((f) => f.c === COLOR.muted);
  };
  it('AC-FE-08: under Christmas the marker posts and the arch board plate get a 1 px muted rim; under Normal none', () => {
    // a 10% marker post at 0.1, the start arch at 0.02, the finish arch at 0.99
    const post = rims(XMAS, 0.1).filter((f) => f.y === TRACK_TOP - SCENERY_PX * 6 - 1);
    expect(post.length).toBeGreaterThan(0);
    for (const f of post) expect(f.w).toBeCloseTo(SCENERY_PX * 2 + 2, 6);
    for (const c of [0.02, 0.99]) expect(rims(XMAS, c).some((f) => f.h === SCENERY_PX * 5 + 6), `arch at ${c}`).toBe(true);
    for (const c of [0.02, 0.1, 0.5, 0.99]) expect(rims(NORMAL, c)).toEqual([]); // not S2: the egret's shade is the same lavender
  });
});

describe('lowered horizon track (WI-20261223-02 AC-FE-56, FR-300, FR-263)', () => {
  const ny = themeById('newyear')!;
  const drawNy = (layered: boolean) => {
    const a = recorder();
    const b = recorder();
    drawScenery(a.g, { center: 0.1, span: 0.05 }, true, 0, 'checker', 0, false, ny, null, 60, layered, b.g);
    return { g: a.fills.slice(), land: b.fills.slice() };
  };
  it('AC-FE-56: the five painted lanes are equal, 119 px at 1080p, fill the track exactly and are the feet bands; an earth kerb runs down to the foreground', () => {
    const { g } = drawNy(true);
    const road = g.find((f) => f.c === hex(ny.colors.road) && f.w === W)!;
    const lines = g.filter((f) => f.c === hex(ny.colors.laneLine) && f.w === W && f.h === 2).map((f) => f.y + 1);
    const edges = lines.map((y) => y * 1.5); // 1080p px
    const [top, end] = [lines[0]!, lines[5]!];
    expect(road.y).toBeCloseTo(top, 6);
    const lanes = edges.slice(1).map((y, i) => y - edges[i]!);
    expect(lanes.map((h) => Math.round(h))).toEqual([119, 119, 119, 119, 119]);
    expect(edges.map((y) => Math.round(y))).toEqual([325, 444, 563, 682, 801, 920]);
    const kerb = g.find((f) => f.c === hex(ny.ornament!.outline) && f.w === W)!;
    expect([kerb.y, kerb.y + kerb.h].map((y) => Math.round(y * 1.5))).toEqual([920, 928]);
    // the finish line, the start line and the 10% lines stay on the track
    for (const c of [0, 1]) {
      const r = recorder();
      drawScenery(r.g, { center: c, span: 0.05 }, true, 0, 'checker', 0, false, ny, null, 60, true, recorder().g);
      const upright = r.fills.filter((f) => [COLOR.white, COLOR.plate, hex(ny.colors.laneLine)].includes(f.c) && f.w < 10 && f.y >= top - 1e-6);
      expect(upright.length).toBeGreaterThan(0);
      expect(Math.max(...upright.map((f) => f.y + f.h))).toBeLessThanOrEqual(end + 1e-6);
    }
  });

  it('AC-FE-56: the track starts at the lowered top 216.7 (325 at 1080p); 2 px lane lines at all six band edges', () => {
    expect(LOW_TRACK_TOP).toBeCloseTo(216.667, 3);
    const { g } = drawNy(true);
    const road = g.find((f) => f.c === hex(ny.colors.roadDark) && f.w === W)!;
    expect(road.y).toBeCloseTo(LOW_TRACK_TOP, 6);
    const lines = g.filter((f) => f.c === hex(ny.colors.laneLine) && f.w === W && f.h === 2).map((f) => f.y + 1);
    expect(lines.map((y) => Math.round(y * 10) / 10)).toEqual([216.7, 296, 375.3, 454.7, 534, 613.3]);
    expect(g.filter((f) => f.w === W && f.y < LOW_TRACK_TOP && f.y >= 48 && f.h > 2)).toEqual([]); // nothing of the old landscape on the track graphics
  });

  it('AC-FE-56: the Normal fallback landscape goes to the squashed graphics, scaled to end at the lowered track top', () => {
    const { g, land } = drawNy(false);
    expect(land.length).toBeGreaterThan(50);
    expect(LANDSCAPE_SQUASH).toBeCloseTo((LOW_TRACK_TOP - 48) / (TRACK_TOP - 48), 9);
    // the landscape's own bottom (the fence rail) lands on the lowered top once squashed about y 48
    const bottom = Math.max(...land.filter((f) => f.y < TRACK_TOP).map((f) => f.y + f.h));
    expect(48 + (bottom - 48) * LANDSCAPE_SQUASH).toBeLessThanOrEqual(LOW_TRACK_TOP + 0.01);
    expect(g.some((f) => f.c === hex(ny.colors.road))).toBe(true);
  });

  it('AC-FE-56: Normal and Christmas keep the same shoulder and lane positions without land graphics', () => {
    for (const id of ['normal', 'christmas']) {
      const a = recorder();
      const b = recorder();
      drawScenery(a.g, { center: 0.3, span: 0.05 }, true, 0, 'checker', 0, false, themeById(id)!);
      drawScenery(b.g, { center: 0.3, span: 0.05 }, true, 0, 'checker', 0, false, themeById(id)!, null, 60, false, null);
      expect(b.fills).toEqual(a.fills);
      expect(a.fills.find((f) => f.c === hex(themeById(id)!.colors.roadDark) && f.w === W)!.y).toBeCloseTo(TRACK_TOP, 9);
      expect(a.fills.find((f) => f.c === hex(themeById(id)!.colors.road) && f.w === W)!.y).toBeCloseTo(LANES_TOP, 9);
    }
  });
});

describe('the sleigh on the scenery graphics (WI-20261223-01 AC-FE-04)', () => {
  it('AC-FE-04: drawn on the scenery graphics (depth 0, below the sprites at 10+), after the sky and before the fir trees', () => {
    expect(arenaSource).toMatch(/this\.scenery = this\.add\.graphics\(\)\.setDepth\(0\)/);
    expect(arenaSource).toMatch(/setDepth\(10 \+ i \/ POOL\)/);
    const xmas = themeById('christmas')!;
    const t = { ...xmas, parts: { ...xmas.parts, sleigh: true } };
    const { g, fills } = recorder();
    const out = drawScenery(g, { center: 0.3, span: 0.05 }, false, 0, 'checker', 0, false, t, 10_000, 60);
    expect(out.sleigh).not.toBeNull();
    const D = t.decorColors!;
    const firstSleigh = fills.findIndex((f) => f.c === hex(D.santa));
    const firstTree = fills.findIndex((f) => f.c === hex(D.tree) && f.y + f.h <= FENCE_TOP + 0.01 && f.y > 100);
    const lastSky = fills.map((f) => f.y === 48 && f.w === W).lastIndexOf(true);
    expect(firstSleigh).toBeGreaterThan(lastSky);
    if (t.decor.trees) expect(firstSleigh).toBeLessThan(firstTree);
  });
});

describe('track banners (WI-20261223-01 AC-FE-06)', () => {
  const xmas = themeById('christmas')!;
  const on = { ...xmas, parts: { ...xmas.parts, greeting: true } };
  const off = { ...xmas, parts: { ...xmas.parts, greeting: false } };
  const run = (t: typeof xmas, center: number) => {
    const { g, fills } = recorder();
    const out = drawScenery(g, { center, span: 0.05 }, true, 0, 'checker', 0, false, t);
    return { fills: fills.slice(), out };
  };
  it('AC-FE-06: a board on two posts at 25% and at 75%, returned like the arches, on the arch chips\' row', () => {
    for (const pct of [25, 75]) {
      const { fills, out } = run(on, pct / 100);
      expect(out.banners.map((b) => b.pct)).toEqual([pct]);
      const b = out.banners[0]!;
      expect(b.x).toBeCloseTo(W * 0.4, 0); // the camera keeps the view centre at 40% of the stage
      expect(b.y).toBeCloseTo((112 * 720) / 1080);
      const board = fills.filter((f) => f.c === hex(xmas.decorColors!.banner) && f.w === 128);
      expect(board).toHaveLength(1);
      expect(board[0]!.y).toBeCloseTo(b.y);
      const posts = fills.filter((f) => f.c === hex(xmas.decorColors!.post) && f.y === b.y && f.y + f.h >= FENCE_TOP);
      expect(posts.map((f) => Math.round(f.x + f.w / 2 - b.x)).sort((p, q) => p - q)).toEqual([-60, 60]);
    }
    expect(run(on, 0.5).out.banners).toEqual([]);
  });
  it('AC-FE-06: with greeting off no board is drawn and none is returned', () => {
    for (const c of [0.25, 0.75]) {
      const { fills, out } = run(off, c);
      expect(out.banners).toEqual([]);
      expect(fills.filter((f) => f.w === 128 && f.c === hex(xmas.decorColors!.banner))).toEqual([]);
    }
  });
});

it('keeps five equal lanes and all paint dashes aligned through camera travel', () => {
  for (const travel of [-19, 0, 41.5, 144, 600]) {
    const fills = draw(0.3, travel);
    const edges = fills.filter(f => f.c === COLOR.laneLine && f.w === W && f.h === 2);
    expect(edges).toHaveLength(6);
    expect(edges[0]!.y + 1).toBeCloseTo(LANES_TOP);
    expect(edges[5]!.y + 1).toBeCloseTo(TRACK_END);
    for (const [r, edge] of edges.entries()) {
      expect(edge.y + 1).toBeCloseTo(LANES_TOP + r * ROW_PITCH);
      const dashes = fills.filter(f => f.y === edge.y && f.w === 36);
      expect(dashes.length).toBeGreaterThan(7);
      for (const dash of dashes) expect((dash.x + travel) / 144).toBeCloseTo(Math.round((dash.x + travel) / 144));
    }
  }
});

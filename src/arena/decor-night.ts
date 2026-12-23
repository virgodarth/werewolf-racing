// WI-20261223-02 night parts (FR-223 to FR-229, design spec direction A "Phố giao thừa"): the moon, fireworks, mist,
// road props and the finish where both New Years meet. Named by part, never by theme (A-694); each part is drawn only
// when its switch is on (FR-227). Pure functions of world position, the camera view, the switches and (fireworks only)
// a wall-clock phase passed in: no engine import, no randomness and no clock of its own (BR-15, BR-16, AC-FE-04).
import type Phaser from 'phaser';
import { hex } from '../styles/scene';
import type { NightColors, NightParts } from '../styles/themes';
import { screenX, type View } from './camera';
import type { Geo } from './decor';
import { settingAt } from './journey';
import { planScenery, SCENERY_PX as px } from './scenery';

type G = Phaser.GameObjects.Graphics;
const W = 1280;
const AREA = { x0: 0, y0: 48, w: W, h: 608 };
const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
const mod = (v: number, m: number) => ((v % m) + m) % m;

/** The moon, as Christmas places it (A-652): centre and radius in stage px. */
export const MOON = { x: 236, y: 76, r: 16 };

/** FR-223: the moon with its shading; drawn in every setting, whatever the fireworks switch. */
export function drawMoon(g: G, c: NightColors): void {
  g.fillStyle(hex(c.moon), 0.08).fillCircle(MOON.x, MOON.y, MOON.r * 1.6);
  g.fillStyle(hex(c.moon)).fillCircle(MOON.x, MOON.y, MOON.r);
  g.fillStyle(hex(c.moonShade)).fillRect(MOON.x - 9, MOON.y - 6, px * 2, px * 2).fillRect(MOON.x + 3, MOON.y + 4, px * 3, px * 2);
}

// ---------- fireworks (A-652, A-653) ----------

/** Burst cells every 256 px on the far layer; at most 6 centres fall in the 1,280 px view widened by r each side. */
const CELL = 256;
const R_MIN = 14;
const R_MAX = 24;
/** The sky band a burst stays inside: y - r ≥ 50 and y + r ≤ 131 (FR-223). */
export const BURST_TOP = 50;
export const BURST_BOTTOM = 131;
const CYCLE = 4000;
/** A cell's centre sits within ±20 px of the cell's middle. */
const JITTER = 20;
/** Ring 0.3 s, open 0.6 s, fade 0.9 s, then 2.2 s dark (A-652). */
const RING_END = 300;
const OPEN_END = 900;
const FADE_END = 1800;
/** The finish arch boards' box at either arch (version 12 board with its rim, the cổng chào board), for the keep-out. */
const ARCH_TOP = (112 * 720) / 1080;
export const ARCH_KEEP = { half: 56, top: ARCH_TOP - 8, bottom: ARCH_TOP + px * 5 + 3 };
const KEEP_GAP = 8;

export interface Burst {
  x: number;
  y: number;
  r: number;
  colour: string;
  stage: 'ring' | 'open' | 'fade';
}

/** S1: k mod 6 = 0; S2 to S4: k mod 6 in {0, 3}; S5: every cell (A-652). */
const shows = (setting: number, k: number) => (setting === 4 ? true : setting === 0 ? mod(k, 6) === 0 : mod(k, 3) === 0);

/** Distance from (x, y) to the box [x0, x1] by [y0, y1]; 0 inside. */
const toBox = (x: number, y: number, x0: number, x1: number, y0: number, y1: number) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));

/**
 * FR-223, A-652, A-653: the bursts in view for a camera view. Which cells burst is a fixed pattern by setting (the view
 * centre's), not a probability; `cut` (cut step 1, FR-222) keeps even cells only. Each cell's radius, height, colour
 * and cycle offset come from a hash of the cell; the stage from the wall-clock phase. Under reduced motion every burst
 * the pattern shows is fully open, in place (NFR-108). A burst whose centre lies within r + 8 px of an arch board is
 * not drawn.
 */
export function bursts(view: View, phaseMs: number, reduced: boolean, cut: boolean, colours: readonly string[] = ['#EBA94A', '#C8323A', '#4FCB95', '#E6E9F5']): Burst[] {
  const far = planScenery(view, AREA, reduced).far;
  const setting = settingAt(view.center);
  const arches = [screenX(0, view, AREA.x0, AREA.w), screenX(1, view, AREA.x0, AREA.w)];
  const out: Burst[] = [];
  for (let k = Math.floor((-R_MAX - JITTER - far - CELL / 2) / CELL); far + CELL / 2 + k * CELL < W + R_MAX + JITTER; k++) {
    if (!shows(setting, k) || (cut && mod(k, 2) !== 0)) continue;
    const h = hash(k, 2027);
    const r = R_MIN + (h % (R_MAX - R_MIN + 1));
    const x = far + CELL / 2 + k * CELL + ((h >>> 5) % (JITTER * 2 + 1)) - JITTER;
    if (x < -r || x >= W + r) continue;
    const y = BURST_TOP + r + ((h >>> 11) % (BURST_BOTTOM - BURST_TOP - 2 * r + 1));
    if (arches.some((ax) => toBox(x, y, ax - ARCH_KEEP.half, ax + ARCH_KEEP.half, ARCH_KEEP.top, ARCH_KEEP.bottom) < r + KEEP_GAP)) continue;
    const t = mod(phaseMs + ((h >>> 17) % CYCLE), CYCLE);
    const stage = reduced ? 'open' : t < RING_END ? 'ring' : t < OPEN_END ? 'open' : t < FADE_END ? 'fade' : null;
    if (stage) out.push({ x, y, r, colour: colours[(h >>> 3) % colours.length] as string, stage });
  }
  return out;
}

/** A burst: a white heart and 12 rays of sparks 2 x 2 px; 2 sparks at 0.6 r while it rings; dim and drooping as it fades. */
export function drawBurst(g: G, b: Burst): void {
  const n = b.stage === 'ring' ? 2 : 3;
  const rr = b.stage === 'ring' ? b.r * 0.6 : b.r;
  const a = b.stage === 'fade' ? 0.45 : 1;
  const col = hex(b.colour);
  g.fillStyle(0xffffff, a).fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    for (let j = 1; j <= n; j++) {
      const d = (rr * j) / n;
      g.fillStyle(j === 1 ? 0xffffff : col, a).fillRect(b.x + Math.cos(ang) * d - 1, b.y + Math.sin(ang) * d - 1 + (b.stage === 'fade' ? j * 1.5 : 0), 2, 2);
    }
  }
}

// ---------- mist (A-661) ----------

/** The mist band: just above the fence, never over the track rows. */
export const MIST_TOP = 232;
export const MIST_BOTTOM = 248;

/** Two stacked translucent bands, composite at most 26% at the core (30% in S3); still, so reduced motion needs nothing. */
export function drawMist(g: G, geo: Geo, c: NightColors, setting: number): void {
  const bottom = Math.min(MIST_BOTTOM, geo.fenceTop);
  const h = bottom - MIST_TOP;
  const o = setting === 2 ? 0.16 : 0.14;
  g.fillStyle(hex(c.mist), o).fillRect(0, MIST_TOP, geo.w, h);
  g.fillStyle(hex(c.mist), o * 0.8).fillRect(0, MIST_TOP + h * 0.3, geo.w, h * 0.4);
}

/** The sky's night parts, drawn after the sky bands and stars: the moon always, then the bursts when `fireworks` is on. */
export function drawNightSky(g: G, view: View, phaseMs: number, reduced: boolean, parts: NightParts, c: NightColors): void {
  drawMoon(g, c);
  if (!parts.fireworks) return;
  for (const b of bursts(view, phaseMs, reduced, parts.fireworksSparse, c.burst)) drawBurst(g, b);
}

// ---------- road props (FR-225, A-651; design spec "Course placement") ----------

/** A rect in colour `c` (and alpha), for the prop drawers below. */
const R = (g: G, x: number, y: number, w: number, h: number, c: string, a = 1) => g.fillStyle(hex(c), a).fillRect(x, y, w, h);
/** Which setting the drawing at screen x belongs to, as the setting layers decide it (from or to the blend front). */
export type SettingOf = (x: number) => number;
/** The props layer's offsets (scenery.ts planScenery): mid, near (the tall-prop layer) and fore. */
export interface Layers {
  mid: number;
  near: number;
  fore: number;
}
/** Cell k of a layer at `off + k * step`, for every cell whose x lies in [-pad, w + pad). */
function cells(off: number, step: number, w: number, pad: number, fn: (x: number, k: number) => void): void {
  for (let k = Math.ceil((-pad - off) / step); off + k * step < w + pad; k++) fn(off + k * step, k);
}

/** A round red lantern on a cord with gold caps and a glow; `s` scales it. */
function lantern(g: G, c: NightColors, x: number, y: number, s = 1): void {
  R(g, x - 0.5, y - 6 * s, 1, 6 * s, c.ink);
  R(g, x - 3 * s, y, 6 * s, 1.5 * s, c.gold);
  R(g, x - 4 * s, y + 1.5 * s, 8 * s, 6 * s, c.crimson);
  R(g, x - 3 * s, y + 7.5 * s, 6 * s, 1.5 * s, c.gold);
  R(g, x - 0.5, y + 9 * s, 1, 3 * s, c.crimson);
  R(g, x - 2 * s, y + 3 * s, 1.5 * s, 3 * s, c.glow, 0.7);
}

/** A sagging cord from x0 to x1 at y with small lanterns every `step` px (S5 poles). */
function lanternString(g: G, c: NightColors, x0: number, x1: number, y: number, step = 26): void {
  for (let x = x0; x < x1; x += 4) R(g, x, y + Math.sin((Math.PI * (x - x0)) / (x1 - x0)) * 8, 4, 1, c.ink);
  for (let x = x0 + step / 2; x < x1; x += step) lantern(g, c, x, y + 8.8 * Math.sin((Math.PI * (x - x0)) / (x1 - x0)) + 2, 0.8);
}

/** Hoa đào (pink) or hoa mai (amber) on a trunk, with three red envelopes (lì xì). */
function blossomTree(g: G, c: NightColors, x: number, base: number, kind: 'dao' | 'mai', k: number): void {
  R(g, x - 2, base - 26, 4, 26, c.wood);
  R(g, x - 10, base - 22, 9, 2, c.wood);
  R(g, x + 2, base - 18, 9, 2, c.wood);
  g.fillStyle(hex(kind === 'dao' ? c.dao : c.mai));
  for (let i = 0; i < 26; i++) {
    const q = hash(i, k);
    g.fillRect(x - 18 + (q % 36), base - 44 + ((q >>> 7) % 24), 3, 3);
  }
  for (const [dx, dy] of [[-12, -22], [8, -26], [-3, -34]] as const) {
    R(g, x + dx, base + dy, 4, 5, c.crimson);
    R(g, x + dx + 1, base + dy + 1.5, 2, 1, c.gold);
  }
}

/** A market booth: red banner with a gold edge, posts, a counter, glowing jars and a hanging scroll. */
function stall(g: G, c: NightColors, x: number, base: number): void {
  R(g, x - 20, base - 30, 40, 4, c.crimson);
  R(g, x - 20, base - 26, 40, 2, c.gold);
  R(g, x - 18, base - 26, 2, 26, c.wood);
  R(g, x + 16, base - 26, 2, 26, c.wood);
  R(g, x - 16, base - 10, 32, 10, c.wood);
  R(g, x - 12, base - 15, 4, 5, c.glow);
  R(g, x - 4, base - 15, 4, 5, c.jade);
  R(g, x + 4, base - 15, 4, 5, c.glow);
  R(g, x - 6, base - 25, 4, 10, c.paper);
  R(g, x - 5, base - 23, 2, 1, c.ink);
  R(g, x - 5, base - 20, 2, 1, c.ink);
}

/** A frosted pine: four tiers with frost on each. */
function pine(g: G, c: NightColors, x: number, base: number): void {
  R(g, x - 1.5, base - 4, 3, 4, c.wood);
  for (let i = 0; i < 4; i++) {
    const w = 22 - i * 5;
    R(g, x - w / 2, base - 11 - i * 7, w, 7, c.jadeDeep);
    R(g, x - w / 2, base - 11 - i * 7, w, 1.5, c.frost);
  }
}

/** The koi pond (rows of an ellipse) with two koi and an arched stone bridge over it. */
function koiBridge(g: G, c: NightColors, x: number, base: number): void {
  for (let dy = -10; dy < 0; dy += 2) {
    const half = 44 * Math.sqrt(1 - ((dy + 5) / 6) ** 2 || 0);
    R(g, x - half, base + dy, half * 2, 2, c.pond);
  }
  R(g, x - 20, base - 6, 4, 2, c.glow);
  R(g, x + 14, base - 4, 4, 2, c.crimson);
  for (let dx = -40; dx < 40; dx += 2) {
    const y = base - 2 - Math.cos((dx / 40) * (Math.PI / 2)) * 28;
    R(g, x + dx, y - 3, 2, 6, c.stone);
    R(g, x + dx, y - 4, 2, 1, c.frost);
  }
}

/** A sky-lantern brazier on the dikes: bronze bowl, gold rim, fire, a paper lantern about to rise. */
function brazier(g: G, c: NightColors, x: number, base: number): void {
  R(g, x - 6, base - 8, 12, 8, c.bronze);
  R(g, x - 8, base - 10, 16, 2, c.gold);
  R(g, x - 3, base - 14, 6, 4, c.glow);
  R(g, x - 4, base - 26, 8, 8, c.paper, 0.9);
  R(g, x - 3, base - 22, 6, 3, c.glow, 0.8);
}

/** The wish tree: a round crown hung with crimson and paper tags. */
function wishTree(g: G, c: NightColors, x: number, base: number): void {
  R(g, x - 2, base - 30, 4, 30, c.wood);
  g.fillStyle(hex(c.jadeDeep)).fillCircle(x, base - 38, 16);
  for (let i = 0; i < 9; i++) {
    const q = hash(i, 77);
    R(g, x - 13 + (q % 26), base - 46 + ((q >>> 5) % 18), 2, 5, i % 2 ? c.crimson : c.paper);
  }
}

/** Firework mortar crates: three wooden crates with crimson bands, a gold seal and fuse holes. */
function crates(g: G, c: NightColors, x: number, base: number): void {
  R(g, x - 14, base - 10, 12, 10, c.wood);
  R(g, x, base - 10, 12, 10, c.wood);
  R(g, x - 7, base - 19, 12, 9, c.wood);
  R(g, x - 12, base - 6, 8, 2, c.crimson);
  R(g, x + 2, base - 6, 8, 2, c.crimson);
  R(g, x - 5, base - 15, 8, 2, c.gold);
  R(g, x - 10, base - 13, 2, 3, c.ink);
  R(g, x + 4, base - 13, 2, 3, c.ink);
}

/** The drum stage: a low platform, a crimson drum with a gold band and a paper top, a drumstick. */
function drumStage(g: G, c: NightColors, x: number, base: number): void {
  R(g, x - 22, base - 6, 44, 6, c.wood);
  R(g, x - 22, base - 7, 44, 1.5, c.gold);
  g.fillStyle(hex(c.crimson)).fillCircle(x, base - 16, 10);
  R(g, x - 11, base - 17, 22, 2, c.gold);
  R(g, x - 9, base - 27, 18, 2, c.paper);
  R(g, x + 12, base - 20, 1.5, 12, c.wood);
}

/** Each setting's tall-prop kinds, one per 240 px cell by a hash of the cell (A-651); `null` cells stay empty. */
type PropKind = 'stall' | 'dao' | 'mai' | 'pine' | 'brazier' | 'wishTree' | 'drum' | 'crates';
const PROPS: readonly (readonly PropKind[])[] = [['stall', 'dao'], ['brazier', 'pine', 'wishTree'], ['mai'], ['drum', 'crates', 'pine'], ['mai', 'dao', 'crates']];
const SWITCH: Record<PropKind, keyof NightParts> = { stall: 'marketStalls', dao: 'blossoms', mai: 'blossoms', pine: 'pines', brazier: 'braziers', wishTree: 'wishTree', drum: 'drumStage', crates: 'mortarCrates' };
/** The kind standing in tall-prop cell k of a setting; it depends on no switch, so a part off never moves another. */
export const propKind = (setting: number, k: number): PropKind => {
  const list = PROPS[setting] as readonly PropKind[];
  return list[hash(k, 61) % list.length] as PropKind;
};

const PROP_DRAW: Record<PropKind, (g: G, c: NightColors, x: number, base: number, k: number) => void> = {
  stall: (g, c, x, base) => stall(g, c, x, base),
  dao: (g, c, x, base, k) => blossomTree(g, c, x, base, 'dao', k),
  mai: (g, c, x, base, k) => blossomTree(g, c, x, base, 'mai', k),
  pine: (g, c, x, base) => pine(g, c, x, base),
  brazier: (g, c, x, base) => brazier(g, c, x, base),
  wishTree: (g, c, x, base) => wishTree(g, c, x, base),
  drum: (g, c, x, base) => drumStage(g, c, x, base),
  crates: (g, c, x, base) => crates(g, c, x, base),
};

/**
 * FR-225, FR-229: the road props behind the fence, base on the fence line: one per 240 px cell at offset 180 of the
 * tall-prop layer; the S1 eave lanterns (houses of the mid layer), the S5 lantern strings between the shipped poles and
 * the S3 koi pond with its bridge once per 1,280 px. Nothing reaches the track rows; they react to nothing.
 */
export function drawNightProps(g: G, L: Layers, geo: Geo, parts: NightParts, c: NightColors, settingOf: SettingOf): void {
  const base = geo.fenceTop;
  if (parts.lanterns) {
    const eave = geo.skyEnd + (geo.trackTop - geo.skyEnd) * 0.25; // the S1 houses' roof line (scenery-draw drawS1)
    cells(L.mid + 40, 140, geo.w, px * 18, (x) => {
      if (settingOf(x) !== 0) return;
      lantern(g, c, x + px * 2, eave + 6, 0.7);
      lantern(g, c, x + px * 14, eave + 6, 0.7);
    });
    cells(L.near, 120, geo.w, 120, (x) => {
      if (settingOf(x) === 4) lanternString(g, c, x + px * 30, x + 120, geo.skyTop + px * 10);
    });
  }
  if (parts.koiPond) cells(L.near + 640, 1280, geo.w, 48, (x) => settingOf(x) === 2 && koiBridge(g, c, x, base));
  cells(L.near + 180, 240, geo.w, 32, (x, k) => {
    const kind = propKind(settingOf(x), k);
    if (parts[SWITCH[kind]]) PROP_DRAW[kind](g, c, x, base, k);
  });
}

/** A-672: crimson and gold ties on the fence posts (the `lanterns` part), at the posts' 40 px pitch. */
export function drawFenceTies(g: G, fenceShift: number, geo: Geo, c: NightColors): void {
  for (let x = -40 + fenceShift, i = 0; x < geo.w; x += 40, i++) R(g, x, geo.fenceTop + px, px, px * 1.5, i % 2 ? c.crimson : c.gold);
}

/** A-672: potted hoa mai and hoa đào on the foreground curb every 150 px (the blossom trees part). */
export function drawPots(g: G, fore: number, top: number, bottom: number, c: NightColors): void {
  cells(fore + 75, 150, 1280, 16, (x, k) => {
    const y = bottom - 10;
    R(g, x - 5, y, 10, 8, c.crimson);
    R(g, x - 6, y - 1, 12, 2, c.gold);
    R(g, x - 0.5, y - 7, 1, 6, c.wood);
    g.fillStyle(hex(k % 2 ? c.dao : c.mai));
    for (let i = 0; i < 7; i++) {
      const q = hash(i, k);
      g.fillRect(x - 7 + (q % 13), Math.max(top + 2, y - 14 + ((q >>> 6) % 7)), 2, 2);
    }
  });
}

// ---------- the finish, where both New Years meet (FR-224 arch dressing, FR-225, FR-226; design spec "Arena layout") ----------

/** 3 x 5 numerals for the year sign (no letters, so no word or brand can be drawn, A-698). */
const DIGITS: Record<string, string> = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111',
};

/** The "2027" sign (34 x 12): paper numerals on crimson deep with a gold top line; the year from the season row. */
function yearSign(g: G, c: NightColors, cx: number, y: number, year: string): void {
  R(g, cx - 17, y, 34, 12, c.crimsonDeep);
  R(g, cx - 17, y, 34, 1, c.gold);
  const chars = [...year].filter((ch) => ch in DIGITS);
  const x0 = cx - (chars.length * 8 - 2) / 2;
  g.fillStyle(hex(c.paper));
  chars.forEach((ch, i) => {
    [...(DIGITS[ch] as string)].forEach((bit, j) => bit === '1' && g.fillRect(x0 + i * 8 + (j % 3) * 2, y + 1 + Math.floor(j / 3) * 2, 2, 2));
  });
}

/** A-636, A-666: the midnight dial, r 11 with a 2 px gold ring, 12 ticks, both hands on 12, a crimson hub; no digits run. */
function dial(g: G, c: NightColors, cx: number, cy: number): void {
  const r = 11;
  g.fillStyle(hex(c.gold)).fillCircle(cx, cy, r + 2);
  g.fillStyle(hex(c.paper)).fillCircle(cx, cy, r);
  g.fillStyle(hex(c.ink));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.fillRect(cx + Math.sin(a) * (r - 3) - 0.75, cy - Math.cos(a) * (r - 3) - 0.75, 1.5, 1.5);
  }
  g.fillRect(cx - 1, cy - r + 3, 2, r - 3).fillRect(cx - 1.5, cy - r * 0.6, 3, r * 0.6);
  R(g, cx - 1.5, cy - 1.5, 3, 3, c.crimson);
}

/** The clocktower body: stone shaft, eaves, a stepped crimson-deep roof to the apex at `top`, a gold spire, lit slits. */
function clocktower(g: G, c: NightColors, x: number, top: number, base: number): void {
  const w = 34;
  R(g, x - w / 2, top + 26, w, base - top - 26, c.stone);
  R(g, x - w / 2 - 1, top + 22, w + 2, 4, c.ink);
  for (let i = 0; i < 11; i++) {
    const rw = ((w + 2) * (i + 1)) / 11;
    R(g, x - rw / 2, top + i * 2, rw, 2, c.crimsonDeep);
  }
  R(g, x - 1, top - 8, 2, 8, c.gold);
  for (let y = top + 72; y < base - 8; y += 14) R(g, x - 4, y, 8, 6, c.glow);
}

/** A coupe tower on a draped table, two bottles with gold foil and plain labels. */
function champagne(g: G, c: NightColors, x: number, base: number): void {
  R(g, x - 16, base - 10, 32, 10, c.crimson);
  R(g, x - 16, base - 11, 32, 2, c.paper);
  R(g, x - 14, base - 2, 28, 2, c.gold);
  for (const [gx, gy] of [[-9, -15], [-3, -15], [3, -15], [9, -15], [-6, -19], [0, -19], [6, -19], [-3, -23], [3, -23], [0, -27]] as const) {
    R(g, x + gx - 3, base + gy, 6, 2, c.gold);
    R(g, x + gx - 0.5, base + gy + 2, 1, 2, c.paper);
  }
  for (const bx of [-24, 22]) {
    R(g, x + bx, base - 16, 4, 16, c.jadeDeep);
    R(g, x + bx + 1, base - 20, 2, 4, c.jadeDeep);
    R(g, x + bx, base - 21, 4, 2, c.gold);
    R(g, x + bx, base - 10, 4, 3, c.paper);
  }
}

/** Đinh Mùi (A-632): a sitting goat, 26 x 26, cream with gold horns and a crimson scarf; not a runner, behind the fence. */
function goat(g: G, c: NightColors, x: number, base: number): void {
  const u = 2;
  const y = base - 24;
  const cellsOf = (colour: string, list: readonly (readonly [number, number, number, number])[]) => list.forEach(([a, b, w, h]) => R(g, x + a * u, y + b * u, w * u, h * u, colour));
  cellsOf(c.goat, [[2, 4, 8, 5], [9, 1, 4, 4], [1, 9, 2, 3], [8, 9, 2, 3], [0, 5, 2, 2]]);
  cellsOf(c.gold, [[10, -1, 3, 1], [12, 0, 1, 2], [9, -1, 1, 1]]);
  cellsOf(c.crimson, [[8, 5, 3, 1]]);
  cellsOf(c.ink, [[12, 2, 1, 1], [11, 5, 1, 2]]);
}

/** The cổng chào's board top (design spec: 112 x 20 from y 66.7, 1080p 100). */
const GATE_TOP = 100 * (720 / 1080);
/** The clocktower's roof apex and centre offset from the arch (design spec). */
const TOWER_TOP = 84;
const TOWER_DX = 125;

/**
 * The finish dressing at arch x `ax` (version 12's garland is off under this theme): the cổng chào (`greeting`, A-672),
 * the clocktower (`clocktower`), the midnight dial, year sign and champagne (`midnightClock`; with the tower off the dial
 * and sign stand on a post beside the champagne, A-666) and the Goat (`goat`); the sign and the Goat only when the
 * season row holds them (FR-226, A-643).
 */
export function drawFinishNight(g: G, ax: number, geo: Geo, parts: NightParts, c: NightColors, season: { yearSign: string | null; zodiac: string | null } | null): void {
  const base = geo.fenceTop;
  if (parts.greeting) {
    for (const dx of [-43, 43]) {
      R(g, ax + dx - 3, base - 180, 6, 180, c.crimson);
      R(g, ax + dx - 5, GATE_TOP + 20, 10, 4, c.gold);
    }
    R(g, ax - 56, GATE_TOP, 112, 20, c.gold);
    R(g, ax - 54, GATE_TOP + 2, 108, 16, c.crimsonDeep);
    lantern(g, c, ax - 36, 98, 1.3);
    lantern(g, c, ax + 36, 98, 1.3);
  }
  if (parts.goat && season?.zodiac === 'goat') goat(g, c, ax - 173, base);
  if (parts.clocktower) clocktower(g, c, ax + TOWER_DX, TOWER_TOP, base);
  if (parts.midnightClock) {
    champagne(g, c, ax + 76, base);
    const onTower = parts.clocktower;
    const cx = ax + (onTower ? TOWER_DX : 118);
    const cy = onTower ? TOWER_TOP + 38 : 192 + 13;
    if (!onTower) R(g, cx - 1, cy + 13, 2, base - cy - 13, c.wood);
    dial(g, c, cx, cy);
    if (season?.yearSign) yearSign(g, c, cx, cy + 16, season.yearSign);
  }
}

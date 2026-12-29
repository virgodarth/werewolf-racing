// The scenery drawing (FR-62, A-182, AC-FE-03 a; WI-20261211-01 FR-90 to FR-95): the stage geometry, the palette and
// drawScenery. It reads the camera view and a wall-clock phase only; no engine import, no randomness (BR-15, BR-16).
// Task 7.a (AC-FE-04 a): S2, the S2-to-S3 blend, S3, the halfway bridge, the egret and the sampan. After Virgo's go
// (2026-12-17): S1, S4 and S5, the arches, their details and the finish confetti (T-FE-06 to T-FE-08).
import type Phaser from 'phaser';
import { hex, SCENE, SCENERY_COLORS, type SettingPalette } from '../styles/scene';
import { normalTheme, type Theme } from '../styles/themes';
import { BANNER_W, dressArch, drawBackProps, drawBanner, drawBigTree, drawEveSky, drawForeProps, drawFlakes, drawLights, drawSleigh, drawStars, drawTrees, sleighAt, SLEIGH_H, SLEIGH_W, type Geo } from './decor';
import { ambientAt, anchorsIn, type Ambient } from './ambient';
import { baselineY, LOWERED, ROWS } from './draw';
import { atOf, courseK, screenX, worldAt, type View } from './camera';
import { planJourney, settingAt, type JourneyPlan, type Setting } from './journey';
import { ditherSpecks, type FinishLook, planScenery, SCENERY_PX, type SceneryPlan } from './scenery';

export const W = 1280;
export const H = 720;
/** Race area (A-176): y 48 to 656 on the 1280x720 stage (72 to 984 at 1080p); the band below is 64 px (8.9%). */
export const AREA = { x0: 0, y0: 48, w: W, h: 608 };
export const BAND_Y = AREA.y0 + AREA.h;
/** Design O1 (AC-FE-18 b): the sky ends at 200 px at 1080p (128 px of sky), leaving a 192 px strip above the track. */
export const SKY_END = (200 * H) / 1080;
/** Row 34: the track spans the 5 rows; landscape above it and a foreground strip below it. 84 px above row 0 at 1080p. */
export const TRACK_TOP = baselineY(0, H) - (84 * H) / 1080;
export const TRACK_END = baselineY(ROWS - 1, H) + 32; // row 35: the lowest stagger depth is 21 stage px below the baseline
export const ROW_PITCH = baselineY(1, H) - baselineY(0, H);
/**
 * WI-20261223-02 FR-300, AC-FE-56: under a theme with ornaments the track is the 5 feet bands of 119 px, 325 to 920 at 1080p
 * (draw.ts LOWERED), so its five lanes are equal (Virgo, 2026-12-25: "you can reduce it to 119 px each, add more
 * Surrounding landscape"); an earth kerb fills the 8 px down to the foreground. The code-drawn landscape above the track
 * (the Normal fallback, the bridge) is squashed vertically by LANDSCAPE_SQUASH about the race area's top to end at its top.
 */
export const LOW_TRACK_TOP = (LOWERED.feetTop * H) / 1080;
export const LOW_TRACK_END = ((LOWERED.feetTop + LOWERED.band * ROWS) * H) / 1080;
/** The marker chips hang this much lower there; the arches and track banners keep their height, in front of the sky, on longer posts. */
export const LOW_DROP = (53 * H) / 1080;
/** The top of the first of five equal lanes; a darker strip runs from there up to the fence. */
export const LANES_TOP = TRACK_END - ROWS * ROW_PITCH;
export const LANDSCAPE_SQUASH = (LOW_TRACK_TOP - AREA.y0) / (TRACK_TOP - AREA.y0);
/** AC-FE-18 c: the 10% chips' row, a fixed 170 px (1080p) above the track top, as built before O1. */
export const MARKERS_TOP = TRACK_TOP - (170 * H) / 1080;
export const COLOR = {
  plate: 0x241b5e,
  plate2: 0x3a2f7a,
  sky: 0xffd9b0,
  cloud: 0xfff1e0,
  hill: 0xe7a46b,
  hillFar: 0xd99a74,
  roof: 0xa8524a,
  wall: 0xf3d9b8,
  treeDark: hex(SCENERY_COLORS.treeDark),
  flower: hex(SCENERY_COLORS.flower),
  tree: hex(SCENERY_COLORS.tree),
  fence: hex(SCENERY_COLORS.fence),
  field: hex(SCENERY_COLORS.field),
  road: hex(SCENERY_COLORS.road),
  roadDark: hex(SCENERY_COLORS.roadDark),
  speck: hex(SCENERY_COLORS.speck),
  laneLine: hex(SCENERY_COLORS.laneLine),
  density: 0x8f86d6,
  muted: 0xc9c3ee,
  signal: 0xffd23f,
  white: 0xffffff,
};

type G = Phaser.GameObjects.Graphics;
const px = SCENERY_PX;
/** The fence line: a rail 3 scenery px above the track and posts 5 px tall (built geometry). */
export const FENCE_TOP = TRACK_TOP - px * 5;
/** Blend front edge: 48 scenery px of 2 x 2 blocks (FR-91). */
const EDGE = px * 48;
/**
 * The front's centre at blend weight `w`: at the followed runner (`at` of the width) when w = 0.5 (FR-91), and fully off
 * the screen at w = 0 and 1, wherever that runner stands (WI-20261227-01), so the edge enters from the right and leaves at
 * the left (RV-FE-S1-04).
 */
export const blendFront = (w: number, at: number): number => (at + (0.5 - w) * (2 * Math.max(at, 1 - at))) * W + (0.5 - w) * EDGE;
const BLOCK = px * 2;
const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
const mod = (v: number, m: number) => ((v % m) + m) % m;

/** The palettes as numbers, parsed once (RV-FE-S1-05). */
interface Pal {
  sky: readonly string[];
  far: readonly number[];
  ground: readonly number[];
  props: readonly number[];
  fence: number;
}
const pal = (s: SettingPalette): Pal => ({ sky: s.sky, far: s.far.map(hex), ground: s.ground.map(hex), props: s.props.map(hex), fence: hex(s.fence) });
type Colors = Record<keyof Theme['colors'], number>;
/** WI-20261222-01 FR-186: a theme's palettes and nine scenery colours as numbers, parsed once per theme. */
const parsed = new WeakMap<Theme, { pal: Record<Setting, Pal>; c: Colors }>();
function themed(t: Theme): { pal: Record<Setting, Pal>; c: Colors } {
  let v = parsed.get(t);
  if (!v) parsed.set(t, (v = { pal: t.palettes.map(pal) as unknown as Record<Setting, Pal>, c: Object.fromEntries(Object.entries(t.colors).map(([k, x]) => [k, hex(x)])) as Colors }));
  return v;
}
/** The palettes of the theme being drawn: set at the top of drawScenery, read by the setting drawers below. */
let PAL = themed(normalTheme()).pal;
/** FR-182: the snow-cap colour while the theme's `snowCaps` is on, else null (no call is made, so Normal draws as before). */
let CAP: number | null = null;
/** WI-20261223-01 FR-192: the lit-window colour while `eveSky` is on, else null (no call, so the drawing is version 12's). */
let WIN: number | null = null;

/** A lit window, clipped like the building it sits on; the fill goes back to `restore` for the caller's loop. */
function lit(g: G, x: number, y: number, w: number, h: number, xa: number, xb: number, restore?: number): void {
  if (WIN === null) return;
  g.fillStyle(WIN);
  rect(g, x, y, w, h, xa, xb);
  if (restore !== undefined) g.fillStyle(restore);
}

/** A snow cap one scenery px tall on top of a shape, clipped like it; the fill goes back to `restore` for the caller's loop. */
function cap(g: G, x: number, y: number, w: number, xa: number, xb: number, restore?: number): void {
  if (CAP === null) return;
  g.fillStyle(CAP);
  rect(g, x, y, w, px, xa, xb);
  if (restore !== undefined) g.fillStyle(restore);
}
const SHIRTS = SCENE.shirts.map(hex);
/** RV-UX-Sa-10: white confetti on the S5 sky is 1.49:1, so the finish leaves it out. */
const CONFETTI = SCENE.confetti.filter((c) => c !== '#FFFFFF').map(hex);
const n = (v: number | undefined) => v as number;

const lerp = (a: string, b: string, w: number) => {
  const ca = hex(a);
  const cb = hex(b);
  const ch = (sh: number) => Math.round(((ca >> sh) & 255) * (1 - w) + ((cb >> sh) & 255) * w) << sh;
  return ch(16) | ch(8) | ch(0);
};

/** A rect clipped to the columns [xa, xb). */
function rect(g: G, x: number, y: number, w: number, h: number, xa: number, xb: number): void {
  const l = Math.max(x, xa);
  const r = Math.min(x + w, xb);
  if (r > l) g.fillRect(l, y, r - l, h);
}

/**
 * A circle clipped to [xa, xb): whole when it lies inside, or when only the screen edge cuts it; else drawn as half-
 * scenery-px row slices, so a crown in a blend column stops at the column (RV-FE-S1-02, RV-UX-Sa-01).
 */
function disc(g: G, cx: number, cy: number, r: number, xa: number, xb: number): void {
  if ((cx - r >= xa || xa <= 0) && (cx + r <= xb || xb >= W)) {
    g.fillCircle(cx, cy, r);
    return;
  }
  const dy = px * 0.5;
  for (let y = -r; y < r; y += dy) {
    const m = y + dy / 2;
    const half = Math.sqrt(Math.max(0, r * r - m * m));
    rect(g, cx - half, cy + y, half * 2, dy, xa, xb);
  }
}

/**
 * RV-FE-S1-01, RV-UX-Sa-02: a layer's cells by world index. Cell k stands at `off + k * step` (`off` is the layer's
 * unwrapped offset), so its pattern belongs to the world cell and never jumps when the layer moves. `fn` runs for each
 * cell whose drawing, `left` px before and `right` px after x, meets [xa, xb) (RV-FE-S1-02: culled by extent).
 */
function cells(off: number, step: number, xa: number, xb: number, left: number, right: number, fn: (x: number, k: number) => void): void {
  for (let k = Math.floor((xa - right - off) / step); off + k * step - left < xb; k++) {
    const x = off + k * step;
    if (x + right > xa) fn(x, k);
  }
}

/** S1 Quảng trường làng: hills and a communal-house roof (0.15); earth with houses and striped awnings (0.3); a banyan (0.5). */
function drawS1(g: G, p: SceneryPlan, xa: number, xb: number): void {
  const P = PAL[0];
  const [wall, roof, awnA, awnB, commRoof, banyanLeaf, bark] = P.props as [number, number, number, number, number, number, number];
  g.fillStyle(n(P.far[0]));
  cells(p.far, px * 5, xa, xb, 0, px * 5, (x, k) => {
    const h = 8 + mod(k * 7, 9);
    rect(g, x, SKY_END - h * px * 0.6, px * 5, h * px * 0.6, xa, xb);
    cap(g, x, SKY_END - h * px * 0.6, px * 5, xa, xb, n(P.far[0]));
  });
  // the communal house (đình): a wide curved roof on the far layer, once per 360 px
  cells(p.far + 150, 360, xa, xb, px * 16, px * 16, (x) => {
    g.fillStyle(n(P.far[1]));
    rect(g, x - px * 14, SKY_END - px * 7, px * 28, px * 3, xa, xb);
    g.fillStyle(commRoof);
    rect(g, x - px * 10, SKY_END - px * 10, px * 20, px * 3, xa, xb);
    rect(g, x - px * 16, SKY_END - px * 8, px * 2, px, xa, xb);
    rect(g, x + px * 14, SKY_END - px * 8, px * 2, px, xa, xb);
    cap(g, x - px * 10, SKY_END - px * 10, px * 20, xa, xb);
    for (const dx of [-8, -1, 6]) lit(g, x + px * dx, SKY_END - px * 6, px * 2, px, xa, xb); // three openings under the roof
  });
  const stripH = TRACK_TOP - SKY_END;
  g.fillStyle(n(P.ground[0]));
  rect(g, 0, SKY_END, W, stripH, xa, xb);
  // houses with striped awnings along the square
  const y = SKY_END + stripH * 0.25;
  cells(p.mid + 40, 140, xa, xb, px, px * 18, (x) => {
    g.fillStyle(wall);
    rect(g, x, y, px * 16, px * 12, xa, xb);
    g.fillStyle(roof);
    rect(g, x - px, y - px * 3, px * 18, px * 3, xa, xb);
    cap(g, x - px, y - px * 3, px * 18, xa, xb);
    for (let i = 0; i < 8; i++) {
      g.fillStyle(i % 2 ? awnB : awnA);
      rect(g, x + i * px * 2, y + px * 4, px * 2, px * 2, xa, xb);
    }
    g.fillStyle(bark);
    rect(g, x + px * 6, y + px * 8, px * 3, px * 4, xa, xb);
    lit(g, x + px * 2, y + px * 8, px * 2, px * 2, xa, xb); // two windows either side of the door
    lit(g, x + px * 12, y + px * 8, px * 2, px * 2, xa, xb);
  });
  // the banyan (0.5): a wide crown on a thick trunk with aerial roots, rising above the fence line into the sky
  cells(p.near + 260, 520, xa, xb, px * 14, px * 14, (x) => {
    g.fillStyle(bark);
    rect(g, x - px * 2, SKY_END - px * 2, px * 4, FENCE_TOP - SKY_END + px * 2, xa, xb);
    for (const [dx, len] of [[-px * 9, 9], [-px * 6, 12], [px * 6, 10], [px * 9, 7]] as const) rect(g, x + dx, SKY_END + px * 3, px * 0.5 + 1, px * len, xa, xb);
    g.fillStyle(banyanLeaf);
    disc(g, x, SKY_END - px * 4, px * 9, xa, xb);
    disc(g, x - px * 8, SKY_END, px * 6, xa, xb);
    disc(g, x + px * 8, SKY_END, px * 6, xa, xb);
    cap(g, x - px * 5, SKY_END - px * 13, px * 10, xa, xb);
    cap(g, x - px * 11, SKY_END - px * 6, px * 6, xa, xb);
    cap(g, x + px * 5, SKY_END - px * 6, px * 6, xa, xb);
  });
}

/** S4 Rừng tre: the ridge (0.15), dense culms with nodes (0.3) and the bamboo frame's tall culms into the sky (0.5). */
function drawS4(g: G, p: SceneryPlan, xa: number, xb: number): void {
  const P = PAL[3];
  const [node, tall] = P.props as [number, number];
  for (const [color, base, step] of [[n(P.far[0]), 14, 7], [n(P.far[1]), 8, 5]] as const) {
    g.fillStyle(color);
    cells(p.far, px * step, xa, xb, 0, px * step, (x, k) => {
      const h = base + mod(k * 3, 5) * 1.5;
      rect(g, x, SKY_END - h * px * 0.5, px * step, h * px * 0.5, xa, xb);
      cap(g, x, SKY_END - h * px * 0.5, px * step, xa, xb, color);
    });
  }
  const stripH = TRACK_TOP - SKY_END;
  g.fillStyle(n(P.ground[1]));
  rect(g, 0, SKY_END, W, stripH, xa, xb);
  // RV-UX-Sa-08: culms 12 px apart (1280), nodes every 20 scenery px, so the grove shimmers less on a projector
  cells(p.mid, px * 4.5, xa, xb, 0, px * 2, (x, k) => {
    g.fillStyle(n(P.ground[mod(k, 2)]));
    rect(g, x, SKY_END + mod(k * 5, 7) * px, px * 2, stripH, xa, xb);
    g.fillStyle(node);
    for (let y = SKY_END + px * (4 + mod(k, 3) * 2); y < FENCE_TOP; y += px * 20) rect(g, x, y, px * 2, px * 0.5 + 1, xa, xb);
  });
  // the bamboo frame: tall culms on the far side, from the fence line up into the sky
  cells(p.near, 40, xa, xb, px * 3, px * 5, (x, k) => {
    const top = AREA.y0 + px * (2 + mod(k * 7, 9));
    g.fillStyle(tall);
    rect(g, x, top, px * 2, FENCE_TOP - top, xa, xb);
    rect(g, x - px * 3, top + px * 2, px * 3, px, xa, xb);
    rect(g, x + px * 2, top + px * 5, px * 3, px, xa, xb);
    g.fillStyle(node);
    for (let y = top + px * 6; y < FENCE_TOP; y += px * 12) rect(g, x, y, px * 2, px * 0.5 + 1, xa, xb);
    cap(g, x - px * 3, top + px * 2 - px, px * 3, xa, xb);
    cap(g, x, top - px, px * 2, xa, xb);
  });
}

/** S5 Lễ hội đèn lồng: town roofs (0.15), the street and its crowd (0.3), lantern poles strung with lanterns (0.5). */
function drawS5(g: G, p: SceneryPlan, xa: number, xb: number): void {
  const P = PAL[4];
  const [pole, red, orange] = P.props as [number, number, number];
  for (const [color, base, step] of [[n(P.far[0]), 12, 8], [n(P.far[1]), 7, 6]] as const) {
    g.fillStyle(color);
    cells(p.far, px * step, xa, xb, 0, px * step, (x, k) => {
      const h = base + mod(k * 5, 4) * 2;
      rect(g, x, SKY_END - h * px * 0.5, px * step, h * px * 0.5, xa, xb);
      rect(g, x + px, SKY_END - h * px * 0.5 - px, px * (step - 2), px, xa, xb);
      cap(g, x + px, SKY_END - h * px * 0.5 - px * 2, px * (step - 2), xa, xb, color);
      // the front roof row: one window per block, lit by its world cell so the pattern never jumps (design spec)
      if (step === 6 && mod(k, 3) !== 0) lit(g, x + px * 2.5, SKY_END - h * px * 0.5 + px * 1.5, px, px, xa, xb, color);
    });
  }
  const stripH = TRACK_TOP - SKY_END;
  g.fillStyle(n(P.ground[0]));
  rect(g, 0, SKY_END, W, stripH, xa, xb);
  // RV-UX-Sa-03: a solid crowd along the fence (shirt colour by a hash of the world cell) parts the street from the track
  const skin = hex(SCENE.detail.skin);
  cells(p.mid, px * 3, xa, xb, 0, px * 3, (x, k) => {
    const hk = hash(k, 5);
    const lift = ((hk >> 4) % 2) * px;
    g.fillStyle(n(SHIRTS[hk % SHIRTS.length]));
    rect(g, x, FENCE_TOP - px * 3 - lift, px * 3, px * 3 + lift, xa, xb);
    g.fillStyle(skin);
    rect(g, x + px * 0.5, FENCE_TOP - px * 5 - lift, px * 2, px * 2, xa, xb);
  });
  // lantern poles 120 px apart, a string from each crossbar to the next pole (RV-UX-Sa-06)
  cells(p.near, 120, xa, xb, 0, 120, (x) => {
    g.fillStyle(pole);
    rect(g, x, AREA.y0 + px * 10, px, FENCE_TOP - AREA.y0 - px * 10, xa, xb);
    rect(g, x, AREA.y0 + px * 10, px * 30, px * 0.5 + 1, xa, xb);
    rect(g, x + px * 30, AREA.y0 + px * 10, 120 - px * 30, 1, xa, xb);
    for (let i = 0; i < 4; i++) {
      const lx = x + px * (4 + i * 7);
      g.fillStyle(pole);
      rect(g, lx + px, AREA.y0 + px * 10, px * 0.5 + 1, px * 2, xa, xb);
      g.fillStyle(i % 2 ? orange : red);
      rect(g, lx, AREA.y0 + px * 12, px * 3, px * 4, xa, xb);
    }
  });
}

/** S2 Cánh đồng lúa: mountains (0.15), paddies with dikes, a channel and a distant waterwheel (0.3), areca palms (0.5). */
function drawS2(g: G, p: SceneryPlan, xa: number, xb: number): void {
  const P = PAL[1];
  const [dike, channel, wheel, trunk, frond] = P.props as [number, number, number, number, number];
  for (const [color, base, step] of [[n(P.far[0]), 18, 6], [n(P.far[1]), 10, 4]] as const) {
    g.fillStyle(color);
    cells(p.far, px * step, xa, xb, 0, px * step, (x, k) => {
      const h = base + mod(k * 5, 7) * 1.5;
      rect(g, x, SKY_END - h * px * 0.5, px * step, h * px * 0.5, xa, xb);
      cap(g, x, SKY_END - h * px * 0.5, px * step, xa, xb, color);
    });
  }
  const stripH = TRACK_TOP - SKY_END;
  // paddies: two greens in long terraces, dikes between them, the channel along the bottom
  for (let r = 0; r < 4; r++) {
    g.fillStyle(n(P.ground[r % 2]));
    rect(g, 0, SKY_END + (r * stripH) / 4, W, stripH / 4, xa, xb);
    g.fillStyle(dike);
    rect(g, 0, SKY_END + ((r + 1) * stripH) / 4 - px, W, px, xa, xb);
  }
  g.fillStyle(channel);
  rect(g, 0, FENCE_TOP - px * 4, W, px * 2, xa, xb);
  // the waterwheel, far off on the channel, with four spokes (RV-UX-Sa-06)
  const cy = FENCE_TOP - px * 6;
  cells(p.mid + 120, 240, xa, xb, px * 3, px * 3, (x) => {
    g.fillStyle(wheel);
    disc(g, x, cy, px * 3, xa, xb);
    g.fillStyle(channel);
    disc(g, x, cy, px * 1.5, xa, xb);
    g.fillStyle(wheel);
    rect(g, x - px * 3, cy - 0.5, px * 6, 1, xa, xb);
    rect(g, x - 0.5, cy - px * 3, 1, px * 6, xa, xb);
  });
  // areca palms: a thin trunk and a three-row frond fan
  cells(p.near, 200, xa, xb, px * 6, px * 7, (x) => {
    g.fillStyle(trunk);
    rect(g, x, SKY_END - px * 6, px, FENCE_TOP - SKY_END + px * 6, xa, xb);
    g.fillStyle(frond);
    rect(g, x - px * 2, SKY_END - px * 10, px * 5, px * 2, xa, xb);
    rect(g, x - px * 4, SKY_END - px * 8, px * 9, px * 2, xa, xb);
    cap(g, x - px * 2, SKY_END - px * 11, px * 5, xa, xb, frond);
    rect(g, x - px * 6, SKY_END - px * 6, px * 3, px * 2, xa, xb);
    rect(g, x + px * 4, SKY_END - px * 6, px * 3, px * 2, xa, xb);
  });
}

/** S3 Bờ sông: karst towers (0.15), banks and the river with ripples (0.3), a lone tree (0.5). */
function drawS3(g: G, p: SceneryPlan, xa: number, xb: number): void {
  const P = PAL[2];
  const [river, ripple, leaf, bark] = P.props as [number, number, number, number];
  // karst towers: broad at the base, narrowing upward in three tiers, irregularly spaced by a hash of their world cell
  for (const [color, tall, gap] of [[n(P.far[0]), 34, 40], [n(P.far[1]), 22, 28]] as const) {
    g.fillStyle(color);
    cells(p.far, px * gap, xa, xb, 0, px * 24, (x, k) => {
      const hk = hash(k, tall);
      const tx = x + (hk % 12) * px;
      const h = (tall - (hk % 9)) * px * 0.5;
      const w = px * (10 + (hk % 3));
      rect(g, tx, SKY_END - h * 0.6, w, h * 0.6, xa, xb);
      rect(g, tx + px, SKY_END - h * 0.9, w - px * 2, h * 0.3, xa, xb);
      rect(g, tx + px * 2, SKY_END - h, w - px * 4, h * 0.1 + 1, xa, xb);
      cap(g, tx + px * 2, SKY_END - h - px * 0.5, w - px * 4, xa, xb, color);
    });
  }
  const stripH = TRACK_TOP - SKY_END;
  g.fillStyle(n(P.ground[1]));
  rect(g, 0, SKY_END, W, stripH * 0.3, xa, xb);
  g.fillStyle(river);
  rect(g, 0, SKY_END + stripH * 0.3, W, stripH * 0.5, xa, xb);
  g.fillStyle(n(P.ground[0]));
  rect(g, 0, SKY_END + stripH * 0.8, W, stripH * 0.2, xa, xb);
  // ripples: world-fixed on the strip layer; under reduced motion they keep their place
  g.fillStyle(ripple);
  cells(p.mid, px * 12, xa, xb, 0, px * 8, (x, k) => {
    rect(g, x + mod(k, 3) * px * 2, SKY_END + stripH * (0.38 + mod(k, 4) * 0.1), px * 4, px * 0.5 + 1, xa, xb);
  });
  cells(p.near, 560, xa, xb, px * 6, px * 11, (x) => {
    g.fillStyle(bark);
    rect(g, x, SKY_END - px * 2, px * 2, FENCE_TOP - SKY_END + px * 2, xa, xb);
    g.fillStyle(leaf);
    disc(g, x + px, SKY_END - px * 4, px * 7, xa, xb);
    disc(g, x + px * 6, SKY_END - px * 1, px * 5, xa, xb);
    cap(g, x - px * 3, SKY_END - px * 11, px * 8, xa, xb);
  });
}

const DRAW: Record<Setting, typeof drawS1> = { 0: drawS1, 1: drawS2, 2: drawS3, 3: drawS4, 4: drawS5 };

function drawUpper(g: G, s: Setting, p: SceneryPlan, xa: number, xb: number): void {
  if (xb > xa) DRAW[s](g, p, xa, xb);
}

/** A small figure behind the fence: head, shirt, and arms up (waving or cheering) or down (the still pose). */
function person(g: G, x: number, y: number, shirt: number, armsUp: boolean): void {
  g.fillStyle(hex(SCENE.detail.skin)).fillRect(x - px, y - px * 5, px * 2, px * 2);
  g.fillStyle(shirt).fillRect(x - px * 1.5, y - px * 3, px * 3, px * 3);
  if (armsUp) g.fillRect(x - px * 2.5, y - px * 6, px, px * 3).fillRect(x + px * 1.5, y - px * 6, px, px * 3);
  else g.fillRect(x - px * 2.5, y - px * 3, px, px * 2.5).fillRect(x + px * 1.5, y - px * 3, px, px * 2.5);
}

/** S1 villagers behind the wall, S4 the drifting leaves and the wolf on the ridge, S5 the crowd (FR-95, A-362). */
function drawLandDetail(g: G, s: Setting, x: number, a: Ambient, still: boolean): void {
  if (s === 0 || s === 4) {
    // villagers waving (S1) or the crowd cheering (S5), standing just behind the fence; arms down when still
    const count = s === 0 ? 3 : 7;
    for (let i = 0; i < count; i++) {
      const up = !still && Math.sin((a.phase * 2 + i * 0.27) * 2 * Math.PI) > (s === 0 ? 0.3 : -0.2);
      person(g, x + (i - count / 2) * px * 5, FENCE_TOP - px, n(SHIRTS[(a.variant + i) % SHIRTS.length]), up);
    }
  } else if (s === 3) {
    // drifting leaves above the fence (the same leaves drawn still under reduced motion)
    const dx = still ? 0 : Math.sin(a.phase * 2 * Math.PI) * px * 8;
    const dy = still ? 0 : Math.cos(a.phase * 4 * Math.PI) * px * 2;
    g.fillStyle(hex(SCENE.detail.leaves));
    for (let i = 0; i < 5; i++) g.fillRect(x + dx + i * px * 4, FENCE_TOP - px * (10 + (i % 3) * 3) + dy, px * 2, px);
    // the wolf: a sitting-wolf silhouette, 9 by 8 scenery px, on the ridge for 2 s of each 8 s, fading in and out over
    // 300 ms (RV-UX-Sa-09); always, still, under reduced motion
    if (a.wolfVisible && a.wolfAlpha > 0) {
      const wx = x + px * 40;
      const wy = SKY_END - px * 10;
      g.fillStyle(hex(SCENE.detail.wolf), a.wolfAlpha);
      g.fillRect(wx, wy + px * 3, px * 6, px * 5).fillRect(wx + px * 5, wy + px, px * 3, px * 4);
      g.fillRect(wx + px * 5, wy, px, px).fillRect(wx + px * 7, wy, px, px).fillRect(wx + px * 8, wy + px * 2, px, px);
      g.fillRect(wx - px, wy + px * 6, px * 2, px);
    }
  }
}

/** The egret (S2) lifting off a paddy and the sampan (S3) on the river, on the strip layer's anchors (FR-95, A-362). */
function drawDetails(g: G, plan: JourneyPlan, p: SceneryPlan, front: number, phaseMs: number): void {
  const left = -p.mid; // world x of the strip layer at screen 0
  const stripH = TRACK_TOP - SKY_END;
  for (const wx of anchorsIn(left - px * 20, W + px * 40)) {
    const x = wx - left;
    const s = x < front ? plan.from : plan.to;
    const a = ambientAt(wx, phaseMs, plan.still);
    if (s !== 1 && s !== 2) drawLandDetail(g, s, x, a, plan.still);
    else if (s === 1) {
      // standing in the paddy (phase 0, the still pose); lifting off and settling in the first half of the cycle; the
      // wing opens with the lift, not in one frame (RV-UX-Sa-11)
      const lift = a.phase < 0.5 ? Math.sin(a.phase * 2 * Math.PI) * px * 6 : 0;
      const wing = px * 4 * Math.min(1, lift / (px * 2));
      const y = SKY_END + stripH * 0.55 - lift;
      g.fillStyle(hex(SCENE.detail.egretShade)).fillRect(x - px * 2, y + px * 2, px * 4, px);
      g.fillStyle(hex(SCENE.detail.egret)).fillRect(x - px * 2, y, px * 4, px * 2).fillRect(x + px, y - px * 3, px, px * 3);
      if (wing > 0) g.fillRect(x - px * 2 - wing, y - wing / 2, wing, px);
      g.fillStyle(hex(SCENE.detail.beak)).fillRect(x + px * 2, y - px * 3, px * 2, px * 0.5 + 1);
      if (lift === 0) g.fillStyle(hex(SCENE.detail.beak)).fillRect(x - px, y + px * 3, px * 0.5 + 1, px * 2).fillRect(x + px, y + px * 3, px * 0.5 + 1, px * 2);
    } else if (s === 2) {
      // the sampan drifts a few px; its reflection shimmers row by row (still under reduced motion)
      const drift = Math.sin(a.phase * 2 * Math.PI) * px * 2;
      const y = SKY_END + stripH * 0.52;
      const bx = x + drift;
      g.fillStyle(hex(SCENE.detail.sampan)).fillRect(bx - px * 7, y, px * 14, px * 2).fillRect(bx - px * 8, y - px, px * 2, px).fillRect(bx + px * 6, y - px, px * 2, px);
      g.fillStyle(hex(SCENE.detail.sampanRoof)).fillRect(bx - px * 3, y - px * 3, px * 6, px * 3);
      for (let r = 0; r < 3; r++) {
        const sh = plan.still ? 0 : Math.round(Math.sin(a.phase * 6 * Math.PI + r) * 1) * px;
        g.fillStyle(hex(SCENE.detail.reflection), 0.7 - r * 0.2).fillRect(bx - px * 6 + sh, y + px * (2 + r), px * (12 - r * 3), px * 0.5 + 1);
      }
    }
  }
}

const ARCH_TOP = (112 * H) / 1080;
const GEO: Geo = { w: W, skyTop: AREA.y0, skyEnd: SKY_END, fenceTop: FENCE_TOP, trackTop: TRACK_TOP, bottom: BAND_Y };
const ARCH_BOARD_W = (120 * H) / 1080;

/**
 * A landmark arch side-on (FR-94): the far post from the fence up, the banner board edged in gold, a near post stub.
 * RV-UX-Sa-04: a 1-px plate outline around the board and the finish lanterns parts them from the S5 street's.
 */
function drawArch(g: G, x: number, finish: boolean, rim: number | null, top: number, bottom: number): void {
  const post = hex(SCENE.landmark.post);
  const boardH = px * 5;
  const bw = ARCH_BOARD_W;
  g.fillStyle(post).fillRect(x - px, ARCH_TOP, px * 2, top - ARCH_TOP);
  if (rim !== null) g.fillStyle(rim).fillRect(x - bw / 2 - 3, ARCH_TOP - 3, bw + 6, boardH + 6); // FR-188: 1 px outside the plate
  g.fillStyle(COLOR.plate).fillRect(x - bw / 2 - 2, ARCH_TOP - 2, bw + 4, boardH + 4);
  g.fillStyle(hex(SCENE.landmark.boardEdge)).fillRect(x - bw / 2 - 1, ARCH_TOP - 1, bw + 2, boardH + 2);
  g.fillStyle(hex(SCENE.landmark.board)).fillRect(x - bw / 2, ARCH_TOP, bw, boardH);
  if (finish) {
    const [, red, orange] = PAL[4].props as [number, number, number];
    for (let i = 0; i < 4; i++) {
      const lx = x - bw / 2 + px * 2 + (i * (bw - px * 6)) / 3;
      g.fillStyle(post).fillRect(lx + px, ARCH_TOP + boardH, px * 0.5 + 1, px * 2);
      g.fillStyle(COLOR.plate).fillRect(lx - 1, ARCH_TOP + boardH + px * 2 - 1, px * 3 + 2, px * 4 + 2);
      g.fillStyle(i % 2 ? orange : red).fillRect(lx, ARCH_TOP + boardH + px * 2, px * 3, px * 4);
    }
  }
  g.fillStyle(post).fillRect(x - px, bottom, px * 2, BAND_Y - bottom); // the near post stub in the foreground
}

/** Confetti reaches this far either side of the arch: 120 scenery px of spread, its sway and its width. */
const CONFETTI_REACH = 120 * px * 0.5 + px * 4;

/** Finish confetti (FR-96) at the arch, in the strip and the sky only; wall-clock phase moves it (none when reduced). */
function drawConfetti(g: G, x: number, phaseMs: number): void {
  const span = FENCE_TOP - AREA.y0;
  for (let i = 0; i < 60; i++) {
    const h = hash(i, 97);
    const fall = ((phaseMs / (2200 + (h % 900)) + (h % 1000) / 1000) % 1) * span;
    const sway = Math.sin(phaseMs / 300 + i) * px * 2;
    const cx = x + ((h % 240) - 120) * px * 0.5 + sway;
    // RV-UX-Sa-10: 2 scenery px wide, so a piece reads as confetti, not a speck
    g.fillStyle(n(CONFETTI[i % CONFETTI.length])).fillRect(cx, AREA.y0 + fall, px * 2, px);
  }
}

const BRIDGE_HALF = (208 * (720 / 1080)) / 2;

/**
 * The halfway bridge at 50%, world-anchored over the river: deck, rails with posts, two posts and the crossbar the chip
 * hangs from. RV-UX-Sa-05: a 3-scenery-px deck and a 1-px rail with a post every 3 px, so the bridge is the subject.
 */
function drawBridge(g: G, x: number): void {
  const stripH = TRACK_TOP - SKY_END;
  const deckY = SKY_END + stripH * 0.42;
  const half = BRIDGE_HALF;
  const deck = hex(SCENE.bridge.deck);
  const rail = hex(SCENE.bridge.rail);
  for (let dx = -half; dx < half; dx += px) {
    const arch = Math.cos((dx / half) * (Math.PI / 2)) * px * 5;
    g.fillStyle(deck).fillRect(x + dx, deckY - arch, px, px * 3);
    g.fillStyle(rail).fillRect(x + dx, deckY - arch - px * 3, px, px);
    if (Math.round(dx / px) % 3 === 0) g.fillRect(x + dx, deckY - arch - px * 3, px * 0.5 + 1, px * 3);
  }
  const post = hex(SCENE.landmark.post);
  g.fillStyle(post).fillRect(x - half - px, AREA.y0 + px * 6, px * 2, deckY - AREA.y0 - px * 6 + px * 2);
  g.fillRect(x + half - px, AREA.y0 + px * 6, px * 2, deckY - AREA.y0 - px * 6 + px * 2);
  g.fillRect(x - half - px, AREA.y0 + px * 6, half * 2 + px * 2, px * 2);
}

/** WI-20261223-01 FAQ Q-07: the one number the sleigh reads from the snapshot, elapsed race ms while RACING (BR-31). */
export const elapsedOf = (snap: { state: string; clockSeconds: number | null; remainingMs: number }): number | null =>
  snap.state === 'RACING' && snap.clockSeconds !== null ? snap.clockSeconds * 1000 - snap.remainingMs : null;

/** WI-20261224-01 FR-311: the track's colours and the rim while Night race is on (sky.ts nightTrack); plate and white are COLOR's, for the ring. */
export interface TrackInk extends Record<'road' | 'roadDark' | 'speck' | 'laneLine' | 'dash' | 'kerb' | 'plate' | 'white' | 'muted', number> {}

export interface StageBox {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Scenery {
  markers: { pct: number; x: number }[];
  plan: JourneyPlan;
  arches: { kind: 'start' | 'finish'; x: number; y: number }[];
  /** WI-20261223-01 AC-FE-04: the sleigh's box this frame, or null. */
  sleigh: StageBox | null;
  /** AC-FE-06: the track banners whose centre is in view, where their greeting chips hang (like `arches`). */
  banners: { pct: 25 | 75; x: number; y: number }[];
}

/**
 * FR-62, A-182, FR-90 to FR-95: the sky (lerped across a blend), the far, strip and tall-prop layers of the setting
 * pair (the next one entering from the right with a hash-dithered edge), the ambient details, the fence at track speed in
 * each run's own setting, the built track, dither, rows, markers and lines, and the halfway bridge.
 */
export function drawScenery(
  g: G,
  view: View,
  reduced: boolean,
  travel: number,
  finishLook: FinishLook = 'checker',
  phaseMs = 0,
  /** FR-96, A-374: a real crossing decided the race (winner method `finish`); never after a random pick or a stop. */
  confetti = false,
  /** WI-20261222-01 FR-186: the palettes and scenery colours (Normal: today's look). */
  theme: Theme = normalTheme(),
  /** WI-20261223-01 FR-190, FAQ Q-07: elapsed race ms while RACING, else null; the sleigh's only clock (BR-31). */
  elapsedMs: number | null = null,
  /** The race clock, so the sleigh knows its passes (A-569). */
  clockSeconds = 60,
  /**
   * WI-20261223-02 FR-263: image layers draw the sky, settings, fence and foreground (layer-draw.ts), so this draws
   * only the track, lane lines, markers, bridge, arches and lines, in the theme's colours.
   */
  layered = false,
  /**
   * WI-20261223-02 FR-300: for a theme with ornaments (the lowered horizon), the graphics the code-drawn landscape goes
   * to; the arena squashes it by LANDSCAPE_SQUASH. Without it everything draws on `g`, as before.
   */
  land: G | null = null,
  /** WI-20261224-01 FR-311: Night race's track and rim; null draws the theme's own. */
  ink: TrackInk | null = null,
): Scenery {
  const T = themed(theme);
  PAL = T.pal;
  const C = T.c;
  const K = ink ?? C;
  const rim = ink?.muted ?? COLOR.muted;
  const D = theme.decorColors;
  const on = (k: keyof Theme['decor']) => theme.decor[k] && D !== null;
  CAP = on('snowCaps') ? hex(D!.snow) : null;
  const part = (k: keyof Theme['parts']) => theme.parts[k] && D !== null;
  WIN = part('eveSky') ? hex(D!.window) : null;
  const p = planScenery(view, AREA, reduced, travel);
  const k = clockSeconds > 0 ? courseK(clockSeconds) : 1; // WI-20261223-03: blends and snow drift at the 180 s screen rate
  const plan = planJourney(view, reduced, k);
  // decision 36 (v6): under reduced motion a blend is a cut at its 0.5 point, not a wipe
  const w = plan.still ? (plan.w < 0.5 ? 0 : 1) : plan.w;
  g.clear();
  const low = !!theme.ornament;
  const top = low ? LOW_TRACK_TOP : TRACK_TOP;
  const bottom = low ? LOW_TRACK_END : TRACK_END;
  const Lg = low && land ? land : g;
  if (Lg !== g) Lg.clear();
  g.fillStyle(COLOR.plate).fillRect(0, 0, W, AREA.y0);
  // FR-196: in front of the far layers, behind the trees, boards and sprites (design spec draw order)
  const sleighPos = !layered && part('sleigh') ? sleighAt(elapsedMs, clockSeconds, reduced) : null;
  if (!layered) {
    // sky: three bands, lerped by the blend weight
    const bandH = (SKY_END - AREA.y0) / 3;
    for (let b = 0; b < 3; b++) {
      Lg.fillStyle(lerp(PAL[plan.from].sky[b] as string, PAL[plan.to].sky[b] as string, w));
      Lg.fillRect(0, AREA.y0 + b * bandH, W, bandH + 1);
    }
    if (on('stars')) drawStars(Lg, p.far, GEO, D!);
    if (part('eveSky')) drawEveSky(Lg, D!); // FR-191: fixed on the stage, behind the far layers
    const front = plan.from === plan.to ? W + EDGE : blendFront(w, atOf(view)); // the next setting's front
    const lo = front - EDGE / 2;
    const hi = front + EDGE / 2;
    drawUpper(Lg, plan.from, p, 0, Math.min(lo, W));
    drawUpper(Lg, plan.to, p, Math.max(hi, 0), W);
    if (plan.from !== plan.to && hi > 0 && lo < W) {
      // the dithered edge, world-fixed on the strip layer: each 2-scenery-px column draws one setting's far, strip and prop
      // layers, chosen by a hash of the column (RV-UX-Sa-01); then the strip's 2 x 2 blocks switch by a hash of their cell
      const layerX = -p.mid;
      for (let x0 = lo - mod(lo + layerX, BLOCK); x0 < hi; x0 += BLOCK) {
        const xa = Math.max(x0, lo, 0);
        const xb = Math.min(x0 + BLOCK, hi, W);
        if (xb <= xa) continue;
        const col = Math.round((x0 + layerX) / BLOCK);
        const t = (x0 + BLOCK / 2 - lo) / EDGE; // 0 at the from side, 1 at the to side
        const colTo = (hash(col, 7919) % 1000) / 1000 < t;
        drawUpper(Lg, colTo ? plan.to : plan.from, p, xa, xb);
        for (let y = SKY_END; y < FENCE_TOP; y += BLOCK) {
          const useTo = (hash(col, Math.floor(y / BLOCK)) % 1000) / 1000 < t;
          if (useTo === colTo) continue; // already that setting's drawing
          Lg.fillStyle(n(PAL[useTo ? plan.to : plan.from].ground[0]));
          rect(Lg, x0, y, BLOCK, Math.min(BLOCK, FENCE_TOP - y), xa, xb);
        }
      }
    }
    drawDetails(Lg, plan, p, front, phaseMs);
    if (sleighPos) drawSleigh(Lg, sleighPos, reduced ? 0 : Math.floor((elapsedMs ?? 0) / 150) % 2, D!);
    if (on('trees')) drawTrees(Lg, p.near, GEO, D!);
    if (part('props')) {
      drawBackProps(Lg, p.near, GEO, D!); // FR-195: on the fence line, behind the fence
      const fx = screenX(1, view, AREA.x0, AREA.w);
      if (fx > -CONFETTI_REACH && fx < W + CONFETTI_REACH) drawBigTree(Lg, fx, GEO, D!); // drawn whenever the arch is
    }
    // the fence at track speed (A-335): each 8-px run (1080p) takes its own world position's setting
    const run = (8 * 720) / 1080;
    const fenceShift = mod(p.fence, 40);
    for (let x = 0; x < W; x += run) Lg.fillStyle(PAL[settingAt(worldAt(x + run / 2, view, AREA.x0, AREA.w))].fence).fillRect(x, TRACK_TOP - px * 3, run, px);
    for (let x = -40 + fenceShift; x < W; x += 40) Lg.fillStyle(PAL[settingAt(worldAt(x, view, AREA.x0, AREA.w))].fence).fillRect(x, FENCE_TOP, px, px * 5);
    if (CAP !== null) {
      Lg.fillStyle(CAP).fillRect(0, TRACK_TOP - px * 3.5, W, px * 0.5);
      for (let x = -40 + fenceShift; x < W; x += 40) Lg.fillRect(x, FENCE_TOP - px * 0.5, px, px * 0.5);
    }
    if (on('lights')) drawLights(Lg, p.fence, GEO, D!);
  }
  // Virgo's track (2026-12-25): five equal lanes, alternate ones darker, with a dark strip up to the fence where there is
  // room (the lowered track has none: its lanes start at its top)
  const laneTop = low ? LOW_TRACK_TOP : LANES_TOP;
  const pitch = low ? (LOWERED.band * H) / 1080 : ROW_PITCH;
  g.fillStyle(K.roadDark).fillRect(0, top, W, bottom - top);
  if (low) g.fillStyle(ink?.kerb ?? hex(theme.ornament!.outline)).fillRect(0, bottom, W, TRACK_END - bottom); // the earth kerb
  else g.fillStyle(COLOR.plate, 0.24).fillRect(0, top, W, laneTop - top);
  for (let r = 0; r < ROWS; r += 2) {
    g.fillStyle(K.road).fillRect(0, laneTop + r * pitch, W, pitch);
  }
  g.fillStyle(K.speck);
  for (const s of ditherSpecks(p.scroll, { x0: 0, y0: laneTop + 5, w: W, h: ROWS * pitch }, ROWS)) g.fillRect(s.x, s.y, px, px);
  // All six edges share the same moving paint pattern, including during zoom and reduced motion.
  const shift = mod(-p.scroll, 144);
  for (let r = 0; r <= ROWS; r++) {
    const y = laneTop + r * pitch;
    g.fillStyle(K.laneLine, 0.65).fillRect(0, y - 1, W, 2);
    g.fillStyle(ink?.dash ?? COLOR.white);
    for (let x = shift - 144; x < W; x += 144) g.fillRect(x, y - 1, 36, 2);
  }
  // foreground below the rows (row 34), world-fixed: grass, a low rail and bushes with flowers (the near layer when layered)
  if (!layered) {
    g.fillStyle(C.field).fillRect(0, TRACK_END, W, BAND_Y - TRACK_END);
    g.fillStyle(C.fence).fillRect(0, TRACK_END + px, W, px);
    const foreShift = mod(p.fore, 200);
    for (let x = -200 + foreShift; x < W + 40; x += 200) {
      g.fillStyle(C.treeDark).fillCircle(x, BAND_Y - px * 2, px * 5).fillCircle(x + px * 6, BAND_Y - px, px * 4);
      g.fillStyle(C.flower).fillRect(x - px * 2, BAND_Y - px * 5, px, px).fillRect(x + px * 5, BAND_Y - px * 4, px, px);
      g.fillStyle(C.tree).fillRect(x + 100, TRACK_END + px * 4, px, px * 2).fillRect(x + 104, TRACK_END + px * 3, px, px * 3);
    }
  }
  if (part('props')) drawForeProps(g, p.fore, GEO, D!); // presents and candy canes, below TRACK_END
  // distance markers every 10%: a plate post and a full-height light line (labels are HTML chips)
  for (const m of p.markers) {
    g.fillStyle(K.laneLine, 0.7).fillRect(m.x, top, 2, bottom - top);
    if (m.pct === 50) continue;
    if (theme.tagRim) g.fillStyle(rim).fillRect(m.x - px - 1, top - px * 6 - 1, px * 2 + 2, px * 6 + 1); // FR-188
    g.fillStyle(COLOR.plate).fillRect(m.x - px, top - px * 6, px * 2, px * 6);
  }
  // RV-FE-S1-03: the landmarks are drawn while any part of them is on screen; plan.landmarks (centre in view) still
  // decides the chips, the label and the trace. The halfway bridge replaces the 50% post (FR-94), above the fence only.
  const bx = screenX(0.5, view, AREA.x0, AREA.w);
  if (bx > -BRIDGE_HALF - px * 2 && bx < W + BRIDGE_HALF + px * 2) drawBridge(Lg, bx); // lowered: on the squashed landscape
  // the arches at 0% and 100%, side-on over the start line and the checkered line (FR-94)
  const arches: { kind: 'start' | 'finish'; x: number; y: number }[] = [];
  for (const [kind, at] of [['start', 0], ['finish', 1]] as const) {
    const ax = screenX(at, view, AREA.x0, AREA.w);
    if (ax > -CONFETTI_REACH && ax < W + CONFETTI_REACH) {
      drawArch(g, ax, kind === 'finish', theme.tagRim ? rim : null, top, bottom);
      if (kind === 'finish' && on('arch')) dressArch(g, ax, ARCH_TOP, ARCH_BOARD_W, px * 5, D!);
      if (kind === 'finish' && confetti && !reduced) drawConfetti(g, ax, phaseMs);
    }
    if (plan.landmarks.includes(kind)) arches.push({ kind, x: ax, y: ARCH_TOP });
  }
  // FR-193, A-572: the track banners at 25% and 75%, drawn while any part of them is on screen; WI-20261223-02 FR-224:
  // under a theme with ornaments the board is ornament.chip, edged in gold, its posts down to the lowered fence
  const banners: Scenery['banners'] = [];
  const bannerColors = D ?? (theme.ornament && { banner: theme.ornament.chip, bannerEdge: theme.ornament.gold, post: theme.ornament.outline, bow: theme.ornament.red });
  if (theme.parts.greeting && bannerColors) {
    const geo = low ? { ...GEO, fenceTop: top - px * 5 } : GEO;
    for (const pct of [25, 75] as const) {
      const bx = screenX(pct / 100, view, AREA.x0, AREA.w);
      if (bx > -BANNER_W / 2 - 70 && bx < W + BANNER_W / 2 + 70) drawBanner(g, bx, ARCH_TOP, geo, theme.tagRim ? rim : null, COLOR.plate, bannerColors);
      if (bx >= 0 && bx <= W) banners.push({ pct, x: bx, y: ARCH_TOP });
    }
  }
  if (p.startX !== null) g.fillStyle(COLOR.white).fillRect(p.startX - px, top, px * 2, bottom - top);
  if (p.finishX !== null && finishLook === 'signal') g.fillStyle(COLOR.signal).fillRect(p.finishX - px / 2, top, px, bottom - top);
  else if (p.finishX !== null && finishLook === 'checker') {
    for (let y = top, i = 0; y < bottom; y += px, i++) {
      const h = low ? Math.min(px, bottom - y) : px; // the last row stops at the kerb
      g.fillStyle(i % 2 ? COLOR.white : COLOR.plate).fillRect(p.finishX - px, y, px, h);
      g.fillStyle(i % 2 ? COLOR.plate : COLOR.white).fillRect(p.finishX, y, px, h);
    }
  }
  if (on('snow')) drawFlakes(g, view, phaseMs, reduced, GEO, D!, k); // FR-185: last, below the sprites and tags
  return { markers: p.markers, plan, arches, banners, sleigh: sleighPos && { x: sleighPos.x, y: sleighPos.y, width: SLEIGH_W, height: SLEIGH_H } };
}

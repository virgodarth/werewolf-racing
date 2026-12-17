// The scenery drawing (FR-62, A-182, AC-FE-03 a; WI-20261211-01 FR-90 to FR-95): the stage geometry, the palette and
// drawScenery. It reads the camera view and a wall-clock phase only; no engine import, no randomness (BR-15, BR-16).
// Task 7.a (AC-FE-04 a): S2, the S2-to-S3 blend, S3, the halfway bridge, the egret and the sampan. S1, S4 and S5 are
// the built village scenery until Virgo's go after Task 7.a (Q-56).
import type Phaser from 'phaser';
import { hex, SCENE, type SettingPalette } from '../styles/scene';
import { ambientAt, anchorsIn } from './ambient';
import { baselineY, ROWS } from './draw';
import { screenX, type View } from './camera';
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
  treeDark: 0x3f7f56,
  flower: 0xffd23f,
  tree: 0x4f9a68,
  fence: 0x8a5a3a,
  field: 0x6dbe8b,
  road: 0xc98b5a,
  roadDark: 0xb87c4d,
  speck: 0x9c6a42,
  laneLine: 0xe8c39a,
  density: 0x8f86d6,
  muted: 0xc9c3ee,
  signal: 0xffd23f,
  white: 0xffffff,
};

type G = Phaser.GameObjects.Graphics;
const px = SCENERY_PX;
/** The fence line: a rail 3 scenery px above the track and posts 5 px tall (built geometry). */
const FENCE_TOP = TRACK_TOP - px * 5;
/** Blend front edge: 48 scenery px of 2 x 2 blocks (FR-91). */
const EDGE = px * 48;
const BLOCK = px * 2;
const hash = (a: number, b: number) => (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0;
const mod = (v: number, m: number) => ((v % m) + m) % m;

/** Settings drawn as the built village until their own drawings land (T-FE-06, T-FE-07). */
const PALETTE: Partial<Record<Setting, SettingPalette>> = { 1: SCENE.s2, 2: SCENE.s3 };
const BASE_SKY = ['#FFD9B0', '#FFD9B0', '#FFD9B0'] as const;
const skyOf = (s: Setting) => PALETTE[s]?.sky ?? BASE_SKY;
const groundOf = (s: Setting) => (PALETTE[s] ? hex(PALETTE[s].ground[0]) : COLOR.field);
const fenceOf = (s: Setting) => (PALETTE[s] ? hex(PALETTE[s].fence) : COLOR.fence);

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
const within = (x: number, xa: number, xb: number) => x >= xa && x < xb;

/** The built village (the baseline's sky clouds, far hills, meadow, tree line, houses and round trees), in [xa, xb). */
function drawBase(g: G, p: SceneryPlan, xa: number, xb: number): void {
  g.fillStyle(COLOR.cloud);
  for (const [cx, cy] of [[140, 58], [520, 64], [930, 56]] as const) {
    rect(g, cx, cy, px * 10, px * 2, xa, xb);
    rect(g, cx + px * 2, cy - px, px * 6, px, xa, xb);
  }
  const farShift = mod(p.far, 240);
  for (const [color, lift, step] of [[COLOR.hillFar, 14, 5], [COLOR.hill, 0, 3]] as const) {
    g.fillStyle(color);
    for (let x = -240 + farShift; x < xb; x += px * step) {
      const k = Math.floor((x - farShift) / (px * step));
      const h = 6 + ((k * 7) % 11) + lift / px;
      rect(g, x, SKY_END - h * px * 0.6, px * step, h * px * 0.6, xa, xb);
    }
  }
  g.fillStyle(COLOR.field);
  rect(g, 0, SKY_END, W, TRACK_TOP - SKY_END, xa, xb);
  const midShift = mod(p.mid, 320);
  g.fillStyle(COLOR.treeDark);
  for (let x = -320 + midShift; x < xb + 40; x += px * 4) {
    const k = Math.floor((x - midShift) / (px * 4));
    rect(g, x, SKY_END - px * (1 + (k % 3)), px * 4, px * (3 + (k % 3)), xa, xb);
  }
  for (let x = -320 + midShift + 90; x < xb + 40; x += 320) {
    if (!within(x + px * 3, xa, xb)) continue;
    g.fillStyle(COLOR.wall).fillRect(x, SKY_END + px * 2, px * 6, px * 4);
    g.fillStyle(COLOR.roof).fillTriangle(x - px, SKY_END + px * 2, x + px * 3, SKY_END - px, x + px * 7, SKY_END + px * 2);
  }
  const nearShift = mod(p.near, 160);
  g.fillStyle(COLOR.tree);
  for (let x = -160 + nearShift; x < xb + 40; x += 160) {
    if (within(x, xa, xb)) g.fillCircle(x, TRACK_TOP - px * 9, px * 5);
    if (within(x + 70, xa, xb)) g.fillCircle(x + 70, TRACK_TOP - px * 7, px * 4);
  }
}

/** S2 Cánh đồng lúa: mountains (0.15), paddies with dikes, a channel and a distant waterwheel (0.3), areca palms (0.5). */
function drawS2(g: G, p: SceneryPlan, xa: number, xb: number): void {
  const [dike, channel, wheel, trunk, frond] = SCENE.s2.props.map(hex) as [number, number, number, number, number];
  const farShift = mod(p.far, 360);
  for (const [color, base, step] of [[hex(SCENE.s2.far[0]), 18, 6], [hex(SCENE.s2.far[1]), 10, 4]] as const) {
    g.fillStyle(color);
    for (let x = -360 + farShift; x < xb; x += px * step) {
      const k = Math.floor((x - farShift) / (px * step));
      const h = base + ((k * 5) % 7) * 1.5;
      rect(g, x, SKY_END - h * px * 0.5, px * step, h * px * 0.5, xa, xb);
    }
  }
  const midShift = mod(p.mid, 240);
  const stripH = TRACK_TOP - SKY_END;
  // paddies: two greens in long terraces, dikes between them, the channel along the bottom
  for (let r = 0; r < 4; r++) {
    g.fillStyle(hex(SCENE.s2.ground[r % 2] as string));
    rect(g, 0, SKY_END + (r * stripH) / 4, W, stripH / 4, xa, xb);
    g.fillStyle(dike);
    rect(g, 0, SKY_END + ((r + 1) * stripH) / 4 - px, W, px, xa, xb);
  }
  g.fillStyle(channel);
  rect(g, 0, FENCE_TOP - px * 4, W, px * 2, xa, xb);
  for (let x = -240 + midShift; x < xb + 40; x += 240) {
    // the waterwheel, far off on the channel
    if (!within(x + 120, xa, xb)) continue;
    g.fillStyle(wheel).fillCircle(x + 120, FENCE_TOP - px * 6, px * 3);
    g.fillStyle(channel).fillCircle(x + 120, FENCE_TOP - px * 6, px * 1.5);
  }
  const nearShift = mod(p.near, 200);
  for (let x = -200 + nearShift; x < xb + 40; x += 200) {
    if (!within(x, xa, xb)) continue;
    g.fillStyle(trunk).fillRect(x, SKY_END - px * 6, px, FENCE_TOP - SKY_END + px * 6);
    g.fillStyle(frond).fillRect(x - px * 4, SKY_END - px * 8, px * 9, px * 2).fillRect(x - px * 2, SKY_END - px * 10, px * 5, px * 2);
  }
}

/** S3 Bờ sông: karst towers (0.15), banks and the river with ripples (0.3), a lone tree (0.5). */
function drawS3(g: G, p: SceneryPlan, xa: number, xb: number): void {
  const [river, ripple, leaf, bark] = SCENE.s3.props.map(hex) as [number, number, number, number];
  // karst towers: tall, narrowing upward in three tiers, irregularly spaced by a hash of their index
  const farShift = mod(p.far, 400);
  for (const [color, tall, gap] of [[hex(SCENE.s3.far[0]), 34, 40], [hex(SCENE.s3.far[1]), 22, 28]] as const) {
    g.fillStyle(color);
    for (let x = -400 + farShift; x < xb; x += px * gap) {
      const k = Math.floor((x - farShift) / (px * gap));
      const hk = hash(k, tall);
      const tx = x + (hk % 12) * px;
      const h = (tall - (hk % 9)) * px * 0.5;
      const w = px * (6 + (hk % 3));
      rect(g, tx, SKY_END - h * 0.6, w, h * 0.6, xa, xb);
      rect(g, tx + px, SKY_END - h * 0.9, w - px * 2, h * 0.3, xa, xb);
      rect(g, tx + px * 2, SKY_END - h, w - px * 4, h * 0.1 + 1, xa, xb);
    }
  }
  const stripH = TRACK_TOP - SKY_END;
  g.fillStyle(hex(SCENE.s3.ground[1]));
  rect(g, 0, SKY_END, W, stripH * 0.3, xa, xb);
  g.fillStyle(river);
  rect(g, 0, SKY_END + stripH * 0.3, W, stripH * 0.5, xa, xb);
  g.fillStyle(hex(SCENE.s3.ground[0]));
  rect(g, 0, SKY_END + stripH * 0.8, W, stripH * 0.2, xa, xb);
  // ripples: world-fixed on the strip layer; under reduced motion they keep their place
  const midShift = mod(p.mid, 96);
  g.fillStyle(ripple);
  for (let x = -96 + midShift; x < xb; x += px * 12) {
    const k = Math.floor((x - midShift) / (px * 12));
    rect(g, x + (k % 3) * px * 2, SKY_END + stripH * (0.38 + (mod(k, 4) * 0.1)), px * 4, px * 0.5 + 1, xa, xb);
  }
  const nearShift = mod(p.near, 560);
  for (let x = -560 + nearShift; x < xb + 60; x += 560) {
    if (!within(x, xa, xb)) continue;
    g.fillStyle(bark).fillRect(x, SKY_END - px * 2, px * 2, FENCE_TOP - SKY_END + px * 2);
    g.fillStyle(leaf).fillCircle(x + px, SKY_END - px * 4, px * 7).fillCircle(x + px * 6, SKY_END - px * 1, px * 5);
  }
}

function drawUpper(g: G, s: Setting, p: SceneryPlan, xa: number, xb: number): void {
  if (xb <= xa) return;
  if (s === 1) drawS2(g, p, xa, xb);
  else if (s === 2) drawS3(g, p, xa, xb);
  else drawBase(g, p, xa, xb);
}

/** The egret (S2) lifting off a paddy and the sampan (S3) on the river, on the strip layer's anchors (FR-95, A-362). */
function drawDetails(g: G, plan: JourneyPlan, p: SceneryPlan, front: number, phaseMs: number): void {
  const left = -p.mid; // world x of the strip layer at screen 0
  const stripH = TRACK_TOP - SKY_END;
  for (const wx of anchorsIn(left - px * 20, W + px * 40)) {
    const x = wx - left;
    const s = x < front ? plan.from : plan.to;
    const a = ambientAt(wx, phaseMs, plan.still);
    if (s === 1) {
      // standing in the paddy (phase 0, the still pose); lifting off and settling in the first half of the cycle
      const lift = a.phase < 0.5 ? Math.sin(a.phase * 2 * Math.PI) * px * 6 : 0;
      const wing = a.phase > 0 && a.phase < 0.5 ? px * 4 : 0;
      const y = SKY_END + stripH * 0.55 - lift;
      g.fillStyle(hex(SCENE.detail.egretShade)).fillRect(x - px * 2, y + px * 2, px * 4, px);
      g.fillStyle(hex(SCENE.detail.egret)).fillRect(x - px * 2, y, px * 4, px * 2).fillRect(x + px, y - px * 3, px, px * 3);
      g.fillRect(x - px * 2 - wing, y - wing / 2, wing, px);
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

/** The halfway bridge at 50%, world-anchored over the river: deck, rails, two posts and the crossbar the chip hangs from. */
function drawBridge(g: G, x: number): void {
  const stripH = TRACK_TOP - SKY_END;
  const deckY = SKY_END + stripH * 0.42;
  const half = (208 * (720 / 1080)) / 2;
  const deck = hex(SCENE.bridge.deck);
  const rail = hex(SCENE.bridge.rail);
  for (let dx = -half; dx < half; dx += px) {
    const arch = Math.cos((dx / half) * (Math.PI / 2)) * px * 5;
    g.fillStyle(deck).fillRect(x + dx, deckY - arch, px, px * 2);
    g.fillStyle(rail).fillRect(x + dx, deckY - arch - px * 3, px, px * 0.5 + 1);
    if (Math.round(dx / px) % 6 === 0) g.fillRect(x + dx, deckY - arch - px * 3, px * 0.5 + 1, px * 3);
  }
  const post = hex(SCENE.landmark.post);
  g.fillStyle(post).fillRect(x - half - px, AREA.y0 + px * 6, px * 2, deckY - AREA.y0 - px * 6 + px * 2);
  g.fillRect(x + half - px, AREA.y0 + px * 6, px * 2, deckY - AREA.y0 - px * 6 + px * 2);
  g.fillRect(x - half - px, AREA.y0 + px * 6, half * 2 + px * 2, px * 2);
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
): { markers: { pct: number; x: number }[]; plan: JourneyPlan } {
  const p = planScenery(view, AREA, reduced, travel);
  const plan = planJourney(view, reduced);
  g.clear();
  g.fillStyle(COLOR.plate).fillRect(0, 0, W, AREA.y0);
  // sky: three bands, lerped by the blend weight
  const bandH = (SKY_END - AREA.y0) / 3;
  for (let b = 0; b < 3; b++) {
    g.fillStyle(lerp(skyOf(plan.from)[b] as string, skyOf(plan.to)[b] as string, plan.w));
    g.fillRect(0, AREA.y0 + b * bandH, W, bandH + 1);
  }
  // the next setting's front: at the followed runner (40%) when w = 0.5 (FR-91)
  const front = plan.from === plan.to ? W + EDGE : (0.4 + (0.5 - plan.w) * 1.2) * W;
  drawUpper(g, plan.from, p, 0, Math.min(front, W));
  drawUpper(g, plan.to, p, Math.max(front, 0), W);
  if (front > -EDGE && front < W + EDGE / 2) {
    // the dithered edge: 2 x 2 scenery-px blocks of the strip, switched by a hash of their strip-layer position
    const layerX = -p.mid;
    for (let x = front - EDGE / 2; x < front + EDGE / 2; x += BLOCK) {
      const col = Math.floor((x + layerX) / BLOCK);
      const t = (x - (front - EDGE / 2)) / EDGE; // 0 at the from side, 1 at the to side
      for (let y = SKY_END; y < FENCE_TOP; y += BLOCK) {
        const k = hash(col, Math.floor(y / BLOCK)) % 1000;
        const useTo = k / 1000 < t;
        if (useTo === x >= front) continue; // already that side's drawing
        g.fillStyle(groundOf(useTo ? plan.to : plan.from)).fillRect(x - (mod(x + layerX, BLOCK)), y, BLOCK, BLOCK);
      }
    }
  }
  drawDetails(g, plan, p, front, phaseMs);
  // the fence at track speed (A-335): each 8-px run (1080p) takes its own world position's setting
  const run = (8 * 720) / 1080;
  const fenceShift = mod(p.fence, 40);
  for (let x = 0; x < W; x += run) {
    const at = view.center + ((x + run / 2) / W - 0.4) * view.span;
    g.fillStyle(fenceOf(settingAt(at))).fillRect(x, TRACK_TOP - px * 3, run, px);
  }
  for (let x = -40 + fenceShift; x < W; x += 40) {
    const at = view.center + (x / W - 0.4) * view.span;
    g.fillStyle(fenceOf(settingAt(at))).fillRect(x, FENCE_TOP, px, px * 5);
  }
  // the track, with darker bands on alternate rows and a 1 px light lane line between rows (row 35: feet are staggered
  // inside each row's band, centred on its baseline)
  g.fillStyle(COLOR.road).fillRect(0, TRACK_TOP, W, TRACK_END - TRACK_TOP);
  for (let r = 0; r < ROWS; r++) {
    const y = baselineY(r, H);
    if (r % 2 === 1) g.fillStyle(COLOR.roadDark).fillRect(0, y - ROW_PITCH / 2, W, ROW_PITCH);
    if (r < ROWS - 1) g.fillStyle(COLOR.laneLine).fillRect(0, y + ROW_PITCH / 2, W, 1);
  }
  g.fillStyle(COLOR.speck);
  for (const s of ditherSpecks(p.scroll, { x0: 0, y0: TRACK_TOP, w: W, h: TRACK_END - TRACK_TOP }, ROWS)) g.fillRect(s.x, s.y, px, px);
  // foreground below the rows (row 34), world-fixed: grass, a low rail and bushes with flowers
  g.fillStyle(COLOR.field).fillRect(0, TRACK_END, W, BAND_Y - TRACK_END);
  g.fillStyle(COLOR.fence).fillRect(0, TRACK_END + px, W, px);
  const foreShift = mod(p.fore, 200);
  for (let x = -200 + foreShift; x < W + 40; x += 200) {
    g.fillStyle(COLOR.treeDark).fillCircle(x, BAND_Y - px * 2, px * 5).fillCircle(x + px * 6, BAND_Y - px, px * 4);
    g.fillStyle(COLOR.flower).fillRect(x - px * 2, BAND_Y - px * 5, px, px).fillRect(x + px * 5, BAND_Y - px * 4, px, px);
    g.fillStyle(COLOR.tree).fillRect(x + 100, TRACK_END + px * 4, px, px * 2).fillRect(x + 104, TRACK_END + px * 3, px, px * 3);
  }
  // distance markers every 10%: a plate post and a full-height light line (labels are HTML chips)
  for (const m of p.markers) {
    g.fillStyle(COLOR.laneLine, 0.7).fillRect(m.x, TRACK_TOP, 2, TRACK_END - TRACK_TOP);
    if (m.pct !== 50) g.fillStyle(COLOR.plate).fillRect(m.x - px, TRACK_TOP - px * 6, px * 2, px * 6);
  }
  // the halfway bridge replaces the 50% post (FR-94); it is decoration, drawn above the fence line only
  if (plan.landmarks.includes('bridge')) drawBridge(g, screenX(0.5, view, AREA.x0, AREA.w));
  if (p.startX !== null) g.fillStyle(COLOR.white).fillRect(p.startX - px, TRACK_TOP, px * 2, TRACK_END - TRACK_TOP);
  if (p.finishX !== null && finishLook === 'signal') g.fillStyle(COLOR.flower).fillRect(p.finishX - px / 2, TRACK_TOP, px, TRACK_END - TRACK_TOP);
  else if (p.finishX !== null && finishLook === 'checker') {
    for (let y = TRACK_TOP, i = 0; y < TRACK_END; y += px, i++) {
      g.fillStyle(i % 2 ? COLOR.white : COLOR.plate).fillRect(p.finishX - px, y, px, px);
      g.fillStyle(i % 2 ? COLOR.plate : COLOR.white).fillRect(p.finishX, y, px, px);
    }
  }
  return { markers: p.markers, plan };
}

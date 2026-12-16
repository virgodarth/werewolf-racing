// The scenery drawing (FR-62, A-182, AC-FE-03 a), moved out of arena.ts with no behaviour change: the stage geometry,
// the palette and drawScenery. It reads the camera view only; no engine import, no time, no randomness (BR-15).
import type Phaser from 'phaser';
import { baselineY, ROWS } from './draw';
import type { View } from './camera';
import { ditherSpecks, type FinishLook, planScenery, SCENERY_PX } from './scenery';

export const W = 1280;
export const H = 720;
/** Race area (A-176): y 48 to 656 on the 1280x720 stage (72 to 984 at 1080p); the band below is 64 px (8.9%). */
export const AREA = { x0: 0, y0: 48, w: W, h: 608 };
export const BAND_Y = AREA.y0 + AREA.h;
export const SKY_END = 112;
/** Row 34: the track spans the 5 rows; landscape above it and a foreground strip below it. */
export const TRACK_TOP = baselineY(0, H) - 56;
export const TRACK_END = baselineY(ROWS - 1, H) + 32; // row 35: the lowest stagger depth is 26 stage px below the baseline
export const ROW_PITCH = (125 * H) / 1080;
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
  signal: 0xffd23f,
  white: 0xffffff,
};

/** FR-62, A-182: sky, far hills (0.15), near trees (0.5), the fence at track speed (1.0, A-335), the track with world-fixed dither, rows, markers, lines. */
export function drawScenery(g: Phaser.GameObjects.Graphics, view: View, reduced: boolean, travel: number, finishLook: FinishLook = 'checker'): { markers: { pct: number; x: number }[] } {
  const p = planScenery(view, AREA, reduced, travel);
  const px = SCENERY_PX;
  g.clear();
  g.fillStyle(COLOR.plate).fillRect(0, 0, W, AREA.y0);
  g.fillStyle(COLOR.sky).fillRect(0, AREA.y0, W, SKY_END - AREA.y0);
  // clouds: flat pixel blocks, still (they sit beyond the far hills)
  g.fillStyle(COLOR.cloud);
  for (const [cx, cy] of [[140, 58], [520, 64], [930, 56]] as const) g.fillRect(cx, cy, px * 10, px * 2).fillRect(cx + px * 2, cy - px, px * 6, px);
  // far hills at parallax 0.15: two stepped silhouettes, the paler one behind
  const farShift = ((p.far % 240) + 240) % 240;
  for (const [color, lift, step] of [[COLOR.hillFar, 14, 5], [COLOR.hill, 0, 3]] as const) {
    g.fillStyle(color);
    for (let x = -240 + farShift; x < W; x += px * step) {
      const k = Math.floor((x - farShift) / (px * step));
      const h = 6 + ((k * 7) % 11) + lift / px;
      g.fillRect(x, SKY_END - h * px * 0.6, px * step, h * px * 0.6);
    }
  }
  // mid layer at parallax 0.3 (row 34): a meadow with a distant tree line and small houses
  g.fillStyle(COLOR.field).fillRect(0, SKY_END, W, TRACK_TOP - SKY_END);
  const midShift = ((p.mid % 320) + 320) % 320;
  g.fillStyle(COLOR.treeDark);
  for (let x = -320 + midShift; x < W + 40; x += px * 4) {
    const k = Math.floor((x - midShift) / (px * 4));
    g.fillRect(x, SKY_END - px * (1 + (k % 3)), px * 4, px * (3 + (k % 3)));
  }
  for (let x = -320 + midShift + 90; x < W + 40; x += 320) {
    g.fillStyle(COLOR.wall).fillRect(x, SKY_END + px * 2, px * 6, px * 4);
    g.fillStyle(COLOR.roof).fillTriangle(x - px, SKY_END + px * 2, x + px * 3, SKY_END - px, x + px * 7, SKY_END + px * 2);
  }
  // near layer at parallax 0.5: round trees; the fence along the top of the track moves at track speed (A-335)
  const nearShift = ((p.near % 160) + 160) % 160;
  g.fillStyle(COLOR.tree);
  for (let x = -160 + nearShift; x < W + 40; x += 160) g.fillCircle(x, TRACK_TOP - px * 9, px * 5).fillCircle(x + 70, TRACK_TOP - px * 7, px * 4);
  g.fillStyle(COLOR.fence);
  g.fillRect(0, TRACK_TOP - px * 3, W, px);
  const fenceShift = ((p.fence % 40) + 40) % 40;
  for (let x = -40 + fenceShift; x < W; x += 40) g.fillRect(x, TRACK_TOP - px * 5, px, px * 5);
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
  const foreShift = ((p.fore % 200) + 200) % 200;
  for (let x = -200 + foreShift; x < W + 40; x += 200) {
    g.fillStyle(COLOR.treeDark).fillCircle(x, BAND_Y - px * 2, px * 5).fillCircle(x + px * 6, BAND_Y - px, px * 4);
    g.fillStyle(COLOR.flower).fillRect(x - px * 2, BAND_Y - px * 5, px, px).fillRect(x + px * 5, BAND_Y - px * 4, px, px);
    g.fillStyle(COLOR.tree).fillRect(x + 100, TRACK_END + px * 4, px, px * 2).fillRect(x + 104, TRACK_END + px * 3, px, px * 3);
  }
  // distance markers every 10%: a plate post and a full-height light line (labels are HTML chips)
  for (const m of p.markers) {
    g.fillStyle(COLOR.laneLine, 0.7).fillRect(m.x, TRACK_TOP, 2, TRACK_END - TRACK_TOP);
    g.fillStyle(COLOR.plate).fillRect(m.x - px, TRACK_TOP - px * 6, px * 2, px * 6);
  }
  if (p.startX !== null) g.fillStyle(COLOR.white).fillRect(p.startX - px, TRACK_TOP, px * 2, TRACK_END - TRACK_TOP);
  if (p.finishX !== null && finishLook === 'signal') g.fillStyle(COLOR.flower).fillRect(p.finishX - px / 2, TRACK_TOP, px, TRACK_END - TRACK_TOP);
  else if (p.finishX !== null && finishLook === 'checker') {
    for (let y = TRACK_TOP, i = 0; y < TRACK_END; y += px, i++) {
      g.fillStyle(i % 2 ? COLOR.white : COLOR.plate).fillRect(p.finishX - px, y, px, px);
      g.fillStyle(i % 2 ? COLOR.plate : COLOR.white).fillRect(p.finishX, y, px, px);
    }
  }
  return { markers: p.markers };
}

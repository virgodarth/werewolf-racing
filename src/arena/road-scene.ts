// WI-20261225-03 FR-360, FR-365 to FR-369: what stands on, behind and in front of the slanted road. Decides nothing about
// the race: it reads the road's view and a wall-clock phase.
import type Phaser from 'phaser';
import type { RoadLook } from '../styles/themes';
import { hex } from '../styles/scene';
import { lineAcross, ROAD, type RoadView } from './road';
import type { FinishLook } from './scenery';

const W = 1280;
const H = 720;
type G = Phaser.GameObjects.Graphics;
interface Point {
  x: number;
  y: number;
}

/** The kerbs' width: the far one ends where the road begins, the near one begins where it ends (design spec "The road"). */
export const KERB = 12;
const NEAR_EDGE = ROAD.lines[5];
const WHITE = 0xffffff;

const quad = (g: G, a: Point, b: Point, c: Point, d: Point) => g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y).fillTriangle(a.x, a.y, c.x, c.y, d.x, d.y);
/** A strip along the road, from height `top` to `bottom` at x = 0, between two stage x. */
function strip(g: G, top: number, bottom: number, x0 = 0, x1 = W): void {
  const y = (h: number, x: number) => h + ROAD.slope * x;
  quad(g, { x: x0, y: y(top, x0) }, { x: x1, y: y(top, x1) }, { x: x1, y: y(bottom, x1) }, { x: x0, y: y(bottom, x0) });
}

/** The plain dark road (FR-361): sky, grass, kerbs, stone and the four dashed row lines, moving with the course. */
export function drawPlainRoad(g: G, scroll: number, c: RoadLook['colors']): void {
  g.fillStyle(hex(c.sky)).fillRect(0, 0, W, H);
  g.fillStyle(hex(c.grass));
  strip(g, NEAR_EDGE, H);
  g.fillStyle(hex(c.kerb));
  strip(g, ROAD.lines[0] - KERB, NEAR_EDGE + KERB);
  g.fillStyle(hex(c.stone));
  strip(g, ROAD.lines[0], NEAR_EDGE);
  g.fillStyle(hex(c.line), 0.7);
  const DASH = 48;
  for (const y of ROAD.lines.slice(1, 5)) for (let x = -(((scroll % DASH) + DASH) % DASH); x < W; x += DASH) strip(g, y - 1, y + 1, x, x + DASH / 2);
}

const LINE_W = 5;
/** The start line, and the finish line as Verification has it, flat on the road along its slant (FR-360). */
export function drawLines(g: G, v: RoadView, look: FinishLook, ink: number, signal: number): void {
  const across = (pos: number, dx: number, width: number, cells: number, colour: (i: number) => number) => {
    const p = lineAcross(pos, v).map((q) => ({ x: q.x + dx, y: q.y + ROAD.slope * dx }));
    if (p.every((q) => q.x < -width || q.x > W + width)) return;
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < cells; i++) {
        const at = (t: number, w: number) => {
          const [a, b] = [p[r]!, p[r + 1]!];
          return { x: a.x + (b.x - a.x) * t + w, y: a.y + (b.y - a.y) * t + ROAD.slope * w };
        };
        g.fillStyle(colour(r * cells + i));
        quad(g, at(i / cells, 0), at(i / cells, width), at((i + 1) / cells, width), at((i + 1) / cells, 0));
      }
  };
  across(0, -LINE_W / 2, LINE_W, 1, () => WHITE);
  if (look === 'signal') across(1, -1.5, 3, 1, () => signal);
  else if (look === 'checker') for (const side of [0, 1]) across(1, (side - 1) * LINE_W * 1.5, LINE_W * 1.5, 12, (i) => ((i + side) % 2 ? WHITE : ink));
}

/** A ring's width in stage px round a runner drawn at 1.0x. */
export const RING_W = 120;
/** FR-367: a ring with a soft glow, on an ink edge so it holds 3:1 on any stone; drawn once, smooth at both canvas sizes. */
export function ringPicture(colour: number, ink: string): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 240, height: 104 });
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.beginPath();
  g.ellipse(120, 52, 102, 38, 0, 0, Math.PI * 2);
  g.lineWidth = 16;
  g.strokeStyle = ink;
  g.stroke();
  g.shadowColor = g.strokeStyle = `#${colour.toString(16).padStart(6, '0')}`;
  g.shadowBlur = 8;
  g.lineWidth = 8;
  g.stroke();
  return c;
}

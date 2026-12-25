// WI-20261225-03 FR-360, FR-365 to FR-369: what stands on, behind and in front of the slanted road. Decides nothing about
// the race: it reads the road's view and a wall-clock phase.
import type Phaser from 'phaser';
import type { RoadLook } from '../styles/themes';
import { hex } from '../styles/scene';
import { planJourney } from './journey';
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

// ---------- the scene pieces (FR-365, FR-368, FR-369) ----------

/** The 16 files of `road.scene`, `<piece>.webp`, drawn at 1.5 file px for each stage px. */
export const PIECES = ['s1', 's2', 's3', 's4', 's5'].flatMap((s) => [`${s}-far`, `${s}-near`]).concat('road', 'bridge', 'arch-start', 'arch-finish', 'fog-road', 'fog-near');
const FILE_PX = 1.5;
/** A piece's size in stage px. */
export interface Size {
  w: number;
  h: number;
}
export interface SceneOp {
  piece: string;
  /** Top left corner, stage px. */
  x: number;
  y: number;
  alpha: number;
  depth: number;
  /** The copy's number along the course: its lamps flicker at their own time. */
  n: number;
}

const mod = (v: number, m: number) => ((v % m) + m) % m;
const FAR_KERB = ROAD.lines[0] - KERB;
const NEAR_KERB = NEAR_EDGE + KERB;
const FOG_ALPHA = 0.25;
/** Fog drift in stage px a second: slow, the one in front a little faster. */
const DRIFT = { 'fog-road': 5, 'fog-near': 9 } as const;
const LANDMARKS = [['arch-start', 0], ['bridge', 0.5], ['arch-finish', 1]] as const;

/**
 * Which pieces to draw, where and how faded, as plain data. A repeating piece's copies stand side by side and each steps
 * down the slope by a tenth of its width. What stands behind the road, and the road itself, ends at the bottom right on
 * the kerb's line; what stands in front begins at the top left on the near kerb's line, so it never reaches a runner.
 */
export function planScene(v: RoadView, o: { scroll: number; k: number; still: boolean; phaseMs: number }, sizes: ReadonlyMap<string, Size>): SceneOp[] {
  const ops: SceneOp[] = [];
  const row = (piece: string, line: number, hangs: boolean, depth: number, alpha: number, drift = 0) => {
    const s = sizes.get(piece);
    if (!s || alpha <= 0) return;
    const scroll = o.scroll + (o.still ? 0 : (o.phaseMs / 1000) * drift);
    const first = Math.floor(scroll / s.w);
    for (let n = first, x = first * s.w - scroll; x < W; n++, x = n * s.w - scroll) ops.push({ piece, x, y: line + ROAD.slope * (hangs ? x : x + s.w) - (hangs ? 0 : s.h), alpha, depth, n });
  };
  const plan = planJourney(v, o.still, o.k);
  const w = o.still ? (plan.w < 0.5 ? 0 : 1) : plan.w;
  const [from, to] = [`s${plan.from + 1}`, `s${plan.to + 1}`];
  const blend = plan.from !== plan.to;
  // behind the road the pictures are opaque: the next one fades in over the last, so nothing dips to dark between them
  row(`${from}-far`, FAR_KERB, false, -4, blend && (w === 1 || !sizes.has(`${to}-far`)) ? 1 - w : 1);
  if (blend) row(`${to}-far`, FAR_KERB, false, -3.9, w);
  row('road', NEAR_KERB, false, -2, 1);
  for (const [piece, pos] of LANDMARKS) {
    const s = sizes.get(piece);
    const foot = lineAcross(pos, v)[0]!;
    if (s && foot.x > -s.w && foot.x < W + s.w) ops.push({ piece, x: foot.x - s.w / 2, y: foot.y - KERB / 2 - s.h, alpha: 1, depth: 0.2, n: 0 });
  }
  row('fog-road', NEAR_KERB, false, 0.5, FOG_ALPHA, DRIFT['fog-road']);
  row(`${from}-near`, NEAR_KERB, true, 12, blend ? 1 - w : 1);
  if (blend) row(`${to}-near`, NEAR_KERB, true, 12.1, w);
  row('fog-near', NEAR_KERB, true, 13, 1, DRIFT['fog-near']);
  return ops;
}

const LIGHT = 0.1;
const LIGHT_MS = 3000;
/** FR-366, ruling G-06: how much brighter the lit windows, lamps and fires are now, 0 to 10%; a full change takes 3 s. */
export const lightAt = (phaseMs: number, n: number): number => (LIGHT / 2) * (1 - Math.cos((Math.PI * phaseMs) / LIGHT_MS + n * 2.4));

/** A distance sign's plate; its lower edge stands `up` px over the kerb, clear of a hopping runner in the first row. */
export const PLATE = { w: 34, h: 16, up: 52 } as const;
/** The middle of a landmark's board over the kerb: its HTML text hangs there. */
export const BOARD_UP = 84;
/** The widest of those texts, with its plate. */
const BOARD_W = 72;
const postAt = (pos: number, v: RoadView) => {
  const { x, y } = lineAcross(pos, v)[0]!;
  return { x, y: y - KERB / 2 };
};
/** The place name's right end in the HUD (arena.css): further left a sign would peep out from behind the title and status plates. */
const HUD_END = 504;
/** A plate `w` wide shows only while the whole of it is on the stage and clear of the HUD's top left, so its text is never cut. */
const clear = (p: Point, w: number) => p.x - w / 2 >= HUD_END && p.x + w / 2 <= W;
/** FR-373, ruling G-07: a sign on the far kerb at 10 to 40 and 60 to 90%, those in view; `y` is the plate's top. */
export const signs = (v: RoadView): { pct: number; x: number; y: number }[] =>
  [10, 20, 30, 40, 60, 70, 80, 90].map((pct) => ({ pct, ...postAt(pct / 100, v) })).map((s) => ({ ...s, y: s.y - PLATE.up - PLATE.h })).filter((p) => clear(p, PLATE.w));
/** The landmarks' texts in view, start, 50% and finish; `y` is the text's top. */
export const boards = (v: RoadView): { piece: string; x: number; y: number }[] =>
  LANDMARKS.map(([piece, pos]) => ({ piece, ...postAt(pos, v) })).map((b) => ({ ...b, y: b.y - BOARD_UP - 9 })).filter((p) => clear(p, BOARD_W));

/** The pieces' textures and images in the arena's Phaser scene. */
export class RoadScene {
  private readonly sizes = new Map<string, Size>();
  private readonly pool: Phaser.GameObjects.Image[] = [];
  private turn = 0;
  ops: SceneOp[] = [];
  /** The plain road's own graphics, behind every piece. */
  plain: Phaser.GameObjects.Graphics | null = null;
  constructor(private readonly scene: Phaser.Scene) {}

  get loaded(): string[] {
    return [...this.sizes.keys()];
  }

  /** Reads every piece once; a missing one leaves the plain road there, with one console line for all of them (ruling G-04). */
  async load(folder: string, zoom: number): Promise<void> {
    this.clear();
    const turn = this.turn;
    const missing: string[] = [];
    await Promise.all(
      PIECES.map(async (piece) => {
        try {
          const r = await fetch(`${import.meta.env.BASE_URL}${folder}/${piece}.webp`);
          if (!r.ok || !(r.headers.get('content-type') ?? '').startsWith('image/')) throw new Error(`HTTP ${r.status}`);
          const bmp = await createImageBitmap(await r.blob());
          if (turn === this.turn) this.add(piece, bmp, zoom);
          bmp.close();
        } catch {
          missing.push(piece);
        }
      }),
    );
    if (turn === this.turn && missing.length) console.warn(`arena: scene pieces missing, the plain road shows there: ${missing.sort().join(', ')}`);
  }

  private add(piece: string, bmp: ImageBitmap, zoom: number): void {
    const [w, h] = [Math.round((bmp.width / FILE_PX) * zoom), Math.round((bmp.height / FILE_PX) * zoom)];
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, w, h);
    if (piece.endsWith('near')) {
      // whatever the picture holds over the kerb's line is cut away: nothing in front may cover a runner
      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w, 0);
      g.lineTo(w, ROAD.slope * w);
      g.fill();
    }
    this.texture(piece, c);
    if (piece.endsWith('far')) this.texture(`${piece}-light`, litOnly(g, c));
    this.sizes.set(piece, { w: bmp.width / FILE_PX, h: bmp.height / FILE_PX });
  }

  private texture(piece: string, c: HTMLCanvasElement): void {
    this.scene.textures.addCanvas(`scene-${piece}`, c)?.setFilter(0); // Phaser.Textures.FilterMode.LINEAR
  }

  draw(v: RoadView, o: { scroll: number; k: number; still: boolean; phaseMs: number }): void {
    this.ops = planScene(v, o, this.sizes);
    let i = 0;
    const put = (p: SceneOp, key: string, alpha: number, depth: number, add: boolean) => {
      const img = (this.pool[i] ??= this.scene.add.image(0, 0, key).setOrigin(0));
      i++;
      const { w, h } = this.sizes.get(p.piece)!;
      img.setTexture(key).setPosition(p.x, p.y).setDisplaySize(w, h).setAlpha(alpha).setDepth(depth).setBlendMode(add ? 1 : 0).setVisible(true);
    };
    for (const p of this.ops) {
      put(p, `scene-${p.piece}`, p.alpha, p.depth, false);
      if (p.piece.endsWith('far') && !o.still) put(p, `scene-${p.piece}-light`, p.alpha * lightAt(o.phaseMs, p.n), p.depth + 0.05, true);
    }
    for (; i < this.pool.length; i++) this.pool[i]!.setVisible(false);
  }

  /** Another theme, or the arena closing: no picture shows and no texture stays. */
  clear(): void {
    this.turn++;
    this.ops = [];
    this.plain?.clear();
    for (const img of this.pool) img.setVisible(false).setTexture('__DEFAULT');
    for (const p of this.sizes.keys()) for (const key of [`scene-${p}`, `scene-${p}-light`]) if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    this.sizes.clear();
  }
}

/** The warm, bright pixels of a piece alone: lit windows, lamps and fires, which `lightAt` brightens. */
function litOnly(g: CanvasRenderingContext2D, c: HTMLCanvasElement): HTMLCanvasElement {
  const d = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) if (d.data[i]! < 150 || d.data[i]! < d.data[i + 2]! * 1.5) d.data[i + 3] = 0;
  const out = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height });
  out.getContext('2d')!.putImageData(d, 0, 0);
  return out;
}

/** The posts of the distance signs, and of each landmark whose picture is missing, on the far kerb behind the runners. */
export function drawPosts(g: G, v: RoadView, loaded: readonly string[], ink: number, edge: number): void {
  const post = (x: number, top: number, bottom: number) => g.fillStyle(edge).fillRect(x - 2, top, 4, bottom - top).fillStyle(ink).fillRect(x - 1, top, 2, bottom - top);
  for (const s of signs(v)) post(s.x, s.y + PLATE.h, s.y + PLATE.h + PLATE.up);
  for (const b of boards(v)) if (!loaded.includes(b.piece)) post(b.x, b.y + 18, b.y + 9 + BOARD_UP);
}

/** FR-370: the progress bar's line, stage px (design spec "The HUD"); overlay.ts hangs its texts on it. */
export const ROAD_BAR = { x: 250, w: 840, y: 686 } as const;
/** A golden bar filled to the leader, with the golden skull there, between steel ends; nothing else (FR-370). */
export function drawRoadBar(g: G, leaderAt: number | null, gold: number, c: RoadLook['colors']): void {
  const { x, w, y } = ROAD_BAR;
  const [ink, steel] = [hex(c.ink), hex(c.kerb)];
  g.clear().fillStyle(ink).fillRect(x - 4, y - 5, w + 8, 10).fillStyle(steel).fillRect(x - 3, y - 4, w + 6, 8).fillStyle(ink).fillRect(x - 1, y - 3, w + 2, 6);
  for (const end of [x, x + w]) for (const [r, colour] of [[10, ink], [8, steel], [4, ink]] as const) g.fillStyle(colour).fillTriangle(end - r, y, end, y - r, end + r, y).fillTriangle(end - r, y, end, y + r, end + r, y);
  if (leaderAt === null) return;
  const at = x + leaderAt * w;
  g.fillStyle(gold).fillRect(x, y - 2, at - x, 4);
  for (const [r, colour] of [[1.5, ink], [0, gold]] as const) g.fillStyle(colour).fillCircle(at, y - 2, 8 + r).fillRect(at - 5 - r, y + 2, 10 + 2 * r, 7 + r);
  g.fillStyle(ink).fillCircle(at - 3.2, y - 1.5, 2.2).fillCircle(at + 3.2, y - 1.5, 2.2).fillTriangle(at, y + 1, at - 1.4, y + 3.6, at + 1.4, y + 3.6);
  for (const dx of [-2.4, 0, 2.4]) g.fillRect(at + dx - 0.4, y + 5.5, 0.8, 3.5);
}

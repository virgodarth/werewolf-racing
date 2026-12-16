// The arena (A-104 to A-108; version 5: design v3 direction B). One Phaser game draws the scenery, up to 10 figures in
// their track rows and the progress bar; an HTML overlay holds every text. One requestAnimationFrame loop drives the
// engine (loop.ts) and, while active, Phaser. The arena calls only advance and snapshot (R-004).
import Phaser from 'phaser';
import '../styles/tokens.css';
import '../styles/fonts.css';
import '../styles/arena.css';
import type { Game, GameEvent, GameState, Role, Snapshot } from '../engine';
import { ANIMS, failedRoles, fetchStrip, placeholderUrl, stripBlob, type Anim } from './assets';
import { boardRows, LeadAnnouncer } from './board';
import { CameraView, FOLLOW_AT, screenX, viewTarget, type View } from './camera';
import { baselineY, candidates, coverSpread, figureBox, footY, inView, mostCovered, overlapShare, pickDrawn, rankOrder, ROWS, rowOf, type Box } from './draw';
import { FrameLoop } from './loop';
import { AnimClock, animFor, FinishDirector, frameAt, Motion, type AnimContext } from './animation';
import { FindCut } from './find';
import { BAR_W, BAR_X, BAR_Y, Overlay } from './overlay';
import { spriteFor } from './placeholder';
import { planProgress } from './progress';
import { CAP, fullKeyOf, isFull, keyOf, Residency, wantedStrips, type TextureHost } from './residency';
import { ditherSpecks, finishLook, type FinishLook, planScenery, TrackScroll, SCENERY_PX, SCENERY_TEXTURE_BYTES } from './scenery';
import { layoutTags, tagText } from './tags';
import type { ArenaStrings, Lang } from './strings';

export interface ArenaOptions {
  game: Game;
  roles: readonly Role[];
  strings: ArenaStrings;
  lang: Lang;
  onEvents(events: GameEvent[]): void;
  onFinishShown(): void;
  /** Task 6.a counters (overlap pairs, tag collisions, x share): the harness only; off in the app (RV-FE-S2-06). */
  measure?: boolean;
}

/** The shell's flow state (D19, R-017); the arena reads it for the camera and chrome only. */
export type ArenaFlow =
  | 'Ready'
  | 'Countdown'
  | 'Racing'
  | 'FinalStretch'
  | 'Finishing'
  | 'Verification'
  | 'Podium'
  | 'Results'
  | 'Cancelled';

export interface ArenaHandle {
  setStrings(strings: ArenaStrings, lang: Lang): void;
  setActive(active: boolean): void;
  /** A-213: the flow state the shell shows; FinalStretch tightens the camera (FR-57). */
  setFlow(flow: ArenaFlow): void;
  /** A-212: draw these positions (Verification's still from decidingPositions), or null for the live race. */
  showStill(positions: readonly number[] | null): void;
  readonly controlsSlot: HTMLElement;
  destroy(): void;
}

export class ArenaError extends Error {
  constructor(readonly code: 'WEBGL_UNAVAILABLE') {
    super(code);
    this.name = 'ArenaError';
  }
}

/** Counters the harness reads (Task 3.a and Task 6.a); not part of the index surface. */
export interface ArenaStats {
  popInFrames: number;
  finishPlaceholderFrames: number;
  peakTextureBytes: number;
  uploadLongFrames: number;
  residentStrips: number;
  failedRoles: ReadonlySet<string>;
  /** Task 6.a (AC-FE-14 b): RACING frames measured, and what they showed. */
  racingFrames: number;
  drawnSum: number;
  drawnMin: number;
  visibleTagsSum: number;
  tagCollisionFrames: number;
  /** Frames where the leader's or the followed runner's tag was not shown. */
  keyTagMissingFrames: number;
  /** A-200 (i): frames with a pair other than leader–followed above 20%; (ii) above 50%; (iii, iv) leader–followed above 50%. */
  over20Frames: number;
  over50OtherFrames: number;
  leaderFollowed50Frames: number;
  /** Frames with the leader followed / another runner followed. */
  leaderFollowedFrames: number;
  otherFollowedFrames: number;
  /** AC-FE-26 d (row 39): frames from 2 s after GO until the followed runner reaches the line, and those at 35% to 45%. */
  xShareFrames: number;
  xShareInside: number;
  longestPanMs: number;
  sceneryTextureBytes: number;
  /** Row 34: the most figures drawn in one RACING frame, and the strip residency cap. */
  drawnMax: number;
  stripCap: number;
  mostCoveredMaxShare: number;
  mostCoveredMeanShare: number;
  mostCoveredRunners: number;
  visibleTagsMax: number;
  leadChanges: number;
  leadBanners: number;
  packSpreadSum: number;
  packSpreadFrames: number;
  packSpreadAt90: number;
}
const statsByHandle = new WeakMap<ArenaHandle, () => ArenaStats>();
export const arenaStats = (h: ArenaHandle): ArenaStats | undefined => statsByHandle.get(h)?.();
const traceByHandle = new WeakMap<ArenaHandle, () => unknown>();
/** Harness-only: the finish trace the e2e checks read. Not part of the index surface. */
export const arenaTrace = (h: ArenaHandle): unknown => traceByHandle.get(h)?.();
const holdByHandle = new WeakMap<ArenaHandle, (lane: number | null) => void>();
/** Harness-only (A-200, `find=`): follow `lane` for the rest of the race, as design v3 measured; null releases. */
export const arenaHoldFollow = (h: ArenaHandle, lane: number | null): void => holdByHandle.get(h)?.(lane);

const W = 1280;
const H = 720;
const CELL = 128;
/** Row 34: every runner in view is drawn, so the sprite pool holds the largest field (FR-03: 200). */
const POOL = 200;
const FEET_Y = 120; // FR-49: feet on y 120 of the 128 px cell
/** Race area (A-176): y 48 to 656 on the 1280x720 stage (72 to 984 at 1080p); the band below is 64 px (8.9%). */
const AREA = { x0: 0, y0: 48, w: W, h: 608 };
const AREA_BOX: Box = { x0: AREA.x0, y0: AREA.y0, x1: AREA.x0 + AREA.w, y1: AREA.y0 + AREA.h };
const BAND_Y = AREA.y0 + AREA.h;
const SKY_END = 112;
/** Row 34: the track spans the 5 rows; landscape above it and a foreground strip below it. */
const TRACK_TOP = baselineY(0, H) - 56;
const TRACK_END = baselineY(ROWS - 1, H) + 32; // row 35: the lowest stagger depth is 26 stage px below the baseline
const ROW_PITCH = (125 * H) / 1080;
const COLOR = {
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

function webglAvailable(): boolean {
  const c = document.createElement('canvas');
  return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
}

/** Phaser's texture manager behind the residency's interface. */
function phaserHost(game: Phaser.Game): TextureHost {
  return {
    async create(key, blob) {
      const url = URL.createObjectURL(blob);
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        if (game.textures.exists(key)) game.textures.remove(key);
        if (isFull(key)) {
          game.textures.addSpriteSheet(key, img, { frameWidth: CELL, frameHeight: CELL });
          return;
        }
        // Row 34: a cell strip at the 0.5x size the canvas draws, nearest-neighbour like the GPU's pixelArt sampling.
        const c = document.createElement('canvas');
        c.width = img.width / 2;
        c.height = img.height / 2;
        const g2 = c.getContext('2d') as CanvasRenderingContext2D;
        g2.imageSmoothingEnabled = false;
        g2.drawImage(img, 0, 0, c.width, c.height);
        game.textures.addSpriteSheet(key, c as unknown as HTMLImageElement, { frameWidth: CELL / 2, frameHeight: CELL / 2 });
      } finally {
        URL.revokeObjectURL(url);
      }
    },
    remove(key) {
      if (game.textures.exists(key)) game.textures.remove(key);
    },
    totalBytes() {
      let sum = 0;
      for (const t of Object.values(game.textures.list)) for (const s of t.source) sum += s.width * s.height * 4;
      return sum;
    },
  };
}

class ArenaScene extends Phaser.Scene {
  sprites: Phaser.GameObjects.Sprite[] = [];
  /** Sprites ever made: the pool is made once and reused race after race (AC-FE-14 b, QA-07). */
  created = 0;
  scenery!: Phaser.GameObjects.Graphics;
  under!: Phaser.GameObjects.Graphics;
  bar!: Phaser.GameObjects.Graphics;

  create(): void {
    this.scenery = this.add.graphics().setDepth(0);
    this.under = this.add.graphics().setDepth(1);
    this.bar = this.add.graphics().setDepth(100);
    for (let i = 0; i < POOL; i++) {
      this.sprites.push(this.add.sprite(0, 0, '__DEFAULT').setOrigin(0.5, FEET_Y / CELL).setVisible(false));
      this.created++;
    }
  }
}

/** FR-62, A-182: sky, far hills (0.15), near trees (0.5), the fence at track speed (1.0, A-335), the track with world-fixed dither, rows, markers, lines. */
function drawScenery(g: Phaser.GameObjects.Graphics, view: View, reduced: boolean, travel: number, finishLook: FinishLook = 'checker'): { markers: { pct: number; x: number }[] } {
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

const cap1 = (p: number) => (p > 1 ? 1 : p < 0 ? 0 : p);

export function createArena(parent: HTMLElement, options: ArenaOptions): ArenaHandle {
  if (!webglAvailable()) throw new ArenaError('WEBGL_UNAVAILABLE');
  const roles = new Map(options.roles.map((r) => [r.id, r]));
  const root = document.createElement('div');
  root.className = 'ar-root';
  root.dataset.testid = 'arena-root';
  const stage = document.createElement('div');
  stage.className = 'ar-stage';
  stage.dataset.testid = 'arena-stage';
  root.append(stage);
  parent.append(root);

  const scene = new ArenaScene('arena');
  // Phaser's VisibilityHandler assigns window.onblur and onfocus; the host's own handlers come back on destroy (RV-FE-17).
  const hostBlur = window.onblur;
  const hostFocus = window.onfocus;
  let phaser: Phaser.Game;
  try {
    phaser = new Phaser.Game({
      type: Phaser.WEBGL,
      parent: stage,
      width: W,
      height: H,
      pixelArt: true, // A-107: nearest filtering, kept at the Task 3.a gate (decision 3)
      backgroundColor: '#241b5e',
      banner: false,
      audio: { noAudio: true },
      scale: { mode: Phaser.Scale.NONE },
      scene,
    });
  } catch {
    root.remove();
    throw new ArenaError('WEBGL_UNAVAILABLE');
  }
  const findCut = new FindCut();
  let lastSnap: Snapshot | null = null;
  const overlay = new Overlay(stage, roles, options.strings, options.lang, {
    onPick(lane) {
      // Typing on after a single match finds the same runner again: that is not a new find.
      if (lane !== findCut.pin || findCut.following) findCut.find(lane, performance.now());
    },
    onClear() {
      findCut.clearPin();
    },
    onFollow() {
      findCut.followLeader();
    },
  });
  const residency = new Residency(phaserHost(phaser), stripBlob);
  const runReady = (lane: number) => {
    const p = lastSnap?.participants[lane];
    return !!p && residency.isReady(keyOf(p.roleId, 'run'));
  };
  let cutStartedAt = 0;
  let cutLane: number | null = null;
  const loop = new FrameLoop(options.game, options.onEvents);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let ready = false;
  let active = true;
  let raf = 0;
  let lastNow = performance.now();
  const finish = new FinishDirector();
  const motion = new Motion();
  const animClock = new AnimClock();
  const camera = new CameraView();
  const trackScroll = new TrackScroll();
  const lead = new LeadAnnouncer();
  let flow: ArenaFlow = 'Ready';
  let still: number[] | null = null;
  let hold: number | null = null;
  let prevState = '';
  let prevSeed: number | null = null;
  let racingSince: number | null = null;
  let panStart: { followed: number; at: number } | null = null;
  const stats = {
    racingFrames: 0,
    drawnSum: 0,
    drawnMin: Infinity,
    visibleTagsSum: 0,
    tagCollisionFrames: 0,
    keyTagMissingFrames: 0,
    over20Frames: 0,
    over50OtherFrames: 0,
    leaderFollowed50Frames: 0,
    leaderFollowedFrames: 0,
    otherFollowedFrames: 0,
    xShareFrames: 0,
    xShareInside: 0,
    longestPanMs: 0,
    drawnMax: 0,
    visibleTagsMax: 0,
    leadChanges: 0,
    leadBanners: 0,
    packSpreadSum: 0,
    packSpreadFrames: 0,
    packSpreadAt90: -1,
  };
  let measuredLeader: number | null = null;
  /** Row 35 report: RACING frames in which each lane was the most covered figure. */
  const mostCoveredCounts = new Map<number, number>();
  /** Harness-only trace for the finish e2e checks: what each drawn lane shows, and when. */
  const trace = {
    finishedAt: null as number | null,
    finishShownAt: [] as number[],
    shown: [] as { lane: number; anim: Anim; frame: number; scale: number; x: number; row: number; bob: number; runMs: number }[],
    followed: null as number | null,
    view: { center: 0, span: 0 } as View,
    /** performance.now() of the last drawn frame. */
    at: 0,
    ticks: 0,
    draws: 0,
    wantedWhileInactive: 0,
    startLineHeld: false,
  };

  let destroyed = false;
  /** FR-31: the placeholder set, retried with a growing delay until it loads, so one failed fetch is not fatal (RV-FE-11). */
  const loadPlaceholder = (delayMs: number): void => {
    residency
      .loadPlaceholder((a) => fetchStrip(placeholderUrl(a)))
      .catch((e: unknown) => {
        if (destroyed) return;
        console.warn(`arena: placeholder set failed, retrying in ${delayMs} ms: ${e instanceof Error ? e.message : String(e)}`);
        setTimeout(() => !destroyed && loadPlaceholder(Math.min(delayMs * 2, 30_000)), delayMs);
      });
  };
  phaser.events.once(Phaser.Core.Events.READY, () => {
    if (destroyed) return;
    ready = true;
    // Phaser emits READY and then starts its own loop (Game.texturesReady); stop it once that call has returned,
    // so our frame loop is the only one (AC-FE-06 a, AC-FE-14 a, RV-FE-01).
    queueMicrotask(() => phaser.loop.stop());
    loadPlaceholder(1000);
  });

  const fit = () => {
    const s = Math.min(root.clientWidth / W, root.clientHeight / H) || 1;
    stage.style.transform = `scale(${s})`;
    stage.style.left = `${(root.clientWidth - W * s) / 2}px`;
    stage.style.top = `${(root.clientHeight - H * s) / 2}px`;
  };
  const resize = new ResizeObserver(fit);
  resize.observe(root);
  fit();

  const frame = () => {
    if (destroyed) return;
    raf = requestAnimationFrame(frame);
    const now = performance.now();
    const dt = now - lastNow;
    lastNow = now;
    const snap = loop.tick();
    if (destroyed) return; // the host destroyed the arena from onEvents (RV-FE-10)
    trace.ticks++;
    lastSnap = snap;
    const state: GameState = snap.state;
    // A new race (Q-02): no find, pin, hold or animation state carries over.
    const newRace = (state !== prevState && (state === 'SETUP' || state === 'READY')) || snap.seed !== prevSeed;
    if (newRace) {
      overlay.resetFind();
      findCut.reset();
      motion.reset();
      animClock.reset();
      camera.reset();
      trackScroll.reset();
      lead.reset();
      measuredLeader = null;
      hold = null;
      racingSince = null;
      panStart = null;
    }
    if (state === 'RACING' && racingSince === null) racingSince = now;
    prevState = state;
    prevSeed = snap.seed;

    const fin = finish.frame(state, now);
    trace.finishedAt = fin.finishedAt;
    if (fin.finishShown) {
      trace.finishShownAt.push(now);
      options.onFinishShown();
      if (destroyed) return; // the host destroyed the arena from onFinishShown (RV-FE-10)
    }

    const positions = still ?? snap.positions;
    const n = snap.participants.length;
    // A-195, A-189: finishers run on past the stopped camera and slow to a stop at 70% of the width, so the victory,
    // idle and defeat beats stay in view; the still (A-212) and the progress bar cap at the finish.
    const runOut = 1 + 0.3 * camera.view.span;
    const pos = (l: number) => {
      const p = positions[l] ?? 0;
      return p < 0 ? 0 : p > runOut ? runOut : p;
    };
    const leader = snap.top10[0] ?? 0;
    // A-201: find on the start line and while racing; not in the countdown or after FINISHED.
    const findAllowed = state === 'READY' || state === 'RACING';
    if (!findAllowed) findCut.followLeader();
    const found = hold ?? findCut.frame(now, runReady);
    if (found !== cutLane) {
      cutLane = found;
      cutStartedAt = now;
    }
    const followed = found !== null && found < n ? found : leader;
    const ranked = rankOrder(snap.top10, snap.positions);
    const atStart = state === 'READY' || state === 'START_COUNTDOWN';
    const cands = candidates(state, atStart ? Array.from({ length: n }, (_, l) => l) : ranked, found);
    const reduced = reducedMotion.matches;
    // RV-FE-S5-02 (Virgo, 2026-12-11): when every place is a random pick the still neither centres on nor draws the
    // finish line; the camera frames the pack as in the race.
    const look = finishLook(still !== null, snap.places);
    const target = look === 'signal'
      ? { center: 1, span: viewTarget({ followedPos: 1, candidatePositions: cands.map(pos), finalStretch: false }).span }
      : viewTarget({ followedPos: pos(followed), candidatePositions: cands.map(pos), finalStretch: flow === 'FinalStretch' });
    const view = camera.step(target, followed, dt, reduced);
    trace.view = view;
    trace.followed = followed;
    // FR-27 pan timing for the report: from a change of followed runner until the view centre reaches its target.
    if (panStart === null || panStart.followed !== followed) panStart = { followed, at: now };
    else if (Math.abs(view.center - target.center) < 1e-9 && panStart.at >= 0) {
      stats.longestPanMs = Math.max(stats.longestPanMs, now - panStart.at - dt);
      panStart.at = -1;
    }
    const xOf = (l: number) => screenX(pos(l), view, AREA.x0, AREA.w);
    const box = (l: number, scale: number) => figureBox(xOf(l), footY(l, H), scale);
    // Row 34 (Virgo, 2026-12-11, "Everyone in view"): every runner whose box meets the race area is drawn, the leader
    // and the followed runner always; nothing is hidden for overlap or for art still loading (strips are preloaded).
    const zoomed = found !== null && found < n ? found : null;
    const all = Array.from({ length: n }, (_, l) => l);
    const lanesInView = inView(all, (l) => box(l, l === zoomed ? 1 : 0.5), AREA_BOX);
    const drawnList = pickDrawn({ lanes: lanesInView, leader, followed, zoomed, box });
    const pick = { drawn: drawnList };
    // Rank order of the drawn lanes (motion, strip priority); tags only for the camera candidates (A-173, row 34 (4)).
    const drawnSet = new Set(drawnList.map((d) => d.lane));
    const laneRank = atStart ? all : ranked;
    // Strip priority: the followed runner and the leader first. Motion gets true rank order, so its "never ahead of
    // the runner ranked above" clamp cannot pull anyone back onto a followed runner's x (RV-FE-S2-01).
    const drawnRank = [followed, leader, ...laneRank].filter((l, i, arr) => drawnSet.has(l) && arr.indexOf(l) === i);
    const drawnByRank = laneRank.filter((l) => drawnSet.has(l));

    const crossed = (l: number) => (snap.positions[l] ?? 0) >= 1;
    const picked = new Set((snap.places ?? []).filter((p) => p.method === 'timeout').map((p) => p.lane));
    const ctx: AnimContext = { crossed, finishWinner: snap.winner?.method === 'finish' ? snap.winner.lane : null, picked };
    const animOf = (l: number) => animFor(state, l, ctx);
    const drawnAnims = pick.drawn.map((d) => ({ lane: d.lane, anim: animOf(d.lane) }));

    const wanted = wantedStrips({
      state,
      participants: snap.participants,
      ranked,
      drawn: drawnRank,
      zoomed,
      target: findCut.wantedLane ?? hold,
      drawnAnims,
    });
    residency.update(wanted); // also while inactive: READY happens while the shell shows Reveal (AC-FE-14 a)
    if (!active) trace.wantedWhileInactive = Math.max(trace.wantedWhileInactive, wanted.length);

    if (active && ready && n > 0) {
      trace.draws++;
      trace.at = now;
      const { markers } = drawScenery(scene.scenery, view, reduced, trackScroll.at(view, AREA.w), look);
      // Motion in rank order; sprites by row, back rows first.
      const byLane = new Map(pick.drawn.map((d) => [d.lane, d]));
      const moved = motion.step(
        dt,
        drawnByRank.map((l) => ({ lane: l, x: xOf(l), scale: (byLane.get(l) as { scale: number }).scale })),
        positions,
        { anim: animOf, cut: true, reduced }, // x straight from the camera: the camera eases, and the draw rule saw these boxes
      );
      const movedBy = new Map(moved.map((m) => [m.lane, m]));
      const under = scene.under.clear();
      const shownStrips: { roleId: string; anim: Anim; msSinceFinishChange: number | null }[] = [];
      trace.shown = [];
      // Row 37 (Virgo, 2026-12-11, "Hold start line"): on the start line and in the countdown no runner shows until
      // every drawn runner's strip is resident, so no placeholder is ever seen there (popInFrames 0 before GO).
      const held =
        atStart &&
        !residency.allReady(
          pick.drawn.flatMap((d) => {
            const p = snap.participants[d.lane];
            return p ? [{ roleId: p.roleId, anim: animOf(d.lane) }] : [];
          }),
          failedRoles,
        );
      trace.startLineHeld = held;
      // QA hooks on the app (no participant data): the start-line hold and the pop-in count (row 37, FE5-03).
      if (root.dataset.held !== String(held)) root.dataset.held = String(held);
      if (root.dataset.popIn !== String(residency.popInFrames)) root.dataset.popIn = String(residency.popInFrames);
      scene.sprites.forEach((sp, i) => {
        const d = pick.drawn[i];
        const p = d && snap.participants[d.lane];
        const role = p && roles.get(p.roleId);
        if (!d || !role || held) {
          sp.setVisible(false);
          return;
        }
        const anim = animOf(d.lane);
        const since = animClock.since(d.lane, anim, now);
        const m = movedBy.get(d.lane) as { x: number; frame: number; bob: number };
        const frameNo = anim === 'victory' || anim === 'defeat' ? frameAt(anim, now, since, reduced) : m.frame;
        const finishChange = anim === 'victory' || anim === 'defeat' || (anim === 'idle' && !atStart);
        // FE2-01: until this animation's strip is resident, the role's own resident strip stands in (frame 0 of it),
        // so a change of animation never shows the placeholder; the placeholder only for a role with nothing resident.
        const shownAnim = residency.isReady(keyOf(role.id, anim)) ? anim : (ANIMS.find((a) => residency.isReady(keyOf(role.id, a))) ?? anim);
        shownStrips.push({ roleId: role.id, anim: shownAnim, msSinceFinishChange: finishChange ? now - since : null });
        const baseline = footY(d.lane, H);
        trace.shown.push({ lane: d.lane, anim, frame: frameNo, scale: d.scale, x: m.x, row: d.row, bob: m.bob, runMs: motion.runFrameMsOf(d.lane) });
        // A plate-tinted shadow under each figure; the followed runner's white ring with a plate edge (FR-52, SC 1.4.1).
        under.fillStyle(COLOR.plate, 0.35).fillEllipse(m.x, baseline, 40 * d.scale, 8 * d.scale);
        if (d.lane === followed) {
          const k = d.scale;
          under.fillStyle(COLOR.plate).fillEllipse(m.x, baseline, 64 * k + 4, 16 * k + 3);
          under.fillStyle(COLOR.white).fillEllipse(m.x, baseline, 60 * k + 4, 13 * k + 3);
          under.fillStyle(COLOR.road).fillEllipse(m.x, baseline, 50 * k, 8 * k);
        }
        // A found runner at 1.0x uses its full strip once resident; cell strips are half size, so they draw at 2 x scale.
        const full = d.scale === 1 && shownAnim === anim && residency.isReady(fullKeyOf(role.id, anim));
        const pickTex = full ? { key: fullKeyOf(role.id, anim), tint: null } : spriteFor(role, shownAnim, (k) => residency.isReady(k));
        if (!phaser.textures.exists(pickTex.key)) {
          sp.setVisible(false); // placeholder itself not loaded yet
          return;
        }
        const texScale = isFull(pickTex.key) ? d.scale : d.scale * 2;
        sp.setTexture(pickTex.key, shownAnim === anim ? frameNo : 0);
        if (pickTex.tint === null) sp.clearTint();
        else sp.setTint(pickTex.tint);
        sp.setPosition(m.x, baseline - m.bob).setScale(texScale).setDepth(10 + i / POOL).setVisible(true); // pick order: back rows first
      });
      residency.shown(shownStrips, failedRoles);

      // Tags (A-173): the followed runner, the leader, then by rank; inside the race area.
      const figures = pick.drawn.map((d) => {
        const m = movedBy.get(d.lane) as { x: number; bob: number };
        return { lane: d.lane, box: figureBox(m.x, footY(d.lane, H), d.scale) };
      });
      const board = overlay.boardRect();
      const tags = layoutTags({
        figures,
        order: drawnRank, // row 36: tags for up to 50 drawn runners by rank (layoutTags caps it)
        leader,
        followed: followed === leader ? null : followed,
        size: (l, small) => overlay.tagSize(tagText(snap.participants[l]?.name ?? ''), `${l === leader ? 'leader' : l === followed ? 'followed' : 'plain'}${small ? ' small' : ''}`),
        area: AREA_BOX,
        avoid: board ? [board] : [],
      });

      const progress = planProgress(snap, followed === leader ? null : followed, view, findCut.pin !== null && findCut.pin < n ? findCut.pin : found);
      drawBar(scene.bar, progress);
      const leadShown = lead.frame({ state, leader, now, winnerRecorded: !!snap.winner });
      overlay.update(snap, {
        board: boardRows(snap),
        tags,
        markers,
        progress,
        ranked,
        find: {
          enabled: findAllowed,
          following: hold === null && findCut.following,
          cut: cutLane === null || hold !== null ? null : { lane: cutLane, startedAt: cutStartedAt },
          now,
        },
        lead: leadShown,
        now,
      });
      // Option D (row 40), harness only: lead changes and banners before the winner, and how spread the top 10 is.
      if (options.measure && state === 'RACING' && !still && !snap.winner) {
        if (measuredLeader !== null && leader !== measuredLeader) stats.leadChanges++;
        measuredLeader = leader;
        if (leadShown !== null) stats.leadBanners++;
        const tenth = snap.top10[snap.top10.length - 1] ?? leader;
        const at = (l: number) => Math.min(1, snap.positions[l] ?? 0);
        const gap = at(leader) - at(tenth);
        stats.packSpreadSum += gap;
        stats.packSpreadFrames++;
        if (stats.packSpreadAt90 < 0 && at(leader) >= 0.9) stats.packSpreadAt90 = gap;
      }

      if (options.measure && state === 'RACING' && !still) measure(pick.drawn.map((d) => ({ lane: d.lane, box: figureBox(movedBy.get(d.lane)!.x, footY(d.lane, H), d.scale) })), tags, leader, followed, xOf, pos, now);
      phaser.step(now, dt);
    } else if (active && ready) {
      for (const sp of scene.sprites) sp.setVisible(false);
      phaser.step(now, dt);
    }
    residency.endFrame(dt);
  };

  /** Task 6.a counters over RACING frames (AC-FE-14 b, AC-FE-26 b to d, A-200). */
  const measure = (
    figs: { lane: number; box: Box }[],
    tags: readonly { lane: number; x: number; y: number; w: number; h: number; hidden: boolean }[],
    leader: number,
    followed: number,
    xOf: (l: number) => number,
    pos: (l: number) => number,
    now: number,
  ) => {
    stats.racingFrames++;
    stats.drawnSum += figs.length;
    stats.drawnMin = Math.min(stats.drawnMin, figs.length);
    stats.drawnMax = Math.max(stats.drawnMax, figs.length);
    const buried = mostCovered(figs); // figs are in paint order
    if (buried !== null) mostCoveredCounts.set(buried, (mostCoveredCounts.get(buried) ?? 0) + 1);
    const shown = tags.filter((t) => !t.hidden);
    stats.visibleTagsSum += shown.length;
    stats.visibleTagsMax = Math.max(stats.visibleTagsMax, shown.length);
    const tagBox = (t: { x: number; y: number; w: number; h: number }) => ({ x0: t.x, y0: t.y, x1: t.x + t.w, y1: t.y + t.h });
    let collide = false;
    for (let i = 0; i < shown.length && !collide; i++)
      for (let j = i + 1; j < shown.length; j++) if (overlapShare(tagBox(shown[i]!), tagBox(shown[j]!)) > 0) collide = true;
    if (collide) stats.tagCollisionFrames++;
    if (!shown.some((t) => t.lane === leader) || !shown.some((t) => t.lane === followed)) stats.keyTagMissingFrames++;
    let over20 = false;
    let over50Other = false;
    let lf50 = false;
    for (let i = 0; i < figs.length; i++)
      for (let j = i + 1; j < figs.length; j++) {
        const a = figs[i]!;
        const b = figs[j]!;
        const share = overlapShare(a.box, b.box);
        const lfPair = (a.lane === leader && b.lane === followed) || (a.lane === followed && b.lane === leader);
        if (lfPair) {
          if (share > 0.5) lf50 = true;
        } else {
          if (share > 0.2) over20 = true;
          if (share > 0.5) over50Other = true;
        }
      }
    if (over20) stats.over20Frames++;
    if (over50Other) stats.over50OtherFrames++;
    if (followed === leader) stats.leaderFollowedFrames++;
    else {
      stats.otherFollowedFrames++;
      if (lf50) stats.leaderFollowed50Frames++;
    }
    if (racingSince !== null && now - racingSince >= 2000 && pos(followed) < 1) {
      stats.xShareFrames++;
      const share = xOf(followed) / W;
      if (share >= FOLLOW_AT - 0.05 && share <= FOLLOW_AT + 0.05) stats.xShareInside++;
    }
  };

  /** FR-25: the progress bar in the bottom band. */
  function drawBar(g: Phaser.GameObjects.Graphics, p: ReturnType<typeof planProgress>): void {
    g.clear();
    g.fillStyle(COLOR.plate).fillRect(0, BAND_Y, W, H - BAND_Y);
    const xOf = (at: number) => BAR_X + at * BAR_W;
    g.fillStyle(COLOR.density).fillRect(BAR_X, BAR_Y - 1, BAR_W, 3);
    g.fillStyle(COLOR.white, 0.18).fillRect(xOf(p.window.start), BAR_Y - 12, Math.max(2, (p.window.end - p.window.start) * BAR_W), 24);
    g.lineStyle(1.5, COLOR.white).strokeRect(xOf(p.window.start), BAR_Y - 12, Math.max(2, (p.window.end - p.window.start) * BAR_W), 24);
    g.fillStyle(COLOR.white, 0.55);
    for (const t of p.ticks) g.fillRect(xOf(t) - 1, BAR_Y - 5, 2, 11);
    if (p.followed) g.fillStyle(COLOR.white).fillTriangle(xOf(p.followed.at), BAR_Y + 7, xOf(p.followed.at) - 5, BAR_Y + 15, xOf(p.followed.at) + 5, BAR_Y + 15);
    if (p.leader) {
      const x = xOf(p.leader.at);
      g.fillStyle(COLOR.plate).fillTriangle(x, BAR_Y - 8, x - 8, BAR_Y, x + 8, BAR_Y).fillTriangle(x, BAR_Y + 8, x - 8, BAR_Y, x + 8, BAR_Y);
      g.fillStyle(COLOR.signal).fillTriangle(x, BAR_Y - 6, x - 6, BAR_Y, x + 6, BAR_Y).fillTriangle(x, BAR_Y + 6, x - 6, BAR_Y, x + 6, BAR_Y);
    }
    if (p.pin) {
      g.fillStyle(COLOR.plate).fillCircle(xOf(p.pin.at), BAR_Y + 14, 5);
      g.fillStyle(COLOR.signal).fillCircle(xOf(p.pin.at), BAR_Y + 14, 3.5);
    }
  }

  raf = requestAnimationFrame(frame);

  const handle: ArenaHandle = {
    controlsSlot: overlay.controlsSlot,
    setStrings(strings, lang) {
      overlay.setStrings(strings, lang);
    },
    setActive(on) {
      // Back from inactive: Motion was not stepped while hidden, so every lane starts afresh (RV-FE-23).
      if (on && !active) motion.reset();
      active = on;
      root.hidden = !on;
    },
    setFlow(f) {
      flow = f;
      root.dataset.flow = f ?? ''; // CSS: the lead banner moves below the FinalStretch panel (RV-UX-SA-02)
    },
    showStill(p) {
      still = p ? p.map(cap1) : null;
      // RV-UX-SB-04: Verification shows the still and the referee panel only: no name tags, no ranked list (A-179).
      if (still) root.dataset.still = '';
      else delete root.dataset.still;
    },
    destroy() {
      if (destroyed) return; // a second unmount is a no-op (RV-FE-10)
      destroyed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      residency.clear();
      overlay.destroy();
      phaser.destroy(true);
      if (ready) phaser.step(performance.now(), 0); // runs the pending destroy: our loop stopped Phaser's own
      root.remove();
      window.onblur = hostBlur;
      window.onfocus = hostFocus;
    },
  };
  traceByHandle.set(handle, () => ({ ...trace, phaserLoopRunning: phaser.loop.running, spritesCreated: scene.created }));
  holdByHandle.set(handle, (lane) => {
    hold = lane;
  });
  statsByHandle.set(handle, () => ({
    popInFrames: residency.popInFrames,
    finishPlaceholderFrames: residency.finishPlaceholderFrames,
    peakTextureBytes: residency.peakTextureBytes,
    uploadLongFrames: residency.uploadLongFrames,
    residentStrips: residency.residentCount,
    failedRoles,
    ...stats,
    drawnMin: stats.drawnMin === Infinity ? 0 : stats.drawnMin,
    sceneryTextureBytes: SCENERY_TEXTURE_BYTES,
    stripCap: CAP,
    ...(({ maxShare, meanShare, runners }) => ({ mostCoveredMaxShare: maxShare, mostCoveredMeanShare: meanShare, mostCoveredRunners: runners }))(coverSpread(mostCoveredCounts)),
  }));
  return handle;
}

// The arena (A-104 to A-108; version 5: design v3 direction B). One Phaser game draws the scenery, up to 10 figures in
// their track rows and the progress bar; an HTML overlay holds every text. One requestAnimationFrame loop drives the
// engine (loop.ts) and, while active, Phaser. The arena calls only advance and snapshot (R-004).
import Phaser from 'phaser';
import '../styles/tokens.css';
import '../styles/fonts.css';
import '../styles/arena.css';
import type { Game, GameEvent, GameState, Role, Snapshot } from '../engine';
import { ANIMS, failedRoles, fetchStrip, placeholderUrl, hasPackage, STILL, stripBlob, viewOf, type Anim } from './assets';
import { boardRows, LeadAnnouncer } from './board';
import { CameraView, courseK, FOLLOW_AT, screenX, stretchTightens, viewTarget, type View } from './camera';
import { candidates, coverSpread, drawRing, figureBox, footY, inView, MAX_DRAWN, mostCovered, overlapShare, pickDrawn, rankOrder, rowOf, setLoweredTrack, type Box } from './draw';
import { FrameLoop } from './loop';
import { ANIM_MS, AnimClock, animFor, FinishDirector, frameAt, FRAMES as CYCLE, Motion, type AnimContext } from './animation';
import { FollowState, raceChange } from './find';
import { BAR_W, BAR_X, BAR_Y, Overlay, type GreetingTrace } from './overlay';
import { spriteFor } from './placeholder';
import { pose, REST } from './pose';
import { planProgress } from './progress';
import { CAP, fullKeyOf, isFull, keyOf, PLACEHOLDER, Residency, wantedStrips, type TextureHost } from './residency';
import { bodyBox, FIGURE, lineAcross, RoadCamera, roadPoint, type RoadView } from './road';
import { boards, drawLines, drawPlainRoad, drawPosts, drawRoadBar, RING_W, ringPicture, RoadScene, signs } from './road-scene';
import { finishLook, planScenery, TrackScroll, SCENERY_TEXTURE_BYTES, type FinishLook } from './scenery';
import { AREA, BAND_Y, COLOR, drawConfetti, drawScenery, elapsedOf, H, LANDSCAPE_SQUASH, W, type StageBox } from './scenery-draw';
import { normalTheme, type Theme } from '../styles/themes';
import { BANDS, partsFor, planLayers, settingKey, withLocNames, type LayerOp } from './layer-draw';
import { BurstClock, burstAt, dusk, fireworks, LION, lionAt, marketFrame } from './market';
import { layers, nyMark } from './layers';
import { hex } from '../styles/scene';
import { planJourney, settingAt, shownLabel, type JourneyPlan, type Setting } from './journey';
import { layoutTags, type PlacedTag, type TagKind } from './tags';
import type { ArenaStrings, Lang } from './strings';

/** What the market reads of the race (BR-50): elapsed time, the clock and the time since the first finish. */
interface RaceClock {
  elapsedMs: number | null;
  clockSeconds: number;
  sinceFirstFinish: number | null;
}

export interface ArenaOptions {
  game: Game;
  roles: readonly Role[];
  strings: ArenaStrings;
  lang: Lang;
  onEvents(events: GameEvent[]): void;
  onFinishShown(): void;
  /** Task 6.a counters (overlap pairs, tag collisions, x share): the harness only; off in the app (RV-FE-S2-06). */
  measure?: boolean;
  /** Harness only (AC-FE-03 a, `scenery=0`): false draws no scenery or ambient detail and never calls the journey planner. */
  scenery?: boolean;
  /** Harness only (AC-FE-03 d, A-425, `rolelines=0`): false renders name-only tags. */
  roleLines?: boolean;
  /**
   * Harness only (WI-20261223-02 A-695, `phasestep=1`): the scenery's wall-clock phase from the test instead of
   * performance.now(), so the flash capture steps it by 1000/60 ms a frame.
   */
  scenePhase?: () => number;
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
  /** WI-20261223-02 A-790, FR-280: the still-scenery toggle; every animation of a theme with ornaments takes its still state from the next frame. */
  setStill(on: boolean): void;
  /** WI-20261222-01 FR-175: drops the strip textures and draws the scenery with this theme from the next frame. */
  setTheme(theme: Theme): void;
  /** WI-20261223-02 FR-232: after a successful Try again, drops the strip textures so the theme's strips replace the normal ones. */
  resetArt(): void;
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
const viewAtByHandle = new WeakMap<ArenaHandle, (center: number | null) => void>();
/** Harness-only (WI-20261211-01 TC-05): draw the scenery with the camera centred on this course share; null releases. */
export const arenaViewAt = (h: ArenaHandle, center: number | null): void => viewAtByHandle.get(h)?.(center);

const CELL = 128;
/** Row 34: every runner in view is drawn, so the sprite pool holds the largest field (FR-03: 200). */
const POOL = 200;
/** WI-20261225-03: a found runner's depth on the slanted road: over the pool's 10 to 11, under the scene in front (12). */
const FRONT = 11.5;
const FEET_Y = 120; // FR-49: feet on y 120 of the 128 px cell
const AREA_BOX: Box = { x0: AREA.x0, y0: AREA.y0, x1: AREA.x0 + AREA.w, y1: AREA.y0 + AREA.h };

function webglAvailable(): boolean {
  const c = document.createElement('canvas');
  return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
}

/**
 * WI-20261225-03 NFR-184: how a theme is drawn, changed as one: the canvas's px for each stage px, and the side of a
 * still's texture (0: strips, hard edges, whole pixels). A found runner's still keeps its own 256 px.
 */
interface Mode {
  zoom: number;
  still: number;
}
const STRIPS: Mode = { zoom: 1, still: 0 };
const STILLS: Mode = { zoom: 1.5, still: 192 };
const STILLS_SMALL: Mode = { zoom: 1, still: 96 };
const SMALL_WINDOW = 900;
const modeFor = (t: Theme): Mode => (!t.stills ? STRIPS : window.innerWidth < SMALL_WINDOW ? STILLS_SMALL : STILLS);
/** A still's side in stage px where a cell is drawn at 1.0x (a found runner): a standing adult is twice 54 px there. */
const STILL_SIDE = (2 * FIGURE.h * STILL.px) / STILL.adult;

/** Phaser's texture manager behind the residency's interface. */
function phaserHost(game: Phaser.Game, mode: () => Mode): TextureHost {
  return {
    async create(key, blob) {
      const px = key.startsWith(`${PLACEHOLDER}/`) ? 0 : mode().still;
      const url = URL.createObjectURL(blob);
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        if (game.textures.exists(key)) game.textures.remove(key);
        nyMark(`strip-texture ${key}`); // FE-code-3-05: laid against long tasks by the perf spec
        if (px) {
          const c = document.createElement('canvas');
          const cycle = img.width === CYCLE * STILL.px;
          // shortcut: a run cycle's cells are at most 128 px and the residency still counts it as one strip; right for the
          // first roles, to be settled with real numbers (Brief v3) before all 195 have one
          c.height = isFull(key) ? STILL.px : cycle ? Math.min(px, 128) : px;
          c.width = cycle ? c.height * CYCLE : c.height;
          const g2 = c.getContext('2d') as CanvasRenderingContext2D;
          g2.imageSmoothingQuality = 'high';
          if (cycle) {
            g2.drawImage(img, 0, 0, c.width, c.height);
            game.textures.addSpriteSheet(key, c as unknown as HTMLImageElement, { frameWidth: c.height, frameHeight: c.height })?.setFilter(Phaser.Textures.FilterMode.LINEAR);
            return;
          }
          const view = img.width > STILL.px ? viewOf((key.split('/')[1] as string).replace('@1', '') as Anim) : 0;
          g2.drawImage(img, view * STILL.px, 0, STILL.px, STILL.px, 0, 0, c.width, c.height);
          game.textures.addCanvas(key, c)?.setFilter(Phaser.Textures.FilterMode.LINEAR);
          return;
        }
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
  /** WI-20261223-02 FR-300: the code-drawn landscape under the lowered horizon, squashed to end at the lowered track top. */
  land!: Phaser.GameObjects.Graphics;
  under!: Phaser.GameObjects.Graphics;
  bar!: Phaser.GameObjects.Graphics;

  create(): void {
    this.scenery = this.add.graphics().setDepth(0);
    this.land = this.add.graphics().setDepth(-0.5).setScale(1, LANDSCAPE_SQUASH).setY(AREA.y0 * (1 - LANDSCAPE_SQUASH));
    this.under = this.add.graphics().setDepth(1);
    // Q-90 (b), A-465: kept as Virgo accepted it; inert in 4.3.0 while sdfShapes is false, and strokeRect draws four lines with no joins
    this.bar = this.add.graphics({ miterLimit: 1 }).setDepth(100);
    for (let i = 0; i < POOL; i++) {
      this.sprites.push(this.add.sprite(0, 0, '__DEFAULT').setOrigin(0.5, FEET_Y / CELL).setVisible(false));
      this.created++;
    }
  }
}

const LABEL_GONE: ReadonlySet<ArenaFlow> = new Set(['Verification', 'Podium', 'Results', 'Cancelled']);
const cap1 = (p: number) => (p > 1 ? 1 : p < 0 ? 0 : p);

export function createArena(parent: HTMLElement, options: ArenaOptions): ArenaHandle {
  if (!webglAvailable()) throw new ArenaError('WEBGL_UNAVAILABLE');
  const roles = new Map(options.roles.map((r) => [r.id, r]));
  const root = document.createElement('div');
  root.className = 'ar-root';
  root.dataset.testid = 'arena-root';
  let theme: Theme = normalTheme();
  let road = hex(theme.colors.road);
  root.dataset.sceneTheme = theme.id; // AC-FE-03 f: the theme the scenery draws with
  const stage = document.createElement('div');
  stage.className = 'ar-stage';
  stage.dataset.testid = 'arena-stage';
  root.append(stage);
  parent.append(root);

  const scene = new ArenaScene('arena');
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
      render: { sdfShapes: false }, // Q-90 (b), Virgo 2026-12-18: shapes drawn as triangles, today's look
      scene,
    });
  } catch {
    root.remove();
    throw new ArenaError('WEBGL_UNAVAILABLE');
  }
  const follow = new FollowState();
  let lastSnap: Snapshot | null = null;
  let text = { strings: options.strings, lang: options.lang };
  const overlay = new Overlay(stage, roles, options.strings, options.lang, {
    onPick(lane) {
      // Typing on after a single match finds the same runner again: that is not a new find.
      follow.select(lane, performance.now()); // FR-107: no engine command (AC-FE-11 e)
    },
    onClear() {
      // an emptied or unmatched field keeps the follow (FR-107: until another selection or Follow leader)
    },
    onFollow() {
      follow.followLeader();
    },
  });
  let mode = modeFor(theme);
  /** WI-20261225-03 FR-371: the HUD's dark style, on the element the arena mounts in, so the app's own race controls wear it too. */
  let dressed: string[] = [];
  const dressRoad = () => {
    parent.toggleAttribute('data-road', !!theme.road);
    for (const k of dressed) parent.style.removeProperty(k);
    dressed = Object.keys(theme.road?.hud ?? {});
    for (const [k, v] of Object.entries(theme.road?.hud ?? {})) parent.style.setProperty(k, v);
    overlay.setRoad(!!theme.road);
  };
  dressRoad();
  const roadScene = new RoadScene(scene);
  const residency = new Residency(phaserHost(phaser, () => mode), stripBlob);
  /** The canvas, its sampling and the sprites' own state for the mode; once Phaser is ready. */
  const applyMode = () => {
    if (!ready) return;
    const sharp = mode.still > 0;
    phaser.scale.resize(W * mode.zoom, H * mode.zoom);
    scene.cameras.main.setOrigin(0).setZoom(mode.zoom).setRoundPixels(!sharp);
    Object.assign(phaser.canvas.style, sharp ? { width: `${W}px`, height: `${H}px`, imageRendering: 'auto' } : { width: '', height: '', imageRendering: '' });
    for (const sp of scene.sprites) sp.setOrigin(0.5, FEET_Y / CELL).setAngle(0);
    if (theme.road) void roadScene.load(theme.road.scene, mode.zoom);
    else roadScene.clear();
  };
  /** A theme pick or a new race: the canvas, the sampling and the cached pictures change together. */
  const setMode = () => {
    const next = modeFor(theme);
    if (next === mode) return;
    mode = next;
    residency.reset();
    applyMode();
  };
  /** The texture an animation draws: a stand-in's one still serves them all. */
  const texAnim = (roleId: string, a: Anim): Anim => (mode.still && !hasPackage(roleId) ? 'idle' : a);
  const runReady = (lane: number) => {
    const p = lastSnap?.participants[lane];
    return !!p && residency.isReady(keyOf(p.roleId, texAnim(p.roleId, 'run')));
  };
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
  const roadCamera = new RoadCamera();
  const trackScroll = new TrackScroll();
  const lead = new LeadAnnouncer();
  let flow: ArenaFlow = 'Ready';
  let still: number[] | null = null;
  let hold: number | null = null;
  let viewAt: number | null = null;
  /** FR-98: the header's setting, held with 0.5% hysteresis in the direction of travel (A-333). */
  let label: Setting = 0;
  let labelCenter = 0;
  /** WI-20261223-03 FR-240: the course factor, read once per race at the race change and held for the race (FAQ Q-02). */
  let k = 1;
  let prevState = '';
  let prevSeed: number | null = null;
  let racingSince: number | null = null;
  let raceNo = 0;
  let stillScenery = false;
  const burstClock = new BurstClock();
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
    /** Ruling (1): the lion dance's place, the finish burst's start (ms since the race's first finish began) and still. */
    market: { lion: null as { x: number; frame: number } | null, burstFiredAtMs: null as number | null, still: false, fireworks: 0 },
    shown: [] as { lane: number; anim: Anim; frame: number; scale: number; x: number; row: number; bob: number; runMs: number; footY: number }[],
    /** WI-20261225-03 FR-367: the rings drawn on the slanted road this frame, at the runner's feet. */
    rings: [] as { kind: 'leader' | 'followed'; x: number; y: number; front?: boolean }[],
    /** WI-20261225-03 AC-FE-07: the scene pieces loaded, and each join between two copies in view. */
    scene: { loaded: [] as string[], joins: [] as { piece: string; x: number }[] },
    followed: null as number | null,
    view: { center: 0, span: 0 } as View,
    /** WI-20261223-03: the race's course factor and the leader's position, min(pos(top10[0]), 1), this frame. */
    k: 1,
    leaderPos: 0,
    /** performance.now() of the last drawn frame. */
    at: 0,
    ticks: 0,
    draws: 0,
    wantedWhileInactive: 0,
    startLineHeld: false,
    /** The journey plan of the last drawn frame (null with scenery=0). */
    journey: null as JourneyPlan | null,
    /** FR-96: confetti drawn this frame at the finish arch. */
    confetti: false,
    /** WI-20261223-01 AC-FE-04: the sleigh's stage box drawn this frame, or null. */
    sleigh: null as StageBox | null,
    /** AC-FE-07: per greeting chip its box, whether its board is on screen and clear of panels, and whether it hid. */
    greetings: [] as GreetingTrace[],
    /** WI-20261223-02 AC-FE-57: the last frame's placed tags. */
    tags: [] as readonly PlacedTag[],
    /** CH-05: Phaser's HIDDEN, VISIBLE, BLUR and FOCUS events received (AC-FE-02 b). */
    phaserHidden: 0,
    phaserVisible: 0,
    phaserBlur: 0,
    phaserFocus: 0,
  };

  let destroyed = false;
  // WI-20261223-02 FR-262, FR-263, FR-267: a theme with ornaments draws image layers (layers.ts) as tile sprites around
  // the code-drawn track; where none can draw, Normal's scenery with the theme's track. One tile sprite per slot and layer.
  const tiles = new Map<string, Phaser.GameObjects.TileSprite>();
  const layerKeys = new Map<ImageBitmap, string>();
  let layerTex = 0;
  let layeredView = false;
  let lastSetting = '';
  let standinBox: HTMLDivElement | null = null;
  const drawSceneryAndLayers = (view: View, reduced: boolean, look: FinishLook, phaseMs: number, confetti: boolean, race: RaceClock) => {
    const travel = trackScroll.at(view, AREA.w);
    let scroll = travel;
    let ops: LayerOp[] = [];
    layeredView = false;
    if (theme.ornament) {
      const nowKey = settingKey(settingAt(view.center));
      if (nowKey !== lastSetting) nyMark(`setting ${(lastSetting = nowKey)}`);
      layers.setCurrent(nowKey);
      scroll = planScenery(view, AREA, reduced, travel).scroll;
      const r = planLayers(planJourney(view, reduced, k), scroll, layers.layerSet);
      ops = r.ops;
      layeredView = !r.normal;
    }
    for (const [bmp, key] of layerKeys) {
      if (bmp.width > 0) continue; // a closed (evicted) bitmap has no size: free its texture (NFR-131)
      for (const t of tiles.values()) if (t.texture.key === key) t.setVisible(false).setTexture('__DEFAULT');
      if (scene.textures.exists(key)) scene.textures.remove(key);
      layerKeys.delete(bmp);
    }
    const used = new Set<string>();
    for (const o of ops) {
      const slot = `${o.from === ops[0]?.from ? 'a' : 'b'}:${o.name}`;
      used.add(slot);
      let key = layerKeys.get(o.bitmap);
      if (!key) {
        key = `layer-${layerTex++}`;
        nyMark(`layer-texture ${o.from}/${o.name}`);
        scene.textures.addImage(key, o.bitmap as unknown as HTMLImageElement);
        layerKeys.set(o.bitmap, key);
      }
      let t = tiles.get(slot);
      if (!t) tiles.set(slot, (t = scene.add.tileSprite(0, o.y, W, o.h, key).setOrigin(0, 0)));
      const k = o.h / o.bitmap.height;
      t.setTexture(key).setTileScale(k, k).setAlpha(o.alpha).setDepth(o.name === 'near' ? 12 : -10 + o.z).setVisible(true);
      t.tilePositionX = -o.x / k;
    }
    for (const [slot, t] of tiles) if (!used.has(slot)) t.setVisible(false);
    // RV-fe-1-02, FR-293: the still switch, like reduced motion, draws no confetti and holds the fallback scenery's
    // people, birds and leaves; only under a theme that has the switch, and never as `reduced`, which steps the scroll
    const held = stillScenery && !!theme.ornament;
    const out = drawScenery(scene.scenery, view, reduced, travel, look, held ? 0 : phaseMs, confetti && !held, theme, race.elapsedMs, race.clockSeconds, layeredView, theme.ornament ? scene.land : null);
    if (import.meta.env.DEV) {
      // FR-302: the dev-only stand-in's label, a dashed box at the race area's bottom left, while the plate draws
      const label = layeredView ? layers.standinLabel() : null;
      standinBox ??= Object.assign(document.createElement('div'), { className: 'ar-standin' });
      if (!standinBox.isConnected) stage.append(standinBox);
      standinBox.hidden = !label;
      const textNow = label?.[text.lang] ?? '';
      if (standinBox.textContent !== textNow) standinBox.textContent = textNow;
    }
    // FR-280, A-790: still = reduced motion or the toggle; the race itself runs on
    drawMarket(ops, scroll, phaseMs, reduced || stillScenery, race, screenX(1, view, AREA.x0, AREA.w), view);
    return out;
  };

  // WI-20261223-02 FR-270 to FR-276: the market parts from the anim sheets (anim/parts.json keys below), drawn at the
  // FR-262 depths between the layers; petals and sparkles code-drawn just above the track, below the runners.
  const sprites = new Map<string, Phaser.GameObjects.Image[]>();
  const sheetKeys = new Map<ImageBitmap, string>();
  let dots: Phaser.GameObjects.Graphics | null = null;
  /** FR-262 depths: the sun and clouds over the far sky (and the single far), under the far roofs; parts behind the fence. */
  const DEPTH = { sun: -8.5, clouds: -8.4, lanterns: -6.9, branches: -6.8, awnings: -6.7, crowd: -6.6, lion: -6.5 } as const;
  const LION_FALLBACK_DEPTH = -0.4;
  const FRAMES: Record<string, number> = { crowd: 6, awnings: 4, lion: LION.frames };
  const sheetKey = (bmp: ImageBitmap, frames: number): string => {
    let key = sheetKeys.get(bmp);
    if (key) return key;
    key = `sheet-${layerTex++}`;
    nyMark(`sheet-texture ${key}`);
    const src = bmp as unknown as HTMLImageElement;
    if (frames > 1) scene.textures.addSpriteSheet(key, src, { frameWidth: bmp.width / frames, frameHeight: bmp.height });
    else scene.textures.addImage(key, src);
    sheetKeys.set(bmp, key);
    return key;
  };
  const place = (part: keyof typeof DEPTH, items: readonly { x: number; y: number; k: number; file?: number; frame?: number; angle?: number; alpha?: number }[], depth: number = DEPTH[part]) => {
    const files = layers.sheet(part);
    const pool = sprites.get(part) ?? [];
    sprites.set(part, pool);
    let i = 0;
    if (files && files.length > 0) {
      for (const it of items) {
        const bmp = files[(it.file ?? it.k) % files.length]!; // the anchor's own variant or kind, else by index
        const key = sheetKey(bmp, FRAMES[part] ?? 1);
        const img = pool[i] ?? (pool[i] = scene.add.image(0, 0, key));
        img.setTexture(key, FRAMES[part] ? (it.frame ?? 0) : undefined).setScale(H / 1080).setDepth(depth);
        // lanterns swing from the cord top; the rest stand on their anchor
        img.setOrigin(part === 'lion' ? 0 : 0.5, part === 'lanterns' ? 0 : 1).setPosition(it.x, it.y).setAngle(it.angle ?? 0).setAlpha(it.alpha ?? 1).setVisible(true);
        i++;
      }
    }
    for (; i < pool.length; i++) pool[i]!.setVisible(false);
  };
  // FR-285, A-764: in the last setting, the dusk tint over the far sky (under the sun) and the fireworks between the far
  // sky and the far roofs; off on the Normal-scenery fallback (partsFor) and at cut step 10.
  let skyG: { dusk: Phaser.GameObjects.Graphics; bursts: Phaser.GameObjects.Graphics } | null = null;
  const drawSky = (view: View | null, phaseMs: number, still: boolean, scroll: number) => {
    if (!view) return void (skyG?.dusk.clear(), skyG?.bursts.clear());
    skyG ??= { dusk: scene.add.graphics().setDepth(-9.5), bursts: scene.add.graphics().setDepth(-8.3) };
    const { dusk: d, bursts: g } = skyG;
    d.clear();
    g.clear();
    const tint = dusk(planJourney(view, still, k));
    const o = theme.ornament!;
    if (tint) {
      const { top, bottom } = BANDS.far; // strongest at the far sky's top
      for (let y = top; y < bottom; y += 4) d.fillStyle(hex(o.dusk), tint.top + ((tint.bottom - tint.top) * (y - top)) / (bottom - top)).fillRect(0, y, W, Math.min(4, bottom - y));
    }
    const shown = fireworks(view, phaseMs, still, theme.cutStep, o.burst, scroll); // the colours journey-contrast.test.ts checks
    trace.market.fireworks = shown.length; // AC-FE-46: the flash scan fails when none is drawn
    for (const b of shown) {
      const n = b.stage === 'ring' ? 2 : 3;
      const rr = b.stage === 'ring' ? b.r * 0.6 : b.r;
      const a = b.stage === 'fade' ? 0.45 : 1;
      g.fillStyle(0xffffff, a).fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        for (let j = 1; j <= n; j++) {
          const r = (rr * j) / n;
          g.fillStyle(j === 1 ? 0xffffff : hex(b.colour), a).fillRect(b.x + Math.cos(ang) * r - 1, b.y + Math.sin(ang) * r - 1 + (b.stage === 'fade' ? j * 1.5 : 0), 3, 3);
        }
      }
    }
  };
  const drawMarket = (ops: readonly LayerOp[], scroll: number, phaseMs: number, still: boolean, race: RaceClock, finishX: number, view: View) => {
    for (const [bmp, key] of sheetKeys) {
      if (bmp.width > 0) continue; // a closed bitmap (another pick): free its texture
      for (const pool of sprites.values()) for (const img of pool) if (img.texture.key === key) img.setVisible(false).setTexture('__DEFAULT');
      if (scene.textures.exists(key)) scene.textures.remove(key);
      sheetKeys.delete(bmp);
    }
    const mid = ops.find((o) => o.name === 'mid' && o.alpha >= 0.5) ?? ops.find((o) => o.name === 'mid');
    const set = mid ? layers.layerSet(mid.setting) : null;
    const f = theme.ornament
      ? marketFrame({ anchors: set?.anchors ?? {}, mid: mid ? { x: mid.x, tileW: mid.tileW } : { x: 0, tileW: 0 }, scroll, phaseMs, still, parts: partsFor(theme, !layeredView), cutStep: theme.cutStep })
      : null;
    const on = layeredView && f !== null;
    place('crowd', on ? f.crowd : []);
    place('lanterns', on ? f.lanterns : []);
    place('branches', on ? f.branches : []);
    place('awnings', on ? f.awnings : []);
    place('sun', on && f.sun ? [{ ...f.sun, k: 0 }] : []);
    place('clouds', on ? f.clouds : []);
    const parts = partsFor(theme, !layeredView);
    // FR-277: the lion dance from the race clock only; FR-283 step 8 stops it (a gate decision)
    const lion = theme.ornament && parts.lionDance && theme.cutStep < 8 && race.elapsedMs !== null ? lionAt(race.elapsedMs, race.clockSeconds, still) : null;
    const lionX = lion ? (lion.world ? finishX + lion.x : lion.x) : 0;
    // RV-fe-1-03, A-830: the fallback landscape is one opaque drawing at -0.5, so there the troupe goes in front of it,
    // still behind the track, the bridge's chips and the runners (0 and up)
    place('lion', lion ? [{ x: lionX, y: LION.feetY, k: 0, frame: lion.frame }] : [], layeredView ? DEPTH.lion : LION_FALLBACK_DEPTH);
    trace.market = { lion: lion ? { x: lionX, frame: lion.frame } : null, burstFiredAtMs: burstClock.firedAt, still, fireworks: 0 };
    drawSky(on && parts.fireworks ? view : null, phaseMs, still, scroll);
    if (!f || !theme.ornament) {
      dots?.clear();
      return;
    }
    if (!dots) {
      dots = scene.add.graphics();
      scene.children.moveAbove(dots as never, scene.scenery as never); // above the track, below the runners (FR-262)
    }
    dots.clear();
    const peach = hex(theme.ornament.peach);
    const gold = hex(theme.ornament.gold);
    for (const p of f.petals) dots.fillStyle(p.gold ? gold : peach).fillRect(p.x, p.y, p.size, p.size);
    dots.fillStyle(gold);
    for (const s of f.sparkles) dots.fillRect(s.x, s.y, 2, 2);
    // FR-279: the finish burst, below the sprites and tags; lì xì 6 x 8 in red with a gold band (4 x 8 while flipped)
    const burst = parts.finishBurst && race.sinceFirstFinish !== null ? burstAt(race.sinceFirstFinish, still, finishX) : null;
    const red = hex(theme.ornament.red);
    for (const b of burst ?? []) {
      if (!b.lixi) {
        dots.fillStyle(peach, b.alpha).fillRect(b.x, b.y, 3, 3);
        continue;
      }
      const w = b.flip ? 4 : 6;
      dots.fillStyle(red, b.alpha).fillRect(b.x - w / 2, b.y - 4, w, 8);
      dots.fillStyle(gold, b.alpha).fillRect(b.x - w / 2, b.y - 1, w, 2);
    }
  };

  /** WI-20261225-03 FR-360: the slanted road under the runners, in place of the level track and its scenery. */
  const drawRoad = (v: RoadView, reduced: boolean, look: FinishLook, phaseMs: number, confetti: boolean): ReturnType<typeof drawScenery> => {
    const c = theme.road!.colors;
    const view = { center: v.center, span: v.span / v.gap };
    const scroll = trackScroll.at(view, W) - v.at * W;
    roadScene.draw(v, { scroll, k, still: reduced, phaseMs });
    const { loaded, ops } = roadScene;
    trace.scene = { loaded, joins: ops.filter((o) => o.x > 0).map((o) => ({ piece: o.piece, x: o.x })) };
    drawPlainRoad((roadScene.plain ??= scene.add.graphics().setDepth(-5)).clear(), scroll, c); // under the pieces: it shows where one is missing
    const g = scene.scenery.clear();
    drawLines(g, v, look, hex(c.ink), COLOR.signal);
    drawPosts(g, v, loaded, hex(c.ink), hex(c.kerb));
    const texts = boards(v);
    const finish = texts.find((b) => b.piece === 'arch-finish');
    if (confetti && !reduced && finish) drawConfetti(g, finish.x, phaseMs, lineAcross(1, v)[0]!.y);
    return {
      markers: [...signs(v), ...texts.filter((b) => b.piece === 'bridge').map((b) => ({ ...b, pct: 50 }))],
      plan: planJourney(view, reduced, k),
      arches: texts.flatMap((b) => (b.piece === 'bridge' ? [] : [{ kind: b.piece === 'arch-start' ? ('start' as const) : ('finish' as const), x: b.x, y: b.y }])),
      banners: [],
      sleigh: null,
    };
  };
  /** FR-367: a golden ring under the leader from GO, a white one under a followed runner who is not the leader; both on an ink edge. */
  const rings = new Map<'leader' | 'followed', Phaser.GameObjects.Image>();
  const placeRing = (kind: 'leader' | 'followed', x: number, y: number, scale: number, front: boolean) => {
    let ring = rings.get(kind);
    if (!ring) {
      const key = `road-ring-${kind}`;
      if (!scene.textures.exists(key)) scene.textures.addCanvas(key, ringPicture(kind === 'leader' ? COLOR.signal : COLOR.white, theme.road!.colors.ink))?.setFilter(Phaser.Textures.FilterMode.LINEAR);
      rings.set(kind, (ring = scene.add.image(0, 0, key)));
    }
    // in front: over every other runner (up to 11), just under its own (FRONT)
    ring.setPosition(x, y).setScale((RING_W * scale) / ring.width).setDepth(front ? FRONT - 0.1 : 1.5).setVisible(true);
    trace.rings.push(front ? { kind, x, y, front } : { kind, x, y });
  };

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
    if (mode !== STRIPS) applyMode();
    loadPlaceholder(1000);
  });
  phaser.events.on(Phaser.Core.Events.HIDDEN, () => trace.phaserHidden++);
  phaser.events.on(Phaser.Core.Events.VISIBLE, () => trace.phaserVisible++);
  phaser.events.on(Phaser.Core.Events.BLUR, () => trace.phaserBlur++);
  phaser.events.on(Phaser.Core.Events.FOCUS, () => trace.phaserFocus++);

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
    // A new race (Q-02): no find, pin, hold or animation state carries over. "Đếm lại" (the countdown restarted with
    // the same seed) keeps the followed runner and its marks (decision 37, AC-FE-11 d).
    const change = raceChange(prevState, prevSeed, state, snap.seed);
    if (change !== 'none') {
      if (change === 'new') {
        overlay.resetFind();
        follow.reset();
        setMode(); // a window that crossed 900 px since the last race (ruling G-08)
      }
      overlay.resetTags();
      motion.reset();
      animClock.reset();
      camera.reset();
      roadCamera.reset();
      trackScroll.reset();
      lead.reset();
      measuredLeader = null;
      hold = null;
      racingSince = null;
      raceNo++; // FR-279: a new race's finish burst fires again at its own first finish
      panStart = null;
      label = 0;
      labelCenter = 0;
      k = snap.clockSeconds ? courseK(snap.clockSeconds) : 1;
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
    // A-384: the follow is kept through the countdown and FINISHED until Verification; a new race clears it
    const found = hold ?? follow.frame(now, runReady);
    const followed = found !== null && found < n ? found : leader;
    // A-373: the marks (triangle, ring, pointer, status) move to a selection in the next frame; the camera pan waits
    const selected = hold ?? follow.lane;
    const marked = selected !== null && selected < n ? selected : leader;
    const ranked = rankOrder(snap.top10, snap.positions);
    const atStart = state === 'READY' || state === 'START_COUNTDOWN';
    const cands = candidates(state, atStart ? Array.from({ length: n }, (_, l) => l) : ranked, found);
    const reduced = reducedMotion.matches;
    // RV-FE-S5-02 (Virgo, 2026-12-11): when every place is a random pick the still neither centres on nor draws the
    // finish line; the camera frames the pack as in the race.
    const look = finishLook(still !== null, snap.places);
    // FR-250, A-690: the FinalStretch zoom waits for the leader (the strip's lane, never the followed runner) at 85%
    const leaderPos = Math.min(pos(leader), 1);
    // RV-cr-1-01, RV-cr-3-01 (Virgo, 2026-12-25, "Yes, widen it"): the referee still never frames less than the 180 s
    // view, so the placed runners stay in it after a long race.
    const frameK = still === null ? k : Math.max(k, 1);
    const target = look === 'signal'
      ? { center: 1, span: viewTarget({ followedPos: 1, candidatePositions: cands.map(pos), finalStretch: false }, frameK).span }
      : viewTarget({ followedPos: pos(followed), candidatePositions: cands.map(pos), finalStretch: stretchTightens(flow === 'FinalStretch', leaderPos) }, frameK);
    // WI-20261225-03: the slanted road has its own camera; `view` is what its width shows, for the label and the bar
    const roadStep = theme.road
      ? roadCamera.step({ positions, leader, found: look === 'signal' || found === null || found >= n ? null : found, candidates: cands, finalStretch: flow === 'FinalStretch', k: frameK }, dt, reduced)
      : null;
    const roadView = roadStep && viewAt !== null ? { ...roadStep, center: viewAt } : roadStep;
    const stepped = roadView ? { center: roadView.center, span: roadView.span / roadView.gap } : camera.step(target, followed, dt, reduced, k);
    const view = viewAt === null ? stepped : { center: viewAt, span: stepped.span };
    trace.view = view;
    trace.k = k;
    trace.leaderPos = leaderPos;
    label = shownLabel(label, view.center, Math.sign(view.center - labelCenter), k);
    labelCenter = view.center;
    trace.followed = followed;
    // FR-27 pan timing for the report: from a change of followed runner until the view centre reaches its target.
    if (panStart === null || panStart.followed !== followed) panStart = { followed, at: now };
    else if (Math.abs(view.center - target.center) < 1e-9 && panStart.at >= 0) {
      stats.longestPanMs = Math.max(stats.longestPanMs, now - panStart.at - dt);
      panStart.at = -1;
    }
    const onRoad = roadView && Array.from({ length: n }, (_, l) => roadPoint(Math.max(0, positions[l] ?? 0), l, roadView));
    const xOf = (l: number) => onRoad?.[l]?.x ?? screenX(pos(l), view, AREA.x0, AREA.w);
    const footOf = (l: number) => onRoad?.[l]?.y ?? footY(l, H, n);
    const boxAt = onRoad ? bodyBox : figureBox;
    const box = (l: number, scale: number) => boxAt(xOf(l), footOf(l), scale);
    // Row 34 (Virgo, 2026-12-11, "Everyone in view"): every runner whose box meets the race area is drawn, the leader
    // and the followed runner always; nothing is hidden for overlap or for art still loading (strips are preloaded).
    const zoomed = found !== null && found < n ? found : null;
    const all = Array.from({ length: n }, (_, l) => l);
    const lanesInView = inView(all, (l) => box(l, l === zoomed ? 1 : 0.5), AREA_BOX);
    const drawnList = pickDrawn({ lanes: lanesInView, leader, followed, zoomed, box });
    // WI-20261225-03 (Virgo, 2026-12-26: "Yes, always in front"): on the slanted road a found runner is painted last, the
    // one exception to the order by foot height (FR-361)
    const front = theme.road ? zoomed : null;
    const pick = { drawn: front === null ? drawnList : [...drawnList.filter((d) => d.lane !== front), ...drawnList.filter((d) => d.lane === front)] };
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
      target: follow.wantedLane ?? hold,
      drawnAnims,
      still: (id) => mode.still > 0 && !hasPackage(id),
    });
    residency.update(wanted); // also while inactive: READY happens while the shell shows Reveal (AC-FE-14 a)
    if (!active) trace.wantedWhileInactive = Math.max(trace.wantedWhileInactive, wanted.length);

    if (active && ready && n > 0) {
      trace.draws++;
      trace.at = now;
      // FR-96, A-374, BR-17: confetti from the first snapshot whose winner crossed, until Verification; none after a
      // random pick or a stop. The snapshot is read for the winner's method only (Q-06).
      const confetti = snap.winner?.method === 'finish' && still === null && !LABEL_GONE.has(flow);
      const { markers, plan, arches, banners, sleigh } = roadView && options.scenery !== false
        ? drawRoad(roadView, reduced, look, options.scenePhase?.() ?? now, confetti)
        : options.scenery === false
        ? (scene.scenery.clear(), { markers: [], plan: null, arches: [], banners: [], sleigh: null })
        : drawSceneryAndLayers(view, reduced, look, options.scenePhase?.() ?? now, confetti, {
            // BR-50, FAQ Q-05: the market (and version 13's sleigh) read only these three snapshot fields
            elapsedMs: elapsedOf(snap),
            clockSeconds: snap.clockSeconds ?? 0,
            sinceFirstFinish: burstClock.at(now, snap.finishedCount, raceNo),
          });
      trace.sleigh = sleigh;
      trace.journey = plan;
      trace.confetti = confetti && !reduced && !(stillScenery && theme.ornament) && arches.some((a) => a.kind === 'finish');
      // Motion in rank order; sprites by row, back rows first.
      const byLane = new Map(pick.drawn.map((d) => [d.lane, d]));
      const moved = motion.step(
        dt,
        drawnByRank.map((l) => ({ lane: l, x: xOf(l), scale: (byLane.get(l) as { scale: number }).scale })),
        positions,
        { anim: animOf, cut: true, reduced, slanted: !!roadView }, // x straight from the camera: the camera eases, and the draw rule saw these boxes
      );
      const movedBy = new Map(moved.map((m) => [m.lane, m]));
      const under = scene.under.clear();
      for (const r of rings.values()) r.setVisible(false);
      trace.rings = [];
      const shownStrips: { roleId: string; anim: Anim; msSinceFinishChange: number | null }[] = [];
      trace.shown = [];
      // Row 37 (Virgo, 2026-12-11, "Hold start line"): on the start line and in the countdown no runner shows until
      // every drawn runner's strip is resident, so no placeholder is ever seen there (popInFrames 0 before GO).
      const held =
        atStart &&
        !residency.allReady(
          pick.drawn.flatMap((d) => {
            const p = snap.participants[d.lane];
            return p ? [{ roleId: p.roleId, anim: texAnim(p.roleId, animOf(d.lane)) }] : [];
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
        const m = movedBy.get(d.lane)!;
        const frameNo = anim === 'victory' || anim === 'defeat' ? frameAt(anim, now, since, reduced) : m.frame;
        const finishChange = anim === 'victory' || anim === 'defeat' || (anim === 'idle' && !atStart);
        // FE2-01: until this animation's strip is resident, the role's own resident strip stands in (frame 0 of it),
        // so a change of animation never shows the placeholder; the placeholder only for a role with nothing resident.
        const own = mode.still > 0 && hasPackage(role.id);
        const want = keyOf(role.id, texAnim(role.id, anim));
        const spare = own ? ANIMS.map((a) => keyOf(role.id, a)).find((k) => residency.isReady(k)) : undefined; // FE2-01, as below
        const stillKey = mode.still > 0 ? (residency.isReady(want) ? want : (spare ?? null)) : null;
        const shownAnim = stillKey || residency.isReady(keyOf(role.id, anim)) ? anim : (ANIMS.find((a) => residency.isReady(keyOf(role.id, a))) ?? anim);
        shownStrips.push({ roleId: role.id, anim: texAnim(role.id, shownAnim), msSinceFinishChange: finishChange ? now - since : null });
        const baseline = footOf(d.lane);
        const beat = (now - since) / (ANIM_MS[anim] * CYCLE); // victory and defeat play from their own start
        const legs = own && anim === 'run'; // the cycle's own frames carry the stride: no hop
        const by = stillKey ? legs ? REST : pose(anim, anim === 'victory' ? beat % 1 : anim === 'defeat' ? Math.min(1, beat) : m.phase, reduced) : null;
        if (by) m.bob = by.lift * 2 * FIGURE.h * d.scale;
        trace.shown.push({ lane: d.lane, anim, frame: frameNo, scale: d.scale, x: m.x, row: d.row, bob: m.bob, runMs: motion.runFrameMsOf(d.lane), footY: baseline });
        // A plate-tinted shadow under each figure; the followed runner's white ring with a plate edge (FR-52, SC 1.4.1).
        if (theme.road) {
          const ink = hex(theme.road.colors.ink);
          under.fillStyle(ink, 0.3).fillEllipse(m.x, baseline, 76 * d.scale, 20 * d.scale).fillStyle(ink, 0.4).fillEllipse(m.x, baseline, 52 * d.scale, 13 * d.scale);
          if (!atStart && d.lane === leader) placeRing('leader', m.x, baseline, d.scale, d.lane === front);
          else if (d.lane === selected) placeRing('followed', m.x, baseline, d.scale, d.lane === front);
        } else {
          under.fillStyle(COLOR.plate, 0.35).fillEllipse(m.x, baseline, 40 * d.scale, 8 * d.scale);
          if (d.lane === marked) drawRing(under, m.x, baseline, d.scale, road, theme.tagRim, COLOR);
        }
        if (by && stillKey) {
          const full = fullKeyOf(role.id, texAnim(role.id, anim));
          const key = d.scale === 1 && residency.isReady(full) ? full : stillKey;
          sp.setTexture(key, key.includes('/run') ? m.frame : undefined).clearTint().setOrigin(0.5, STILL.feet / STILL.px);
          const size = (STILL_SIDE * d.scale) / sp.width;
          const tall = by.stretch - by.squash;
          sp.setScale(size * (1 - tall / 2), size * (1 + tall)).setAngle(by.lean).setPosition(m.x, baseline - m.bob).setDepth(d.lane === front ? FRONT : 10 + i / POOL).setVisible(true);
          return;
        }
        if (mode.still) sp.setOrigin(0.5, FEET_Y / CELL).setAngle(0); // the placeholder after a still in the same slot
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
        return { lane: d.lane, box: boxAt(m.x, footOf(d.lane), d.scale) };
      });
      const board = overlay.boardRect();
      // Q-08: no crown before GO; on the start line only a found runner carries the triangle.
      const tagLeader = atStart ? null : leader;
      const tagFollowed = atStart && selected === null ? null : marked;
      const kindOf = (l: number): TagKind => (l === tagLeader ? (l === tagFollowed ? 'both' : 'leader') : l === tagFollowed ? 'followed' : 'plain');
      // FR-113, FR-117: the key tags always carry the role line; ranks 1 to 10 (lanes 0 to 9 before GO) after the hold
      const roleLines = new Set(options.roleLines === false || theme.road ? [] : overlay.roleLanes(atStart, snap.top10, n, now));
      if (options.roleLines !== false) for (const k of [tagLeader, tagFollowed]) if (k !== null) roleLines.add(k);
      const tags = layoutTags({
        figures,
        // row 36: tags for up to 50 drawn runners by rank (layoutTags caps it); on the slanted road the Top 10, or before GO
        // the ten listed (Virgo, 2026-12-26: "Top 10 only"), beside the leader's and the followed runner's
        order: theme.road ? laneRank.slice(0, MAX_DRAWN).filter((l) => drawnSet.has(l)) : drawnRank,
        leader: tagLeader,
        followed: tagFollowed,
        size: (l, small, role) => overlay.tagSize(overlay.tagContent(snap, l, small ? 'plain' : kindOf(l), small, role)),
        roleLines,
        area: AREA_BOX,
        avoid: board ? [board] : [],
        above: !!theme.road,
        front,
        rule: theme.ornament ? overlay.tagRule(now) : undefined, // WI-20261223-02 FR-301: only a theme with ornaments
      });
      trace.tags = tags;

      const progress = planProgress(snap, tagFollowed, view);
      if (theme.road) drawRoadBar(scene.bar, progress.leader?.at ?? null, COLOR.signal, theme.road.colors);
      else drawBar(scene.bar, progress);
      const leadShown = lead.frame({ state, leader, now, winnerRecorded: !!snap.winner });
      overlay.update(snap, {
        board: boardRows(snap),
        tags,
        markers,
        arches,
        banners,
        // FR-193 hide rule: figures at their drawn scale, and the ring under the marked runner (a mark)
        obstacles: figures.flatMap(({ lane, box: b }) => {
          const fig = { x: b.x0, y: b.y0, width: b.x1 - b.x0, height: b.y1 - b.y0 };
          return lane === marked ? [fig, { x: b.x0 - 8, y: b.y1 - 8, width: b.x1 - b.x0 + 16, height: 16 }] : [fig];
        }),
        progress,
        ranked,
        find: {
          enabled: findAllowed,
          following: hold === null && follow.following,
          status: still === null && !LABEL_GONE.has(flow) && !(atStart && selected === null) ? { lane: marked, leader: selected === null } : null,
          now,
        },
        lead: leadShown,
        // AC-FE-07 b: from the start line to Finishing; not on Verification's still or the screens after it
        location: still === null && !LABEL_GONE.has(flow) ? label : null,
        now,
      });
      trace.greetings = overlay.greetings;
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

      if (options.measure && state === 'RACING' && !still) measure(pick.drawn.map((d) => ({ lane: d.lane, box: boxAt(movedBy.get(d.lane)!.x, footOf(d.lane), d.scale) })), tags, leader, followed, marked, xOf, pos, now);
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
    /** The runner whose marks and tag are the followed one's: the selection at once, before the camera's hand-off (RV-FE-S3-03). */
    marked: number,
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
    if (!shown.some((t) => t.lane === leader) || !shown.some((t) => t.lane === marked)) stats.keyTagMissingFrames++;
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

  /** FR-25, FR-102, FR-103: the progress bar in the bottom band. Draw order: line, window, ticks, bridge and flag, triangle, crown. */
  function drawBar(g: Phaser.GameObjects.Graphics, p: ReturnType<typeof planProgress>): void {
    g.clear();
    g.fillStyle(COLOR.plate).fillRect(0, BAND_Y, W, H - BAND_Y);
    const xOf = (at: number) => BAR_X + at * BAR_W;
    g.fillStyle(COLOR.density).fillRect(BAR_X, BAR_Y - 1, BAR_W, 3);
    g.fillStyle(COLOR.white, 0.18).fillRect(xOf(p.window.start), BAR_Y - 12, Math.max(2, (p.window.end - p.window.start) * BAR_W), 24);
    g.lineStyle(1.5, COLOR.white).strokeRect(xOf(p.window.start), BAR_Y - 12, Math.max(2, (p.window.end - p.window.start) * BAR_W), 24);
    g.fillStyle(COLOR.white, 0.55);
    for (const t of p.ticks) g.fillRect(xOf(t) - 1, BAR_Y - 5, 2, 11);
    // the halfway bridge: a 24 x 10 px arch (1080p) in muted lavender with a plate edge, on the line at 50%
    const bx = xOf(0.5);
    g.fillStyle(COLOR.plate).fillRect(bx - 9, BAR_Y - 6, 18, 8.7);
    g.fillStyle(COLOR.muted).fillRect(bx - 8, BAR_Y - 5, 16, 2.7).fillRect(bx - 8, BAR_Y - 5, 2.7, 6.7).fillRect(bx + 5.3, BAR_Y - 5, 2.7, 6.7);
    // the finish flag: a 3 x 26 px white pole and a 15 x 10 px cloth of 3 x 2 cells pointing back (1080p)
    const fx = xOf(1);
    g.fillStyle(COLOR.plate).fillRect(fx - 1.5, BAR_Y - 18, 3, 19);
    g.fillStyle(COLOR.white).fillRect(fx - 1, BAR_Y - 17.3, 2, 17.3);
    for (let c = 0; c < 3; c++)
      for (let r = 0; r < 2; r++) g.fillStyle((c + r) % 2 ? COLOR.plate : COLOR.white).fillRect(fx - 1 - (c + 1) * 3.33, BAR_Y - 17.3 + r * 3.33, 3.33, 3.33);
    if (p.followed) g.fillStyle(COLOR.white).fillTriangle(xOf(p.followed.at), BAR_Y + 7, xOf(p.followed.at) - 5, BAR_Y + 15, xOf(p.followed.at) + 5, BAR_Y + 15);
    if (p.leader) {
      // the crown, 20 px at 1080p, signal with a 2 px plate edge, replacing the diamond (FR-102)
      const x = xOf(p.leader.at);
      const crown = (k: number) =>
        [[-6.7, 4], [6.7, 4], [6.7, -4], [3.3, -1], [0, -6], [-3.3, -1], [-6.7, -4]].map(([dx, dy]) => new Phaser.Math.Vector2(x + (dx as number) * k, BAR_Y + (dy as number) * k));
      g.fillStyle(COLOR.plate).fillPoints(crown(1.25), true);
      g.fillStyle(COLOR.signal).fillPoints(crown(1), true);
    }
  }

  raf = requestAnimationFrame(frame);

  const handle: ArenaHandle = {
    controlsSlot: overlay.controlsSlot,
    setStrings(strings, lang) {
      text = { strings, lang };
      overlay.setStrings(withLocNames(strings, theme, lang), lang); // FR-268: the theme's header names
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
    setStill(on) {
      stillScenery = on;
    },
    showStill(p) {
      still = p ? p.map(cap1) : null;
      // RV-UX-SB-04: Verification shows the still and the referee panel only: no name tags, no ranked list (A-179).
      if (still) root.dataset.still = '';
      else delete root.dataset.still;
    },
    resetArt() {
      residency.reset();
    },
    setTheme(t) {
      const sameArt = t.id === theme.id && t.stills === theme.stills && t.road === theme.road;
      const names = !!(t.locNames || theme.locNames);
      if (!sameArt && theme.ornament && !t.ornament) scene.land.clear();
      theme = t; // A-614: a copy with parts switched off keeps its art, so only the parts change
      // FR-193; WI-20261223-02 FR-224: a theme with ornaments has its chips on ornament.chip
      overlay.setGreeting(t.parts.greeting ? t.greeting : null, t.decorColors?.banner ?? t.ornament?.chip ?? null);
      if (sameArt) return;
      setLoweredTrack(!!t.ornament); // FR-300: the lowered horizon's feet bands, drawing only (BR-60)
      road = hex(t.colors.road);
      residency.reset();
      setMode();
      dressRoad();
      root.dataset.sceneTheme = t.id;
      root.toggleAttribute('data-rim', t.tagRim); // FR-188: tags, chips and find-list rows get the CSS rim
      root.toggleAttribute('data-ui-ornament', !!t.ornament); // FR-300, A-796: the banner's lowered-horizon place (arena.css)
      // T-FE-28, A-796: the banner and Top 10 ornament colours from the entry, on the arena's own root (harness too)
      for (const [k, v] of [['--orn-gold', t.ornament?.gold], ['--orn-gold-dark', t.ornament?.goldDark], ['--orn-peach', t.ornament?.peach]] as const) {
        if (v) root.style.setProperty(k, v);
        else root.style.removeProperty(k);
      }
      if (names) overlay.setStrings(withLocNames(text.strings, t, text.lang), text.lang);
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
      parent.removeAttribute('data-road');
      for (const k of dressed) parent.style.removeProperty(k);
    },
  };
  traceByHandle.set(handle, () => ({ ...trace, phaserLoopRunning: phaser.loop.running, spritesCreated: scene.created }));
  holdByHandle.set(handle, (lane) => {
    hold = lane;
  });
  viewAtByHandle.set(handle, (center) => {
    viewAt = center;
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

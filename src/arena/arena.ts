// The arena (A-104 to A-108): one Phaser game drawing the stage, up to 10 pooled characters and the course strip,
// under an HTML overlay. One requestAnimationFrame loop drives the engine (loop.ts) and, while active, Phaser.
import Phaser from 'phaser';
import '../styles/tokens.css';
import '../styles/fonts.css';
import '../styles/arena.css';
import type { Game, GameEvent, Role, Snapshot } from '../engine';
import { failedRoles, fetchStrip, placeholderUrl, stripBlob, type Anim } from './assets';
import { MAX_DRAWN, planCamera, type CameraPlan } from './camera';
import { FrameLoop } from './loop';
import { animFor, FinishDirector, frameAt, Motion } from './animation';
import { FindCut } from './find';
import { Overlay, STRIP_W, STRIP_X } from './overlay';
import { spriteFor } from './placeholder';
import { keyOf, Residency, wantedStrips, type TextureHost } from './residency';
import { BINS, planStrip } from './strip';
import type { ArenaStrings, Lang } from './strings';

export interface ArenaOptions {
  game: Game;
  roles: readonly Role[];
  strings: ArenaStrings;
  lang: Lang;
  onEvents(events: GameEvent[]): void;
  onFinishShown(): void;
}

export interface ArenaHandle {
  setStrings(strings: ArenaStrings, lang: Lang): void;
  setActive(active: boolean): void;
  readonly controlsSlot: HTMLElement;
  destroy(): void;
}

export class ArenaError extends Error {
  constructor(readonly code: 'WEBGL_UNAVAILABLE') {
    super(code);
    this.name = 'ArenaError';
  }
}

/** Counters the harness reads (AC-FE-07, AC-FE-09); not part of the index surface. */
export interface ArenaStats {
  popInFrames: number;
  finishPlaceholderFrames: number;
  peakTextureBytes: number;
  uploadLongFrames: number;
  residentStrips: number;
  failedRoles: ReadonlySet<string>;
}
const statsByHandle = new WeakMap<ArenaHandle, () => ArenaStats>();
export const arenaStats = (h: ArenaHandle): ArenaStats | undefined => statsByHandle.get(h)?.();
const traceByHandle = new WeakMap<ArenaHandle, () => unknown>();
/** Harness-only: the finish trace the e2e checks read. Not part of the index surface. */
export const arenaTrace = (h: ArenaHandle): unknown => traceByHandle.get(h)?.();


const W = 1280;
const H = 720;
const CELL = 128;
const FEET_Y = 120; // FR-49: feet on y 120 of the 128 px cell
const STRIP = { x: STRIP_X, y: 640, w: STRIP_W, h: 32 };
const COLOR = { plate: 0x241b5e, sky: 0xffd9b0, field: 0x6dbe8b, road: 0xc98b5a, density: 0x8f86d6, signal: 0xffd23f, white: 0xffffff };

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
        game.textures.addSpriteSheet(key, img, { frameWidth: CELL, frameHeight: CELL });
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
  strip!: Phaser.GameObjects.Graphics;

  create(): void {
    const g = this.add.graphics();
    g.fillStyle(COLOR.sky).fillRect(0, 64, W, 170);
    g.fillStyle(COLOR.field).fillRect(0, 234, W, 234);
    g.fillStyle(COLOR.road).fillRect(0, 262, W, 130);
    g.fillStyle(COLOR.plate).fillRect(0, 468, W, H - 468);
    this.strip = this.add.graphics().setDepth(10);
    for (let i = 0; i < MAX_DRAWN; i++) {
      this.sprites.push(this.add.sprite(0, 0, '__DEFAULT').setOrigin(0.5, FEET_Y / CELL).setVisible(false));
      this.created++;
    }
  }
}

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
  let prevTarget: number | null = null;
  let celebrateFrom: number | null = null;
  let prevState = '';
  let prevWinner = false;
  let prevSeed: number | null = null;
  /** Harness-only trace for the finish e2e checks (AC-FE-12): what each drawn lane shows, and when. */
  const trace = {
    winnerAt: null as number | null,
    celebrateFrom: null as number | null,
    finishShownAt: [] as number[],
    shown: [] as { lane: number; anim: Anim; frame: number; scale: number; x: number; bob: number; runMs: number }[],
    /** performance.now() of the last drawn frame. */
    at: 0,
    /** AC-FE-14: frames read from the engine, frames drawn, and the most strips wanted in one inactive frame. */
    ticks: 0,
    draws: 0,
    wantedWhileInactive: 0,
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


  const draw = (snap: Snapshot, plan: CameraPlan, now: number, dt: number, cut: boolean, pinLane: number | null) => {
    const shown: { roleId: string; anim: Anim }[] = [];
    trace.shown = [];
    const celebrating = celebrateFrom !== null && snap.winner ? snap.winner.lane : null;
    const reduced = reducedMotion.matches;
    // Natural movement (Virgo, 2026-12-09): legs follow speed, no lockstep, eased x in rank order, a stride bob.
    const moved = motion.step(dt, plan.drawn, snap.positions, {
      anim: (lane) => animFor(snap.state, lane, celebrating),
      cut,
      reduced,
    });
    scene.sprites.forEach((sp, i) => {
      const d = plan.drawn[i];
      const p = d && snap.participants[d.lane];
      const role = p && roles.get(p.roleId);
      if (!d || !role) {
        sp.setVisible(false);
        return;
      }
      const anim = animFor(snap.state, d.lane, celebrating);
      const m = moved[i] as { x: number; frame: number; bob: number };
      // Victory and defeat keep their fixed timing from the celebration start (AC-FE-12 b).
      const frameNo = anim === 'victory' || anim === 'defeat' ? frameAt(anim, now, celebrateFrom as number, reduced) : m.frame;
      shown.push({ roleId: role.id, anim });
      trace.shown.push({ lane: d.lane, anim, frame: frameNo, scale: d.scale, x: m.x, bob: m.bob, runMs: motion.runFrameMsOf(d.lane) });
      const pick = spriteFor(role, anim, (k) => residency.isReady(k));
      if (!phaser.textures.exists(pick.key)) {
        sp.setVisible(false); // placeholder itself not loaded yet
        return;
      }
      sp.setTexture(pick.key, frameNo);
      if (pick.tint === null) sp.clearTint();
      else sp.setTint(pick.tint);
      sp.setPosition(m.x, d.baseline - m.bob).setScale(d.scale).setDepth(d.row).setVisible(true);
    });
    residency.shown(shown, failedRoles, finish.since === null ? null : now - finish.since);

    const s = planStrip(snap, pinLane, plan.span);
    const g = scene.strip.clear();
    const max = Math.max(1, ...s.bins);
    const bw = STRIP.w / BINS;
    g.fillStyle(COLOR.density);
    s.bins.forEach((c, i) => {
      if (c === 0) return;
      const h = Math.max(3, (c / max) * STRIP.h);
      g.fillRect(STRIP.x + i * bw + 1, STRIP.y + STRIP.h - h, bw - 2, h);
    });
    const xOf = (at: number) => STRIP.x + Math.min(1, Math.max(0, at)) * STRIP.w;
    const bx0 = xOf(s.bracket.start);
    const bx1 = xOf(s.bracket.end);
    g.lineStyle(6, COLOR.plate).strokeRect(bx0, STRIP.y - 4, Math.max(4, bx1 - bx0), STRIP.h + 8);
    g.lineStyle(2, COLOR.signal).strokeRect(bx0, STRIP.y - 4, Math.max(4, bx1 - bx0), STRIP.h + 8);
    for (const d of s.dots) {
      g.fillStyle(COLOR.plate).fillCircle(xOf(d.at), STRIP.y + STRIP.h / 2, 6);
      g.fillStyle(COLOR.white).fillCircle(xOf(d.at), STRIP.y + STRIP.h / 2, 4);
    }
    if (s.pin) {
      g.fillStyle(COLOR.plate).fillCircle(xOf(s.pin.at), STRIP.y - 8, 7);
      g.fillStyle(COLOR.signal).fillCircle(xOf(s.pin.at), STRIP.y - 8, 5);
    }
  };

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
    // A new race (Q-02): no cut, no pin and no find text carry over. A host may go from the celebration straight to
    // the countdown with no READY frame (restart and startRace in one task), so a cleared winner or a new seed counts
    // too (RV-FE-08).
    const newRace =
      (snap.state !== prevState && (snap.state === 'SETUP' || snap.state === 'READY')) ||
      (prevWinner && !snap.winner) ||
      snap.seed !== prevSeed;
    if (newRace) {
      overlay.resetFind();
      findCut.reset();
      motion.reset();
    }
    prevState = snap.state;
    prevWinner = !!snap.winner;
    prevSeed = snap.seed;

    const victoryReady = (lane: number) => {
      const p = snap.participants[lane];
      return !!p && residency.isReady(keyOf(p.roleId, 'victory'));
    };
    const fin = finish.frame(snap.winner, now, victoryReady);
    celebrateFrom = fin.celebrateFrom;
    trace.winnerAt = finish.since;
    trace.celebrateFrom = fin.celebrateFrom;
    if (fin.finishShown) {
      trace.finishShownAt.push(now);
      options.onFinishShown();
      if (destroyed) return; // the host destroyed the arena from onFinishShown (RV-FE-10)
    }

    const racing = snap.state === 'RACING';
    if (!racing) findCut.followLeader(); // BR-07: no find cut outside the race
    const found = findCut.frame(now, runReady);
    if (found !== cutLane) {
      cutLane = found;
      cutStartedAt = now;
    }
    // At the finish the winner is the camera target at 1.0x; a timeout pick cuts to it first (AC-FE-12 c).
    const target = snap.winner ? fin.target : found;
    const plan = planCamera(snap, target === null ? null : { lane: target });
    const cut = target !== prevTarget; // a camera cut stays a cut: no easing across it
    prevTarget = target;
    const wanted = wantedStrips({
      state: snap.state,
      participants: snap.participants,
      ranked: plan.ranked,
      drawn: plan.drawn.map((d) => d.lane),
      target: findCut.wantedLane,
      winnerLane: snap.winner?.lane ?? null,
    });
    residency.update(wanted); // also while inactive: READY happens while WI-03 shows Reveal (AC-FE-14 a)
    if (!active) trace.wantedWhileInactive = Math.max(trace.wantedWhileInactive, wanted.length);
    if (active && ready && snap.participants.length > 0) {
      trace.draws++;
      trace.at = now;
      const strip = findCut.pin !== null && findCut.pin < snap.participants.length ? findCut.pin : null;
      draw(snap, plan, now, dt, cut, strip);
      const pinPlan = strip === null ? null : planStrip(snap, strip, plan.span).pin;
      overlay.update(
        snap,
        plan.drawn.map((d) => d.lane),
        plan.ranked,
        plan.focus,
        {
          enabled: racing,
          following: findCut.following,
          pin: pinPlan,
          cut: cutLane === null ? null : { lane: cutLane, startedAt: cutStartedAt },
          now,
        },
      );
      phaser.step(now, dt);
    } else if (active && ready) {
      for (const sp of scene.sprites) sp.setVisible(false);
      phaser.step(now, dt);
    }
    residency.endFrame(dt);
  };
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
  statsByHandle.set(handle, () => ({
    popInFrames: residency.popInFrames,
    finishPlaceholderFrames: residency.finishPlaceholderFrames,
    peakTextureBytes: residency.peakTextureBytes,
    uploadLongFrames: residency.uploadLongFrames,
    residentStrips: residency.residentCount,
    failedRoles,
  }));
  return handle;
}

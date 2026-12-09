// Animations by state (FR-50, FR-21, A-115) and the finish moment. Phaser-free.
import type { GameState, Winner } from '../engine';
import type { Anim } from './assets';
import { cutReady } from './residency';

/** A-115: ms per frame from the shared motion template (V001.anim.json). */
export const ANIM_MS: Record<Anim, number> = { idle: 150, run: 80, victory: 120, defeat: 120 };
export const FRAMES = 8;
/** A-115: the finish moment lasts 1,500 ms before onFinishShown. */
export const FINISH_SHOWN_MS = 1500;

/** The engine's base speed: the track (length 1.0) in 20 s (A-36), in track per second. */
export const BASE_SPEED = 1 / 20;
/** Virgo, 2026-12-09 (natural movement a): the run frame time follows speed around 80 ms, within these bounds. */
export const RUN_MS_MIN = 60;
export const RUN_MS_MAX = 120;
/** Natural movement d: the stride bob at 1.0x, in stage px. */
export const BOB_PX = 3;
// Speed smoothing time constant: positions arrive in 1/60 s engine steps, so one frame's speed is noisy. Per unit of
// time, not per frame, so 60 Hz and 120 Hz displays read the same speed (RV-FE-23).
const SPEED_TAU_MS = 200;
const EASE_MS = 90; // natural movement c: screen x closes about 63% of the gap to its target every 90 ms

/** Run frame time for a speed in track per second: 80 ms at the base speed, faster legs for a faster runner. */
export const runFrameMs = (speed: number): number =>
  speed <= 0 ? RUN_MS_MAX : Math.min(RUN_MS_MAX, Math.max(RUN_MS_MIN, (ANIM_MS.run * BASE_SPEED) / speed));

/** Natural movement b: each lane's cycle starts at its own frame, from the lane index alone (no randomness). */
export const laneOffset = (lane: number): number => (lane * 3) % FRAMES;

export interface MotionOut {
  lane: number;
  x: number;
  frame: number;
  /** Lift above the baseline, in stage px. */
  bob: number;
}

/**
 * Idle and run frames, screen x and bob of the drawn characters (Virgo's natural-movement decisions of 2026-12-09).
 * Uses only the engine's positions and wall-clock frame times: no randomness and no speed of its own, so what is
 * shown never misrepresents the race.
 */
export class Motion {
  private readonly lanes = new Map<number, { phase: number; x: number; speed: number; pos: number; seen: number }>();
  private steps = 0;

  /** `drawn` in rank order, with each lane's target x from the camera. */
  step(
    dtMs: number,
    drawn: readonly { lane: number; x: number; scale: number }[],
    positions: readonly number[],
    opts: { anim: (lane: number) => Anim; cut: boolean; reduced: boolean },
  ): MotionOut[] {
    const out: MotionOut[] = [];
    const now = ++this.steps;
    const ease = 1 - Math.exp(-dtMs / EASE_MS);
    for (const d of drawn) {
      const pos = positions[d.lane] ?? 0;
      let m = this.lanes.get(d.lane);
      // A lane not drawn in the previous step comes back with fresh state: its old position and x are stale, and a
      // speed taken from them shows sprinting legs or a slide (RV-FE-23). Its phase is kept.
      const firstSight = !m || m.seen !== now - 1;
      if (!m) {
        m = { phase: laneOffset(d.lane), x: d.x, speed: BASE_SPEED, pos, seen: now };
        this.lanes.set(d.lane, m);
      } else if (firstSight) {
        m.speed = BASE_SPEED;
      } else if (dtMs > 0) {
        const v = ((pos - m.pos) * 1000) / dtMs;
        m.speed += (v - m.speed) * (1 - Math.exp(-dtMs / SPEED_TAU_MS));
      }
      m.pos = pos;
      m.seen = now;
      const anim = opts.anim(d.lane);
      if (anim === 'run' || anim === 'idle') m.phase += dtMs / (anim === 'run' ? runFrameMs(m.speed) : ANIM_MS.idle);
      m.x = firstSight || opts.cut || opts.reduced ? d.x : m.x + (d.x - m.x) * ease;
      const prev = out[out.length - 1];
      if (prev && m.x > prev.x) m.x = prev.x; // never visually ahead of the runner ranked above
      const running = anim === 'run' && !opts.reduced;
      out.push({
        lane: d.lane,
        x: m.x,
        frame: opts.reduced ? 0 : Math.floor(m.phase) % FRAMES,
        bob: running ? (BOB_PX * d.scale * (1 - Math.cos((2 * Math.PI * m.phase) / 4))) / 2 : 0,
      });
    }
    return out;
  }

  /** The run frame time a lane's legs use now (tests and the trace). */
  runFrameMsOf(lane: number): number {
    const m = this.lanes.get(lane);
    return m ? runFrameMs(m.speed) : runFrameMs(BASE_SPEED);
  }

  /** A new race: every lane is placed afresh. */
  reset(): void {
    this.lanes.clear();
  }
}

/** `celebrating` is the winner lane once the celebration has started, else null. */
export function animFor(state: GameState, lane: number, celebrating: number | null): Anim {
  if (celebrating !== null) return lane === celebrating ? 'victory' : 'defeat';
  return state === 'READY' || state === 'START_COUNTDOWN' ? 'idle' : 'run';
}

/** The frame at `now` of an animation that started at `since`; defeat plays once and holds its last frame. */
export function frameAt(anim: Anim, now: number, since: number, reducedMotion: boolean): number {
  if (reducedMotion) return 0; // AC-FE-12 e
  const n = Math.floor(Math.max(0, now - since) / ANIM_MS[anim]);
  return anim === 'defeat' ? Math.min(FRAMES - 1, n) : n % FRAMES;
}

/**
 * The finish moment: a finish celebrates at once with the camera on the winner. A timeout pick first cuts to the
 * picked runner (AC-FE-12 c), the cut waiting up to 250 ms for its texture (AC-FE-07 e), and celebrates from the
 * cut. onFinishShown fires once, 1,500 ms after the winner event (AC-FE-12 d).
 */
export class FinishDirector {
  private winnerAt: number | null = null;
  private celebrateFrom: number | null = null;
  private shown = false;

  frame(
    winner: Winner | undefined,
    now: number,
    ready: (lane: number) => boolean,
  ): { target: number | null; celebrateFrom: number | null; finishShown: boolean } {
    if (!winner) {
      this.winnerAt = this.celebrateFrom = null;
      this.shown = false;
      return { target: null, celebrateFrom: null, finishShown: false };
    }
    if (this.winnerAt === null) this.winnerAt = now;
    if (this.celebrateFrom === null && (winner.method === 'finish' || cutReady(ready(winner.lane), this.winnerAt, now))) {
      this.celebrateFrom = now;
    }
    let finishShown = false;
    if (!this.shown && now - this.winnerAt >= FINISH_SHOWN_MS) finishShown = this.shown = true;
    return { target: this.celebrateFrom === null ? null : winner.lane, celebrateFrom: this.celebrateFrom, finishShown };
  }

  get since(): number | null {
    return this.winnerAt;
  }
}

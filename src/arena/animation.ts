// Animations by state (FR-50, FR-21, A-115) and the finish moment. Phaser-free.
import type { GameState, Winner } from '../engine';
import type { Anim } from './assets';
import { cutReady } from './residency';

/** A-115: ms per frame from the shared motion template (V001.anim.json). */
export const ANIM_MS: Record<Anim, number> = { idle: 150, run: 80, victory: 120, defeat: 120 };
export const FRAMES = 8;
/** A-115: the finish moment lasts 1,500 ms before onFinishShown. */
export const FINISH_SHOWN_MS = 1500;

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

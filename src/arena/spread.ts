// WI-20261227-01, ADR-018: draws the pack wider than it is and the leader at 65% of the width, so 200 runners do not
// pile up. Reads positions only and returns two numbers a frame; it never changes an order (NFR-212).
import { FOLLOW_AT } from './camera';

/** A-971: fewer names are drawn as before. Switched off (Infinity; was 50) until the flash check passes with it: docs/delivery/WI-20261227-01/TODO.md. */
export const SPREAD_FROM = Infinity;
export const SPREAD_MAX_CLOCK = 180;
/** FR-417: where the leader stands. */
export const SPREAD_AT = 0.65;
/** FR-418: the widest factor at 180 s; × k (courseK) at shorter clocks. */
const WIDEST = 1.5;
/** FR-418: the back of the pack is the runner with this share of the field behind it, kept at BACK_AT of the width or ahead. */
const BACK_SHARE = 0.05;
const BACK_AT = 0.02;
/** FR-419: the back of the pack falls back at this share of the ground's speed at most. */
const FALL_BACK = 0.5;
/** FR-418: the factor's time constant. */
const SETTLE_MS = 1000;
/** FR-421: to a found runner's view and back. */
const SWITCH_MS = 400;
/** FR-420: the last stretch, over which the spread eases to none. */
const EASE_FROM = 0.85;
const EASE_TO = 0.97;

const smoothstep = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** FR-422: whether a race spreads at all. */
export const spreads = (runners: number, clockSeconds: number | null): boolean =>
  runners >= SPREAD_FROM && clockSeconds !== null && clockSeconds <= SPREAD_MAX_CLOCK;

/** The track position a runner is drawn at: gaps to the leader × `widen`, and exactly `pos` when `widen` is 1. */
export const drawnPos = (pos: number, leader: number, widen: number): number => pos + (pos - leader) * (widen - 1);

export class PackSpread {
  /** The gap from the leader to the back of the pack as drawn, a share of the course. */
  private drawn = 0;
  private leader = 0;
  /** 1 while the leader is followed, 0 while a found runner is; in between during the switch. */
  private on = 1;

  reset(): void {
    this.drawn = 0;
    this.leader = 0;
    this.on = 1;
  }

  /** `leader`: its position, at most 1. `k`: courseK. `follows`: the camera follows the leader. `cut`: reduced motion. */
  step(i: { positions: readonly number[]; leader: number; span: number; k: number; dt: number; follows: boolean; cut: boolean }): { at: number; widen: number } {
    const moved = Math.max(0, i.leader - this.leader);
    this.leader = i.leader;
    const step = i.cut ? 1 : i.dt / SWITCH_MS;
    this.on = i.follows ? Math.min(1, this.on + step) : Math.max(0, this.on - step); // holds at 1: it must not swing
    const share = smoothstep(this.on) * (1 - smoothstep((i.leader - EASE_FROM) / (EASE_TO - EASE_FROM)));

    const back = [...i.positions].sort((a, b) => a - b)[Math.floor(i.positions.length * BACK_SHARE)] ?? 0;
    const gap = Math.max(1e-6, i.leader - Math.max(0, back));
    const want = Math.max(gap, Math.min(WIDEST * i.k * gap, (SPREAD_AT - BACK_AT) * i.span));
    if (this.on === 0) this.drawn = gap; // the next spread starts from the true gaps
    const settled = this.drawn + (want - this.drawn) * (1 - Math.exp(-i.dt / SETTLE_MS));
    this.drawn = Math.max(gap, Math.min(settled, this.drawn + FALL_BACK * moved));

    return { at: FOLLOW_AT + (SPREAD_AT - FOLLOW_AT) * share, widen: 1 + (this.drawn / gap - 1) * share };
  }
}

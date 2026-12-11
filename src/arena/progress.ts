// Progress bar (FR-25, A-190, A-202): every runner as a tick, the leader diamond, the followed triangle, the camera
// window and a found runner's pin. Replaces version 4's course strip. Reads positions and ranks only.
import type { GameState } from '../engine';
import { FOLLOW_AT, type View } from './camera';

const cap = (p: number) => (p < 0 ? 0 : p > 1 ? 1 : p);

export interface ProgressPlan {
  /** One tick per runner at its distance, capped at the finish. */
  ticks: number[];
  /** None on the start line and in the countdown (AC-FE-12 b). */
  leader: { lane: number; at: number } | null;
  /** The leader's distance as a whole percentage capped at 100, or null with no leader marker. */
  leaderPct: number | null;
  followed: { lane: number; at: number } | null;
  window: { start: number; end: number };
  pin: { lane: number; at: number } | null;
  count: number;
}

export function planProgress(
  snap: { state: GameState; positions: readonly number[]; top10: readonly number[] },
  followed: number | null,
  view: View,
  pinLane: number | null,
): ProgressPlan {
  const atStart = snap.state === 'READY' || snap.state === 'START_COUNTDOWN';
  const lead = snap.top10[0];
  const at = (l: number) => cap(snap.positions[l] ?? 0);
  const leader = !atStart && lead !== undefined ? { lane: lead, at: at(lead) } : null;
  return {
    ticks: snap.positions.map(cap),
    leader,
    leaderPct: leader ? Math.floor(leader.at * 100) : null,
    followed: followed !== null && followed < snap.positions.length && followed !== lead ? { lane: followed, at: at(followed) } : null,
    window: { start: cap(view.center - view.span * FOLLOW_AT), end: cap(view.center + view.span * (1 - FOLLOW_AT)) }, // RV-FE-S3-03
    pin: pinLane !== null && pinLane < snap.positions.length ? { lane: pinLane, at: at(pinLane) } : null,
    count: snap.positions.length,
  };
}

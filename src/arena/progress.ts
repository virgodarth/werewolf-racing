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

const LABEL_GAP = 4;

/**
 * Left edges (stage px) of the leader's percentage label (above the bar) and the followed runner's pin label (below):
 * the leader's centred on its marker, the pin starting at its marker (ending there near the finish). When the two
 * would overlap across the bar they would read as one label, so they move to opposite sides of their markers, each
 * still touching its own (V-03, AC-FE-12 a).
 */
export function barLabelLefts(i: { x0: number; x1: number; leaderX: number | null; leaderW: number; pinX: number | null; pinW: number }): { leader: number | null; pin: number | null } {
  const fit = (left: number, w: number) => Math.min(i.x1 - w, Math.max(i.x0, left));
  const nearEnd = (x: number) => x >= i.x0 + 0.85 * (i.x1 - i.x0);
  let leader = i.leaderX === null ? null : fit(i.leaderX - i.leaderW / 2, i.leaderW);
  let pin = i.pinX === null ? null : fit(nearEnd(i.pinX) ? i.pinX - i.pinW : i.pinX, i.pinW);
  if (leader !== null && pin !== null && i.leaderX !== null && i.pinX !== null && leader < pin + i.pinW && pin < leader + i.leaderW) {
    // The pin goes after its marker unless the leader is ahead of it or there is no room before the finish.
    const pinAfter = i.pinX > i.leaderX || (i.pinX === i.leaderX && i.pinX + LABEL_GAP + i.pinW <= i.x1);
    if (pinAfter) {
      pin = i.pinX + LABEL_GAP;
      leader = i.leaderX - LABEL_GAP - i.leaderW;
    } else {
      pin = i.pinX - LABEL_GAP - i.pinW;
      leader = i.leaderX + LABEL_GAP;
    }
    // At either end of the bar there is no room on one side: both go on the side with room, side by side, the
    // leader's nearest its marker.
    if (leader < i.x0 || pin < i.x0 || leader + i.leaderW > i.x1 || pin + i.pinW > i.x1) {
      if (i.leaderX + 2 * LABEL_GAP + i.leaderW + i.pinW <= i.x1) {
        leader = Math.max(i.x0, i.leaderX + LABEL_GAP);
        pin = leader + i.leaderW + LABEL_GAP;
      } else {
        leader = Math.min(i.x1 - i.leaderW, i.leaderX - LABEL_GAP - i.leaderW);
        pin = leader - LABEL_GAP - i.pinW;
      }
    }
  }
  return { leader, pin };
}

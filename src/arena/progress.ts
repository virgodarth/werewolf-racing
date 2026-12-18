// Progress bar (FR-25, A-190, A-202; WI-20261211-01 FR-102, FR-103): every runner as a tick, the leader's crown, the
// followed runner's triangle, the camera window, the halfway bridge and the finish flag. Reads positions and ranks only.
import type { GameState } from '../engine';
import { FOLLOW_AT, type View } from './camera';
import { fill, type ArenaStrings } from './strings';

const cap = (p: number) => (p < 0 ? 0 : p > 1 ? 1 : p);

export interface ProgressPlan {
  /** One tick per runner at its distance, capped at the finish. */
  ticks: number[];
  /** None on the start line and in the countdown (AC-FE-12 b). */
  leader: { lane: number; at: number } | null;
  /** The leader's distance as a whole percentage capped at 100, or null with no leader marker. */
  leaderPct: number | null;
  /** The followed runner's triangle under the bar, when it is not the leader (FR-102). */
  followed: { lane: number; at: number } | null;
  /** The followed runner leads: one label above, "[crown][triangle] {n} · {p}%", and none below (AC-FE-09 a). */
  combined: boolean;
  window: { start: number; end: number };
  count: number;
}

export function planProgress(
  snap: { state: GameState; positions: readonly number[]; top10: readonly number[] },
  followed: number | null,
  view: View,
): ProgressPlan {
  const atStart = snap.state === 'READY' || snap.state === 'START_COUNTDOWN';
  const lead = snap.top10[0];
  const at = (l: number) => cap(snap.positions[l] ?? 0);
  const leader = !atStart && lead !== undefined ? { lane: lead, at: at(lead) } : null;
  return {
    ticks: snap.positions.map(cap),
    leader,
    leaderPct: leader ? Math.floor(leader.at * 100) : null,
    followed: followed !== null && followed < snap.positions.length && (followed !== lead || !leader) ? { lane: followed, at: at(followed) } : null,
    combined: leader !== null && followed === lead,
    window: { start: cap(view.center - view.span * FOLLOW_AT), end: cap(view.center + view.span * (1 - FOLLOW_AT)) }, // RV-FE-S3-03
    count: snap.positions.length,
  };
}

/** AC-FE-09 d: the bar's `role="img"` name, e.g. "Dẫn đầu: người chạy 10, 50%, 200 người tham gia, Nửa đường 50%, Đích 100%". */
export function barName(p: ProgressPlan, s: ArenaStrings): string {
  const parts = p.leader && p.leaderPct !== null ? [fill(s.leader_sr, { n: p.leader.lane + 1, p: p.leaderPct })] : [];
  if (p.followed) parts.push(fill(s.following, { n: p.followed.lane + 1 }));
  parts.push(fill(s.participants, { n: p.count }), `${s.halfway} 50%`, `${s.finish_line} 100%`);
  return parts.join(', ');
}

const LABEL_GAP = 4;

/** The count ends 4 stage px before the bar; the leader's label starts 12 px after it (RV-UX-Sc-05). */
export const LEADER_CLEAR_START = 8;
/** The finish flag's cloth reaches 11 stage px back from the bar's end; the leader's label stops 4 px before it (RV-UX-Sc-04). */
export const LEADER_CLEAR_FLAG = 15;

/**
 * Left edges (stage px) of the leader's percentage label (above the bar) and the followed runner's pin label (below):
 * the leader's centred on its marker, the pin starting at its marker (ending there near the finish). When the two
 * would overlap across the bar they would read as one label, so they move to opposite sides of their markers, each
 * still touching its own (V-03, AC-FE-12 a).
 */
export function barLabelLefts(i: { x0: number; x1: number; leaderX: number | null; leaderW: number; pinX: number | null; pinW: number }): { leader: number | null; pin: number | null } {
  // the leader's label shares the top row with the count before the bar and the finish flag at its end (RV-UX-Sc-04, Sc-05)
  const lx0 = i.x0 + LEADER_CLEAR_START;
  const lx1 = i.x1 - LEADER_CLEAR_FLAG;
  const fit = (left: number, w: number, x0 = i.x0, x1 = i.x1) => Math.min(x1 - w, Math.max(x0, left));
  const nearEnd = (x: number) => x >= i.x0 + 0.85 * (i.x1 - i.x0);
  let leader = i.leaderX === null ? null : fit(i.leaderX - i.leaderW / 2, i.leaderW, lx0, lx1);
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
    if (leader < lx0 || pin < i.x0 || leader + i.leaderW > lx1 || pin + i.pinW > i.x1) {
      if (i.leaderX + 2 * LABEL_GAP + i.leaderW + i.pinW <= i.x1) {
        leader = Math.max(lx0, i.leaderX + LABEL_GAP);
        pin = leader + i.leaderW + LABEL_GAP;
      } else {
        leader = Math.min(lx1 - i.leaderW, i.leaderX - LABEL_GAP - i.leaderW);
        pin = leader - LABEL_GAP - i.pinW;
      }
    }
  }
  return { leader, pin };
}

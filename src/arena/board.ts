// The one ranked list (FR-17, A-190): before GO the start line's lanes 0 to 9 by name with no ranks; from GO the
// engine's top 10 in an <ol>; at FINISHED the first 10 of the engine's rankings.
import type { GameState } from '../engine';

export interface BoardRows {
  mode: 'start' | 'top10';
  lanes: number[];
}

export function boardRows(snap: { state: GameState; top10: readonly number[]; participants: readonly unknown[]; rankings?: readonly { lane: number }[] }): BoardRows {
  if (snap.state === 'READY' || snap.state === 'START_COUNTDOWN') {
    return { mode: 'start', lanes: snap.participants.map((_, l) => l).slice(0, 10) };
  }
  const lanes = snap.rankings ? snap.rankings.slice(0, 10).map((r) => r.lane) : [...snap.top10];
  return { mode: 'top10', lanes };
}

/** AC-FE-12 c: the rows that change place, and by how many slots (positive: moved up); a newcomer has no old slot. */
export function rowMoves(prev: readonly number[], next: readonly number[]): { lane: number; by: number }[] {
  const out: { lane: number; by: number }[] = [];
  next.forEach((lane, i) => {
    const was = prev.indexOf(lane);
    if (was !== -1 && was !== i) out.push({ lane, by: was - i });
  });
  return out;
}

export const LEAD_GAP_MS = 3000;
export const LEAD_QUIET_MS = 2000;

/**
 * FR-61, A-157, A-202: a lead change is announced at most once every 3 s, never in the first 2 s of RACING and never
 * once a winner is recorded. A change inside a quiet spell is announced when the spell ends, if that runner still leads.
 */
export class LeadAnnouncer {
  private racingSince: number | null = null;
  private announced: number | null = null;
  private lastAt = -Infinity;

  reset(): void {
    this.racingSince = null;
    this.announced = null;
    this.lastAt = -Infinity;
  }

  frame(f: { state: string; leader: number; now: number; winnerRecorded: boolean }): number | null {
    if (f.state !== 'RACING' || f.winnerRecorded) return null;
    if (this.racingSince === null) {
      this.racingSince = f.now;
      this.announced = f.leader;
      return null;
    }
    if (f.leader === this.announced) return null;
    if (f.now - this.racingSince < LEAD_QUIET_MS || f.now - this.lastAt < LEAD_GAP_MS) return null;
    this.announced = f.leader;
    this.lastAt = f.now;
    return f.leader;
  }
}

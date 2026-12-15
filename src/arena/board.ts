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

/**
 * AC-FE-12 c as amended by row 41 ("Fixed rows, crossfade", V-01): each rank is a fixed row; the slots whose runner
 * changed crossfade their name in place. Nothing slides, so two ranks never overlap.
 */
export function changedSlots(prev: readonly number[], next: readonly number[]): number[] {
  const out: number[] = [];
  next.forEach((lane, i) => {
    if (prev[i] !== lane) out.push(i);
  });
  return out;
}

/** RV-FE2-03: a crossfade starts from half opacity, so a row is never blank. */
export const FADE_FROM = 0.5;
/** RV-FE2-03: a slot that changed within this long swaps its next name at once, so a churning rank does not flicker. */
export const FADE_QUIET_MS = 500;

/** Per-slot crossfade decisions: fade only when the slot was quiet for FADE_QUIET_MS before this change. */
export class SlotFades {
  private readonly last = new Map<number, number>();

  /** Records a change of slot `i` at `now`; true when it should crossfade. */
  change(i: number, now: number): boolean {
    const before = this.last.get(i);
    this.last.set(i, now);
    return before === undefined || now - before >= FADE_QUIET_MS;
  }

  reset(): void {
    this.last.clear();
  }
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

// The cue map (FR-147, FR-148, delta table below FR-153): pure, from two views to the music's start or cut. C4, the
// race music, is the only cue. Reads no time, draws nothing and sends no engine command (BR-11); the view holds counts
// and the flow only, never names or roles (Q-09).
import type { Snapshot } from '../../engine';
import type { Flow } from '../flow';

/** The host command that took effect in this sync (A-362); the shell sets it and the next view consumes it. */
export type Hint = 'restartCountdown' | 'stop' | 'skip' | 'raceAgain' | 'newRace';

export interface CueView {
  flow: Flow;
  digit: number | null;
  finishedCount: number;
  remainingMs: number;
  runners: number;
  command: Hint | null;
}

export type CueId = 'C4';

export interface CueAction {
  cue: CueId;
  action: 'start' | 'cut';
}

export const cueView = (snap: Snapshot, flow: Flow, digit: number | null, command: Hint | null): CueView => ({
  flow,
  digit,
  finishedCount: snap.finishedCount,
  remainingMs: snap.remainingMs,
  runners: snap.participants.length,
  command,
});

const RACE: ReadonlySet<Flow> = new Set(['Racing', 'FinalStretch', 'Finishing']);
const AFTER: ReadonlySet<Flow> = new Set(['Podium', 'Results', 'Cancelled']);
const BEFORE: ReadonlySet<Flow> = new Set(['Ready', 'Rules', 'Assembly']);

/** Starts at GO; cut at a confirmed stop, or Race again or New race from the end screens (A-506). Nothing else ends it. */
export function cueActions(prev: CueView, next: CueView): CueAction[] {
  const [p, n, hint] = [prev.flow, next.flow, next.command];
  if (AFTER.has(p) && BEFORE.has(n) && (hint === 'raceAgain' || hint === 'newRace')) return [{ cue: 'C4', action: 'cut' }];
  if (hint === 'stop' && n === 'Cancelled' && p !== 'Cancelled') return [{ cue: 'C4', action: 'cut' }];
  if (p === 'Countdown' && RACE.has(n)) return [{ cue: 'C4', action: 'start' }];
  return [];
}

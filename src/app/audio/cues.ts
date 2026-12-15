// The cue map (FR-71, delta §2.1 C1 to C15): pure, from two views to start, stop or cut actions. Reads no time, draws
// nothing and sends no engine command (BR-11); the view holds counts and the flow only, never names or roles (Q-09).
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

export type CueId = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C9' | 'C10' | 'C11' | 'C12' | 'C13' | 'C14' | 'C15';

/** `note`: the countdown digit for C1, the crossing ordinal for C7. `offsetMs`: the planned chime stagger (A-368). */
export interface CueAction {
  cue: CueId;
  action: 'start' | 'stop' | 'cut';
  offsetMs: number;
  note?: number;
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
export const CHIME_GAP_MS = 150; // A-307

const act = (cue: CueId, action: CueAction['action'] = 'start', offsetMs = 0): CueAction => ({ cue, action, offsetMs });
const stopBeds = (): CueAction[] => [act('C4', 'stop'), act('C5', 'stop'), act('C6', 'stop')];

export function cueActions(prev: CueView, next: CueView): CueAction[] {
  const p = prev.flow;
  const n = next.flow;
  const hint = next.command;
  // C15: Race again or New race from the end screens cuts everything.
  if (AFTER.has(p) && BEFORE.has(n) && (hint === 'raceAgain' || hint === 'newRace')) return [act('C15', 'cut')];
  // C13: a confirmed stop; the mixer cuts the beds before the tone.
  if (hint === 'stop' && n === 'Cancelled' && p !== 'Cancelled') return [act('C13')];
  // C2: Restart countdown; the next countdown ticks from 3 again through C1.
  if (hint === 'restartCountdown' && p === 'Countdown' && n === 'Ready') return [act('C2', 'cut')];

  const out: CueAction[] = [];
  if (n === 'Countdown' && next.digit !== null && (p !== 'Countdown' || next.digit !== prev.digit)) out.push({ ...act('C1'), note: next.digit });
  if (p === 'Countdown' && RACE.has(n)) out.push(act('C3'), act(n === 'FinalStretch' ? 'C5' : 'C4'), act('C6'));
  else if (p === 'Racing' && n === 'FinalStretch') out.push(act('C5'));

  if (RACE.has(n)) {
    const top = Math.min(next.finishedCount, 3, next.runners); // P = min(3, runners); crossings 4 to N are silent (C8)
    for (let k = prev.finishedCount + 1, i = 0; k <= top; k++, i++) out.push({ ...act('C7', 'start', i * CHIME_GAP_MS), note: k });
  }
  let bedsEnd = false;
  if (hint === 'skip') {
    out.push(act('C10'));
    bedsEnd = true;
  } else if (RACE.has(p) && prev.remainingMs > 0 && next.remainingMs <= 0 && next.finishedCount < next.runners && hint !== 'stop') {
    out.push(act('C9')); // A-367: once, at expiry; a random place has no crossing, so no chime
    bedsEnd = true;
  }
  if (RACE.has(n) && next.runners > 0 && prev.finishedCount < next.runners && next.finishedCount >= next.runners) bedsEnd = true;
  if (bedsEnd) out.push(...stopBeds());

  if (n === 'Verification' && p !== 'Verification') out.push(act('C6', 'stop'), act('C11'));
  if (n === 'Podium' && p !== 'Podium') out.push(act('C11', 'stop'), act('C12'));
  if (n === 'Results' && p !== 'Results') out.push(act('C14'));
  return out;
}

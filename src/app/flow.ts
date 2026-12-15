// Flow states over engine states (D19, A-137, R-017): presentation only. The shell keeps the beat times on
// performance.now() and passes them in; this module sends no engine command, reads no time and draws nothing.
import type { GameState, Snapshot } from '../engine';

export type Flow =
  | 'Rules'
  | 'Assembly'
  | 'Ready'
  | 'Countdown'
  | 'Racing'
  | 'FinalStretch'
  | 'Finishing'
  | 'Verification'
  | 'Podium'
  | 'Results'
  | 'Cancelled';

/** FR-58: Verification lasts 2.5 s; FR-40: the Cancelled notice 2 s, then the standings (still Cancelled). */
export const VERIFICATION_MS = 2500;
export const CANCELLED_MS = 2000;

/** What the shell has seen happen, with its own clock. */
export interface Beats {
  now: number;
  /** The Rules card is showing (FR-53, the option on, Continue not yet pressed). */
  rules: boolean;
  /** To the start line was pressed for this deal, or the race came back to it (Race again, countdown restart). */
  atStartLine: boolean;
  /** D20-2 fired in this race. */
  finalStretch: boolean;
  /** When celebrationStarted was sent (the finish beat ended). */
  verificationAt: number | null;
  /** Final results was pressed. */
  resultsShown: boolean;
  /** When a stop was confirmed with no winner. */
  cancelledAt: number | null;
}

/** AC-FE-17 a: one flow state for the engine state and the beats, as D19's table maps them. */
export function flowFor(snap: Pick<Snapshot, 'state' | 'winner'>, b: Beats): Flow {
  const s: GameState = snap.state;
  switch (s) {
    case 'SETUP':
      return b.cancelledAt !== null ? 'Cancelled' : b.rules ? 'Rules' : 'Assembly';
    case 'ROLE_SHUFFLING':
    case 'CHARACTER_REVEAL':
      return 'Assembly';
    case 'READY':
      return b.atStartLine ? 'Ready' : 'Assembly';
    case 'START_COUNTDOWN':
      return 'Countdown';
    case 'RACING':
      return snap.winner ? 'Finishing' : b.finalStretch ? 'FinalStretch' : 'Racing';
    case 'FINISHED':
      return 'Finishing';
    case 'WINNER_CELEBRATION':
      if (b.resultsShown) return 'Results';
      return b.verificationAt !== null && b.now - b.verificationAt >= VERIFICATION_MS ? 'Podium' : 'Verification';
  }
}

/** AC-FE-17 b, D20-2 rule 3: due once remainingMs ≤ 0.1 × clock + 10 s. The shell fires it once, and only before a winner. */
export const finalStretchDue = (remainingMs: number, clockSeconds: number): boolean => remainingMs <= 100 * clockSeconds + 10_000;

// The arena's one seam with the engine's time (A-105, Q-05): advance(performance.now()) once per rendered frame
// while the race runs, then snapshot() once. No other command, and nothing written to engine objects (FU-04).
import type { Game, GameEvent, Snapshot } from '../engine';

export class FrameLoop {
  private last: Snapshot | null = null;

  constructor(
    private readonly game: Game,
    private readonly onEvents: (events: GameEvent[]) => void,
  ) {}

  /** One rendered frame. The state is the previous frame's: a race started between frames advances from the next one. */
  tick(): Snapshot {
    const st = this.last?.state;
    if (st === 'START_COUNTDOWN' || st === 'RACING') {
      const events = this.game.advance(performance.now());
      if (events.length > 0) this.onEvents(events);
    }
    this.last = this.game.snapshot();
    return this.last;
  }
}

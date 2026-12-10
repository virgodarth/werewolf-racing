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

// Display rankings (A-14, A-43). Never feeds the winner decision.
import { stepsToMs } from './clock';

export interface Ranking {
  lane: number;
  position: number;
  /** Interpolated crossing time in race ms, or null for a runner that has not crossed. */
  crossedAtMs: number | null;
  /** Set on the winner only. */
  method?: 'finish' | 'timeout';
}

const byPosition = (positions: Float64Array) => (a: number, b: number) =>
  (positions[b] as number) - (positions[a] as number) || a - b;

/** The 10 leading lanes by position, equal positions by lane ascending. */
export function top10(positions: Float64Array): number[] {
  const lanes = Array.from(positions.keys());
  return lanes.sort(byPosition(positions)).slice(0, 10);
}

/** Winner first; then crossed runners by crossing time; then the rest by position, equal positions by lane. */
export function rank(
  positions: Float64Array,
  crossedAt: Float64Array,
  winner: { lane: number; method: 'finish' | 'timeout' },
): Ranking[] {
  const crossed = (l: number) => !Number.isNaN(crossedAt[l] as number);
  const rest = Array.from(positions.keys()).filter((l) => l !== winner.lane);
  const finishers = rest.filter(crossed).sort((a, b) => (crossedAt[a] as number) - (crossedAt[b] as number) || a - b);
  const others = rest.filter((l) => !crossed(l)).sort(byPosition(positions));
  const entry = (l: number): Ranking => ({
    lane: l,
    position: positions[l] as number,
    crossedAtMs: crossed(l) ? stepsToMs(crossedAt[l] as number) : null,
  });
  return [{ ...entry(winner.lane), method: winner.method }, ...finishers.map(entry), ...others.map(entry)];
}

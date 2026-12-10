// Display rankings (A-14, A-163, A-196). Never feeds the winner or the places.
import { stepsToMs } from './clock';
import type { Place, Ranking } from './types';

const crossedFirst = (positions: Float64Array, crossedAt: Float64Array) => (a: number, b: number) => {
  const ta = crossedAt[a] as number;
  const tb = crossedAt[b] as number;
  const ca = !Number.isNaN(ta);
  const cb = !Number.isNaN(tb);
  if (ca && cb) return ta - tb || a - b;
  if (ca !== cb) return ca ? -1 : 1;
  return (positions[b] as number) - (positions[a] as number) || a - b;
};

/** The 10 leading lanes: crossed runners by crossing time, then running runners by position, ties by lane ascending. */
export function top10(positions: Float64Array, crossedAt: Float64Array): number[] {
  return Array.from(positions.keys()).sort(crossedFirst(positions, crossedAt)).slice(0, 10);
}

/** Places 1 to P; then the other crossers by time; then DNF runners by position, ties by lane. */
export function rank(positions: Float64Array, crossedAt: Float64Array, places: readonly Place[]): Ranking[] {
  const placed = new Set(places.map((p) => p.lane));
  const entry = (l: number): Ranking => {
    const t = crossedAt[l] as number;
    return { lane: l, position: positions[l] as number, crossedAtMs: Number.isNaN(t) ? null : stepsToMs(t), dnf: Number.isNaN(t) };
  };
  const rest = Array.from(positions.keys()).filter((l) => !placed.has(l)).sort(crossedFirst(positions, crossedAt));
  return [...places.map((p) => ({ ...entry(p.lane), place: p.place, method: p.method })), ...rest.map(entry)];
}

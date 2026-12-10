// D20-3: order crossings into places and fill the places still open at T. Imports no role code (BR-01, BR-10).
import { nextInt, type Stream } from './rng';
import type { Place } from './types';
import type { Crossing } from './winner';

/** P = min(3, runners). */
export function placesFor(runners: number): number {
  return runners < 3 ? runners : 3;
}

/**
 * One step's crossings in place order: by crossing time; an exact tie is drawn from the tie-break stream
 * over the tied runners in lane order, while `open` places remain (BR-03). The first draw of a group is the
 * one decideWinner makes, so the winner and place 1 agree.
 */
export function orderCrossings(crossings: readonly Crossing[], open: number, tieBreak: Stream): Crossing[] {
  const sorted = [...crossings].sort((a, b) => a.t - b.t || a.lane - b.lane);
  const out: Crossing[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i + 1;
    while (j < sorted.length && (sorted[j] as Crossing).t === (sorted[i] as Crossing).t) j++;
    const group = sorted.slice(i, j);
    while (group.length > 1 && out.length < open) out.push(group.splice(nextInt(tieBreak, group.length), 1)[0] as Crossing);
    out.push(...group);
    i = j;
  }
  return out;
}

/**
 * The race's places: the first P of `order` (places from crossings), then each open place in place order is a
 * timeout-stream pick over the m runners not yet placed, indexed in lane order (D20-3 rule 2, A-141).
 * With no crossing, place 1 is the first timeout draw over all runners, as in versions 1 to 4.
 */
export function fillPlaces(order: readonly Place[], runners: number, expiryMs: number, timeout: Stream): Place[] {
  const total = placesFor(runners);
  const places = order.slice(0, total).map((p) => ({ ...p }));
  const placed = new Set(places.map((p) => p.lane));
  while (places.length < total) {
    const pool: number[] = [];
    for (let lane = 0; lane < runners; lane++) if (!placed.has(lane)) pool.push(lane);
    const lane = pool[nextInt(timeout, pool.length)] as number;
    placed.add(lane);
    places.push({ place: places.length + 1, lane, method: 'timeout', atMs: expiryMs, pool: pool.length });
  }
  return places;
}

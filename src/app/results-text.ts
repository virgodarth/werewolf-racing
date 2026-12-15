// The words of Verification, the Podium and Final results (FR-58 to FR-60, A-14, A-163, Q-11), from the snapshot.
import type { Place, Snapshot } from '../engine';
import { fill, strings, type Lang } from './strings';

/** Race ms to seconds with 2 decimals: a comma in VI, a point in EN (Q-11). */
export const timeText = (ms: number, lang: Lang): string => {
  const t = (ms / 1000).toFixed(2);
  return lang === 'vi' ? t.replace('.', ',') : t;
};

export interface PlaceRow {
  place: number;
  lane: number;
  name: string;
  roleId: string;
  /** "54,21 giây" for a crossing; for a random pick, the pick's words. */
  detail: string;
  random: boolean;
}

/** Places 1 to P: the time of a crossing, or "Chọn ngẫu nhiên…" with the pool for a timeout pick (FR-58). */
export function placeRows(snap: Snapshot, lang: Lang, long = true): PlaceRow[] {
  const s = strings[lang];
  return (snap.places ?? []).map((p: Place) => {
    const who = snap.participants[p.lane];
    const random = p.method === 'timeout';
    return {
      place: p.place,
      lane: p.lane,
      name: who?.name ?? '',
      roleId: who?.roleId ?? '',
      detail: p.method === 'timeout' ? (long ? fill(s.ref_random, { m: p.pool }) : s.picked) : fill(s.secs, { t: timeText(p.atMs, lang) }),
      random,
    };
  });
}

/** AC-FE-22 a, A-179: the random-pick variant when no place came from a crossing (no finish line, no times). */
export const verificationVariant = (rows: readonly Pick<PlaceRow, 'random'>[]): 'finish' | 'timeout' =>
  rows.length > 0 && rows.every((r) => r.random) ? 'timeout' : 'finish';

export interface ResultRow {
  /** 1-based rank in the engine's order: places, then finishers by time, then DNF by distance (A-163). */
  rank: number;
  lane: number;
  name: string;
  roleId: string;
  /** A time, "Chọn ngẫu nhiên" or "Chưa về đích". */
  detail: string;
  kind: 'time' | 'random' | 'dnf';
}

export function resultRows(snap: Snapshot, lang: Lang): ResultRow[] {
  const s = strings[lang];
  return (snap.rankings ?? []).map((r, i) => {
    const who = snap.participants[r.lane];
    const kind: ResultRow['kind'] = r.method === 'timeout' ? 'random' : r.crossedAtMs !== null ? 'time' : 'dnf';
    const detail = kind === 'random' ? s.picked : kind === 'time' ? fill(s.secs, { t: timeText(r.crossedAtMs as number, lang) }) : s.dnf;
    return { rank: i + 1, lane: r.lane, name: who?.name ?? '', roleId: who?.roleId ?? '', detail, kind };
  });
}

/** The standings at stop (A-142, AC-FE-23 c): by position, distance as a whole percentage, no ranks. */
export function standingRows(snap: Snapshot): { lane: number; name: string; pct: string }[] {
  return snap.participants
    .map((p) => ({ lane: p.lane, name: p.name, pos: snap.positions[p.lane] ?? 0 }))
    .sort((a, b) => b.pos - a.pos || a.lane - b.lane)
    .map((r) => ({ lane: r.lane, name: r.name, pct: `${Math.min(100, Math.floor(r.pos * 100))}%` }));
}

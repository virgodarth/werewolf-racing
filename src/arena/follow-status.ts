// The followed runner's follow status (FR-108, FR-110, A-348, A-376, A-390; design "Follow status"): "Đang theo dõi {n}"
// and, once the race decides it, where that runner finished. Pure: it reads the snapshot's crossing times and places,
// which the engine already keeps; it draws no time or randomness and sends no command (BR-15).
import type { Snapshot } from '../engine';
import { arenaStrings, fill, type Lang } from './strings';

/** Race ms to seconds with 2 decimals: a comma in VI, a point in EN (Q-11). Final results print with this too. */
export const timeText = (ms: number, lang: Lang): string => {
  const t = (ms / 1000).toFixed(2);
  return lang === 'vi' ? t.replace('.', ',') : t;
};

/** English ordinal suffix: 1st, 2nd, 3rd, 4th, 11th to 13th, 21st (A-390). */
export const ordinal = (k: number): string => {
  const t = k % 100;
  if (t >= 11 && t <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th';
};

type FollowSnap = Pick<Snapshot, 'state' | 'crossedAtMs' | 'places'> & Partial<Pick<Snapshot, 'rankings'>>;

/**
 * The outcome part, or null while the runner is still running: "Về đích thứ {k} · {t} giây" (k by crossing time; on an
 * exact tie the engine's own place from the snapshot's places, else lane order: orchestrator ruling on RV-FE-S4-01; from
 * FINISHED the runner's row in the snapshot's rankings, as Final results prints it, RV-FE2-02), "Hạng {p} · Chọn ngẫu nhiên" for a place filled by random pick, or "Chưa về đích" once the race ended.
 */
export function followOutcome(snap: FollowSnap, lane: number, lang: Lang): string | null {
  const s = arenaStrings[lang];
  const times = snap.crossedAtMs;
  const t = times[lane];
  if (t !== null && t !== undefined) {
    let k = 1;
    let tie = false;
    for (const [l, c] of times.entries()) {
      if (c !== null && (c < t || (c === t && l < lane))) k++;
      if (c === t && l !== lane) tie = true;
    }
    const placed = tie ? snap.places?.find((p) => p.lane === lane && p.method === 'finish') : undefined;
    if (placed) k = placed.place;
    // RV-FE2-02: from FINISHED the rank is Final results' own (its row order), so a tie across place 3 matches it too
    const ranked = snap.rankings?.findIndex((r) => r.lane === lane) ?? -1;
    if (ranked >= 0) k = ranked + 1;
    return fill(s.fs_finished, { k, o: ordinal(k), t: timeText(t, lang) });
  }
  if (snap.state !== 'FINISHED' && snap.state !== 'WINNER_CELEBRATION') return null;
  const pick = snap.places?.find((p) => p.lane === lane && p.method === 'timeout');
  return pick ? `${fill(s.fs_place, { p: pick.place })} · ${s.picked}` : s.fs_dnf;
}

/**
 * The line's two parts: the head, "Đang theo dõi {n}" for a selected runner or "{n}" after the triangle when the leader
 * is followed (decision 39), shown at once; and the outcome once there is one.
 */
export function followParts(snap: FollowSnap, lane: number, leader: boolean, lang: Lang): { head: string; out: string | null } {
  return { head: leader ? String(lane + 1) : fill(arenaStrings[lang].following, { n: lane + 1 }), out: followOutcome(snap, lane, lang) };
}

/** The whole line for a selected runner: "Đang theo dõi {n}", then the outcome when there is one. */
export function followStatus(snap: FollowSnap, lane: number, lang: Lang, leader = false): string {
  const { head, out } = followParts(snap, lane, leader, lang);
  return out === null ? head : `${head} · ${out}`;
}

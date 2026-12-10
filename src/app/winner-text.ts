// Winner's words (FR-22, DA-11, A-14, Q-09, Q-10): how the race was decided and the ranking rows, from the snapshot.
import type { Snapshot } from '../engine';
import { fill, secondsText, strings, type Lang } from './strings';

export interface RankingRow {
  /** 1-based rank: the row's place in the engine's order (`Ranking.position` is the course position). */
  rank: number;
  lane: number;
  name: string;
  /** "47,2 giây" / "47.2 s" for a runner that crossed, else null. */
  time: string | null;
  /** The timeout-picked winner, tagged "Picked at random". */
  picked: boolean;
}

export interface WinnerText {
  method: string;
  rows: RankingRow[];
}

/** For a snapshot in WINNER_CELEBRATION; rankings are used as the engine gives them (Q-10). */
export function winnerText(snap: Snapshot, lang: Lang): WinnerText {
  const s = strings[lang];
  const w = snap.winner;
  const method = !w
    ? ''
    : w.method === 'finish'
      ? fill(s.decided_finish, { t: secondsText(w.atMs, lang) })
      : fill(s.decided_timeout, { n: snap.participants.length });
  const rows = (snap.rankings ?? []).map((r, i) => ({
    rank: i + 1,
    lane: r.lane,
    name: snap.participants[r.lane]?.name ?? '',
    time: r.crossedAtMs === null ? null : fill(s.secs, { t: secondsText(r.crossedAtMs, lang) }),
    picked: r.method === 'timeout',
  }));
  return { method, rows };
}

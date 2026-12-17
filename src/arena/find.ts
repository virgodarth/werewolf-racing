// Find a runner (FR-26, A-66): prefix match after trim, NFC, case fold and diacritic removal, with đ read as d.
import { cutReady } from './residency';

export const MAX_MATCHES = 10;
/** A-32, A-67: a found runner holds the camera for 3 s of wall clock. */
export const CUT_MS = 3000;

/** The find cut and Follow leader (FR-26, FR-27, A-67): wall-clock times from performance.now(). */
export class FindCut {
  pin: number | null = null;
  private request: { lane: number; at: number } | null = null;
  private cut: { lane: number; until: number } | null = null;

  /** One match: pin it and ask for a cut; a find during a cut restarts with the new target. */
  find(lane: number, now: number): void {
    this.pin = lane;
    // A running cut holds until the new one starts, so the camera never falls back to the leader between them.
    this.request = { lane, at: now };
  }

  followLeader(): void {
    this.request = null;
    this.cut = null;
  }

  clearPin(): void {
    this.pin = null;
  }

  reset(): void {
    this.pin = null;
    this.followLeader();
  }

  /** Pressed state of Follow leader: true unless a cut is pending or running. */
  get following(): boolean {
    return this.request === null && this.cut === null;
  }

  /** The lane whose run strip the residency should want. */
  get wantedLane(): number | null {
    return this.request?.lane ?? this.cut?.lane ?? null;
  }

  /** The camera target this frame; the cut starts when its texture is ready or 250 ms after the request (AC-FE-07 e). */
  frame(now: number, ready: (lane: number) => boolean): number | null {
    if (this.request && cutReady(ready(this.request.lane), this.request.at, now)) {
      this.cut = { lane: this.request.lane, until: now + CUT_MS };
      this.request = null;
    }
    if (this.cut && now > this.cut.until) this.cut = null;
    return this.cut?.lane ?? null;
  }
}

export type FindResult = { kind: 'one'; lane: number } | { kind: 'many'; lanes: number[] } | { kind: 'none' };

export const foldName = (s: string): string =>
  s
    .trim()
    .normalize('NFC')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/\p{M}/gu, '');

/** FR-105, Q-09, Q-43: digits only, or "Người chạy {n}" / "Runner {n}" in either language, after foldName. */
const NUMBER = /^(?:(?:nguoi chay|runner) ?)?(\d+)$/;

/**
 * Matching lanes. A runner number (lane + 1, 1 to N) comes first, then name prefix matches by rank, at most 10
 * (FR-105, FR-106, A-383). `ranked` (every lane by rank) orders the name matches; without it they come in lane order.
 * The third parameter is optional, so the sketch's two-argument call still works.
 */
export function findRunners(
  query: string,
  participants: readonly { lane: number; name: string }[],
  ranked?: readonly number[],
): FindResult {
  const q = foldName(query).replace(/\s+/g, ' ');
  if (q === '') return { kind: 'none' };
  const m = NUMBER.exec(q);
  const num = m ? Number(m[1]) : 0;
  // out of range ("201" with 200 runners) gives no number match, only names
  const byNumber = num >= 1 && participants.some((p) => p.lane === num - 1) ? num - 1 : null;
  const hits = new Set(participants.filter((p) => p.lane !== byNumber && foldName(p.name).replace(/\s+/g, ' ').startsWith(q)).map((p) => p.lane));
  const order = ranked ?? participants.map((p) => p.lane);
  const lanes = [...(byNumber === null ? [] : [byNumber]), ...order.filter((l) => hits.has(l))].slice(0, MAX_MATCHES);
  if (lanes.length === 0) return { kind: 'none' };
  return lanes.length === 1 ? { kind: 'one', lane: lanes[0] as number } : { kind: 'many', lanes };
}

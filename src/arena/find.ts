// Find a runner (FR-26, A-66): prefix match after trim, NFC, case fold and diacritic removal, with đ read as d.
import { cutReady } from './residency';

export const MAX_MATCHES = 10;

/**
 * Q-02 and decision 37 (v6): 'new' when the seed changes or the race goes back to SETUP or READY from anything but the
 * countdown; 'restart' for "Đếm lại", the countdown back to READY with the same seed, which keeps the follow.
 */
export function raceChange(prevState: string, prevSeed: number | null, state: string, seed: number | null): 'none' | 'new' | 'restart' {
  if (seed !== prevSeed) return 'new';
  if (state === prevState || (state !== 'SETUP' && state !== 'READY')) return 'none';
  return state === 'READY' && prevState === 'START_COUNTDOWN' ? 'restart' : 'new';
}

/**
 * Persistent follow (FR-107 to FR-109, Q-45, A-373, A-384): a selected runner stays followed until another selection
 * or Follow leader; a new race clears it. The marks move at once; the camera's pan waits for the runner's strip, at
 * most 250 ms (built). Wall-clock times from performance.now(); it sends no engine command.
 */
export class FollowState {
  /** The selected runner, or null: the leader is followed. */
  lane: number | null = null;
  private request: { lane: number; at: number } | null = null;
  private cam: number | null = null;

  /** A selection; a newer one wins, also during an earlier one's strip wait (Q-03). */
  select(lane: number, now: number): void {
    if (lane === this.lane) return;
    this.lane = lane;
    // the camera keeps the earlier runner until the new strip is ready, so it never falls back to the leader between
    this.request = { lane, at: now };
  }

  followLeader(): void {
    this.lane = null;
    this.request = null;
    this.cam = null;
  }

  reset(): void {
    this.followLeader();
  }

  /** Pressed state of Follow leader. */
  get following(): boolean {
    return this.lane === null;
  }

  /** The followed lane this frame for the marks: the selection, else the leader. */
  followed(leader: number): number {
    return this.lane ?? leader;
  }

  /** The lane whose run strip the residency should want. */
  get wantedLane(): number | null {
    return this.request?.lane ?? this.cam;
  }

  /** The camera's selected runner this frame; it switches when the strip is ready or 250 ms after the selection. */
  frame(now: number, ready: (lane: number) => boolean): number | null {
    if (this.request && cutReady(ready(this.request.lane), this.request.at, now)) {
      this.cam = this.request.lane;
      this.request = null;
    }
    return this.cam;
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

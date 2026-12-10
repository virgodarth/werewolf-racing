// Test-only helpers: drive a game through a race the way the arena would.
import roster from '../__fixtures__/role-roster-195.json';
import type { Game, GameEvent, Place, Setup, Winner } from '../types';

export const ROSTER: unknown[] = roster.roles;

const FACTIONS = ['VILLAGE', 'WEREWOLF', 'INDEPENDENT', 'SPECIAL'];

/** A valid registry of k roles, ids F001..; the 8-role fixture of A-59 is fixtureRegistry(8). */
export function fixtureRegistry(k: number): Record<string, unknown>[] {
  return Array.from({ length: k }, (_, i) => {
    const id = `F${String(i + 1).padStart(3, '0')}`;
    return { id, name_vi: `Vai ${id}`, name_en: `Role ${id}`, faction: FACTIONS[i % 4], color: '#D4AC67' };
  });
}

export function makeNames(n: number, prefix = 'Người'): string[] {
  return Array.from({ length: n }, (_, i) => `${prefix} ${i + 1}`);
}

/** confirmSetup then revealDone; throws if the setup is rejected. */
export function toReady(game: Game, setup: Setup): void {
  const ev = game.confirmSetup(setup);
  if (ev.some((e) => e.type === 'setupRejected')) throw new Error(`setup rejected: ${JSON.stringify(ev)}`);
  game.revealDone();
}

export interface RunOptions {
  startMs?: number;
  /** Wall ms between advance calls. */
  gapMs: number;
  /** One stall: the first call at or after race time `fromRaceMs` is followed by a gap of `ms`. */
  stall?: { fromRaceMs: number; ms: number };
  /** advance calls made after the winner, to prove none adds a second winner. */
  extraCalls?: number;
  onCall?: (nowMs: number, events: GameEvent[]) => void;
}

export interface RunResult {
  events: GameEvent[];
  winners: Winner[];
  calls: number;
  lastNowMs: number;
}

export interface Trace {
  roleIds: string[];
  /** Positions after every step, lanes concatenated. */
  positions: number[];
  winner: Winner | undefined;
  /** Crossing times in race ms by lane, null for DNF. */
  crossedAtMs: (number | null)[];
  places: Place[] | undefined;
}

/** Runs a READY game one simulated step per advance call to FINISHED; records the deal, every step's positions, crossings and places. */
export function traceRace(game: Game): Trace {
  const positions: number[] = [];
  game.startRace(0);
  for (let k = 1; game.snapshot().state !== 'FINISHED' && k < 60 * 1000; k++) {
    game.advance(3000 + Math.ceil((k * 1000) / 60)); // exactly step k is due
    positions.push(...game.snapshot().positions);
  }
  const s = game.snapshot();
  const crossedAtMs: (number | null)[] = s.participants.map(() => null);
  for (const r of s.rankings ?? []) crossedAtMs[r.lane] = r.crossedAtMs;
  return { roleIds: s.participants.map((p) => p.roleId), positions, winner: s.winner, crossedAtMs, places: s.places };
}

/** startRace, then advance at the given cadence until FINISHED (the run-on after the winner included). */
export function runToFinish(game: Game, opts: Omit<RunOptions, 'extraCalls'>): RunResult {
  const start = opts.startMs ?? 0;
  const events: GameEvent[] = [...game.startRace(start)];
  const giveUp = start + 3000 + (game.snapshot().clockSeconds ?? 0) * 1000 + 120_000;
  let t = start;
  let calls = 0;
  let stalled = false;
  let finished = false;
  while (t <= giveUp && !finished) {
    let gap = opts.gapMs;
    if (opts.stall && !stalled && t - start - 3000 >= opts.stall.fromRaceMs) {
      gap = opts.stall.ms;
      stalled = true;
    }
    t += gap;
    const ev = game.advance(t);
    calls++;
    events.push(...ev);
    opts.onCall?.(t, ev);
    finished = ev.some((e) => e.type === 'state' && e.state === 'FINISHED'); // events, not snapshots: cheap at 200 runners
  }
  const winners = events.filter((e): e is Extract<GameEvent, { type: 'winner' }> => e.type === 'winner').map(({ lane, method, atMs }) => ({ lane, method, atMs }));
  return { events, winners, calls, lastNowMs: t };
}

/** startRace, then advance at the given cadence until a winner is reported (plus extraCalls). */
export function runToWinner(game: Game, opts: RunOptions): RunResult {
  const start = opts.startMs ?? 0;
  const events: GameEvent[] = [...game.startRace(start)];
  const clockMs = (game.snapshot().clockSeconds ?? 0) * 1000;
  const giveUp = start + 3000 + clockMs + 120_000;
  let t = start;
  let calls = 0;
  let stalled = false;
  let extra = -1;
  while (t <= giveUp) {
    let gap = opts.gapMs;
    if (opts.stall && !stalled && t - start - 3000 >= opts.stall.fromRaceMs) {
      gap = opts.stall.ms;
      stalled = true;
    }
    t += gap;
    const ev = game.advance(t);
    calls++;
    events.push(...ev);
    opts.onCall?.(t, ev);
    if (extra < 0 && ev.some((e) => e.type === 'winner')) extra = opts.extraCalls ?? 0;
    if (extra >= 0 && extra-- === 0) break;
  }
  const winners = events.filter((e): e is Extract<GameEvent, { type: 'winner' }> => e.type === 'winner').map(({ lane, method, atMs }) => ({ lane, method, atMs }));
  return { events, winners, calls, lastNowMs: t };
}

// QA draft helpers. Part 2 moves these specs to src/engine/ (so './index', './testing' and './__fixtures__' resolve).
// ASSUMED (not in the frozen API sketch): Game methods are called as game.confirmSetup(...) etc.; events are plain objects.
import { readFileSync } from 'node:fs';
import { createGame } from './index';

export type Ev = { type: string; [k: string]: any };
export const roster: any[] = JSON.parse(
  readFileSync(new URL('./__fixtures__/role-roster-195.json', import.meta.url), 'utf8'),
).roles;
const F = ['VILLAGE', 'WEREWOLF', 'INDEPENDENT', 'SPECIAL'];
export const fixtureRoles = (k: number, prefix = 'T') =>
  Array.from({ length: k }, (_, i) => ({
    id: `${prefix}${String(i + 1).padStart(3, '0')}`,
    name_vi: `Vai ${i + 1}`,
    name_en: `Role ${i + 1}`,
    faction: F[i % 4],
    color: '#A1B2C3',
  }));
export const names = (n: number, p = 'P') => Array.from({ length: n }, (_, i) => `${p}${i + 1}`);

export type Opts = { n?: number; clock?: number; seed?: number; nm?: string[] };
export function setup(game: any, o: Opts = {}) {
  return game.confirmSetup({ names: o.nm ?? names(o.n ?? 8), clockSeconds: o.clock ?? 60, seed: o.seed ?? 1 });
}
export function ready(game: any, o: Opts = {}) {
  setup(game, o);
  game.revealDone();
  return game;
}
export const newReady = (registry: any, o: Opts = {}) => ready(createGame(registry), o);

/** Start at `start`, advance every `step` ms until a winner event. Records positions after every call. */
export function run(game: any, { start = 0, step = 16, maxCalls = 5_000_000 } = {}) {
  const events: Ev[] = [...game.startRace(start)];
  const positions: number[][] = [];
  let now = start;
  for (let i = 0; i < maxCalls; i++) {
    now += step;
    const ev: Ev[] = game.advance(now);
    events.push(...ev);
    positions.push([...game.snapshot().positions]);
    const w = ev.find((e) => e.type === 'winner');
    if (w) return { events, positions, now, winner: w };
  }
  throw new Error('no winner within maxCalls');
}
export const deal = (game: any) => game.snapshot().participants.map((p: any) => p.roleId);

export function chi2(counts: number[], expected = counts.reduce((a, b) => a + b, 0) / counts.length) {
  return counts.reduce((s, c) => s + (c - expected) ** 2 / expected, 0);
}
/** A-81: a failing check reruns once on a second seed range fixed in the file; counts only if it fails again. */
export function rerunOnce(stat: (seedBase: number) => number, crit: number, baseA: number, baseB: number) {
  const a = stat(baseA);
  return a <= crit ? a : stat(baseB);
}
export const CRIT7 = 18.475, CRIT199 = 248.33, PEARSON195 = 38474.5;

/** First seed (from 0) whose 1-runner, 60 s race ends by finish with atMs in [lo, hi] ms. Probe with 1 ms-ish steps of 16 ms. */
export function seedFinishingBetween(lo: number, hi: number, registry: any = roster) {
  for (let seed = 0; seed < 100000; seed++) {
    const g: any = createGame(registry); setup(g, { n: 1, clock: 60, seed }); g.revealDone();
    const w = run(g).winner;
    if (w.method === 'finish' && w.atMs >= lo && w.atMs <= hi) return seed;
  }
  throw new Error('no seed found');
}

import { describe, expect, it } from 'vitest';
import { createGame, validateRegistry } from './game';
import { createTestGame, streamDrawCounts } from './testing';
import { fixtureRegistry, makeNames, ROSTER, runToFinish, runToWinner, toReady, traceRace } from './test-support/harness';

const MERGE_BASE_DIGEST = '19558ea6'; // AC-FE-01 d, computed on main 267ef30
import type { Game, GameEvent, GameState, Setup } from './types';

const SETUP8: Setup = { names: makeNames(8), clockSeconds: 60, seed: 11 };
const slowGame = (registry: unknown = ROSTER): Game => createTestGame(registry, { baseCrossSeconds: 60 });
const states = (ev: GameEvent[]) => ev.filter((e) => e.type === 'state').map((e) => (e as { state: GameState }).state);
const rejected = (ev: GameEvent[]) => {
  expect(ev).toHaveLength(1);
  const e = ev[0];
  if (e?.type !== 'setupRejected') throw new Error('expected setupRejected');
  return e.errors;
};

describe('confirmSetup validation (AC-FE-05)', () => {
  function expectRejected(registry: unknown, setup: Setup, code: string, ids: string[] = []) {
    const game = createGame(registry);
    const before = game.snapshot();
    const errors = rejected(game.confirmSetup(setup));
    expect(errors).toContainEqual({ code, ids });
    expect(game.snapshot()).toEqual(before);
    expect(game.snapshot().state).toBe('SETUP');
  }
  const role = (id: string, extra: Record<string, unknown> = {}) => ({
    id, name_vi: `Vai ${id}`, name_en: `Role ${id}`, faction: 'VILLAGE', color: '#57969A', ...extra,
  });

  it('AC-FE-05 a: a registry that is not a list, or is empty (TC-04)', () => {
    expectRejected({ roles: ROSTER }, SETUP8, 'REGISTRY_NOT_A_LIST');
    expectRejected([], SETUP8, 'REGISTRY_EMPTY');
  });
  it('AC-FE-05 b: blank id by index, duplicate id (TC-04)', () => {
    expectRejected([role('V1'), role('V2'), role('V3'), role('V4'), role('  ')], SETUP8, 'REGISTRY_MISSING_ID', ['#4']);
    expectRejected([role('V001'), role('V001', { name_vi: 'Khác', name_en: 'Other' })], SETUP8, 'REGISTRY_DUPLICATE_ID', ['V001']);
  });
  it('AC-FE-05 c: missing or blank names (TC-04)', () => {
    expectRejected([role('V003', { name_vi: '  ' })], SETUP8, 'REGISTRY_MISSING_NAME_VI', ['V003']);
    expectRejected([role('V004', { name_en: undefined })], SETUP8, 'REGISTRY_MISSING_NAME_EN', ['V004']);
  });
  it('AC-FE-05 d: names over 32 code points (TC-04)', () => {
    expectRejected([role('V060', { name_vi: 'ộ'.repeat(33) })], SETUP8, 'REGISTRY_NAME_VI_TOO_LONG', ['V060']);
    expectRejected([role('V065', { name_en: 'e'.repeat(33) })], SETUP8, 'REGISTRY_NAME_EN_TOO_LONG', ['V065']);
  });
  it('AC-FE-05 e: duplicate names after lower-casing (TC-04)', () => {
    expectRejected([role('V010', { name_vi: 'Dân Làng' }), role('V011', { name_vi: 'dân làng' })], SETUP8, 'REGISTRY_DUPLICATE_NAME_VI', ['V010', 'V011']);
    expectRejected([role('V012', { name_en: 'Seer' }), role('W080', { name_en: 'SEER' })], SETUP8, 'REGISTRY_DUPLICATE_NAME_EN', ['V012', 'W080']);
  });
  it('AC-FE-05 f: faction not exactly one of the four (TC-04)', () => {
    expectRejected([role('W076', { faction: 'VAMPIRE' })], SETUP8, 'REGISTRY_FACTION_INVALID', ['W076']);
    expectRejected([role('I131', { faction: 'village' })], SETUP8, 'REGISTRY_FACTION_INVALID', ['I131']);
  });
  it('AC-FE-05 g: color not # plus 6 hex digits (TC-04)', () => {
    expectRejected([role('N171', { color: '#57969' })], SETUP8, 'REGISTRY_COLOR_INVALID', ['N171']);
    expectRejected([role('N172', { color: 'D4AC67' })], SETUP8, 'REGISTRY_COLOR_INVALID', ['N172']);
  });
  it('AC-FE-05 h: all broken rules, registry and setup, in one event, matching validateRegistry', () => {
    const reg = [role('A1', { faction: 'X' }), role('A1', { name_vi: 'Khác', name_en: 'Other', color: 'red' })];
    const errors = rejected(createGame(reg).confirmSetup({ names: [], clockSeconds: 21, seed: -1 }));
    expect(errors).toEqual([
      ...validateRegistry(reg),
      { code: 'COUNT_OUT_OF_RANGE', ids: [] },
      { code: 'CLOCK_OUT_OF_RANGE', ids: [] },
      { code: 'SEED_INVALID', ids: [] },
    ]);
    expect(validateRegistry(reg).map((e) => e.code)).toEqual(['REGISTRY_DUPLICATE_ID', 'REGISTRY_FACTION_INVALID', 'REGISTRY_COLOR_INVALID']);
  });
  it('AC-FE-05 i: participant count outside 1 to 200 (TC-04)', () => {
    expectRejected(ROSTER, { ...SETUP8, names: [] }, 'COUNT_OUT_OF_RANGE');
    expectRejected(ROSTER, { ...SETUP8, names: makeNames(201) }, 'COUNT_OUT_OF_RANGE');
    expectRejected(ROSTER, { ...SETUP8, names: 'abc' as unknown as string[] }, 'COUNT_OUT_OF_RANGE');
  });
  it('AC-FE-05 j: clock not a whole number in 22 to 900 (TC-04)', () => {
    for (const clockSeconds of [21, 901, 60.5, NaN, Infinity]) expectRejected(ROSTER, { ...SETUP8, clockSeconds }, 'CLOCK_OUT_OF_RANGE');
    expectRejected(ROSTER, { ...SETUP8, clockSeconds: '60' as unknown as number }, 'CLOCK_OUT_OF_RANGE');
  });
  it('AC-FE-05 k: seed absent or not a whole number in 0 to 4294967295 (TC-04)', () => {
    const { seed: _omit, ...noSeed } = SETUP8;
    expectRejected(ROSTER, noSeed as Setup, 'SEED_INVALID');
    for (const seed of [4294967296, -1, 1.5, NaN]) expectRejected(ROSTER, { ...SETUP8, seed }, 'SEED_INVALID');
  });
  it('AC-FE-05 l: the roster, 32-code-point names, clocks 22 and 900, 1 and 200 names pass (TC-15)', () => {
    const reg32 = [role('X01', { name_vi: 'Ồ'.repeat(32).normalize('NFD'), name_en: 'é'.repeat(32).normalize('NFD') }), role('X02'), role('X03')];
    for (const registry of [ROSTER, reg32]) {
      for (const clockSeconds of [22, 900]) {
        const game = createGame(registry);
        expect(states(game.confirmSetup({ names: makeNames(20), clockSeconds, seed: 1 }))).toEqual(['ROLE_SHUFFLING', 'CHARACTER_REVEAL']);
        expect(game.snapshot().state).toBe('CHARACTER_REVEAL');
      }
    }
    for (const n of [1, 200]) expect(states(createGame(ROSTER).confirmSetup({ ...SETUP8, names: makeNames(n), seed: 0 }))).toHaveLength(2);
    expect(states(createGame(ROSTER).confirmSetup({ ...SETUP8, seed: 4294967295 }))).toHaveLength(2);
  });
});

/** Builds a game in each reachable resting state. */
function gameIn(state: GameState): Game {
  const game = createGame(ROSTER);
  if (state === 'SETUP') return game;
  game.confirmSetup(SETUP8);
  if (state === 'CHARACTER_REVEAL') return game;
  game.revealDone();
  if (state === 'READY') return game;
  game.startRace(0);
  if (state === 'START_COUNTDOWN') return game;
  game.advance(4000);
  if (state === 'RACING') return game;
  runToFinish(game, { startMs: 0, gapMs: 16 });
  if (state === 'FINISHED') return game;
  game.celebrationStarted();
  return game;
}

const COMMANDS: Record<string, { accepted: GameState[]; run: (g: Game) => GameEvent[] }> = {
  confirmSetup: { accepted: ['SETUP'], run: (g) => g.confirmSetup(SETUP8) },
  revealDone: { accepted: ['CHARACTER_REVEAL'], run: (g) => g.revealDone() },
  startRace: { accepted: ['READY'], run: (g) => g.startRace(100_000) },
  advance: { accepted: ['START_COUNTDOWN', 'RACING'], run: (g) => g.advance(100_000) },
  stopRace: { accepted: ['START_COUNTDOWN', 'RACING'], run: (g) => g.stopRace(100_000) },
  celebrationStarted: { accepted: ['FINISHED'], run: (g) => g.celebrationStarted() },
  restart: { accepted: ['WINNER_CELEBRATION'], run: (g) => g.restart(7) },
  newRace: { accepted: ['READY', 'WINNER_CELEBRATION'], run: (g) => g.newRace() },
};
const RESTING: GameState[] = ['SETUP', 'CHARACTER_REVEAL', 'READY', 'START_COUNTDOWN', 'RACING', 'FINISHED', 'WINNER_CELEBRATION'];

describe('state machine (AC-FE-06, D19)', () => {
  it('AC-FE-06 a: states follow D19 through revealDone and celebrationStarted', () => {
    const game = createGame(ROSTER);
    expect(game.snapshot().state).toBe('SETUP');
    expect(states(game.confirmSetup(SETUP8))).toEqual(['ROLE_SHUFFLING', 'CHARACTER_REVEAL']);
    expect(states(game.revealDone())).toEqual(['READY']);
    expect(states(game.startRace(0))).toEqual(['START_COUNTDOWN']);
    expect(game.advance(2999)).toEqual([]);
    expect(states(game.advance(3000))).toEqual(['RACING']);
    const run = runToFinish(game, { startMs: 0, gapMs: 16 });
    expect(run.winners).toHaveLength(1);
    expect(game.snapshot().state).toBe('FINISHED'); // run-on: after the last crossing (AC-FE-01)
    expect(states(game.celebrationStarted())).toEqual(['WINNER_CELEBRATION']);
    expect(states(game.restart(5))).toEqual(['READY']);
    expect(states(game.newRace())).toEqual(['SETUP']);
  });

  it('AC-FE-06 b: every command outside its D19 states returns [] and changes nothing (TC-05)', () => {
    for (const state of RESTING) {
      for (const [, cmd] of Object.entries(COMMANDS)) {
        if (cmd.accepted.includes(state)) continue;
        const game = gameIn(state);
        expect(game.snapshot().state).toBe(state);
        const before = game.snapshot();
        expect(cmd.run(game)).toEqual([]);
        expect(game.snapshot()).toEqual(before);
      }
    }
  });

  it('AC-FE-06 c: a second startRace starts no second countdown (TC-05)', () => {
    const game = gameIn('READY');
    expect(states(game.startRace(1000))).toEqual(['START_COUNTDOWN']);
    expect(game.startRace(1200)).toEqual([]);
    expect(game.advance(3999)).toEqual([]);
    expect(states(game.advance(4000))).toEqual(['RACING']); // the first countdown still rules
  });

  it('AC-FE-06 d: a nowMs that is not finite or is negative changes nothing (TC-05)', () => {
    const ready = gameIn('READY');
    const before = ready.snapshot();
    for (const bad of [NaN, -1, Infinity, -Infinity]) {
      expect(ready.startRace(bad)).toEqual([]);
      expect(ready.snapshot()).toEqual(before);
    }
    for (const state of ['START_COUNTDOWN', 'RACING'] as GameState[]) {
      const game = gameIn(state);
      const snap = game.snapshot();
      for (const bad of [NaN, -1, Infinity, -Infinity]) {
        expect(game.advance(bad)).toEqual([]);
        expect(game.snapshot()).toEqual(snap);
      }
    }
  });
});

describe('race clock (AC-FE-08)', () => {
  it('AC-FE-08 a: the countdown lasts 3,000 ms from startRace; race time 0 is start + 3,000 ms', () => {
    const game = gameIn('READY');
    game.startRace(500);
    expect(game.advance(3499)).toEqual([]);
    expect(game.snapshot().state).toBe('START_COUNTDOWN');
    expect(states(game.advance(3500))).toEqual(['RACING']);
    expect(game.snapshot().positions.every((p) => p === 0)).toBe(true); // race time 0: no step yet
    game.advance(3517); // 17 ms of race time is one whole step
    expect(game.snapshot().positions.every((p) => p > 0)).toBe(true);
  });

  it('AC-FE-08 d: a 22 s timeout (expiry step 1320) is reported by the first call at or past wall T (TC-08)', () => {
    const game = slowGame();
    toReady(game, { names: makeNames(200), clockSeconds: 22, seed: 3 });
    expect(game.startRace(0)).toHaveLength(1);
    const seen: { t: number; ev: GameEvent[]; remaining: number }[] = [];
    for (let t = 130; t <= 26_000; t += 500) {
      const ev = game.advance(t);
      seen.push({ t, ev, remaining: game.snapshot().remainingMs });
    }
    expect(states(seen.find((s) => s.t === 3130)!.ev)).toEqual(['RACING']);
    expect(seen.find((s) => s.t === 10_130)!.remaining).toBe(14_870);
    const winnerCalls = seen.filter((s) => s.ev.some((e) => e.type === 'winner'));
    expect(winnerCalls.map((s) => s.t)).toEqual([25_130]);
    expect(seen.find((s) => s.t === 24_630)!.ev).toEqual([]);
    const w = winnerCalls[0]!.ev[0];
    expect(w).toMatchObject({ type: 'winner', method: 'timeout', atMs: 22_000 });

    const again = slowGame();
    toReady(again, { names: makeNames(200), clockSeconds: 22, seed: 3 });
    const run = runToWinner(again, { startMs: 0, gapMs: 16 });
    expect(run.winners).toEqual([{ lane: (w as { lane: number }).lane, method: 'timeout', atMs: 22_000 }]);
    expect(run.lastNowMs).toBeGreaterThanOrEqual(25_000);
    expect(run.lastNowMs - 25_000).toBeLessThanOrEqual(33.4);
  });

  it('AC-FE-08 c: a finish is reported by the call that simulates the crossing step, before T', () => {
    const game = gameIn('READY');
    let reportedAt = -1;
    const run = runToWinner(game, { gapMs: 16, onCall: (t, ev) => { if (ev.some((e) => e.type === 'winner')) reportedAt = t; } });
    const w = run.winners[0]!;
    expect(w.method).toBe('finish');
    expect(w.atMs).toBeLessThan(60_000);
    const raceMs = reportedAt - 3000;
    expect(raceMs).toBeGreaterThanOrEqual(w.atMs); // the reporting call's wall time covers the crossing
    expect(raceMs - 16 - 1000 / 60).toBeLessThan(w.atMs); // ... and the call before it did not
  });

  it('AC-FE-08 e: after a stall no call simulates over 300 steps and the real finisher still wins (TC-09)', () => {
    const setup = { names: makeNames(8), clockSeconds: 60, seed: 21 };
    const reference = gameIn('SETUP');
    toReady(reference, setup);
    const ref = runToWinner(reference, { gapMs: 16 });
    const crossMs = ref.winners[0]!.atMs;
    expect(ref.winners[0]!.method).toBe('finish');
    expect(crossMs).toBeGreaterThan(7000);

    const game = gameIn('SETUP');
    toReady(game, setup);
    game.startRace(0);
    game.advance(5000); // race time 2 s: step 120
    const twin = gameIn('SETUP');
    toReady(twin, setup);
    twin.startRace(0);
    twin.advance(5000);
    twin.advance(10_000); // race time 7 s: step 420 = 120 + 300

    const calls: GameEvent[][] = [];
    for (let i = 0; i < 20 && !calls.some((ev) => ev.some((e) => e.type === 'winner')); i++) {
      calls.push(game.advance(65_000)); // race time 62 s, past T = 60 s
      if (i === 0) expect(game.snapshot().positions).toEqual(twin.snapshot().positions);
    }
    expect(calls.length).toBeGreaterThan(1);
    const stepOfCrossing = Math.floor((crossMs * 60) / 1000) + 1;
    expect(calls.length).toBe(Math.ceil((stepOfCrossing - 120) / 300));
    calls.slice(0, -1).forEach((ev) => expect(ev).toEqual([]));
    expect(calls.at(-1)!.filter((e) => e.type === 'winner')).toEqual([{ type: 'winner', ...ref.winners[0] }]);
  });

  it('AC-FE-08 f: remainingMs follows the wall clock after every call, with and without a backlog', () => {
    const game = gameIn('READY');
    expect(game.snapshot().remainingMs).toBe(60_000);
    game.startRace(0);
    for (const t of [1000, 3000, 3500, 4000, 9000, 9016, 40_000, 40_016]) {
      game.advance(t);
      const s = game.snapshot();
      if (s.winner) break;
      expect(s.remainingMs).toBe(t < 3000 ? 60_000 : Math.max(0, 60_000 - (t - 3000)));
    }
    const fg = gameIn('READY');
    const finished = runToWinner(fg, { gapMs: 16, extraCalls: 3 });
    expect(finished.winners[0]!.method).toBe('finish');
    // run-on (AC-FE-01 f): still RACING after the winner, the clock keeps following the wall clock
    expect(fg.snapshot().state).toBe('RACING');
    expect(fg.snapshot().remainingMs).toBe(60_000 - (finished.lastNowMs - 3000));

    const timedOut = slowGame();
    toReady(timedOut, { names: makeNames(8), clockSeconds: 22, seed: 4 });
    // stalled game past T: remainingMs shows 0 while catch-up runs, and stays 0 after the timeout pick
    timedOut.startRace(0);
    timedOut.advance(3000);
    timedOut.advance(40_000);
    expect(timedOut.snapshot().remainingMs).toBe(0);
    expect(timedOut.snapshot().winner).toBeUndefined();
    while (!timedOut.snapshot().winner) timedOut.advance(40_000);
    expect(timedOut.snapshot().winner?.method).toBe('timeout');
    expect(timedOut.snapshot().remainingMs).toBe(0);
  });

  it('advance ignores a nowMs lower than the previous call; an equal one continues a backlog', () => {
    const game = gameIn('RACING'); // last call at 4000
    const snap = game.snapshot();
    expect(game.advance(3999)).toEqual([]);
    expect(game.snapshot()).toEqual(snap);
    game.advance(20_000);
    const p1 = game.snapshot().positions;
    game.advance(20_000);
    expect(game.snapshot().positions).not.toEqual(p1);
  });
});

describe('restart and new race (AC-FE-14)', () => {
  it('AC-FE-14 a: restart returns to READY with the same participants and roles, positions 0, the given seed (TC-12)', () => {
    const game = gameIn('WINNER_CELEBRATION');
    const before = game.snapshot();
    expect(rejected(game.restart(-5))).toEqual([{ code: 'SEED_INVALID', ids: [] }]);
    expect(game.snapshot()).toEqual(before);
    expect(states(game.restart(7))).toEqual(['READY']);
    const s = game.snapshot();
    expect(s.state).toBe('READY');
    expect(s.participants).toEqual(before.participants);
    expect(s.positions.every((p) => p === 0)).toBe(true);
    expect(s.seed).toBe(7);
    expect(s.winner).toBeUndefined();
    expect(s.rankings).toBeUndefined();
    expect(s.remainingMs).toBe(60_000);
    // the restarted race runs to its own single winner
    expect(runToWinner(game, { gapMs: 16 }).winners).toHaveLength(1);
  });

  it('AC-FE-14 b: newRace from READY or WINNER_CELEBRATION keeps the previous names and clock (TC-12)', () => {
    for (const state of ['READY', 'WINNER_CELEBRATION'] as GameState[]) {
      const game = gameIn(state);
      expect(states(game.newRace())).toEqual(['SETUP']);
      const s = game.snapshot();
      expect(s.state).toBe('SETUP');
      expect(s.lastSetup).toEqual({ names: SETUP8.names, clockSeconds: 60 });
      expect(s.participants).toEqual([]);
      expect(s.winner).toBeUndefined();
      expect(s.lastRaceStopped).toBe(false);
      expect(states(game.confirmSetup({ ...SETUP8, seed: 99 }))).toEqual(['ROLE_SHUFFLING', 'CHARACTER_REVEAL']);
    }
  });

  it('snapshot lists participants by lane with their names and dealt roles, and the top 10 and rankings', () => {
    const game = gameIn('WINNER_CELEBRATION');
    const s = game.snapshot();
    expect(s.participants.map((p) => p.lane)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(s.participants.map((p) => p.name)).toEqual(SETUP8.names);
    expect(new Set(s.participants.map((p) => p.roleId)).size).toBe(8);
    expect(s.top10).toHaveLength(8);
    expect(s.rankings?.[0]).toMatchObject({ lane: s.winner?.lane, method: 'finish', place: 1, dnf: false });
    expect(s.rankings).toHaveLength(8);
  });

  it('createGame works with other registries (FR-30)', () => {
    const game = createGame(fixtureRegistry(3));
    toReady(game, { names: makeNames(10), clockSeconds: 30, seed: 2 });
    expect(runToWinner(game, { gapMs: 16 }).winners).toHaveLength(1);
  });
});

describe('crossing time in the snapshot (AC-FE-01, WI-20261211-01)', () => {
  const ready = (seed: number, n = 12) => {
    const game = createTestGame(ROSTER);
    toReady(game, { names: makeNames(n), clockSeconds: 30, seed });
    return game;
  };
  /** FNV-1a over a string: a stable digest of one race's trace. */
  const fnv = (s: string) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return h.toString(16);
  };

  it('AC-FE-01 a: empty before a race, one entry per lane while racing, null until crossed', () => {
    const game = createTestGame(ROSTER);
    expect(game.snapshot().crossedAtMs).toEqual([]);
    toReady(game, { names: makeNames(5), clockSeconds: 30, seed: 3 });
    expect(game.snapshot().crossedAtMs).toEqual([null, null, null, null, null]);
    game.startRace(0);
    game.advance(3000 + 1000);
    const s = game.snapshot();
    expect(s.crossedAtMs).toHaveLength(5);
    expect(s.crossedAtMs.every((t) => t === null)).toBe(true);
    // mid-race, after the first crossing: that lane's entry is set and equals what rankings report at FINISHED
    let mid: (number | null)[] = [];
    for (let now = 4000; game.snapshot().state === 'RACING'; now += 50) {
      game.advance(now);
      const c = game.snapshot().crossedAtMs;
      if (game.snapshot().state === 'RACING' && c.some((t) => t !== null)) { mid = c; break; }
    }
    const first = mid.findIndex((t) => t !== null);
    expect(first).toBeGreaterThanOrEqual(0);
    runToFinish(game, { startMs: 0, gapMs: 50 });
    const end = game.snapshot();
    expect(end.rankings?.find((r) => r.lane === first)?.crossedAtMs).toBe(mid[first]);
  });
  it('AC-FE-01 b: a fresh array per call; a caller write changes nothing', () => {
    const game = ready(4);
    const a = game.snapshot().crossedAtMs;
    a[0] = 123;
    expect(game.snapshot().crossedAtMs[0]).toBeNull();
    expect(game.snapshot().crossedAtMs).not.toBe(game.snapshot().crossedAtMs);
  });
  it('AC-FE-01 c: at FINISHED it equals rankings[].crossedAtMs for every lane, over 20 seeds', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const game = ready(seed);
      runToFinish(game, { gapMs: 50 });
      const s = game.snapshot();
      expect(s.state).toBe('FINISHED');
      const byLane: (number | null)[] = s.participants.map(() => null);
      for (const r of s.rankings ?? []) byLane[r.lane] = r.crossedAtMs;
      expect(s.crossedAtMs).toEqual(byLane);
      expect(s.crossedAtMs.some((t) => t !== null)).toBe(true);
    }
  });
  it('AC-FE-01 d: per-step positions, places and drawCounts equal the merge base (267ef30) for 20 seeds', () => {
    const digests: string[] = [];
    for (let seed = 1; seed <= 20; seed++) {
      const game = ready(seed);
      const t = traceRace(game);
      digests.push(fnv(JSON.stringify([t.positions, t.places, t.winner, streamDrawCounts(game)])));
    }
    // Recorded on main 267ef30 before the field was added.
    expect(fnv(digests.join(','))).toBe(MERGE_BASE_DIGEST);
  });
});

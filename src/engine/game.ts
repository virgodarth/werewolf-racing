// The Game facade: holds state, applies D19's command table, and returns the events each command caused.
// Time enters only as nowMs and randomness only as the caller's seed (INV-4).
import { expiryStep, MAX_STEPS_PER_CALL, raceStartMs, remainingMs, stepsDue, stepsToMs } from './clock';
import { rank, top10 } from './leaderboard';
import { createRace, stepRace, type Race, type RaceRules } from './race';
import { createStream, STREAM_DEAL, STREAM_MOVEMENT, STREAM_TIE_BREAK, STREAM_TIMEOUT, type Stream } from './rng';
import { dealRoles, validateRegistry } from './roles';
import type { DrawCounts, Game, GameEvent, GameState, LastSetup, Setup, SetupError, Snapshot, Winner } from './types';
import { decideWinner, type Crossing } from './winner';

export { validateRegistry };

const FROZEN_RULES: RaceRules = Object.freeze({ baseCrossSeconds: 20 }); // A-36
const MAX_PARTICIPANTS = 200;
const CLOCK_MIN = 22;
const CLOCK_MAX = 900;
const SEED_MAX = 4294967295;

const validNow = (nowMs: number): boolean => Number.isFinite(nowMs) && nowMs >= 0;
const validSeed = (seed: unknown): seed is number =>
  typeof seed === 'number' && Number.isInteger(seed) && seed >= 0 && seed <= SEED_MAX;
const state = (s: GameState): GameEvent => ({ type: 'state', state: s });

interface Streams {
  deal: Stream;
  movement: Stream;
  tieBreak: Stream;
  timeout: Stream;
}

function streamsFor(seed: number): Streams {
  return {
    deal: createStream(seed, STREAM_DEAL),
    movement: createStream(seed, STREAM_MOVEMENT),
    tieBreak: createStream(seed, STREAM_TIE_BREAK),
    timeout: createStream(seed, STREAM_TIMEOUT),
  };
}

class RaceGame implements Game {
  private current: GameState = 'SETUP';
  private setup: { names: string[]; clockSeconds: number; seed: number } | null = null;
  private roleIds: string[] = [];
  #streams: Streams | null = null;
  private race: Race | null = null;
  private raceStart = 0;
  private lastNowMs = 0;
  private winner: Winner | null = null;
  private lastSetup: LastSetup | null = null;
  private lastRaceStopped = false;

  constructor(
    private readonly registry: unknown,
    private readonly rules: RaceRules,
  ) {}

  confirmSetup(setup: Setup): GameEvent[] {
    if (this.current !== 'SETUP') return [];
    const errors: SetupError[] = validateRegistry(this.registry);
    const { names, clockSeconds, seed } = (setup ?? {}) as Partial<Setup>;
    if (!Array.isArray(names) || names.length < 1 || names.length > MAX_PARTICIPANTS) errors.push({ code: 'COUNT_OUT_OF_RANGE', ids: [] });
    if (typeof clockSeconds !== 'number' || !Number.isInteger(clockSeconds) || clockSeconds < CLOCK_MIN || clockSeconds > CLOCK_MAX)
      errors.push({ code: 'CLOCK_OUT_OF_RANGE', ids: [] });
    if (!validSeed(seed)) errors.push({ code: 'SEED_INVALID', ids: [] });
    if (errors.length > 0) return [{ type: 'setupRejected', errors }];

    const roles = this.registry as { id: string }[];
    this.setup = { names: [...(names as string[])], clockSeconds: clockSeconds as number, seed: seed as number };
    this.#streams = streamsFor(this.setup.seed);
    this.roleIds = dealRoles(roles.map((r) => r.id), this.setup.names.length, this.#streams.deal).roleIds;
    this.race = createRace(this.setup.names.length);
    this.winner = null;
    this.lastRaceStopped = false;
    this.current = 'CHARACTER_REVEAL';
    return [state('ROLE_SHUFFLING'), state('CHARACTER_REVEAL')];
  }

  revealDone(): GameEvent[] {
    if (this.current !== 'CHARACTER_REVEAL') return [];
    this.current = 'READY';
    return [state('READY')];
  }

  startRace(nowMs: number): GameEvent[] {
    if (this.current !== 'READY' || !validNow(nowMs)) return [];
    this.raceStart = raceStartMs(nowMs);
    this.lastNowMs = nowMs;
    this.current = 'START_COUNTDOWN';
    return [state('START_COUNTDOWN')];
  }

  advance(nowMs: number): GameEvent[] {
    if (this.current !== 'START_COUNTDOWN' && this.current !== 'RACING') return [];
    if (!validNow(nowMs) || nowMs < this.lastNowMs) return [];
    this.lastNowMs = nowMs;
    const events: GameEvent[] = [];
    if (this.current === 'START_COUNTDOWN') {
      if (nowMs < this.raceStart) return events;
      this.current = 'RACING';
      events.push(state('RACING'));
    }
    this.simulate(nowMs, events);
    return events;
  }

  /** Steps due by nowMs, at most 300, stopping at the deciding step (D20-1). */
  private simulate(nowMs: number, events: GameEvent[]): void {
    const race = this.race as Race;
    const { clockSeconds } = this.setup as { clockSeconds: number };
    const streams = this.#streams as Streams;
    const due = stepsDue(nowMs, this.raceStart, clockSeconds);
    const T = expiryStep(clockSeconds);
    const runners = race.positions.length;
    for (let n = 0; race.step < due && n < MAX_STEPS_PER_CALL; n++) {
      const lanes = stepRace(race, this.rules, streams.movement);
      const crossings: Crossing[] = lanes.map((lane) => ({ lane, t: race.crossedAt[lane] as number }));
      const d = decideWinner({ winnerRecorded: false, crossings, T, stepEnd: race.step, runners }, streams.tieBreak, streams.timeout);
      if (d.action === 'none') continue;
      this.winner =
        d.action === 'finish'
          ? { lane: d.lane, method: 'finish', atMs: stepsToMs(d.t) }
          : { lane: d.lane, method: 'timeout', atMs: clockSeconds * 1000 };
      this.current = 'FINISHED';
      events.push({ type: 'winner', ...this.winner }, state('FINISHED'));
      return;
    }
  }

  /**
   * FR-39 to FR-41, A-77: first simulates up to nowMs exactly as advance(nowMs) would. A winner recorded
   * there discards the stop; otherwise the race ends with no winner and the game returns to SETUP.
   * The stop itself draws nothing, and the stopped race's streams are never used again.
   */
  stopRace(nowMs: number): GameEvent[] {
    if (this.current !== 'START_COUNTDOWN' && this.current !== 'RACING') return [];
    if (!validNow(nowMs)) return [];
    const events = this.advance(nowMs); // [] for a nowMs below the last call: nothing simulated (FAQ Q-18)
    if (this.winner) return events;
    this.toSetup();
    this.lastRaceStopped = true;
    events.push({ type: 'stopped' }, state('SETUP'));
    return events;
  }

  celebrationStarted(): GameEvent[] {
    if (this.current !== 'FINISHED') return [];
    this.current = 'WINNER_CELEBRATION';
    return [state('WINNER_CELEBRATION')];
  }

  restart(seed: number): GameEvent[] {
    if (this.current !== 'WINNER_CELEBRATION') return [];
    if (!validSeed(seed)) return [{ type: 'setupRejected', errors: [{ code: 'SEED_INVALID', ids: [] }] }];
    const setup = this.setup as { names: string[]; clockSeconds: number; seed: number };
    setup.seed = seed;
    this.#streams = streamsFor(seed);
    this.race = createRace(setup.names.length);
    this.winner = null;
    this.current = 'READY';
    return [state('READY')];
  }

  newRace(): GameEvent[] {
    if (this.current !== 'READY' && this.current !== 'WINNER_CELEBRATION') return [];
    this.toSetup();
    return [state('SETUP')];
  }

  /** Drops the race, keeping the names and clock for the setup screen (FR-24, FR-40). */
  private toSetup(): void {
    const setup = this.setup as { names: string[]; clockSeconds: number };
    this.lastSetup = { names: [...setup.names], clockSeconds: setup.clockSeconds };
    this.setup = null;
    this.roleIds = [];
    this.race = null;
    this.winner = null;
    this.current = 'SETUP';
  }

  snapshot(): Snapshot {
    const setup = this.setup;
    const race = this.race;
    let remaining = 0;
    if (setup) {
      if (this.winner) remaining = setup.clockSeconds * 1000 - (this.winner.method === 'finish' ? this.winner.atMs : setup.clockSeconds * 1000);
      else if (this.current === 'RACING') remaining = remainingMs(setup.clockSeconds, this.lastNowMs, this.raceStart);
      else remaining = setup.clockSeconds * 1000;
    }
    const snap: Snapshot = {
      state: this.current,
      seed: setup ? setup.seed : null,
      clockSeconds: setup ? setup.clockSeconds : null,
      remainingMs: remaining,
      participants: setup ? setup.names.map((n, lane) => ({ lane, name: n, roleId: this.roleIds[lane] as string })) : [],
      positions: race ? Array.from(race.positions) : [],
      top10: race ? top10(race.positions) : [],
      lastRaceStopped: this.lastRaceStopped,
    };
    if (this.winner && race) {
      snap.winner = { ...this.winner };
      snap.rankings = rank(race.positions, race.crossedAt, this.winner);
    }
    if (this.lastSetup) snap.lastSetup = { names: [...this.lastSetup.names], clockSeconds: this.lastSetup.clockSeconds };
    return snap;
  }

  /** Reachable only from this module: callers never see the class, only the facade below (RV-01). */
  static drawCounts(game: RaceGame): DrawCounts {
    const s = game.#streams;
    return {
      deal: s ? s.deal.draws : 0,
      movement: s ? s.movement.draws : 0,
      tieBreak: s ? s.tieBreak.draws : 0,
      timeout: s ? s.timeout.draws : 0,
    };
  }
}

/** A frozen plain object of arrow functions: no constructor, prototype or field leads back to RaceGame. */
function facade(g: RaceGame): Game {
  return Object.freeze({
    confirmSetup: (setup: Setup) => g.confirmSetup(setup),
    revealDone: () => g.revealDone(),
    startRace: (nowMs: number) => g.startRace(nowMs),
    advance: (nowMs: number) => g.advance(nowMs),
    stopRace: (nowMs: number) => g.stopRace(nowMs),
    celebrationStarted: () => g.celebrationStarted(),
    restart: (seed: number) => g.restart(seed),
    newRace: () => g.newRace(),
    snapshot: () => g.snapshot(),
  });
}

/** Internal: a game with the given rules and its draw-count probe. Only game.ts, testing.ts and tests name it. */
export function newGameWithRules(registry: unknown, rules: RaceRules): { game: Game; drawCounts: () => DrawCounts } {
  const g = new RaceGame(registry, { baseCrossSeconds: rules.baseCrossSeconds });
  return { game: facade(g), drawCounts: () => RaceGame.drawCounts(g) };
}

/** A game in SETUP over the parsed `roles` array; the registry is checked at confirmSetup (A-56). */
export function createGame(registry: unknown): Game {
  return newGameWithRules(registry, FROZEN_RULES).game;
}

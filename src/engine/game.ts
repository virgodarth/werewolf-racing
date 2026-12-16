// The Game facade: holds state, applies D19's command table, and returns the events each command caused.
// Time enters only as nowMs and randomness only as the caller's seed (INV-4).
import { expiryStep, MAX_STEPS_PER_CALL, raceStartMs, remainingMs, stepsDue, stepsToMs } from './clock';
import { rank, top10 } from './leaderboard';
import { baseCrossSeconds } from './pacing';
import { fillPlaces, orderCrossings, placesFor } from './places';
import { createRace, stepRace, type Race, type RaceRules } from './race';
import { createStream, STREAM_DEAL, STREAM_MOVEMENT, STREAM_TIE_BREAK, STREAM_TIMEOUT, type Stream } from './rng';
import { dealRoles, validateRegistry } from './roles';
import type { DrawCounts, Game, GameEvent, GameState, LastSetup, Place, Setup, SetupError, Snapshot, Winner } from './types';
import { decideWinner, type Crossing } from './winner';

export { validateRegistry };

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
  /** Places from crossings so far, at most P (D20-3). */
  private order: Place[] = [];
  private places: Place[] | null = null;
  private decidingPositions: number[] | null = null;
  private finishedCount = 0;
  /** The step at which the race entered FINISHED. */
  private endStep = 0;
  private lastSetup: LastSetup | null = null;
  private lastRaceStopped = false;

  /** This race's rules: pacing for its clock and count (FR-34), unless a test fixed the base. */
  private rules: RaceRules = { baseCrossSeconds: 0 };

  constructor(
    private readonly registry: unknown,
    private readonly fixedRules: RaceRules | null,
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
    this.newRaceState(this.setup.names.length);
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

  private newRaceState(runners: number): void {
    const clock = this.setup ? this.setup.clockSeconds : 0;
    this.rules = this.fixedRules ?? { baseCrossSeconds: baseCrossSeconds(clock, runners) }; // one base for every runner
    this.race = createRace(runners);
    this.winner = null;
    this.order = [];
    this.places = null;
    this.decidingPositions = null;
    this.finishedCount = 0;
    this.endStep = 0;
  }

  /**
   * Steps due by nowMs, at most 300. D20-1 records the winner in its step; the race runs on (A-195) until
   * D20-3 ends it in the step where every runner has crossed or the step end reaches T.
   */
  private simulate(nowMs: number, events: GameEvent[]): void {
    const race = this.race as Race;
    const { clockSeconds } = this.setup as { clockSeconds: number };
    const streams = this.#streams as Streams;
    const due = stepsDue(nowMs, this.raceStart, clockSeconds);
    const T = expiryStep(clockSeconds);
    const runners = race.positions.length;
    const total = placesFor(runners);
    for (let n = 0; race.step < due && n < MAX_STEPS_PER_CALL; n++) {
      const lanes = stepRace(race, this.rules, streams.movement);
      this.finishedCount += lanes.length;
      let rest: Crossing[] = lanes.map((lane) => ({ lane, t: race.crossedAt[lane] as number }));
      if (!this.winner) {
        const d = decideWinner({ winnerRecorded: false, crossings: rest, T, stepEnd: race.step, runners }, streams.tieBreak, streams.timeout);
        if (d.action !== 'none') {
          const atMs = d.action === 'finish' ? stepsToMs(d.t) : clockSeconds * 1000;
          this.winner = { lane: d.lane, method: d.action, atMs };
          this.order.push(d.action === 'finish' ? { place: 1, lane: d.lane, method: 'finish', atMs } : { place: 1, lane: d.lane, method: 'timeout', atMs: null, pool: runners });
          this.decidingPositions = Array.from(race.positions);
          events.push({ type: 'winner', ...this.winner });
          rest = rest.filter((c) => c.lane !== d.lane);
        }
      }
      for (const c of orderCrossings(rest, total - this.order.length, streams.tieBreak)) {
        if (this.order.length < total) this.order.push({ place: this.order.length + 1, lane: c.lane, method: 'finish', atMs: stepsToMs(c.t) });
      }
      if (this.finishedCount === runners || race.step >= T) {
        this.finish(events);
        return;
      }
    }
  }

  /** Enters FINISHED at the current step: places from crossings, open places filled by D20-3 rule 2. */
  private finish(events: GameEvent[]): void {
    const race = this.race as Race;
    const { clockSeconds } = this.setup as { clockSeconds: number };
    this.places = fillPlaces(this.order, race.positions.length, clockSeconds * 1000, (this.#streams as Streams).timeout);
    this.endStep = race.step;
    this.current = 'FINISHED';
    events.push({ type: 'places', places: this.places.map((p) => ({ ...p })) }, state('FINISHED'));
  }

  /**
   * FR-39 to FR-41, A-77: first simulates up to nowMs exactly as advance(nowMs) would. A winner recorded
   * there discards the stop; otherwise the race ends with no winner and the game returns to SETUP.
   * The stop itself draws nothing, and the stopped race's streams are never used again.
   */
  stopRace(nowMs: number): GameEvent[] {
    if (this.current !== 'START_COUNTDOWN' && this.current !== 'RACING') return [];
    if (!validNow(nowMs) || this.winner) return []; // a recorded winner refuses the stop (A-198)
    const events = this.advance(nowMs); // [] for a nowMs below the last call: nothing simulated (FAQ Q-18)
    if (this.winner) return events; // recorded in the catch-up: the stop is discarded and the race runs on
    this.toSetup();
    this.lastRaceStopped = true;
    events.push({ type: 'stopped' }, state('SETUP'));
    return events;
  }

  /**
   * FR-70, A-206: accepted in RACING once P runners and not every runner have crossed. Catches up as
   * advance(nowMs) would; if the race ends there, returns those events only. Otherwise ends at the last
   * simulated step, every runner still running DNF. Draws nothing beyond the catch-up's movement draws.
   */
  skipToResults(nowMs: number): GameEvent[] {
    if (this.current !== 'RACING' || !validNow(nowMs)) return [];
    const runners = (this.race as Race).positions.length;
    if (this.finishedCount < placesFor(runners) || this.finishedCount >= runners) return [];
    const events = this.advance(nowMs);
    if ((this.current as GameState) !== 'FINISHED') this.finish(events); // advance may have finished the race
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
    this.newRaceState(setup.names.length);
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
    this.newRaceState(0);
    this.race = null;
    this.current = 'SETUP';
  }

  snapshot(): Snapshot {
    const setup = this.setup;
    const race = this.race;
    let remaining = 0;
    if (setup) {
      if (this.places) remaining = setup.clockSeconds * 1000 - stepsToMs(this.endStep);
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
      top10: race ? top10(race.positions, race.crossedAt) : [],
      crossedAtMs: race ? Array.from(race.crossedAt, (t) => (Number.isNaN(t) ? null : stepsToMs(t))) : [],
      finishedCount: this.finishedCount,
      lastRaceStopped: this.lastRaceStopped,
    };
    if (this.winner) snap.winner = { ...this.winner };
    if (this.decidingPositions) snap.decidingPositions = [...this.decidingPositions];
    if (this.places && race) {
      snap.places = this.places.map((p) => ({ ...p }));
      snap.rankings = rank(race.positions, race.crossedAt, this.places);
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
    skipToResults: (nowMs: number) => g.skipToResults(nowMs),
    celebrationStarted: () => g.celebrationStarted(),
    restart: (seed: number) => g.restart(seed),
    newRace: () => g.newRace(),
    snapshot: () => g.snapshot(),
  });
}

/** Internal: a game with pacing, or with a fixed base when rules are given, and its draw-count probe. Only game.ts, testing.ts and tests name it. */
export function newGameWithRules(registry: unknown, rules: RaceRules | null): { game: Game; drawCounts: () => DrawCounts } {
  const g = new RaceGame(registry, rules ? { baseCrossSeconds: rules.baseCrossSeconds } : null);
  return { game: facade(g), drawCounts: () => RaceGame.drawCounts(g) };
}

/** A game in SETUP over the parsed `roles` array; the registry is checked at confirmSetup (A-56). */
export function createGame(registry: unknown): Game {
  return newGameWithRules(registry, null).game;
}

// Engine types. Type-only: this module has no runtime exports.

export type Faction = 'VILLAGE' | 'WEREWOLF' | 'INDEPENDENT' | 'SPECIAL';

/** One element of the registry's `roles` array. Extra fields are kept and never read (BR-01). */
export interface Role {
  id: string;
  name_en: string;
  name_vi: string;
  faction: Faction;
  color: string;
}

export type RegistryErrorCode =
  | 'REGISTRY_NOT_A_LIST'
  | 'REGISTRY_EMPTY'
  | 'REGISTRY_MISSING_ID'
  | 'REGISTRY_DUPLICATE_ID'
  | 'REGISTRY_MISSING_NAME_VI'
  | 'REGISTRY_MISSING_NAME_EN'
  | 'REGISTRY_NAME_VI_TOO_LONG'
  | 'REGISTRY_NAME_EN_TOO_LONG'
  | 'REGISTRY_DUPLICATE_NAME_VI'
  | 'REGISTRY_DUPLICATE_NAME_EN'
  | 'REGISTRY_FACTION_INVALID'
  | 'REGISTRY_COLOR_INVALID';

export type SetupErrorCode = RegistryErrorCode | 'COUNT_OUT_OF_RANGE' | 'CLOCK_OUT_OF_RANGE' | 'SEED_INVALID';

/** `ids` names the roles by id, or `#index` for an entry without a usable id (A-75). */
export interface RegistryError {
  code: RegistryErrorCode;
  ids: string[];
}

export interface SetupError {
  code: SetupErrorCode;
  ids: string[];
}

export type GameState =
  | 'SETUP'
  | 'ROLE_SHUFFLING'
  | 'CHARACTER_REVEAL'
  | 'READY'
  | 'START_COUNTDOWN'
  | 'RACING'
  | 'FINISHED'
  | 'WINNER_CELEBRATION';

export interface Setup {
  names: string[];
  clockSeconds: number;
  /** uint32 drawn by the caller (A-35, A-42). */
  seed: number;
}

export type WinMethod = 'finish' | 'timeout';

export interface Winner {
  lane: number;
  method: WinMethod;
  /** Race ms: the interpolated crossing time for a finish, T for a timeout pick (A-79). */
  atMs: number;
}

/**
 * One of places 1 to P (P = min(3, runners), D20-3). finish: from a crossing, at its race ms; timeout: a uniform pick
 * at T over the runners not yet placed, with no time (Brief §6 `at_ms` null; Virgo 2026-12-11, RV-FE-S1-01) and m, the
 * number of runners the pick was drawn from.
 */
export type Place = { place: number; lane: number } & ({ method: 'finish'; atMs: number; pool?: undefined } | { method: 'timeout'; atMs: null; pool: number });

export type GameEvent =
  | { type: 'state'; state: GameState }
  | { type: 'setupRejected'; errors: SetupError[] }
  | ({ type: 'winner' } & Winner)
  | { type: 'places'; places: Place[] }
  | { type: 'stopped' };

export interface Participant {
  lane: number;
  name: string;
  roleId: string;
}

export interface Ranking {
  lane: number;
  position: number;
  /** Interpolated crossing time in race ms, or null for a runner that has not crossed. */
  crossedAtMs: number | null;
  /** Places 1 to P only (A-196). */
  place?: number;
  /** Places 1 to P only. */
  method?: WinMethod;
  /** At FINISHED: not crossed when the race ended. */
  dnf: boolean;
}

export interface LastSetup {
  names: string[];
  clockSeconds: number;
}

export interface Snapshot {
  state: GameState;
  seed: number | null;
  clockSeconds: number | null;
  remainingMs: number;
  participants: Participant[];
  positions: number[];
  /** RACING: crossed runners by crossing time, then running runners by position, ties by lane (A-196). */
  top10: number[];
  /** Interpolated crossing time in race ms by lane, null until crossed; [] with no race. A fresh copy per call (FR-110, ADR-007). */
  crossedAtMs: (number | null)[];
  /** Runners who have crossed (FR-69). */
  finishedCount: number;
  winner?: Winner;
  /** Every position after the deciding step, from the winner until the next race (FR-69, A-212). */
  decidingPositions?: number[];
  /** At FINISHED and after: places 1 to P (D20-3). */
  places?: Place[];
  /** At FINISHED and after (A-196). */
  rankings?: Ranking[];
  lastSetup?: LastSetup;
  lastRaceStopped: boolean;
}

/** Every command returns the events it caused; [] means ignored (A-49, BR-07). */
export interface Game {
  confirmSetup(setup: Setup): GameEvent[];
  revealDone(): GameEvent[];
  startRace(nowMs: number): GameEvent[];
  advance(nowMs: number): GameEvent[];
  stopRace(nowMs: number): GameEvent[];
  /** Ends a race whose places are all decided by crossings, the rest DNF (FR-70, A-206). */
  skipToResults(nowMs: number): GameEvent[];
  celebrationStarted(): GameEvent[];
  restart(seed: number): GameEvent[];
  newRace(): GameEvent[];
  snapshot(): Snapshot;
}

export interface DrawCounts {
  deal: number;
  movement: number;
  tieBreak: number;
  timeout: number;
}

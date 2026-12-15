// Public surface of the race engine. WI-02 and WI-03 import only this file.
export { createGame, validateRegistry } from './game';
export type {
  Faction,
  Game,
  GameEvent,
  GameState,
  LastSetup,
  Participant,
  Place,
  Ranking,
  RegistryError,
  RegistryErrorCode,
  Role,
  Setup,
  SetupError,
  SetupErrorCode,
  Snapshot,
  Winner,
  WinMethod,
} from './types';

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

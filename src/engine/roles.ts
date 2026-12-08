// Role registry checks (FR-09, A-75, A-76) and the shuffled-deck deal (FR-11, BR-05).
// Only game.ts imports this module, so no race rule can read a role (BR-01).
import { shuffle, type Stream } from './rng';
import type { RegistryError, RegistryErrorCode } from './types';

const FACTIONS: readonly string[] = ['VILLAGE', 'WEREWOLF', 'INDEPENDENT', 'SPECIAL'];
const COLOR = /^#[0-9A-Fa-f]{6}$/;
const MAX_NAME_CODE_POINTS = 32;

/** Trimmed NFC text, or '' for an absent, non-string or blank field. */
function text(entry: unknown, field: string): string {
  if (typeof entry !== 'object' || entry === null) return '';
  const v = (entry as Record<string, unknown>)[field];
  return typeof v === 'string' ? v.normalize('NFC').trim() : '';
}

const codePoints = (s: string): number => [...s].length;

/** Every FR-09 error of the registry, one per broken rule, in a fixed rule order. Empty when valid. */
export function validateRegistry(roles: unknown): RegistryError[] {
  if (!Array.isArray(roles)) return [{ code: 'REGISTRY_NOT_A_LIST', ids: [] }];
  if (roles.length === 0) return [{ code: 'REGISTRY_EMPTY', ids: [] }];

  const found = new Map<RegistryErrorCode, string[]>();
  const add = (code: RegistryErrorCode, label: string): void => {
    const list = found.get(code);
    if (list) list.push(label);
    else found.set(code, [label]);
  };

  const ids = roles.map((r) => text(r, 'id'));
  const labels = ids.map((id, i) => id || `#${i}`);
  const nameVi = roles.map((r) => text(r, 'name_vi'));
  const nameEn = roles.map((r) => text(r, 'name_en'));

  roles.forEach((_, i) => {
    if (!ids[i]) add('REGISTRY_MISSING_ID', labels[i] as string);
  });
  const seenIds = new Set<string>();
  const dupIds = new Set<string>();
  for (const id of ids) {
    if (!id) continue;
    if (seenIds.has(id)) dupIds.add(id);
    seenIds.add(id);
  }
  for (const id of dupIds) add('REGISTRY_DUPLICATE_ID', id);

  roles.forEach((_, i) => {
    if (!nameVi[i]) add('REGISTRY_MISSING_NAME_VI', labels[i] as string);
  });
  roles.forEach((_, i) => {
    if (!nameEn[i]) add('REGISTRY_MISSING_NAME_EN', labels[i] as string);
  });
  roles.forEach((_, i) => {
    if (codePoints(nameVi[i] as string) > MAX_NAME_CODE_POINTS) add('REGISTRY_NAME_VI_TOO_LONG', labels[i] as string);
  });
  roles.forEach((_, i) => {
    if (codePoints(nameEn[i] as string) > MAX_NAME_CODE_POINTS) add('REGISTRY_NAME_EN_TOO_LONG', labels[i] as string);
  });
  addDuplicates(nameVi, labels, (label) => add('REGISTRY_DUPLICATE_NAME_VI', label));
  addDuplicates(nameEn, labels, (label) => add('REGISTRY_DUPLICATE_NAME_EN', label));
  roles.forEach((r, i) => {
    if (!FACTIONS.includes(text(r, 'faction'))) add('REGISTRY_FACTION_INVALID', labels[i] as string);
  });
  roles.forEach((r, i) => {
    if (!COLOR.test(text(r, 'color'))) add('REGISTRY_COLOR_INVALID', labels[i] as string);
  });

  return [...found].map(([code, list]) => ({ code, ids: list }));
}

/** Labels every entry whose lower-cased name another entry shares. Blank names are skipped. */
function addDuplicates(names: string[], labels: string[], add: (label: string) => void): void {
  const counts = new Map<string, number>();
  const keys = names.map((n) => n.toLowerCase());
  for (const k of keys) if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
  keys.forEach((k, i) => {
    if (k && (counts.get(k) ?? 0) > 1) add(labels[i] as string);
  });
}

export interface Deal {
  roleIds: string[];
  reshuffles: number;
}

/** Deals one role per participant from a shuffled deck, rebuilding it only when a participant still needs a role. */
export function dealRoles(roleIds: readonly string[], count: number, stream: Stream): Deal {
  const out: string[] = [];
  let reshuffles = 0;
  let deck = shuffle(roleIds, stream);
  let next = 0;
  while (out.length < count) {
    if (next === deck.length) {
      deck = shuffle(roleIds, stream);
      next = 0;
      reshuffles++;
    }
    out.push(deck[next++] as string);
  }
  return { roleIds: out, reshuffles };
}

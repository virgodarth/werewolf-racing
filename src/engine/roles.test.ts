import { describe, expect, it } from 'vitest';
import roster from './__fixtures__/role-roster-195.json';
import { createStream, STREAM_DEAL } from './rng';
import { dealRoles, validateRegistry } from './roles';

const ROSTER: unknown[] = roster.roles;

function role(id: string, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return { id, name_vi: `Vai ${id}`, name_en: `Role ${id}`, faction: 'VILLAGE', color: '#D4AC67', ...extra };
}
function registry(n: number): Record<string, unknown>[] {
  return Array.from({ length: n }, (_, i) => role(`R${String(i).padStart(3, '0')}`));
}
const ids = (n: number): string[] => registry(n).map((r) => r['id'] as string);
const deal = (roleIds: string[], count: number, seed = 1) => dealRoles(roleIds, count, createStream(seed, STREAM_DEAL));

describe('dealRoles (AC-FE-04)', () => {
  it('AC-FE-04 a: 8 roles, 20 participants: one role each, each block of 8 holds every role, 2 reshuffles', () => {
    const r = deal(ids(8), 20);
    expect(r.roleIds).toHaveLength(20);
    expect(r.reshuffles).toBe(2);
    expect(new Set(r.roleIds.slice(0, 8)).size).toBe(8);
    expect(new Set(r.roleIds.slice(8, 16)).size).toBe(8);
    expect(new Set(r.roleIds.slice(16, 20)).size).toBe(4);
  });

  it('AC-FE-04 b: 8 roles, 16 participants: 1 reshuffle (deck rebuilt only when still needed)', () => {
    expect(deal(ids(8), 16).reshuffles).toBe(1);
    expect(deal(ids(8), 8).reshuffles).toBe(0);
  });

  it('AC-FE-04 c: roster, 200 participants: 195 distinct, then 5 distinct, one reshuffle (TC-14)', () => {
    const roleIds = ROSTER.map((r) => (r as { id: string }).id);
    const r = deal(roleIds, 200);
    expect(r.reshuffles).toBe(1);
    expect(new Set(r.roleIds.slice(0, 195)).size).toBe(195);
    expect(new Set(r.roleIds.slice(195)).size).toBe(5);
    const counts = new Map<string, number>();
    for (const id of r.roleIds) counts.set(id, (counts.get(id) ?? 0) + 1);
    expect([...counts.values()].filter((c) => c === 2)).toHaveLength(5);
  });

  it('AC-FE-04 d: roster, 1 to 195 participants: no repeat, no reshuffle', () => {
    const roleIds = ROSTER.map((r) => (r as { id: string }).id);
    for (let n = 1; n <= 195; n++) {
      const r = deal(roleIds, n, n);
      expect(r.reshuffles).toBe(0);
      expect(new Set(r.roleIds).size).toBe(n);
    }
  });

  it('AC-FE-04 e: registries of 3, 195 and 200 roles deal with no code change', () => {
    for (const k of [3, 195, 200]) {
      const r = deal(ids(k), 200);
      expect(r.roleIds).toHaveLength(200);
      expect(validateRegistry(registry(k))).toEqual([]);
    }
  });
});

describe('validateRegistry (AC-FE-05)', () => {
  it('AC-FE-05 a: not a list, or empty', () => {
    expect(validateRegistry({ roles: [] })).toEqual([{ code: 'REGISTRY_NOT_A_LIST', ids: [] }]);
    expect(validateRegistry(null)).toEqual([{ code: 'REGISTRY_NOT_A_LIST', ids: [] }]);
    expect(validateRegistry([])).toEqual([{ code: 'REGISTRY_EMPTY', ids: [] }]);
  });

  it('AC-FE-05 b: missing or blank id named by index; duplicate id', () => {
    const reg = registry(6);
    reg[4] = { ...reg[4], id: '  ' };
    delete reg[2]!['id'];
    expect(validateRegistry(reg)).toEqual([{ code: 'REGISTRY_MISSING_ID', ids: ['#2', '#4'] }]);
    const dup = registry(3);
    dup.push(role('R001', { name_vi: 'Khác', name_en: 'Other' }));
    dup.push(role(' R001 ', { name_vi: 'Khác 2', name_en: 'Other 2' }));
    expect(validateRegistry(dup)).toEqual([{ code: 'REGISTRY_DUPLICATE_ID', ids: ['R001'] }]);
  });

  it('AC-FE-05 c: missing or blank name_vi or name_en', () => {
    const reg = [role('V003', { name_vi: '  ' }), role('V004'), role('V005', { name_en: 7 })];
    delete reg[1]!['name_en'];
    expect(validateRegistry(reg)).toEqual([
      { code: 'REGISTRY_MISSING_NAME_VI', ids: ['V003'] },
      { code: 'REGISTRY_MISSING_NAME_EN', ids: ['V004', 'V005'] },
    ]);
  });

  it('AC-FE-05 d: a name over 32 code points after trim and NFC', () => {
    const long = 'Ạ'.repeat(33);
    expect(validateRegistry([role('V060', { name_vi: long }), role('V065', { name_en: 'x'.repeat(33) })])).toEqual([
      { code: 'REGISTRY_NAME_VI_TOO_LONG', ids: ['V060'] },
      { code: 'REGISTRY_NAME_EN_TOO_LONG', ids: ['V065'] },
    ]);
    // 32 code points padded with spaces passes: trim comes first.
    expect(validateRegistry([role('V061', { name_vi: `  ${'a'.repeat(32)}  ` })])).toEqual([]);
  });

  it('AC-FE-05 e: duplicate names within one field after trim, NFC and lower-casing', () => {
    const reg = [
      role('V010', { name_vi: 'Dân Làng' }),
      role('V011', { name_vi: ' dân làng'.normalize('NFD') }),
      role('V012', { name_en: 'Seer' }),
      role('W080', { name_en: 'SEER' }),
      // the same text across fields is allowed
      role('V013', { name_vi: 'Hunter', name_en: 'Thợ Săn' }),
      role('V014', { name_vi: 'Thợ Săn', name_en: 'Hunter' }),
    ];
    expect(validateRegistry(reg)).toEqual([
      { code: 'REGISTRY_DUPLICATE_NAME_VI', ids: ['V010', 'V011'] },
      { code: 'REGISTRY_DUPLICATE_NAME_EN', ids: ['V012', 'W080'] },
    ]);
  });

  it('AC-FE-05 f: faction not exactly one of the four', () => {
    expect(
      validateRegistry([role('W076', { faction: 'VAMPIRE' }), role('I131', { faction: 'village' }), role('N1', { faction: 'SPECIAL' })]),
    ).toEqual([{ code: 'REGISTRY_FACTION_INVALID', ids: ['W076', 'I131'] }]);
  });

  it('AC-FE-05 g: color not # plus 6 hex digits', () => {
    expect(
      validateRegistry([role('N171', { color: '#57969' }), role('N172', { color: 'D4AC67' }), role('N173', { color: '#a1B2c3' })]),
    ).toEqual([{ code: 'REGISTRY_COLOR_INVALID', ids: ['N171', 'N172'] }]);
  });

  it('AC-FE-05 h: one error per broken rule, naming every role, all in one result', () => {
    const reg: unknown[] = [role('A1', { faction: 'X', color: 'red' }), role('A2', { faction: 'Y' }), 'not an object'];
    expect(validateRegistry(reg)).toEqual([
      { code: 'REGISTRY_MISSING_ID', ids: ['#2'] },
      { code: 'REGISTRY_MISSING_NAME_VI', ids: ['#2'] },
      { code: 'REGISTRY_MISSING_NAME_EN', ids: ['#2'] },
      { code: 'REGISTRY_FACTION_INVALID', ids: ['A1', 'A2', '#2'] },
      { code: 'REGISTRY_COLOR_INVALID', ids: ['A1', '#2'] },
    ]);
  });

  it('AC-FE-05 l: the roster and names of exactly 32 code points (stored NFD) pass (TC-15)', () => {
    expect(validateRegistry(ROSTER)).toEqual([]);
    const vi32 = 'Ồ'.repeat(32).normalize('NFD'); // 64 code points in NFD, 32 in NFC
    const en32 = 'é'.repeat(32).normalize('NFD');
    expect(validateRegistry([role('X01', { name_vi: vi32, name_en: en32 }), role('X02'), role('X03')])).toEqual([]);
  });

  it('does not mutate the records it checks', () => {
    const reg = [role(' V1 ', { name_vi: ' A ' })];
    const copy = structuredClone(reg);
    validateRegistry(reg);
    expect(reg).toEqual(copy);
  });
});

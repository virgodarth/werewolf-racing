// TC-03a, TC-04, TC-14, TC-15, TC-Q04..Q09 (AC-FE-04, AC-FE-05).
// ASSUMED: roles.ts exports dealRoles(registry, count, seed) -> { roleIds: string[]; reshuffles: number }
import { describe, expect, it } from 'vitest';
import { createGame, validateRegistry } from './index';
import { dealRoles } from './roles';
import { fixtureRoles, names, roster, deal, setup, Ev } from './helpers';

const codes = (evs: Ev[]) => evs.filter((e) => e.type === 'setupRejected').flatMap((e) => e.errors.map((x: any) => `${x.code}:${x.ids.join(',')}`));
const reject = (registry: any, setupArgs: any = { names: names(8), clockSeconds: 60, seed: 1 }) => {
  const g: any = createGame(registry);
  const ev = g.confirmSetup(setupArgs);
  return { ev, g, codes: codes(ev) };
};
const withRole = (i: number, patch: any) => { const r = fixtureRoles(8); r[i] = { ...r[i], ...patch }; return r; };
const cp = (n: number, ch = 'a') => ch.repeat(n);

describe('dealRoles (AC-FE-04)', () => {
  it('TC-03a/TC-14 8 roles, 20 participants: one role each, each block of 8 once, 2 reshuffles', () => {
    const d = dealRoles(fixtureRoles(8), 20, 1);
    expect(d.roleIds).toHaveLength(20);
    for (const [a, b] of [[0, 8], [8, 16]]) expect(new Set(d.roleIds.slice(a, b)).size).toBe(8);
    expect(new Set(d.roleIds.slice(16, 20)).size).toBe(4);
    expect(d.reshuffles).toBe(2);
    expect(dealRoles(fixtureRoles(8), 16, 1).reshuffles).toBe(1);
  });
  it('TC-14 195 roles, 200 participants: one reshuffle, exactly 5 repeats', () => {
    const d = dealRoles(roster, 200, 1);
    expect(new Set(d.roleIds.slice(0, 195)).size).toBe(195);
    expect(d.reshuffles).toBe(1);
    expect(new Set(d.roleIds.slice(195)).size).toBe(5);
    expect(200 - new Set(d.roleIds).size).toBe(5);
  });
  it('TC-14 195 roles, 1..195 participants: no repeats, no reshuffle', () => {
    for (const n of [1, 2, 97, 194, 195]) { const d = dealRoles(roster, n, 1); expect(new Set(d.roleIds).size).toBe(n); expect(d.reshuffles).toBe(0); }
  });
  it('TC-14 registries of 3 and 200 roles deal 200 participants', () => {
    for (const k of [3, 200]) { const g: any = createGame(fixtureRoles(k)); setup(g, { n: 200 }); expect(deal(g)).toHaveLength(200); }
  });
});

describe('confirmSetup / validateRegistry rejections (AC-FE-05)', () => {
  const cases: [string, any, string][] = [
    ['not a list', { a: 1 }, 'REGISTRY_NOT_A_LIST:'],
    ['empty', [], 'REGISTRY_EMPTY:'],
    ['duplicate id', (() => { const r = fixtureRoles(8); r[1] = { ...r[1], id: r[0].id, name_vi: 'x', name_en: 'x' }; return r; })(), 'REGISTRY_DUPLICATE_ID:T001'],
    ['blank id (#3)', withRole(3, { id: '  ' }), 'REGISTRY_MISSING_ID:#3'],
    ['blank name_vi', withRole(2, { name_vi: '  ' }), 'REGISTRY_MISSING_NAME_VI:T003'],
    ['no name_en', (() => { const r: any = fixtureRoles(8); delete r[3].name_en; return r; })(), 'REGISTRY_MISSING_NAME_EN:T004'],
    ['33-cp name_vi', withRole(4, { name_vi: cp(33) }), 'REGISTRY_NAME_VI_TOO_LONG:T005'],
    ['33-cp name_en', withRole(4, { name_en: cp(33) }), 'REGISTRY_NAME_EN_TOO_LONG:T005'],
    ['dup name_vi after trim/NFC/case', (() => { const r = fixtureRoles(8); r[0].name_vi = 'Dân Làng'; r[1].name_vi = ' dân làng'.normalize('NFD'); return r; })(), 'REGISTRY_DUPLICATE_NAME_VI:T001,T002'],
    ['dup name_en case', (() => { const r = fixtureRoles(8); r[0].name_en = 'Seer'; r[5].name_en = 'SEER'; return r; })(), 'REGISTRY_DUPLICATE_NAME_EN:T001,T006'],
    ['faction VAMPIRE', withRole(5, { faction: 'VAMPIRE' }), 'REGISTRY_FACTION_INVALID:T006'],
    ['faction lower case', withRole(5, { faction: 'village' }), 'REGISTRY_FACTION_INVALID:T006'],
    ['color 5 digits', withRole(6, { color: '#57969' }), 'REGISTRY_COLOR_INVALID:T007'],
    ['color no #', withRole(6, { color: 'D4AC67' }), 'REGISTRY_COLOR_INVALID:T007'],
  ];
  it.each(cases)('TC-04 %s -> %s stays SETUP, validateRegistry agrees', (_n, registry, expected) => {
    const r = reject(registry);
    expect(r.codes).toContain(expected);
    expect(r.g.snapshot().state).toBe('SETUP');
    expect(validateRegistry(registry).map((x: any) => `${x.code}:${x.ids.join(',')}`)).toContain(expected);
  });
  it('TC-Q04 several broken rules: one error per rule, all in ONE setupRejected event; nothing dealt', () => {
    const r = withRole(0, { faction: 'x', color: 'y' }); r[1] = { ...r[1], faction: 'x' };
    const g: any = createGame(r); const ev = g.confirmSetup({ names: names(8), clockSeconds: 60, seed: 1 });
    expect(ev.filter((e: Ev) => e.type === 'setupRejected')).toHaveLength(1);
    const f = ev[0].errors.filter((e: any) => e.code === 'REGISTRY_FACTION_INVALID');
    expect(f).toHaveLength(1); expect(f[0].ids).toEqual(['T001', 'T002']);
    expect(ev[0].errors.some((e: any) => e.code === 'REGISTRY_COLOR_INVALID')).toBe(true);
    expect(g.snapshot().participants).toEqual([]); // ASSUMED: no participants in SETUP (see Gaps G-07)
  });
  it('TC-Q05 a non-object entry fails every field rule (A-76); non-string id counts as missing', () => {
    const r: any[] = fixtureRoles(8); r[2] = 'oops'; r[3] = { ...r[3], id: 42 };
    const c = reject(r).codes;
    expect(c).toContain('REGISTRY_MISSING_ID:#2,#3'); // ASSUMED grouping of indices in one error
  });
  it.each([[0], [201]])('TC-04 %i names -> COUNT_OUT_OF_RANGE', (n) => expect(reject(fixtureRoles(8), { names: names(n), clockSeconds: 60, seed: 1 }).codes.join()).toContain('COUNT_OUT_OF_RANGE'));
  it.each([[21], [901], [60.5], [NaN], ['60'], [undefined], [-22]])('TC-04/TC-Q06 clock %s -> CLOCK_OUT_OF_RANGE', (c) => expect(reject(fixtureRoles(8), { names: names(8), clockSeconds: c, seed: 1 }).codes.join()).toContain('CLOCK_OUT_OF_RANGE'));
  it.each([[undefined], [4294967296], [-1], [1.5], [NaN], ['1']])('TC-04/TC-Q06 seed %s -> SEED_INVALID', (s) => expect(reject(fixtureRoles(8), { names: names(8), clockSeconds: 60, seed: s }).codes.join()).toContain('SEED_INVALID'));
  it.each([[1], [200]])('TC-Q07 %i names are accepted', (n) => expect(reject(fixtureRoles(8), { names: names(n), clockSeconds: 60, seed: 1 }).ev.some((e: Ev) => e.type === 'setupRejected')).toBe(false));
  it.each([[22, 0], [900, 4294967295]])('TC-Q07 boundary clock %i seed %i accepted', (c, s) => expect(reject(fixtureRoles(8), { names: names(8), clockSeconds: c, seed: s }).ev.some((e: Ev) => e.type === 'setupRejected')).toBe(false));
});

describe('TC-15 limits and the roster pass', () => {
  const nfd = (s: string) => s.normalize('NFD');
  const x01 = [...fixtureRoles(2), { id: 'X01', name_vi: nfd('Đ'.repeat(31) + 'ế'), name_en: nfd('É'.repeat(32)), faction: 'VILLAGE', color: '#ABCDEF' }];
  it.each([['roster', roster], ['3-role 32-cp NFD', x01]])('%s: no errors, CHARACTER_REVEAL at clock 22 and 900', (_n, reg) => {
    expect(validateRegistry(reg)).toEqual([]);
    for (const clock of [22, 900]) {
      const g: any = createGame(reg); const ev = setup(g, { n: 20, clock, seed: 1 });
      expect(ev.some((e: Ev) => e.type === 'setupRejected')).toBe(false);
      expect(g.snapshot().state).toBe('CHARACTER_REVEAL');
    }
  });
  it('TC-Q08 confirmSetup outside SETUP returns []', () => {
    const g: any = createGame(roster); setup(g);
    expect(setup(g)).toEqual([]);
  });
});

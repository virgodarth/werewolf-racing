import { describe, expect, it } from 'vitest';
import { findRunners, foldName, FollowState, MAX_MATCHES, raceChange } from './find';
import arenaSource from './arena.ts?raw';
import findSource from './find.ts?raw';

const people = (names: string[]) => names.map((name, lane) => ({ lane, name, roleId: 'V001' }));
const P = people(['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi', 'Đức', 'Anh Đào']);

describe('findRunners (AC-FE-11 a)', () => {
  it('folds by trim, NFC, case and diacritics, with đ read as d', () => {
    expect(foldName('  ĐỨC ')).toBe('duc');
    expect(foldName('Thu Hà')).toBe('thu ha'); // NFD input
    expect(foldName('Anh Đào')).toBe('anh dao');
  });

  it('one prefix match gives that lane', () => {
    expect(findRunners('thu ha', P)).toEqual({ kind: 'one', lane: 0 });
    expect(findRunners('duc', P)).toEqual({ kind: 'one', lane: 4 });
    expect(findRunners(' ĐỨC ', P)).toEqual({ kind: 'one', lane: 4 });
    expect(findRunners('Thu Hà', P)).toEqual({ kind: 'one', lane: 0 });
  });

  it('several matches list the lanes, in rank order when a ranking is given', () => {
    expect(findRunners('linh', P)).toEqual({ kind: 'many', lanes: [1, 2, 3] });
    expect(findRunners('linh', P, [3, 5, 1, 0, 2, 4])).toEqual({ kind: 'many', lanes: [3, 1, 2] });
  });

  it('at most 10 lanes', () => {
    const many = people(Array.from({ length: 12 }, (_, i) => `Linh ${i}`));
    const r = findRunners('Linh', many);
    expect(r.kind === 'many' && r.lanes.length).toBe(MAX_MATCHES);
    expect(MAX_MATCHES).toBe(10);
  });

  it('prefix only, so a match inside a name does not count', () => {
    expect(findRunners('ha', P)).toEqual({ kind: 'none' });
    expect(findRunners('Zed', P)).toEqual({ kind: 'none' });
  });

  it('an empty or blank query gives none', () => {
    expect(findRunners('', P)).toEqual({ kind: 'none' });
    expect(findRunners('   ', P)).toEqual({ kind: 'none' });
  });
});

describe('find by number or name (AC-FE-10 a, Q-09, Q-10, Q-43)', () => {
  const field = people(Array.from({ length: 200 }, (_, l) => (l === 3 ? '148' : l === 9 ? 'Runner Bee' : `Người ${l}`)));

  it('a query of digits 1 to N, or "Người chạy {n}" / "Runner {n}" in either language, matches runner n (lane n - 1)', () => {
    for (const q of ['7', '007', 'Người chạy 7', 'người chạy 7', 'NGUOI CHAY 7', 'Runner 7', 'runner   7', ' Runner 7 ']) expect(findRunners(q, field), q).toEqual({ kind: 'one', lane: 6 });
    expect(findRunners('200', field)).toEqual({ kind: 'one', lane: 199 });
  });

  it('the number match comes first, then name prefix matches by rank, at most 10', () => {
    // "148" is runner 148 (lane 147) and the runner named "148" (lane 3): number first (Q-10)
    expect(findRunners('148', field)).toEqual({ kind: 'many', lanes: [147, 3] });
    const ranked = Array.from({ length: 200 }, (_, i) => 199 - i);
    const r = findRunners('1', field, ranked);
    expect(r.kind === 'many' && r.lanes[0]).toBe(0);
    expect(r.kind === 'many' && r.lanes.length).toBeLessThanOrEqual(MAX_MATCHES);
  });

  it('"201" with 200 runners, and 0, give name matches or none', () => {
    expect(findRunners('201', field)).toEqual({ kind: 'none' });
    expect(findRunners('0', field)).toEqual({ kind: 'none' });
    expect(findRunners('201', people(['201 Lan', 'An']))).toEqual({ kind: 'one', lane: 0 });
    expect(findRunners('Runner B', field)).toEqual({ kind: 'one', lane: 9 }); // a name, not a number
  });
});

describe('persistent follow (AC-FE-11; A-382: replaces the 3 s cut)', () => {
  const ready = () => true;
  const notReady = () => false;

  it('follow a: a selection moves the marks at once; the camera switches when the strip is ready', () => {
    const f = new FollowState();
    expect([f.following, f.followed(3)]).toEqual([true, 3]);
    f.select(7, 1000);
    expect([f.following, f.lane, f.followed(3), f.wantedLane]).toEqual([false, 7, 7, 7]);
    expect(f.frame(1001, ready)).toBe(7);
  });

  it('follow a: without the strip the pan starts 250 ms after the selection', () => {
    const f = new FollowState();
    f.select(7, 1000);
    expect(f.frame(1100, notReady)).toBeNull();
    expect(f.followed(3)).toBe(7); // the marks are already on the runner (A-373)
    expect(f.frame(1250, notReady)).toBe(7);
  });

  it('follow b: the runner stays followed with no end time, 30 s later included; CUT_MS is gone', () => {
    const f = new FollowState();
    f.select(7, 0);
    f.frame(1, ready);
    expect(f.frame(31_000, ready)).toBe(7);
    expect(f.frame(600_000, ready)).toBe(7);
    expect(findSource).not.toMatch(/CUT_MS/);
  });

  it('follow Q-03: a newer selection wins; the camera keeps the earlier runner until the new one is ready', () => {
    const f = new FollowState();
    f.select(7, 0);
    expect(f.frame(1, ready)).toBe(7);
    f.select(9, 100);
    expect(f.followed(3)).toBe(9);
    expect(f.frame(150, notReady)).toBe(7);
    expect(f.frame(350, notReady)).toBe(9);
  });

  it('follow c, d: Follow leader and a new race return to the leader', () => {
    const f = new FollowState();
    f.select(7, 0);
    f.frame(1, ready);
    f.followLeader();
    expect([f.following, f.frame(2, ready), f.followed(4)]).toEqual([true, null, 4]);
    f.select(5, 3);
    f.reset();
    expect([f.following, f.wantedLane, f.frame(400, ready)]).toEqual([true, null, null]);
  });
});

describe('decision 37: "Đếm lại" keeps the follow; only a new seed or a new race resets it (AC-FE-11 d, RV-FE-S4-06)', () => {
  it('the countdown back to READY with the same seed is a restart; a new seed, Race again or New race is a new race', () => {
    expect(raceChange('START_COUNTDOWN', 7, 'READY', 7)).toBe('restart');
    expect(raceChange('START_COUNTDOWN', 7, 'READY', 8)).toBe('new'); // a new seed
    expect(raceChange('FINISHED', 7, 'READY', 7)).toBe('new'); // Race again
    expect(raceChange('RACING', 7, 'SETUP', 7)).toBe('new'); // New race
    expect(raceChange('READY', 7, 'START_COUNTDOWN', 7)).toBe('none');
    expect(raceChange('READY', 7, 'READY', 7)).toBe('none');
  });
  it('the arena resets the follow only on a new race', () => {
    expect(arenaSource).toMatch(/if \(change === 'new'\) \{\s*overlay\.resetFind\(\);\s*follow\.reset\(\);/);
  });
});

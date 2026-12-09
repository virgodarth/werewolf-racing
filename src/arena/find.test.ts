import { describe, expect, it } from 'vitest';
import { FindCut, findRunners, foldName, MAX_MATCHES } from './find';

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

describe('find cut and Follow leader (AC-FE-11 b, d; AC-FE-07 e)', () => {
  const ready = () => true;
  const notReady = () => false;

  it('one match: the cut starts when the texture is ready, lasts 3,000 ms, then returns to the leader', () => {
    const f = new FindCut();
    f.find(7, 1000);
    expect(f.following).toBe(false);
    expect(f.wantedLane).toBe(7);
    expect(f.frame(1001, ready)).toBe(7);
    expect(f.frame(4001, ready)).toBe(7); // 3,000 ms from the cut's first frame
    expect(f.frame(4002, ready)).toBeNull();
    expect(f.following).toBe(true);
    expect(f.pin).toBe(7); // the pin stays until the query is cleared
  });

  it('without a texture the cut starts 250 ms after the request', () => {
    const f = new FindCut();
    f.find(7, 1000);
    expect(f.frame(1249, notReady)).toBeNull();
    expect(f.frame(1250, notReady)).toBe(7);
    expect(f.frame(4250, notReady)).toBe(7);
    expect(f.frame(4251, notReady)).toBeNull();
  });

  it('a new find during a cut restarts the 3 s with the new target', () => {
    const f = new FindCut();
    f.find(7, 0);
    f.frame(0, ready);
    f.find(9, 2000);
    expect(f.frame(2000, ready)).toBe(9);
    expect(f.frame(4999, ready)).toBe(9);
    expect(f.frame(5001, ready)).toBeNull();
  });

  it('RV-FE-09: a second find during a cut keeps the old target until the new cut starts, never the leader', () => {
    const f = new FindCut();
    f.find(7, 0);
    expect(f.frame(0, ready)).toBe(7);
    f.find(9, 1000);
    expect(f.frame(1000, notReady)).toBe(7); // waiting for 9's texture: still on 7, not the leader
    expect(f.following).toBe(false);
    expect(f.frame(1249, notReady)).toBe(7);
    expect(f.frame(1250, notReady)).toBe(9);
    expect(f.frame(4250, notReady)).toBe(9);
    expect(f.frame(4251, notReady)).toBeNull();
  });

  it('Follow leader while released returns at once; clearPin removes the pin; reset drops everything', () => {
    const f = new FindCut();
    f.find(7, 0);
    f.frame(0, ready);
    f.followLeader();
    expect(f.following).toBe(true);
    expect(f.frame(1, ready)).toBeNull();
    f.clearPin();
    expect(f.pin).toBeNull();
    f.find(3, 10);
    f.reset();
    expect([f.pin, f.wantedLane, f.following]).toEqual([null, null, true]);
  });
});

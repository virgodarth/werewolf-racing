// WI-20261224-01 AC-FE-10, NFR-162: the two random picks of a race.
import { describe, expect, it } from 'vitest';
import { themeById, withoutParts } from '../styles/themes';
import { pickLook, type Look } from './scene';

const tet = themeById('newyear')!;
const NONE: Look = { scene: null, stand: null };
/** A repeatable source for the shares, so the test never fails by chance. */
const source = (seed: number) => () => {
  seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5) >>> 0;
  return ((seed ^ (seed >>> 13)) >>> 0) / 2 ** 32;
};

describe('pickLook', () => {
  it('never repeats a scene or a stand; over 3,000 picks each has 33.3 ± 3 points and each pair 11.1 ± 2', () => {
    const draw = source(7);
    const n = new Map<string, number>();
    const add = (k: string) => n.set(k, (n.get(k) ?? 0) + 1);
    let look = NONE;
    for (let i = 0; i < 3000; i++) {
      const next = pickLook(tet, look, draw, '');
      expect(next.scene).not.toBe(look.scene);
      expect(next.stand).not.toBe(look.stand);
      look = next;
      [look.scene!.id, look.stand!.id, `${look.scene!.id}+${look.stand!.id}`].forEach(add);
    }
    expect(n.size).toBe(15);
    for (const [k, c] of n) {
      const [share, margin] = k.includes('+') ? [100 / 9, 2] : [100 / 3, 3];
      expect(Math.abs(c / 30 - share), k).toBeLessThan(margin);
    }
  });

  it('draws once for each pick, and the ends of the range stay in the list', () => {
    let calls = 0;
    pickLook(tet, NONE, () => (calls++, 0), '');
    expect(calls).toBe(2);
    expect(pickLook(tet, NONE, () => 1 - 2 ** -32, '')).toEqual({ scene: tet.scenes[2], stand: tet.stands[2] });
  });

  it('uses the platform source by default', () => {
    expect(tet.scenes).toContain(pickLook(tet, NONE, undefined, '').scene);
  });

  it('?scene= and ?stand= pin the pick, race after race; an unknown name is ignored', () => {
    const pinned = pickLook(tet, NONE, Math.random, '?scene=river&stand=dinh');
    expect([pinned.scene?.id, pinned.stand?.id]).toEqual(['river', 'dinh']);
    expect(pickLook(tet, pinned, Math.random, '?scene=river&stand=dinh')).toEqual(pinned);
    expect(tet.scenes).toContain(pickLook(tet, NONE, Math.random, '?scene=nowhere').scene);
  });

  it('gives nothing for a switch that is off, no scene outside the suite, and always the one stand of the other themes', () => {
    expect(pickLook(withoutParts(tet, '?parts=-screenBackground,-victoryStand'), NONE, Math.random, '?scene=river')).toEqual(NONE);
    for (const id of ['normal', 'christmas']) {
      const t = themeById(id)!;
      const first = pickLook(t, NONE, Math.random, '');
      expect(first).toEqual({ scene: null, stand: t.stands[0] });
      expect(pickLook(t, first, Math.random, '')).toEqual(first);
    }
  });
});

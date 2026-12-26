// WI-20261224-01 AC-FE-07 (FR-320, FR-321): the props of S1's own anchors.json at every place of the camera.
import { describe, expect, it } from 'vitest';
import anchorsJson from '../../public/art/themes/newyear/bg/s1/anchors.json';
import type { Anchors } from './layers';
import { MAX_PROPS, propBox, propsInView } from './props';
import { BAND_Y, LOW_TRACK_TOP, TRACK_END } from './scenery-draw';

const anchors = anchorsJson as unknown as Anchors;
const TILE = 2730.67;
const mod = (v: number, m: number) => ((v % m) + m) % m;
const START = -512; // the scroll at the start line
const at = (scroll: number, cut = 0) => propsInView(anchors, { x: -mod(scroll * 0.6, TILE), tileW: TILE }, { x: -mod(scroll, TILE), tileW: TILE }, scroll, cut);
/** The things on each stall, as the design counts them. */
const ON_STALL: Record<string, number> = { pair: 2, feast: 3, garden: 3 };
const FLOWERS = ['garden', 'treeMai', 'treeDao', 'mai', 'dao'];
const CAKES = ['pair', 'feast', 'garden', 'tet', 'chung'];
const inView = (scroll: number, cut = 0) => at(scroll, cut).filter((p) => p.x >= 0 && p.x <= 1280);
/** From the start line over more than three mid tiles, every 3 px. */
const sweep = (fn: (scroll: number) => void) => {
  for (let s = START; s < 15_000; s += 3) fn(s);
};

describe('the props along the course (AC-FE-07)', () => {
  it('6 to 14 on every screen, always with a flower and a cake; every kind once along the course', () => {
    const kinds = new Set<string>();
    sweep((s) => {
      const list = inView(s);
      const count = list.reduce((n, p) => n + (ON_STALL[p.kind] ?? 1), 0);
      expect(count, `scroll ${s}`).toBeGreaterThanOrEqual(6);
      expect(count, `scroll ${s}`).toBeLessThanOrEqual(MAX_PROPS);
      expect(at(s).length).toBeGreaterThanOrEqual(6);
      expect(at(s).length).toBeLessThanOrEqual(MAX_PROPS);
      expect(list.some((p) => FLOWERS.includes(p.kind)) && list.some((p) => CAKES.includes(p.kind)), `scroll ${s}`).toBe(true);
      list.forEach((p) => kinds.add(`${p.list}:${p.kind}`));
    });
    expect([...kinds].sort()).toEqual(['decor:cauDoi', 'decor:phao', 'decor:treeDao', 'decor:treeMai', 'drum:', 'nearProp:chung', 'nearProp:dao', 'nearProp:mai', 'nearProp:tet', 'stall:feast', 'stall:garden', 'stall:pair']);
  });

  it('FR-321: every picture stands behind the fence or in the near strip, never on the track', () => {
    sweep((s) => {
      for (const p of at(s)) {
        const b = propBox(p);
        if (p.list === 'nearProp') expect(b.y0 >= TRACK_END && b.y1 <= BAND_Y).toBe(true);
        else expect(b.y1).toBeLessThan(LOW_TRACK_TOP);
        expect(b.y0).toBeGreaterThan(98); // under the fireworks' sky
      }
    });
  });

  it('nothing pops: a prop comes and goes only when its picture is off screen', () => {
    let before = at(START);
    for (let s = START + 4; s < 6000; s += 4) {
      const now = at(s);
      const lost = before.filter((b) => !now.some((n) => n.list === b.list && n.kind === b.kind && Math.abs(n.x - b.x) <= 4.01));
      for (const p of lost) expect(propBox(p).x1, `${p.kind} at ${s}`).toBeLessThanOrEqual(4.01);
      before = now;
    }
  });

  it('the drum stands once, right of the start arch, in place of the stall there', () => {
    const drum = at(START).filter((p) => p.list === 'drum');
    expect(drum).toHaveLength(1);
    expect(Math.abs(drum[0]!.x - 690)).toBeLessThan(1.5);
    expect(at(START).some((p) => p.list === 'stall' && Math.abs(p.x - drum[0]!.x) < 120)).toBe(false);
    const seen = new Set<number>();
    sweep((s) => at(s).filter((p) => p.list === 'drum').forEach((p) => seen.add(Math.round(p.x + s * 0.6))));
    expect(seen.size).toBeLessThanOrEqual(2); // one place on the course, give or take rounding
    sweep((s) => s > 2000 && expect(at(s).some((p) => p.list === 'drum')).toBe(false));
  });

  it('each slot names its cell; an anchors.json with no slots draws nothing', () => {
    expect(new Set(at(START).concat(at(3000), at(6000)).filter((p) => p.list === 'nearProp').map((p) => `${p.kind}${p.frame}`))).toEqual(new Set(['tet0', 'chung1', 'mai2', 'dao3']));
    expect(propsInView({}, { x: 0, tileW: TILE }, { x: 0, tileW: TILE }, 0, 0)).toEqual([]);
  });

  it('§4a: cut step 1 leaves at most 6, still with a flower and a cake; step 7 none', () => {
    sweep((s) => {
      const list = inView(s, 1);
      expect(list.length).toBeLessThanOrEqual(6);
      expect(list.some((p) => FLOWERS.includes(p.kind)) && list.some((p) => CAKES.includes(p.kind))).toBe(true);
    });
    expect(at(0, 7)).toEqual([]);
  });
});

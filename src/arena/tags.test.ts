import { describe, expect, it } from 'vitest';
import { layoutTags, TAG_CAP, TAG_MAX, TAG_POINTER, tagText, type TagFigure } from './tags';
import tagsSource from './tags.ts?raw';

const AREA = { x0: 0, y0: 48, x1: 1280, y1: 656 };
const size = { w: 80, h: 20 };
const fig = (lane: number, x: number, baseline: number, h = 52): TagFigure => ({ lane, box: { x0: x - 12, y0: baseline - h, x1: x + 12, y1: baseline } });

describe('name tags (AC-FE-10, A-145, A-146, A-173)', () => {
  it('AC-FE-10 b: at most 18 code points of the NFC name, trailing spaces trimmed, then "…"', () => {
    expect(TAG_MAX).toBe(18);
    expect(tagText('Lan')).toBe('Lan');
    expect(tagText('A'.repeat(18))).toBe('A'.repeat(18));
    expect(tagText('A'.repeat(19))).toBe(`${'A'.repeat(18)}…`);
    expect(tagText('Nguyễn Thị Minh   Khai Dài')).toBe('Nguyễn Thị Minh…');
    const nfd = 'Ồ'.normalize('NFD').repeat(20);
    expect(tagText(nfd)).toBe(`${'Ồ'.repeat(18)}…`);
    expect(Array.from(tagText('🐺'.repeat(30)))).toHaveLength(19);
  });

  it('AC-FE-10 c: behind the figure at 55% of its height; above the head when there is no room; never ahead', () => {
    const [t] = layoutTags({ figures: [fig(3, 400, 300)], order: [3], leader: 3, followed: null, size: () => size, area: AREA });
    expect(t!.x + size.w).toBeLessThanOrEqual(400 - 12);
    expect(t!.y + size.h / 2).toBeCloseTo(300 - 52 * 0.55, 6);
    // at the left edge there is no room behind: the tag goes above the head, still not ahead of the figure's front
    const [edge] = layoutTags({ figures: [fig(3, 30, 300)], order: [3], leader: 3, followed: null, size: () => size, area: AREA });
    expect(edge!.y + size.h).toBeLessThanOrEqual(300 - 52);
    expect(edge!.x).toBeGreaterThanOrEqual(AREA.x0);
    expect(edge!.x + size.w / 2).toBeLessThanOrEqual(30 + 12);
  });

  it('RV-FE-S3-01: no shown tag sits under the ranked list; the leader and followed tags move behind it, plain tags hide', () => {
    const board = { x0: 1053, y0: 56, x1: 1269, y1: 290 };
    const hits = (t: { x: number; y: number; w: number; h: number }) => t.x < board.x1 && board.x0 < t.x + t.w && t.y < board.y1 && board.y0 < t.y + t.h;
    const tags = layoutTags({
      figures: [fig(0, 1240, 260), fig(1, 900, 400), fig(2, 1150, 250)],
      order: [0, 2, 1],
      leader: 0,
      followed: 1,
      size: () => size,
      area: AREA,
      avoid: [board],
    });
    const leader = tags.find((t) => t.lane === 0)!;
    expect(leader.hidden).toBe(false);
    expect(hits(leader)).toBe(false);
    expect(leader.x + size.w).toBeLessThanOrEqual(1240 - 12); // still behind its figure
    expect(tags.find((t) => t.lane === 2)!.hidden).toBe(true);
    for (const t of tags.filter((x) => !x.hidden)) expect(hits(t)).toBe(false);
  });

  it('RV-FE2-04: a leader tag moved out from under the list never lands on the followed runner\'s tag', () => {
    const board = { x0: 1053, y0: 56, x1: 1269, y1: 290 };
    const tags = layoutTags({ figures: [fig(1, 1060, 260), fig(0, 1240, 260)], order: [0, 1], leader: 0, followed: 1, size: () => ({ w: 100, h: 20 }), area: AREA, avoid: [board] });
    const [a, b] = tags.filter((t) => !t.hidden);
    expect(tags.every((t) => !t.hidden)).toBe(true);
    expect(a!.x < b!.x + b!.w && b!.x < a!.x + a!.w && a!.y < b!.y + b!.h && b!.y < a!.y + a!.h).toBe(false);
    for (const t of [a!, b!]) expect(t.x < board.x1 && board.x0 < t.x + t.w && t.y < board.y1 && board.y0 < t.y + t.h).toBe(false);
  });

  it('AC-FE-10 c: tags stay inside the race area', () => {
    const [t] = layoutTags({ figures: [fig(0, 30, 70)], order: [0], leader: 0, followed: null, size: () => size, area: AREA });
    expect(t!.y).toBeGreaterThanOrEqual(AREA.y0);
    expect(t!.x).toBeGreaterThanOrEqual(AREA.x0);
  });

  it('AC-FE-10 d: walked followed, leader, then by rank; an overlapping tag hides; the leader and followed never hide and stack', () => {
    // three figures side by side in one row: their tags would overlap
    const figures = [fig(1, 500, 300), fig(2, 510, 300), fig(3, 520, 300)];
    const tags = layoutTags({ figures, order: [3, 2, 1], leader: 3, followed: 1, size: () => size, area: AREA });
    const by = (l: number) => tags.find((t) => t.lane === l)!;
    expect(by(1).hidden).toBe(false);
    expect(by(3).hidden).toBe(false);
    expect(by(2).hidden).toBe(true);
    // the leader's tag stacks directly above the followed runner's
    expect(by(3).y + size.h).toBeLessThanOrEqual(by(1).y);
    expect(by(3).x).toBe(by(1).x);
  });

  it('AC-FE-10 d: tags that do not overlap all show', () => {
    const figures = [fig(1, 200, 300), fig(2, 600, 300), fig(3, 1000, 300)];
    expect(layoutTags({ figures, order: [3, 2, 1], leader: 3, followed: null, size: () => size, area: AREA }).every((t) => !t.hidden)).toBe(true);
  });

  it('AC-FE-10 e, f: kinds mark the leader and the followed runner; no rank number reaches a tag', () => {
    const tags = layoutTags({ figures: [fig(1, 200, 300), fig(2, 600, 300)], order: [2, 1], leader: 2, followed: 1, size: () => size, area: AREA });
    expect(tags.find((t) => t.lane === 2)!.kind).toBe('leader');
    expect(tags.find((t) => t.lane === 1)!.kind).toBe('followed');
    expect(tagsSource).not.toMatch(/rank\s*\+\s*1|`#\$\{/);
  });

  it('AC-FE-10 (amended, row 36): up to 50 tags, by rank after the followed runner and the leader; nothing past the 50th', () => {
    expect(TAG_CAP).toBe(50);
    const figures = Array.from({ length: 80 }, (_, l) => fig(l, 200 + (l % 10) * 100, 100 + Math.floor(l / 10) * 70));
    const order = figures.map((f) => f.lane);
    const tags = layoutTags({ figures, order, leader: 70, followed: 75, size: () => ({ w: 40, h: 14 }), area: AREA });
    expect(tags).toHaveLength(50);
    expect(tags[0]!.lane).toBe(75);
    expect(tags[1]!.lane).toBe(70);
    expect(tags.slice(2).map((t) => t.lane)).toEqual(order.filter((l) => l !== 70 && l !== 75).slice(0, 48));
  });

  it('AC-FE-10 (amended, row 36): a crowded plain tag first shrinks to the small size (12 px at 1080p), then hides; never a collision', () => {
    const big = { w: 80, h: 20 };
    const small = { w: 50, h: 15 };
    const sizeOf = (_l: number, sm: boolean) => (sm ? small : big);
    // two figures one above the other: the second's full tag would hit the first's; the small one fits under it
    const figures = [fig(1, 400, 300), fig(2, 400, 318)];
    const tags = layoutTags({ figures, order: [1, 2], leader: 1, followed: null, size: sizeOf, area: AREA });
    expect(tags[0]).toMatchObject({ lane: 1, small: false, hidden: false });
    expect(tags[1]).toMatchObject({ lane: 2, small: true, hidden: false });
    expect(tags[1]!.h).toBe(15);
    // a third right on top of the second: neither size fits, so it hides
    const three = layoutTags({ figures: [...figures, fig(3, 400, 319)], order: [1, 2, 3], leader: 1, followed: null, size: sizeOf, area: AREA });
    expect(three[2]).toMatchObject({ lane: 3, hidden: true });
    const shown = three.filter((t) => !t.hidden);
    for (let i = 0; i < shown.length; i++)
      for (let j = i + 1; j < shown.length; j++) {
        const a = shown[i]!;
        const b = shown[j]!;
        expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false);
      }
  });
});

describe('marks: runner number, key tags, icons and pointer (AC-FE-08)', () => {
  const two = [fig(1, 200, 300), fig(2, 600, 300)];

  it('marks b, c, d: kinds leader, followed and both; the followed runner leading is one combined tag', () => {
    const tags = layoutTags({ figures: two, order: [2, 1], leader: 2, followed: 1, size: () => size, area: AREA });
    expect(tags.find((t) => t.lane === 2)!.kind).toBe('leader');
    expect(tags.find((t) => t.lane === 1)!.kind).toBe('followed');
    const both = layoutTags({ figures: two, order: [2, 1], leader: 2, followed: 2, size: () => size, area: AREA });
    expect(both.filter((t) => t.lane === 2)).toHaveLength(1);
    expect(both.find((t) => t.lane === 2)!.kind).toBe('both');
    expect(both.find((t) => t.lane === 1)!.kind).toBe('plain');
  });

  it('marks: no leader before GO, so no crown tag on the start line (Q-08)', () => {
    const tags = layoutTags({ figures: two, order: [1, 2], leader: null, followed: null, size: () => size, area: AREA });
    expect(tags.every((t) => t.kind === 'plain' && t.pointer === null)).toBe(true);
  });

  it('marks e: the pointer counts inside a key tag\'s box: 8 px (1080p) wider behind the figure, taller above the head', () => {
    expect(TAG_POINTER).toBeCloseTo(16 / 3, 6);
    const [behind] = layoutTags({ figures: [fig(1, 400, 300)], order: [1], leader: null, followed: 1, size: () => size, area: AREA });
    expect(behind).toMatchObject({ pointer: 'right', w: size.w + TAG_POINTER, h: size.h });
    expect(behind!.x + behind!.w).toBeLessThanOrEqual(400 - 12); // the pointer's tip stays behind the figure
    // at the left edge: above the head, the pointer at the bottom still points down at the figure
    const [above] = layoutTags({ figures: [fig(1, 30, 300)], order: [1], leader: null, followed: 1, size: () => size, area: AREA });
    expect(above).toMatchObject({ pointer: 'down', w: size.w, h: size.h + TAG_POINTER });
    expect(above!.y + above!.h).toBeLessThanOrEqual(300 - 52);
    expect(above!.x + above!.w).toBeGreaterThan(30 - 12); // over the figure, so the pointer lands on it
    // plain tags carry no pointer
    const plain = layoutTags({ figures: two, order: [1, 2], leader: 2, followed: null, size: () => size, area: AREA });
    expect(plain.find((t) => t.lane === 1)!.pointer).toBeNull();
  });

  it('marks e: crowded, at most 50 tags; the two key tags never hide and never overlap another shown tag', () => {
    const figures = Array.from({ length: 120 }, (_, l) => fig(l, 300 + (l % 12) * 22, 200 + Math.floor(l / 12) * 30));
    const order = figures.map((f) => f.lane);
    const tags = layoutTags({ figures, order, leader: 60, followed: 61, size: (_l, sm) => (sm ? { w: 50, h: 15 } : { w: 90, h: 20 }), area: AREA });
    expect(tags.length).toBeLessThanOrEqual(TAG_CAP);
    expect(tags.find((t) => t.lane === 60)!.hidden).toBe(false);
    expect(tags.find((t) => t.lane === 61)!.hidden).toBe(false);
    const shown = tags.filter((t) => !t.hidden);
    const plainShown = shown.filter((t) => t.kind === 'plain');
    for (const k of shown.filter((t) => t.kind !== 'plain'))
      for (const p of plainShown) expect(k.x < p.x + p.w && p.x < k.x + k.w && k.y < p.y + p.h && p.y < k.y + k.h).toBe(false);
  });
});

// WI-20261223-02 T-FE-51 (AC-FE-57, FR-301, run-ledger tag ruling): the New Year tag rule: nudge, hide, 500 ms holds.
import { describe, expect, it } from 'vitest';
import type { Box } from './draw';
import { layoutTags, TAG_HOLD_MS, TAG_NUDGE, TagRule, type PlacedTag, type TagInput } from './tags';
import arenaSource from './arena.ts?raw';

const AREA: Box = { x0: 0, y0: 48, x1: 1280, y1: 656 };
const W = 80;
const H = 18;
const SMALL_H = 15;
/** A figure whose full tag's top left is at (x, y). */
const fig = (lane: number, x: number, y: number) => {
  const h = 100;
  const y1 = y + H / 2 + h * 0.55;
  return { lane, box: { x0: x + W + 4, y0: y1 - h, x1: x + W + 44, y1 } };
};
const lay = (figures: TagInput['figures'], rule: TagRule | undefined, over: Partial<TagInput> = {}) =>
  layoutTags({ figures, order: figures.map((f) => f.lane), leader: null, followed: null, size: (_l, small) => (small ? { w: W, h: SMALL_H } : { w: W, h: H }), area: AREA, rule, ...over });
const boxOf = (t: PlacedTag): Box => ({ x0: t.x, y0: t.y, x1: t.x + t.w, y1: t.y + t.h });
const meet = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const of = (tags: PlacedTag[], lane: number) => tags.find((t) => t.lane === lane)!;

describe('the New Year tag rule (AC-FE-57)', () => {
  it('AC-FE-57: 12 px at 1080p and 500 ms; only a theme with ornaments passes the rule', () => {
    expect(TAG_NUDGE).toBe(8);
    expect(TAG_HOLD_MS).toBe(500);
    expect(arenaSource).toContain('rule: theme.ornament ? overlay.tagRule(now) : undefined');
  });

  it('AC-FE-57: a small overlap is nudged clear, up or down, by at most 8 stage px; without the rule the tag hides', () => {
    for (const dy of [12, -12]) {
      const figs = [fig(0, 300, 300), fig(1, 300, 300 + dy)];
      expect(of(lay(figs, undefined), 1).hidden).toBe(true);
      const tags = lay(figs, new TagRule().frame(0));
      const a = of(tags, 0);
      const b = of(tags, 1);
      expect([a.hidden, b.hidden]).toEqual([false, false]);
      expect(meet(boxOf(a), boxOf(b))).toBe(false);
      const plain = of(lay([figs[1]!], undefined, { size: () => ({ w: W, h: SMALL_H }) }), 1);
      expect(Math.sign(b.y - plain.y)).toBe(Math.sign(dy));
      expect(Math.abs(b.y - plain.y)).toBeLessThanOrEqual(TAG_NUDGE + 0.5); // whole px: the spot is rounded
    }
  });

  it('AC-FE-57: a larger overlap hides at once; the hidden tag shows again only after 500 ms clear, and an overlap starts the wait again', () => {
    const rule = new TagRule();
    const packed = [fig(0, 300, 300), fig(1, 300, 301)];
    const apart = [fig(0, 300, 300), fig(1, 300, 400)];
    const hidden = (figs: typeof packed, now: number) => of(lay(figs, rule.frame(now)), 1).hidden;
    expect(hidden(packed, 0)).toBe(true);
    expect(hidden(apart, 100)).toBe(true);
    expect(hidden(apart, 599)).toBe(true);
    expect(hidden(packed, 600)).toBe(true);
    expect(hidden(apart, 700)).toBe(true);
    expect(hidden(apart, 1199)).toBe(true);
    expect(hidden(apart, 1200)).toBe(false);
    rule.reset();
    expect(hidden(packed, 1300)).toBe(true);
    rule.reset(); // a new race holds nothing
    expect(hidden(apart, 1301)).toBe(false);
  });

  it('AC-FE-57: a nudge holds 500 ms after the overlap is gone; if holding it would overlap, the tag hides at once', () => {
    const near = [fig(0, 300, 300), fig(1, 300, 312)];
    const alone = [fig(0, 600, 300), fig(1, 300, 312)];
    const rule = new TagRule();
    lay(near, rule.frame(0));
    const held = of(lay(alone, rule.frame(499)), 1);
    const rest = of(lay(alone, new TagRule().frame(0)), 1);
    expect(held.y).toBeGreaterThan(rest.y);
    expect(of(lay(alone, rule.frame(500)), 1).y).toBe(rest.y);
    const again = new TagRule();
    lay(near, again.frame(0));
    // another higher-ranked tag now sits on the nudged spot: hidden at once, inside the 500 ms
    const three = [fig(2, 300, 318), ...near];
    expect(of(lay(three, again.frame(16)), 1).hidden).toBe(true);
  });

  it('AC-FE-57: the leader and the followed runner never hide, and no two visible tags overlap over 600 random frames', () => {
    const rule = new TagRule();
    // a fixed linear congruential sequence: 30 lanes drifting through a pack
    let s = 7;
    const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
    const at = Array.from({ length: 30 }, (_, l) => ({ lane: l, x: 200 + rnd() * 300, y: 200 + (l % 16) * 20 + rnd() * 3, v: rnd() - 0.5 }));
    const last = new Map<number, { dy: number; since: number }>();
    let nudges = 0;
    for (let i = 0; i < 600; i++) {
      for (const a of at) a.x += a.v * 2;
      const tags = lay(at.map((a) => fig(a.lane, a.x, a.y)), rule.frame(i * 16), { leader: 3, followed: 9 });
      for (const l of [3, 9]) expect(of(tags, l).hidden, `lane ${l} frame ${i}`).toBe(false);
      const shown = tags.filter((t) => !t.hidden);
      for (let a = 0; a < shown.length; a++) {
        for (let b = a + 1; b < shown.length; b++) {
          if (shown[a]!.kind !== 'plain' && shown[b]!.kind !== 'plain') continue;
          // as the overlay draws them, at whole stage px
          const px = (t: PlacedTag) => boxOf({ ...t, x: Math.round(t.x), y: Math.round(t.y) });
          expect(meet(px(shown[a]!), px(shown[b]!)), `frame ${i}: ${shown[a]!.lane} and ${shown[b]!.lane}`).toBe(false);
        }
      }
      for (const t of tags.filter((t) => t.kind === 'plain')) {
        const dy = t.nudge!;
        const was = last.get(t.lane);
        if (was && was.dy !== 0 && dy !== was.dy && !t.hidden) expect(i * 16 - was.since, `lane ${t.lane}: a nudge lasted`).toBeGreaterThanOrEqual(TAG_HOLD_MS);
        if (dy !== (was?.dy ?? 0)) last.set(t.lane, { dy, since: i * 16 });
        if (dy !== 0) nudges++;
        expect(Math.abs(dy)).toBeLessThanOrEqual(TAG_NUDGE);
      }
    }
    expect(nudges).toBeGreaterThan(20);
  });
});

import { describe, expect, it } from 'vitest';
import { baselineY, candidates, figureBox, MAX_DRAWN, overlapShare, pickDrawn, rowOf, SCALE_CELL, SCALE_FOLLOWED, scaleOf } from './draw';
import drawSource from './draw.ts?raw';

const H = 720; // the arena's stage height; 1080p values scale by 720 / 1080

describe('track rows, scale and the draw rule (AC-FE-09, A-169, A-170, A-186)', () => {
  it('AC-FE-09 a: row = lane mod 10, row 0 on top, baselines 232 + 82 r px at 1080p scaled with the stage', () => {
    expect([0, 1, 9, 10, 19, 199].map(rowOf)).toEqual([0, 1, 9, 0, 9, 9]);
    expect(baselineY(0, 1080)).toBe(232);
    expect(baselineY(9, 1080)).toBe(970);
    expect(baselineY(3, H)).toBeCloseTo(((232 + 82 * 3) * 720) / 1080, 9);
    for (let r = 1; r < 10; r++) expect(baselineY(r, H)).toBeGreaterThan(baselineY(r - 1, H));
  });

  it('AC-FE-09 b: cells at 0.5x, the followed runner at 1.0x', () => {
    expect(SCALE_CELL).toBe(0.5);
    expect(SCALE_FOLLOWED).toBe(1);
    expect(scaleOf(4, 4)).toBe(1); // a found runner
    expect(scaleOf(5, 4)).toBe(0.5);
    expect(scaleOf(5, null)).toBe(0.5);
  });

  it('AC-FE-09 b (amended 2026-12-11, handoff row 33): the leader-followed runner stays 0.5x; only a found runner is 1.0x', () => {
    const box = (lane: number, scale: number) => figureBox(100 * lane, baselineY(rowOf(lane), H), scale);
    const lead = pickDrawn({ candidates: [3, 1, 2], leader: 3, followed: 3, zoomed: null, box, skipped: new Set() });
    expect(lead.drawn.every((d) => d.scale === 0.5)).toBe(true);
    const found = pickDrawn({ candidates: [3, 1, 2], leader: 3, followed: 3, zoomed: 3, box, skipped: new Set() });
    expect(found.drawn.find((d) => d.lane === 3)!.scale).toBe(1); // a found runner that becomes the leader stays 1.0x
    const other = pickDrawn({ candidates: [3, 1, 2], leader: 3, followed: 1, zoomed: 1, box, skipped: new Set() });
    expect(other.drawn.find((d) => d.lane === 1)!.scale).toBe(1);
    expect(other.drawn.find((d) => d.lane === 3)!.scale).toBe(0.5);
  });

  it('AC-FE-09 c: candidates are the top 10; a followed runner outside them replaces the 10th', () => {
    const ranked = Array.from({ length: 30 }, (_, i) => 29 - i);
    expect(candidates('RACING', ranked, null)).toEqual(ranked.slice(0, 10));
    expect(candidates('RACING', ranked, 25)).toEqual(ranked.slice(0, 10)); // 25 is ranked 5th
    const c = candidates('RACING', ranked, 3);
    expect(c).toHaveLength(10);
    expect(c.slice(0, 9)).toEqual(ranked.slice(0, 9));
    expect(c[9]).toBe(3);
  });

  it('AC-FE-09 d: in READY and START_COUNTDOWN the candidates are lanes 0 to 9', () => {
    const ranked = Array.from({ length: 30 }, (_, i) => 29 - i);
    expect(candidates('READY', ranked, null)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(candidates('START_COUNTDOWN', ranked, null)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(candidates('READY', [1, 0, 2], null)).toEqual([0, 1, 2]);
    expect(candidates('READY', ranked, 20)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 20]); // a find on the start line (A-201)
  });

  it('overlap is the intersection over the smaller box', () => {
    const a = { x0: 0, y0: 0, x1: 10, y1: 10 };
    expect(overlapShare(a, { x0: 5, y0: 0, x1: 15, y1: 10 })).toBeCloseTo(0.5, 9);
    expect(overlapShare(a, { x0: 2, y0: 2, x1: 4, y1: 4 })).toBe(1);
    expect(overlapShare(a, { x0: 10, y0: 0, x1: 20, y1: 10 })).toBe(0);
  });

  it('figure boxes stand on their row baseline and grow with scale', () => {
    const small = figureBox(100, baselineY(2, H), SCALE_CELL);
    const big = figureBox(100, baselineY(2, H), SCALE_FOLLOWED);
    expect(small.y1).toBeCloseTo(baselineY(2, H), 9);
    expect(big.x1 - big.x0).toBeCloseTo(2 * (small.x1 - small.x0), 9);
  });

  it('AC-FE-09 c: the followed runner and the leader always draw; a figure covering a drawn box by more than 20% is skipped', () => {
    // lanes 0 and 10 share row 0; 10 sits right on top of 0
    const x: Record<number, number> = { 0: 400, 10: 402, 1: 400, 2: 600 };
    const box = (lane: number, scale: number) => figureBox(x[lane] as number, baselineY(rowOf(lane), H), scale);
    const r = pickDrawn({ candidates: [10, 0, 1, 2], leader: 10, followed: 0, box, skipped: new Set() });
    expect(r.drawn.map((d) => d.lane).sort((a, b) => a - b)).toEqual([0, 1, 2, 10]); // the leader and followed overlap, both drawn
    const r2 = pickDrawn({ candidates: [5, 10, 0, 2], leader: 5, followed: 5, box: (l, s) => (l === 5 ? figureBox(402, baselineY(0, H), s) : box(l, s)), skipped: new Set() });
    expect(r2.drawn.map((d) => d.lane)).not.toContain(10);
    expect(r2.drawn.map((d) => d.lane)).not.toContain(0);
    expect(r2.skipped.has(10)).toBe(true);
  });

  it('AC-FE-09 c: a skipped figure returns only below 15% (hysteresis)', () => {
    const at = (gap: number) => (lane: number, scale: number) => figureBox(lane === 0 ? 400 : 400 + gap, baselineY(0, H), scale);
    const w = figureBox(0, 0, SCALE_CELL).x1 - figureBox(0, 0, SCALE_CELL).x0;
    const gapFor = (share: number) => w * (1 - share);
    // 18% overlap: drawn when it was not skipped, still skipped when it was
    expect(pickDrawn({ candidates: [0, 10], leader: 0, followed: null, box: at(gapFor(0.18)), skipped: new Set() }).drawn).toHaveLength(2);
    expect(pickDrawn({ candidates: [0, 10], leader: 0, followed: null, box: at(gapFor(0.18)), skipped: new Set([10]) }).drawn).toHaveLength(1);
    expect(pickDrawn({ candidates: [0, 10], leader: 0, followed: null, box: at(gapFor(0.1)), skipped: new Set([10]) }).drawn).toHaveLength(2);
  });

  it('AC-FE-09 c: never more than 10, and back rows are drawn first', () => {
    const lanes = Array.from({ length: 14 }, (_, i) => i);
    const box = (lane: number, scale: number) => figureBox(60 * lane, baselineY(rowOf(lane), H), scale);
    const r = pickDrawn({ candidates: lanes, leader: 13, followed: 13, zoomed: 13, box, skipped: new Set() });
    expect(r.drawn.length).toBeLessThanOrEqual(MAX_DRAWN);
    const rows = r.drawn.map((d) => d.row);
    expect([...rows].sort((a, b) => a - b)).toEqual(rows);
    expect(r.drawn.find((d) => d.lane === 13)?.scale).toBe(1);
  });

  it('AC-FE-09 e: draw.ts reads no role or name and writes nothing to the engine', () => {
    const code = drawSource.replace(/\/\/[^\n]*/g, '');
    expect(code).not.toMatch(/\brole(Id)?\b|\bname\b|participants/);
    expect(drawSource).not.toMatch(/\.(advance|confirmSetup|startRace|stopRace|skipToResults|restart|newRace)\(/);
  });
});

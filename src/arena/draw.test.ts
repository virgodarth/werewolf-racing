import { describe, expect, it } from 'vitest';
import { baselineY, candidates, figureBox, inView, overlapShare, pickDrawn, ROWS, rowOf, SCALE_CELL, SCALE_FOLLOWED, scaleOf } from './draw';
import drawSource from './draw.ts?raw';

const H = 720; // the arena's stage height; 1080p values scale by 720 / 1080
const AREA = { x0: 0, y0: 48, x1: 1280, y1: 656 };

describe('track rows, scale and the draw rule (AC-FE-09, A-169, A-170, A-186)', () => {
  it('AC-FE-09 a (amended 2026-12-11, handoff row 34): row = lane mod 5, row 0 on top, baselines 380 + 125 r px at 1080p scaled with the stage', () => {
    expect(ROWS).toBe(5);
    expect([0, 1, 4, 5, 9, 199].map(rowOf)).toEqual([0, 1, 4, 0, 4, 4]);
    expect(baselineY(0, 1080)).toBe(380);
    expect(baselineY(4, 1080)).toBe(880);
    expect(baselineY(3, H)).toBeCloseTo(((380 + 125 * 3) * 720) / 1080, 9);
    for (let r = 1; r < ROWS; r++) expect(baselineY(r, H)).toBeGreaterThan(baselineY(r - 1, H));
    // landscape above and below the rows, inside the race area (72 to 984 at 1080p)
    expect(baselineY(0, 1080) - 156).toBeGreaterThan(72 + 100); // a 1.0x figure on row 0 leaves sky and hills above it
    expect(984 - baselineY(4, 1080)).toBeGreaterThanOrEqual(100);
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
    const lead = pickDrawn({ lanes: [3, 1, 2], leader: 3, followed: 3, zoomed: null, box });
    expect(lead.every((d) => d.scale === 0.5)).toBe(true);
    const found = pickDrawn({ lanes: [3, 1, 2], leader: 3, followed: 3, zoomed: 3, box });
    expect(found.find((d) => d.lane === 3)!.scale).toBe(1); // a found runner that becomes the leader stays 1.0x
    const other = pickDrawn({ lanes: [3, 1, 2], leader: 3, followed: 1, zoomed: 1, box });
    expect(other.find((d) => d.lane === 1)!.scale).toBe(1);
    expect(other.find((d) => d.lane === 3)!.scale).toBe(0.5);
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

  it('AC-FE-09 c (amended, row 34): every runner whose box is inside the camera window is drawn, overlapping or not', () => {
    const x: Record<number, number> = { 0: 400, 5: 402, 1: 400, 2: 600, 3: -200, 4: 1500 };
    const box = (lane: number, scale: number) => figureBox(x[lane] as number, baselineY(rowOf(lane), H), scale);
    const lanes = inView([0, 1, 2, 3, 4, 5], (l) => box(l, scaleOf(l, null)), AREA);
    expect(lanes.sort((p, q) => p - q)).toEqual([0, 1, 2, 5]); // 3 and 4 are outside the window
    const r = pickDrawn({ lanes, leader: 2, followed: 2, zoomed: null, box });
    expect(r.map((d) => d.lane).sort((p, q) => p - q)).toEqual([0, 1, 2, 5]); // 5 sits on top of 0 and is still drawn
  });

  it('AC-FE-09 c (amended, row 34): 200 runners in view are all drawn, back rows first; the leader and the followed runner last in their row', () => {
    const lanes = Array.from({ length: 200 }, (_, i) => i);
    const box = (lane: number, scale: number) => figureBox(500 + (lane % 7), baselineY(rowOf(lane), H), scale);
    const r = pickDrawn({ lanes, leader: 13, followed: 40, zoomed: 40, box });
    expect(r).toHaveLength(200);
    const rows = r.map((d) => d.row);
    expect([...rows].sort((p, q) => p - q)).toEqual(rows);
    expect(r.find((d) => d.lane === 40)?.scale).toBe(1);
    const row3 = r.filter((d) => d.row === 3);
    expect(row3[row3.length - 1]!.lane).toBe(13); // the leader paints over its row
    const row0 = r.filter((d) => d.row === 0);
    expect(row0[row0.length - 1]!.lane).toBe(40);
    // stable within a row: by lane, so a rank swap never flips who paints over whom
    expect(row0.slice(0, -1).map((d) => d.lane)).toEqual(row0.slice(0, -1).map((d) => d.lane).sort((p, q) => p - q));
  });

  it('AC-FE-09 c: the leader and the followed runner are drawn even when their box leaves the window', () => {
    const box = (lane: number, scale: number) => figureBox(lane === 7 ? 2000 : 100, baselineY(rowOf(lane), H), scale);
    const lanes = inView([1, 7], (l) => box(l, 0.5), AREA);
    expect(lanes).toEqual([1]);
    expect(pickDrawn({ lanes, leader: 7, followed: 7, zoomed: null, box }).map((d) => d.lane).sort()).toEqual([1, 7]);
  });

  it('AC-FE-09 e: draw.ts reads no role or name and writes nothing to the engine', () => {
    const code = drawSource.replace(/\/\/[^\n]*/g, '');
    expect(code).not.toMatch(/\brole(Id)?\b|\bname\b|participants/);
    expect(drawSource).not.toMatch(/\.(advance|confirmSetup|startRace|stopRace|skipToResults|restart|newRace)\(/);
  });
});

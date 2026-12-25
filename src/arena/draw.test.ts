import { describe, expect, it } from 'vitest';
import { baselineY, candidates, rankOrder, coverSpread, depthIndex, figureBox, footY, inView, isLoweredTrack, laneOffset, mostCovered, overlapShare, pickDrawn, ROWS, rowOf, SCALE_CELL, SCALE_FOLLOWED, scaleOf, setLoweredTrack } from './draw';
import drawSource from './draw.ts?raw';
import { FENCE_TOP, MARKERS_TOP, ROW_PITCH, SKY_END, TRACK_END, TRACK_TOP } from './scenery-draw';
import sceneryDrawSource from './scenery-draw.ts?raw';
import { SCENERY_PX } from './scenery';

const H = 720; // the arena's stage height; 1080p values scale by 720 / 1080
const AREA = { x0: 0, y0: 48, x1: 1280, y1: 656 };

describe('track rows, scale and the draw rule (AC-FE-09, A-169, A-170, A-186)', () => {
  it('centres solo runners and staggers only shared rows', () => {
    for (let count = 1; count <= 9; count++) {
      for (let lane = 0; lane < Math.min(count, ROWS); lane++) {
        const offset = count > lane + ROWS ? laneOffset(lane) : 0;
        expect(footY(lane, 1080, count)).toBe(baselineY(lane, 1080) + offset);
      }
    }
  });

  it('RV-FE-S2-01: every lane by rank: the top 10, then the rest by position, ties by lane', () => {
    const positions = new Array(25).fill(0.1);
    for (let l = 0; l < 10; l++) positions[l] = 0.9 - l * 0.01;
    positions[20] = 0.3;
    positions[21] = 0.45;
    positions[22] = 0.4;
    positions[23] = 0.4;
    const top10 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const r = rankOrder(top10, positions);
    expect(r.slice(0, 13)).toEqual([...top10, 21, 22, 23]);
    expect(r[13]).toBe(20);
    expect(r).toHaveLength(25);
    expect(new Set(r).size).toBe(25);
  });


  it('AC-FE-09 a (amended by WI-20261211-01 AC-FE-18 a, design O1): row = lane mod 5, row 0 on top, baselines 476 + 101 r px at 1080p scaled with the stage', () => {
    expect(ROWS).toBe(5);
    expect([0, 1, 4, 5, 9, 199].map(rowOf)).toEqual([0, 1, 4, 0, 4, 4]);
    expect(baselineY(0, 1080)).toBe(476);
    expect(baselineY(4, 1080)).toBe(880); // row 4 stays put
    expect(baselineY(3, H)).toBeCloseTo(((476 + 101 * 3) * 720) / 1080, 9);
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

  it('AC-FE-09 a (amended, row 35 "Stagger depth"): each lane has its own offset inside its row, a pure function of the lane', () => {
    const rowLanes = Array.from({ length: 40 }, (_, k) => 2 + 5 * k); // row 2 at 200 runners
    const offs = rowLanes.map(laneOffset);
    expect(new Set(offs).size).toBe(8); // spread over 8 depths
    expect(rowLanes.map(laneOffset)).toEqual(offs); // a pure function of the lane: a second pass gives the same offsets (RV-FE-S2-08)
    // AC-FE-18 a: steps of 11 x 101 / 125 = 8.9 px, so ±31.1 px at 1080p inside the 101 px pitch
    expect(Math.max(...offs.map(Math.abs))).toBeCloseTo(3.5 * 11 * 101 / 125, 9);
    const depths = [...new Set(offs)].sort((a, b) => a - b);
    for (let i = 1; i < depths.length; i++) expect(depths[i]! - depths[i - 1]!).toBeCloseTo(11 * 101 / 125, 9);
    for (let i = 1; i < 8; i++) expect(offs[i]).not.toBe(offs[i - 1]); // neighbours in a row never share a baseline
    // rows keep their order: the lowest foot of a row is above the highest foot of the next
    for (let r = 0; r < ROWS - 1; r++) expect(baselineY(r, 1080) + 32).toBeLessThan(baselineY(r + 1, 1080) - 32);
    expect(footY(7, 1080, 200)).toBe(baselineY(rowOf(7), 1080) + laneOffset(7));
    expect(footY(7, H, 200)).toBeCloseTo((footY(7, 1080, 200) * H) / 1080, 9);
    // inside the race area (72 to 984 at 1080p), a 1.0x figure (156 px) included
    for (let l = 0; l < 200; l++) {
      expect(footY(l, 1080, 200) - 156).toBeGreaterThan(72);
      expect(footY(l, 1080, 200)).toBeLessThan(984);
    }
  });

  it('AC-FE-09 c (amended, rows 34 and 35): 200 runners in view are all drawn, in on-screen y order across rows (lower in front)', () => {
    const lanes = Array.from({ length: 200 }, (_, i) => i);
    const box = (lane: number, scale: number) => figureBox(500 + (lane % 7), footY(lane, H, 200), scale);
    const r = pickDrawn({ lanes, leader: 13, followed: 40, zoomed: 40, box });
    expect(r).toHaveLength(200);
    const ys = r.map((d) => d.box.y1);
    expect([...ys].sort((p, q) => p - q)).toEqual(ys);
    expect(r.find((d) => d.lane === 40)?.scale).toBe(1);
    // the order reads nothing but the lane's own foot: the leader is not forced in front
    const again = pickDrawn({ lanes, leader: 99, followed: 99, zoomed: null, box });
    expect(again.filter((d) => d.lane !== 40).map((d) => d.lane)).toEqual(r.filter((d) => d.lane !== 40).map((d) => d.lane));
  });

  it('AC-FE-09 c: the leader and the followed runner are drawn even when their box leaves the window', () => {
    const box = (lane: number, scale: number) => figureBox(lane === 7 ? 2000 : 100, baselineY(rowOf(lane), H), scale);
    const lanes = inView([1, 7], (l) => box(l, 0.5), AREA);
    expect(lanes).toEqual([1]);
    expect(pickDrawn({ lanes, leader: 7, followed: 7, zoomed: null, box }).map((d) => d.lane).sort()).toEqual([1, 7]);
  });

  it('row 35 report: the most-covered figure is the one whose box the figures painted after it cover most', () => {
    const b = (x0: number) => ({ x0, y0: 0, x1: x0 + 10, y1: 10 });
    // paint order 1, 2, 3: 1 is covered by 2 (50%); 2 by 3 (30%); 3 by nobody
    expect(mostCovered([{ lane: 1, box: b(0) }, { lane: 2, box: b(5) }, { lane: 3, box: b(12) }])).toBe(1);
    // painted 3, 1, 2: 3 (x 12 to 22) is covered by 2 (30%), 1 by 2 (50%)
    expect(mostCovered([{ lane: 3, box: b(12) }, { lane: 1, box: b(0) }, { lane: 2, box: b(5) }])).toBe(1);
    expect(mostCovered([{ lane: 3, box: b(8) }, { lane: 1, box: b(0) }, { lane: 2, box: b(5) }])).toBe(3); // 3 covered 20% by 1 and 70% by 2
    expect(mostCovered([{ lane: 1, box: b(0) }, { lane: 2, box: b(20) }])).toBeNull();
  });

  it('row 35 report: the spread is the largest and the mean share of frames per runner that was ever most covered', () => {
    expect(coverSpread(new Map([[1, 6], [2, 3], [3, 1]]))).toEqual({ maxShare: 0.6, meanShare: 1 / 3, runners: 3 });
    expect(coverSpread(new Map())).toEqual({ maxShare: 0, meanShare: 0, runners: 0 });
  });

  it('AC-FE-09 e: draw.ts reads no role or name and writes nothing to the engine', () => {
    const code = drawSource.replace(/\/\/[^\n]*/g, '');
    expect(code).not.toMatch(/\brole(Id)?\b|\bname\b|participants/);
    expect(drawSource).not.toMatch(/\.(advance|confirmSetup|startRace|stopRace|skipToResults|restart|newRace)\(/);
  });
});

describe('track band and scenery proportions (WI-20261211-01 AC-FE-18, design amendment 2, option O1)', () => {
  const at1080 = (v: number) => (v * 1080) / H;
  it('AC-FE-18 b: sky ends at 200 px, the track top is baselineY(0) - 84 px (392), the row pitch 101 px, the fence 5 scenery px above it', () => {
    expect(at1080(SKY_END)).toBeCloseTo(200, 9);
    expect(at1080(TRACK_TOP)).toBeCloseTo(392, 9);
    expect(TRACK_TOP).toBeCloseTo(baselineY(0, H) - (84 * H) / 1080, 9);
    expect(at1080(ROW_PITCH)).toBeCloseTo(101, 9);
    expect(at1080(TRACK_TOP - SKY_END)).toBeCloseTo(192, 9); // the strip grows from 128 to 192 px
    expect(TRACK_END).toBeCloseTo(baselineY(ROWS - 1, H) + 32, 9); // the track bottom does not move
    expect(FENCE_TOP).toBeCloseTo(TRACK_TOP - 5 * SCENERY_PX, 9); // RV-FE-S5-07
  });
  it('AC-FE-18 c: the 10% chips sit a fixed offset above the track top: about 148 stage px (222 at 1080p)', () => {
    expect(MARKERS_TOP).toBeCloseTo(148, 0);
    expect(at1080(TRACK_TOP - MARKERS_TOP)).toBeCloseTo(170, 9);
    expect(sceneryDrawSource).toMatch(/export const MARKERS_TOP = TRACK_TOP - /); // derived, not a fixed y (RV-FE-S5-05)
  });
});

describe('lowered horizon feet (WI-20261223-02 AC-FE-56, FR-300, BR-60)', () => {
  it('AC-FE-56: lowered, feet span y 325 to 920 at 1080p in 5 bands of 119 px, each lane at one of 16 depths edge + 119 (k + 0.5) / 16 from the lane alone', () => {
    setLoweredTrack(true);
    try {
      const seen = new Map<number, Set<number>>();
      for (let lane = 0; lane < 200; lane++) {
        const y = footY(lane, 1080, 200);
        const b = rowOf(lane);
        const edge = 325 + 119 * b;
        const k = depthIndex(lane);
        expect(y).toBeCloseTo(edge + (119 * (k + 0.5)) / 16, 9);
        expect(y > edge && y < edge + 119).toBe(true);
        if (!seen.has(b)) seen.set(b, new Set());
        seen.get(b)!.add(k);
        expect(footY(lane, 1080, 200)).toBe(y); // the lane alone decides it
      }
      for (const ks of seen.values()) expect(ks.size).toBe(16);
      // neighbours in a row never share a depth
      for (let lane = 0; lane + ROWS < 80; lane++) expect(depthIndex(lane)).not.toBe(depthIndex(lane + ROWS));
      expect(baselineY(0, 1080)).toBeCloseTo(325 + 59.5, 9);
      expect(baselineY(4, 1080)).toBeCloseTo(801 + 59.5, 9);
    } finally {
      setLoweredTrack(false);
    }
  });

  it('AC-FE-56: off (Normal and Christmas), the shipped rows and depths are unchanged', () => {
    expect(isLoweredTrack()).toBe(false);
    expect(baselineY(0, 1080)).toBe(476);
    expect(baselineY(4, 1080)).toBe(880);
    expect(laneOffset(5)).toBeCloseTo(-0.5 * ((11 * 101) / 125), 9);
  });
});

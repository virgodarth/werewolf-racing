import { describe, expect, it } from 'vitest';
import { bodyBox, gapFor, lineAcross, lineX, roadPoint, ROAD, type RoadView } from './road';
import { depthIndex, rowOf } from './draw';
import source from './road.ts?raw';

const view = (over: Partial<RoadView> = {}): RoadView => ({ center: 0.5, span: 0.15, at: 0.66, gap: 1, ...over });
const lanes = Array.from({ length: 200 }, (_, l) => l);
/** The road's height at x = 0 below a foot point: the slope taken away. */
const y0 = (p: { x: number; y: number }) => p.y - ROAD.slope * p.x;

describe('the road (WI-20261225-03 AC-FE-04, FR-360, FR-361)', () => {
  it('5 rows between the row lines, 16 depths in a row from the lane alone, the first row 8 px below the kerb', () => {
    const seen = new Set<string>();
    for (const l of lanes) {
      const p = roadPoint(0.5, l, view());
      const row = rowOf(l);
      expect(y0(p), `lane ${l}`).toBeGreaterThan(row === 0 ? ROAD.lines[0] + 8 : ROAD.lines[row]!);
      expect(y0(p), `lane ${l}`).toBeLessThan(ROAD.lines[row + 1]!);
      expect(roadPoint(0.1, l, view({ center: 0.1 })), 'the place on the road depends on the lane alone').toEqual(p);
      seen.add(`${row}/${depthIndex(l)}`);
    }
    expect(seen.size).toBe(5 * ROAD.depths);
  });

  it('slants 45 px to the left for each row nearer to the viewer, counted from the middle of row 3', () => {
    const at = (l: number) => roadPoint(0.5, l, view()).x;
    for (const l of lanes.slice(0, 196)) if (rowOf(l) < 4) expect(at(l) - at(l + 1)).toBeCloseTo(45, 6);
    const middle = lanes.filter((l) => rowOf(l) === 2).map((l) => at(l) - 0.66 * 1280);
    expect(Math.max(...middle)).toBeLessThan(22.5);
    expect(Math.min(...middle)).toBeGreaterThan(-22.5);
  });

  it('goes down 0.10 px for each px to the right', () => {
    const [a, b] = [0.48, 0.52].map((p) => roadPoint(p, 7, view())) as [{ x: number; y: number }, { x: number; y: number }];
    expect((b.y - a.y) / (b.x - a.x)).toBeCloseTo(0.1, 6);
  });

  it('the gap factor widens the distances about the followed runner, and keeps the order in every lane', () => {
    const x = (p: number, gap: number) => roadPoint(p, 12, view({ gap })).x;
    expect(x(0.5, 2)).toBeCloseTo(x(0.5, 1), 6);
    expect(x(0.5, 2) - x(0.46, 2)).toBeCloseTo(2 * (x(0.5, 1) - x(0.46, 1)), 6);
    for (let p = 0; p < 1.2; p += 0.001) expect(x(p + 0.001, 1.5)).toBeGreaterThan(x(p, 1.5));
  });

  it('a runner is on the line, on its own depth, exactly when it has run the course; past it by at most 15% of the width', () => {
    const v = view({ center: 1, at: 0.5 });
    for (const l of lanes) {
      const line = lineX(1, l, v);
      expect(roadPoint(1, l, v).x).toBeCloseTo(line, 6);
      expect(roadPoint(0.9999, l, v).x).toBeLessThan(line);
      expect(roadPoint(1.0001, l, v).x).toBeGreaterThan(line);
      expect(roadPoint(3, l, v).x - line).toBeLessThanOrEqual(0.15 * 1280);
    }
    // no jolt at the line: the same speed just before and just after
    const d = 1e-5;
    const speed = (p: number) => (roadPoint(p + d, 3, v).x - roadPoint(p, 3, v).x) / d;
    expect(speed(1) / speed(1 - d)).toBeCloseTo(1, 2);
  });

  it('a line across the road meets every row at the place its runners cross it, and runs down the slope', () => {
    const v = view({ center: 1, at: 0.5 });
    const p = lineAcross(1, v);
    expect(p.map((q) => Math.round(q.x))).toEqual([753, 708, 663, 618, 573, 528]); // 45 px a row about the middle row's middle
    for (const [i, q] of p.entries()) expect(y0(q)).toBeCloseTo(ROAD.lines[i]!, 6);
    for (const l of lanes) {
      const x = roadPoint(1, l, v).x;
      expect(x).toBeLessThan(p[rowOf(l)]!.x);
      expect(x).toBeGreaterThan(p[rowOf(l) + 1]!.x);
    }
  });

  it('the body box stands on the feet: 35 x 54 px, twice that for a found runner', () => {
    expect(bodyBox(100, 200, 0.5)).toEqual({ x0: 100 - 17.55, y0: 146, x1: 100 + 17.55, y1: 200 });
    expect(bodyBox(100, 200, 1).y0).toBe(92);
  });

  it('reads no role, name, time or randomness (BR-70)', () => {
    expect(source).not.toMatch(/roleId|\bname\b|Math\.random|performance\.now|Date/);
    expect(source).not.toMatch(/from '\.\.\/engine/);
  });
});

describe('the gap factor (AC-FE-04, FR-362)', () => {
  const inView = (ps: number[], v: RoadView) => ps.filter((p, l) => { const { x } = roadPoint(p, l, v); return x >= 0 && x <= 1280; }).length;

  it('2 for a tight field; 1 when even that leaves more than 5% out; between them the largest that keeps 95%', () => {
    const tight = lanes.map((l) => 0.5 - (l / 199) * 0.02);
    expect(gapFor(tight, view())).toBe(2);
    const wide = lanes.map((l) => 0.5 - (l / 199) * 0.4);
    expect(gapFor(wide, view())).toBe(1);
    const some = lanes.map((l) => 0.5 - (l / 199) * 0.07);
    const gap = gapFor(some, view());
    expect(gap).toBeGreaterThan(1);
    expect(gap).toBeLessThan(2);
    expect(inView(some, view({ gap: gap - 1e-6 }))).toBeGreaterThanOrEqual(190);
    expect(inView(some, view({ gap: gap + 0.01 }))).toBeLessThan(190);
  });

  it('a field of 1 and of 2 works', () => {
    expect(gapFor([0.5], view())).toBe(2);
    expect(gapFor([0.5, 0.1], view())).toBe(1);
  });
});

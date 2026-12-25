import { describe, expect, it } from 'vitest';
import { THEMES } from '../styles/themes';
import { COLOR } from './scenery-draw';
import { hex } from '../styles/scene';
import { bodyBox, lineAcross, roadPoint, ROAD, type RoadView } from './road';
import { BOARD_UP, lightAt, PLATE, PIECES, planScene, signs, type SceneOp, type Size } from './road-scene';
import { pose } from './pose';

const W = 1280;
const view = (center: number, over: Partial<RoadView> = {}): RoadView => ({ center, span: 0.15, at: 0.66, gap: 1, ...over });
/** Plain test pieces: every repeating one 300 stage px wide, tall enough for the stage; landmarks 200 x 120. */
const size = (p: string): Size => (/arch|bridge/.test(p) ? { w: 200, h: 120 } : p.endsWith('far') ? { w: 300, h: 240 } : p === 'road' ? { w: 300, h: 600 } : { w: 300, h: 200 });
const all = new Map(PIECES.map((p) => [p as string, size(p)]));
const plan = (v: RoadView, o: { scroll?: number; k?: number; still?: boolean; phaseMs?: number; sizes?: Map<string, Size> } = {}) =>
  planScene(v, { scroll: o.scroll ?? 0, k: o.k ?? 3, still: o.still ?? false, phaseMs: o.phaseMs ?? 0 }, o.sizes ?? all);
const of = (ops: SceneOp[], piece: string) => ops.filter((o) => o.piece === piece);

describe('the scene of the slanted road (WI-20261225-03 AC-FE-07)', () => {
  it('16 pieces, by the file names of ruling G-03', () => {
    expect([...PIECES].sort()).toEqual(['arch-finish', 'arch-start', 'bridge', 'fog-near', 'fog-road', 'road', ...[1, 2, 3, 4, 5].flatMap((n) => [`s${n}-far`, `s${n}-near`])].sort());
  });

  it("five places at today's shares of the course with today's blends; reduced motion cuts at the middle of a blend", () => {
    const places = (c: number, still = false) => Object.fromEntries(plan(view(c), { still }).filter((o) => /^s\d-near$/.test(o.piece)).map((o) => [o.piece.slice(0, 2), o.alpha]));
    for (const [c, want] of [[0.1, 's1'], [0.3, 's2'], [0.5, 's3'], [0.7, 's4'], [0.95, 's5']] as const) expect(places(c)).toEqual({ [want]: 1 });
    // at 60 s a blend spans 12% of the course about its boundary (journey.ts blendWidth)
    expect(places(0.2)).toEqual({ s1: 0.5, s2: 0.5 });
    const early = places(0.17);
    expect(early.s1! + early.s2!).toBeCloseTo(1, 6);
    expect(early.s1!).toBeGreaterThan(early.s2!);
    expect(places(0.17, true)).toEqual({ s1: 1 });
    expect(places(0.21, true)).toEqual({ s2: 1 });
    // behind the road the next place fades in over the last, so the sky never dips; with its piece missing the last one fades out
    const far = (sizes = all) => plan(view(0.17), { sizes }).filter((o) => /far$/.test(o.piece)).map((o) => o.alpha);
    expect(Math.max(...far())).toBe(1);
    expect(Math.max(...far(new Map([...all].filter(([p]) => p !== 's2-far'))))).toBeLessThan(1);
  });

  it('every repeating piece covers the whole width at every scroll, its copies stepping down the slope by a tenth of its width', () => {
    for (const scroll of [0, 1, 299.5, 1234.56, -77])
      for (const p of ['s1-far', 'road', 's1-near', 'fog-road', 'fog-near']) {
        const xs = of(plan(view(0.1), { scroll, phaseMs: 12_345 }), p).sort((a, b) => a.x - b.x);
        expect(xs[0]!.x, p).toBeLessThanOrEqual(0);
        expect(xs.at(-1)!.x + 300, p).toBeGreaterThanOrEqual(W);
        for (let i = 1; i < xs.length; i++) {
          expect(xs[i]!.x - xs[i - 1]!.x).toBeCloseTo(300, 6);
          expect(xs[i]!.y - xs[i - 1]!.y).toBeCloseTo(300 * ROAD.slope, 6);
        }
      }
  });

  it('no visible seam: the mean colour step across a join is at most 1.5 times the step inside a piece', () => {
    // a test picture that repeats along the slope: five waves along the road, each with its own phase, and stripes down it
    const paint = (u: number, v: number, w: number) => 120 + [1, 2, 3, 5, 8].reduce((a, f) => a + 14 * Math.sin((2 * Math.PI * f * u) / w + f * f), 0) + 40 * Math.sin((v - ROAD.slope * u) / 9);
    for (const piece of ['s1-far', 'road', 's1-near', 'fog-road', 'fog-near'])
      for (const scroll of [0, 101.3, 250]) {
        const ops = of(plan(view(0.1), { scroll }), piece);
        const { w, h } = all.get(piece)!;
        const at = (x: number, y: number) => {
          const o = ops.find((q) => x >= q.x && x < q.x + w && y >= q.y && y < q.y + h);
          return o ? paint(x - o.x, y - o.y, w) : null;
        };
        const step = (x: number) => {
          const d: number[] = [];
          for (let y = 0; y < 720; y += 3) {
            const [a, b] = [at(x - 0.5, y), at(x + 0.5, y)];
            if (a !== null && b !== null) d.push(Math.abs(a - b));
          }
          return d.reduce((p, q) => p + q, 0) / d.length;
        };
        const joins = ops.map((o) => o.x).filter((x) => x > 1 && x < W - 1);
        const inside = Array.from({ length: 60 }, (_, i) => 20.5 + i * 20).filter((x) => joins.every((j) => Math.abs(j - x) > 2));
        const mean = (xs: number[]) => xs.map(step).reduce((p, q) => p + q, 0) / xs.length;
        expect(joins.length).toBeGreaterThan(2);
        expect(mean(joins), `${piece} at ${scroll}`).toBeLessThanOrEqual(1.5 * mean(inside));
      }
  });

  it('back to front: places behind the road, road, landmarks, road fog, then the runners, then what stands in front, below the near kerb', () => {
    const ops = plan(view(0.5));
    const z = (p: string) => Math.max(...of(ops, p).map((o) => o.depth));
    expect(z('s3-far')).toBeLessThan(z('road'));
    expect(z('road')).toBeLessThan(z('bridge'));
    expect(z('bridge')).toBeLessThan(z('fog-road'));
    expect(z('fog-road')).toBeLessThan(1); // shadows and rings from 1, runners from 10 (arena.ts)
    expect(z('s3-near')).toBeGreaterThan(11);
    expect(z('fog-near')).toBeGreaterThan(z('s3-near'));
    for (const o of [...of(ops, 's3-near'), ...of(ops, 'fog-near')]) expect(o.y - ROAD.slope * o.x, 'under the near kerb').toBeGreaterThanOrEqual(ROAD.lines[5]);
    expect(Math.max(...of(ops, 'fog-road').map((o) => o.alpha))).toBeLessThanOrEqual(0.25);
  });

  it('start arch, bridge and finish arch at 0, 50 and 100%, standing on the far kerb where the line meets it', () => {
    for (const [piece, pos] of [['arch-start', 0], ['bridge', 0.5], ['arch-finish', 1]] as const) {
      const v = view(pos, { at: 0.5 });
      const [o] = of(plan(v), piece);
      const foot = lineAcross(pos, v)[0]!;
      expect(o!.x + 100).toBeCloseTo(foot.x, 6);
      expect(o!.y + 120).toBeCloseTo(foot.y - 6, 6);
      expect(of(plan(view(pos > 0.5 ? 0.3 : 0.8)), piece)).toEqual([]);
    }
  });

  it('a distance sign at 10 to 40 and 60 to 90%, clear over the head of every runner on the road, hopping or not', () => {
    const seen = new Set<number>();
    const top = Math.max(...Array.from({ length: 100 }, (_, i) => pose('run', i / 100, false)).map((p) => p.lift + 1 + p.stretch));
    for (let c = 0; c <= 1; c += 0.01)
      for (const s of signs(view(c))) {
        seen.add(s.pct);
        const plateBottom = s.y + PLATE.h;
        for (let l = 0; l < 80; l++) {
          // a runner of this lane right under the sign
          const { y } = roadPoint(0.5, l, view(0.5));
          const x = roadPoint(0.5, l, view(0.5)).x;
          const headAtSign = y + ROAD.slope * (s.x - x) - top * (bodyBox(0, 0, 0.5).y1 - bodyBox(0, 0, 0.5).y0);
          expect(plateBottom).toBeLessThan(headAtSign);
        }
      }
    expect([...seen].sort((a, b) => a - b)).toEqual([10, 20, 30, 40, 60, 70, 80, 90]);
    expect(BOARD_UP).toBeGreaterThan(PLATE.up);
  });

  it('light varies by at most 10% from darkest to brightest, a full change in at least 2 s; fog drifts; both still under reduced motion', () => {
    const xs = Array.from({ length: 2000 }, (_, i) => 1 + lightAt(i * 10, 0));
    expect((Math.max(...xs) - Math.min(...xs)) / Math.max(...xs)).toBeLessThanOrEqual(0.1);
    const low = xs.indexOf(Math.min(...xs));
    const high = xs.indexOf(Math.max(...xs), low);
    expect((high - low) * 10).toBeGreaterThanOrEqual(2000);
    const at = (phaseMs: number, still: boolean) => plan(view(0.1), { phaseMs, still });
    expect(at(0, false)).not.toEqual(at(3000, false));
    expect(at(0, true)).toEqual(at(3000, true));
  });

  it('a missing piece leaves the others and is never asked for; with none there is nothing to draw but the plain road', () => {
    expect(plan(view(0.1), { sizes: new Map() })).toEqual([]);
    const some = plan(view(0.1), { sizes: new Map([['s1-far', size('s1-far')]]) });
    expect(new Set(some.map((o) => o.piece))).toEqual(new Set(['s1-far']));
  });

  it('AC-FE-08, NFR-185: both rings are at least 3:1 on the plain road, its kerb and their own ink edge; the HUD colours at least 4.5:1', () => {
    const lum = (c: number) => {
      const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f((c >> 16) & 255) + 0.7152 * f((c >> 8) & 255) + 0.0722 * f(c & 255);
    };
    const ratio = (a: number, b: number) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const { colors, hud } = THEMES.find((t) => t.road)!.road!;
    for (const ring of [COLOR.signal, COLOR.white]) for (const under of [colors.stone, colors.kerb, colors.ink]) expect(ratio(ring, hex(under)), under).toBeGreaterThanOrEqual(3);
    for (const text of [COLOR.white, COLOR.signal, hex(hud['--color-muted-on-plate']!)]) for (const plate of ['--color-plate', '--color-plate-2'] as const) expect(ratio(text, hex(hud[plate]!)), plate).toBeGreaterThanOrEqual(4.5);
  });
});

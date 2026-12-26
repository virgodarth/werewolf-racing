// WI-20261223-02 the market parts (AC-FE-43). Each part's tests force it on, so they pass whatever ships.
import { describe, expect, it } from 'vitest';
import { forcedOn, PART_KEYS, themeById, type ThemeParts } from '../styles/themes';
import { awningFrame, BANDS2, branchAngle, BurstClock, burstAt, crowdFrame, dusk, FW_KEEP_OUT, fireworks, LION, LION_STILL_FROM_FINISH, lanternAngle, lionAt, marketFrame, MAX, MORE_PETALS, SUN, type MarketInput } from './market';
import marketSource from './market.ts?raw';
import { planJourney, settingAt } from './journey';
import { planScenery } from './scenery';
import arenaSource from './arena.ts?raw';

const ALL = forcedOn(themeById('newyear')!).parts;
const { burst: BURST } = themeById('newyear')!.ornament!;
/** A dense fixture: more anchors of each kind than §4a allows, on a 900 px tile. */
const anchors = {
  crowd: Array.from({ length: 20 }, (_, i) => ({ x: i * 45, y: 166 })),
  lantern: Array.from({ length: 30 }, (_, i) => ({ x: i * 30, y: 70 + (i % 5) * 10 })),
  branch: Array.from({ length: 12 }, (_, i) => ({ x: i * 75, y: 150 })),
  awning: Array.from({ length: 8 }, (_, i) => ({ x: i * 110, y: 150 })),
  cloud: Array.from({ length: 9 }, (_, i) => ({ x: i * 150, y: 40 + i * 6 })),
};
const input = (o: Partial<MarketInput> = {}): MarketInput => ({ anchors, mid: { x: -300, tileW: 900 }, scroll: 1234, phaseMs: 0, still: false, parts: ALL, cutStep: 0, ...o });
const PHASES = [0, 125, 500, 1999, 3000, 6100, 12_345];

describe('market parts (AC-FE-43, FR-270 to FR-276, §4a)', () => {
  it('AC-FE-43: on-screen counts within §4a and 2.1: crowd ≤ 23 at 3 phases, lanterns ≤ 30, petals ≤ 120, sparkles ≤ 40, branches ≤ 12, awnings ≤ 8, clouds ≤ 6', () => {
    for (const phaseMs of PHASES) {
      const f = marketFrame(input({ phaseMs }));
      expect(f.crowd.length).toBeLessThanOrEqual(MAX.crowd);
      expect(new Set(f.crowd.map((c) => c.frame)).size).toBeLessThanOrEqual(3);
      expect(f.lanterns.length).toBeLessThanOrEqual(30);
      expect(f.petals.length).toBeLessThanOrEqual(120);
      expect(f.sparkles.length).toBeLessThanOrEqual(40);
      expect(f.branches.length).toBeLessThanOrEqual(12);
      expect(f.awnings.length).toBeLessThanOrEqual(8);
      expect(f.clouds.length).toBeLessThanOrEqual(6);
      expect(f.crowd.length).toBeGreaterThan(0);
    }
  });

  it('AC-FE-43: motion bounds: lanterns ±6°, branches ±3°, crowd 6 frames and awnings 4, sun at (920, 104) r 18 with alpha 0.85 to 1.0, clouds at y 52 to 100 and ≤ 8 px/s', () => {
    expect(SUN).toEqual({ x: 920, y: 104, r: 18 });
    expect(BANDS2.crowdFeet).toBe(201.3);
    for (let t = 0; t < 20_000; t += 37) {
      for (let k = 0; k < 30; k++) {
        expect(Math.abs(lanternAngle(k, t, true))).toBeLessThanOrEqual(6);
        expect(Math.abs(branchAngle(k, t, true))).toBeLessThanOrEqual(3);
        expect(crowdFrame(k, t, true)).toBeGreaterThanOrEqual(0);
        expect(crowdFrame(k, t, true)).toBeLessThan(6);
        expect(awningFrame(k, t, true)).toBeLessThan(4);
      }
      const f = marketFrame(input({ phaseMs: t }));
      expect(f.sun!.alpha).toBeGreaterThanOrEqual(0.85);
      expect(f.sun!.alpha).toBeLessThanOrEqual(1);
      expect([f.sun!.x, f.sun!.y]).toEqual([SUN.x, SUN.y]);
      for (const c of f.clouds) expect(c.y >= 52 && c.y <= 100).toBe(true);
      for (const p of f.petals) expect(p.y >= 48 && p.y < 610 && (p.size === 2 || p.size === 3)).toBe(true);
      for (const s of f.sparkles) expect(s.y >= 52 && s.y < 143).toBe(true);
      // design spec 2.1 positions under the lowered horizon
      for (const c of f.crowd) expect(c.y).toBe(201.3);
      for (const l of f.lanterns) expect(l.y >= 113.3 && l.y <= 145.3).toBe(true);
      for (const a of f.awnings) expect(a.y >= 135.3 && a.y <= 147.3).toBe(true);
    }
    // a cloud drifts at most 8 px/s plus parallax 0.1 of the scroll, held fixed here
    const a = marketFrame(input({ phaseMs: 10_000 })).clouds;
    const b = marketFrame(input({ phaseMs: 11_000 })).clouds;
    a.forEach((c, i) => expect(Math.abs(b[i]!.x - c.x) % 1680).toBeLessThanOrEqual(8));
    // two-thirds of the petals peach, one third gold
    const ps = marketFrame(input()).petals;
    expect(ps.filter((p) => p.gold).length).toBe(40);
  });

  it('AC-FE-43: crowd on 3 phases: group k starts on frame 2k mod 6', () => {
    expect([0, 1, 2, 3].map((k) => crowdFrame(k, 0, true))).toEqual([0, 2, 4, 0]);
    expect(crowdFrame(0, 125, true)).toBe(1);
  });

  it('AC-FE-43: each switch off alone leaves the other parts unchanged; parts off draw at rest, sparkles not at all', () => {
    const on = marketFrame(input({ phaseMs: 2345 }));
    const KINDS = ['crowd', 'lanterns', 'branches', 'awnings', 'petals', 'sparkles', 'sun', 'clouds'] as const;
    for (const key of ['crowd', 'lanterns', 'petals', 'sparkles', 'branches', 'awnings', 'sunClouds'] as const) {
      const off = marketFrame(input({ phaseMs: 2345, parts: { ...ALL, [key]: false } as ThemeParts }));
      const mine = key === 'sunClouds' ? ['sun', 'clouds'] : [key];
      for (const kind of KINDS) if (!mine.includes(kind)) expect(off[kind], `${key} off: ${kind}`).toEqual(on[kind]);
      if (key === 'sparkles') expect(off.sparkles).toEqual([]);
      if (key === 'petals') expect(off.petals).toEqual([]);
      if (key === 'branches' || key === 'lanterns') for (const b of off[key]) expect(b.angle).toBe(0);
      if (key === 'awnings' || key === 'crowd') for (const a of off[key]) expect(a.frame).toBe(0);
      if (key === 'sunClouds') expect(off.sun!.alpha).toBe(1);
      if (!['sparkles', 'petals'].includes(key)) for (const kind of mine) expect((off[kind as 'crowd'] ?? []).length ?? 1).toBe((on[kind as 'crowd'] ?? []).length ?? 1);
    }
  });

  it('AC-FE-43: still (reduced motion or the toggle): every part at rest and the same frame at any phase', () => {
    const a = marketFrame(input({ still: true, phaseMs: 0 }));
    for (const t of PHASES) expect(marketFrame(input({ still: true, phaseMs: t }))).toEqual(a);
    expect(a.lanterns.every((l) => l.angle === 0) && a.crowd.every((c) => c.frame === 0)).toBe(true);
    expect(a.sun!.alpha).toBe(1);
  });

  it('AC-FE-43: cut steps: 1 sparkles off, 2 branches upright, 3 awnings frame 0, 4 sun and clouds still, 5 petals halved, 6 petals off', () => {
    const at = (cutStep: number) => marketFrame(input({ phaseMs: 2345, cutStep }));
    expect(at(1).sparkles).toEqual([]);
    expect(at(2).branches.every((b) => b.angle === 0)).toBe(true);
    expect(at(3).awnings.every((b) => b.frame === 0)).toBe(true);
    expect(at(4).sun!.alpha).toBe(1);
    expect(at(5).petals).toHaveLength(60);
    expect(at(6).petals).toHaveLength(0);
    expect(at(0).sparkles.length).toBe(40);
  });

  it('WI-20261224-01 AC-FE-07 (FR-325): 160 petals, half yellow and half pink, in the same fall; none more under a cut; the last frame`s array is written over', () => {
    const at = (o: Partial<MarketInput> = {}) => marketFrame(input({ phaseMs: 2345, morePetals: true, ...o })).petals;
    expect(at()).toHaveLength(MORE_PETALS);
    expect(MORE_PETALS).toBe(160);
    expect(at().filter((p) => p.gold)).toHaveLength(80);
    for (const p of at()) expect(p.y >= 48 && p.y < 610 && p.x >= 0 && p.x < 1280).toBe(true);
    expect(at({ still: true, phaseMs: 1 })).toEqual(at({ still: true, phaseMs: 9999 }));
    expect(at({ parts: { ...ALL, petals: false } })).toHaveLength(160);
    expect([5, 6].map((cutStep) => at({ cutStep }).length)).toEqual([60, 0]);
    const kept = at();
    const first = kept[0];
    expect(at({ petalsInto: kept, phaseMs: 3000 })).toBe(kept);
    expect(kept[0]).toBe(first);
    expect(kept).toEqual(at({ phaseMs: 3000 }));
    expect(marketFrame(input({ petalsInto: kept })).petals).toHaveLength(120);
  });

  it('AC-FE-43: pure functions of anchor, index and phase: the same input gives the same frame; no Math.random, clock or engine', () => {
    for (const t of PHASES) expect(marketFrame(input({ phaseMs: t }))).toEqual(marketFrame(input({ phaseMs: t })));
    expect(marketSource).not.toMatch(/Math\.random|\bDate\b|performance\.now|from '[^']*engine/);
    expect(PART_KEYS).toContain('sunClouds');
  });
});

describe('lion dance (AC-FE-44, FR-277, NFR-138, BR-50, A-774)', () => {
  it('AC-FE-44: the same stage position on 1,000 calls; passes start only at 8 + 40k s and end within the clock', () => {
    const a = lionAt(23_456, 60, false);
    for (let i = 0; i < 1000; i++) expect(lionAt(23_456, 60, false)).toEqual(a);
    const passes = (clock: number) => {
      const starts = new Set<number>();
      for (let e = 0; e <= clock * 1000; e += 50) {
        const l = lionAt(e, clock, false);
        if (l) starts.add(l.start);
      }
      return [...starts];
    };
    expect([30, 60, 180, 600].map((c) => passes(c).length)).toEqual([1, 2, 5, 15]);
    for (const c of [30, 60, 180, 600]) for (const s of passes(c)) {
      expect((s - 8000) % 40_000).toBe(0);
      expect(s + 10_000).toBeLessThanOrEqual(c * 1000);
    }
  });

  it('AC-FE-44: x = -80 + 1,360 (e - s) / 10 s on the stage, ignoring the camera; an 8-frame loop at 100 ms', () => {
    expect(lionAt(8000, 60, false)).toMatchObject({ x: -80, frame: 0, world: false });
    expect(lionAt(13_000, 60, false)!.x).toBeCloseTo(-80 + 680, 6);
    expect(lionAt(18_000, 60, false)!.x).toBeCloseTo(1280, 6);
    expect(lionAt(8250, 60, false)!.frame).toBe(2);
    expect(lionAt(8850, 60, false)!.frame).toBe(0);
    expect(lionAt(7999, 60, false)).toBeNull();
    expect(lionAt(18_001, 60, false)).toBeNull();
    expect(lionAt.length).toBe(3); // elapsed, clock and still: no view, no snapshot
  });

  it('AC-FE-44: under still at world x finish - 520 on frame 0, at any elapsed time', () => {
    for (const e of [0, 9000, 50_000]) expect(lionAt(e, 60, true)).toEqual({ x: LION_STILL_FROM_FINISH, frame: 0, world: true, start: 0 });
    expect(LION_STILL_FROM_FINISH).toBe(-520);
    expect([LION.w, LION.h, LION.feetY]).toEqual([80, 40, 205.3]);
  });
});

describe('finish burst (AC-FE-45, FR-279, A-775)', () => {
  it('AC-FE-45: ≤ 60 pieces (40 lì xì, 20 petals) for 1.5 s from the arch at the fence line, then none', () => {
    const p = burstAt(0, false, 900)!;
    expect(p).toHaveLength(60);
    expect(p.filter((x) => x.lixi)).toHaveLength(40);
    for (const x of p) expect([x.x, x.y]).toEqual([900, 210.3]);
    expect(burstAt(1499, false, 900)!.length).toBe(60);
    expect(burstAt(1500, false, 900)).toBeNull();
    expect(burstAt(-1, false, 900)).toBeNull();
  });

  it('AC-FE-45: pieces fly 60 to 160 px/s at 27° to 153° upward under 220 px/s² gravity; fade over the last 0.3 s; lì xì flip', () => {
    const t = 500;
    for (const x of burstAt(t, false, 0)!) {
      const s = t / 1000;
      const vx = x.x / s;
      const vy = (x.y - 210.3 - 110 * s * s) / s;
      const speed = Math.hypot(vx, vy);
      expect(speed).toBeGreaterThanOrEqual(60 - 1e-6);
      expect(speed).toBeLessThanOrEqual(160 + 1e-6);
      const ang = (Math.atan2(-vy, vx) * 180) / Math.PI;
      expect(ang).toBeGreaterThanOrEqual(27 - 1e-6);
      expect(ang).toBeLessThanOrEqual(153 + 1e-6);
      expect(x.alpha).toBe(1);
    }
    expect(burstAt(1350, false, 0)!.every((x) => x.alpha > 0 && x.alpha < 1)).toBe(true);
    expect(new Set(burstAt(0, false, 0)!.filter((x) => x.lixi).map((x) => x.flip)).size).toBe(1);
    expect(new Set(burstAt(100, false, 0)!.filter((x) => x.lixi).map((x) => x.flip)).size).toBeLessThanOrEqual(2);
  });

  it('AC-FE-45: under still a fixed scatter (positions at 0.6 s) for 1.5 s', () => {
    const a = burstAt(0, true, 700)!;
    expect(a).toEqual(burstAt(1400, true, 700));
    expect(a).toEqual(burstAt(600, false, 700)!.map((x) => ({ ...x, flip: 0, alpha: 1 })));
    expect(burstAt(1500, true, 700)).toBeNull();
  });

  it('AC-FE-45: fires once per race at the first frame with finishedCount ≥ 1; not again on Race again until a new first finish', () => {
    const b = new BurstClock();
    expect(b.at(1000, 0, 'r1')).toBeNull();
    expect(b.at(2000, 1, 'r1')).toBe(0);
    expect(b.at(2600, 3, 'r1')).toBe(600);
    expect(b.at(5000, 3, 'r1')).toBe(3000); // the caller draws nothing past 1.5 s
    expect(b.at(6000, 0, 'r2')).toBeNull(); // Race again: a new race, nothing until its own first finish
    expect(b.at(9000, 2, 'r2')).toBe(0); // finishedCount jumping from 0 to 2 fires once
  });
});

describe('finish fireworks and dusk (AC-FE-46, FR-285, NFR-139, A-755, A-763, A-764)', () => {
  const sweep = (fn: (center: number, ph: number) => void) => {
    for (let c = 0.005; c < 1.02; c += 0.0125) for (const ph of [0, 250, 700, 1400, 2600, 3900]) fn(c, ph);
  };
  /** The travel of a camera that has not zoomed: the view's left edge. */
  const edge = (center: number, span = 0.05) => planScenery({ center, span }, { x0: 0, y0: 48, w: 1280, h: 608 }, false).scroll;
  it('AC-FE-46: only in the last setting, ≤ 4 bursts in view, r 20 to 28 in the open sky, y 50 to the roofs at 106, 8 px clear of the panel and Top 10, the four colours', () => {
    let seen = 0;
    sweep((center, ph) => {
      for (const still of [false, true]) {
        const b = fireworks({ center, span: 0.05 }, ph, still, 0, BURST, edge(center));
        if (settingAt(center) !== 4) expect(b, `${center}`).toEqual([]);
        expect(b.length).toBeLessThanOrEqual(4);
        seen = Math.max(seen, b.length);
        for (const x of b) {
          expect(x.y - x.r).toBeGreaterThanOrEqual(50);
          expect(x.y + x.r).toBeLessThanOrEqual(106);
          expect(x.r >= 20 && x.r <= 28).toBe(true);
          for (const k of FW_KEEP_OUT) expect(Math.hypot(Math.max(k.x0 - x.x, 0, x.x - k.x1), Math.max(k.y0 - x.y, 0, x.y - k.y1))).toBeGreaterThanOrEqual(x.r + 8);
          expect(BURST).toContain(x.colour);
        }
      }
    });
    expect(seen).toBeGreaterThanOrEqual(2); // the panel and Top 10 keep-outs leave 2 or 3 at 1280 px (design spec 2.1)
  });

  it('AC-FE-46: a burst stays where it is in the sky while the camera zooms: its place follows the camera travel, as the far layer does, not the zoom', () => {
    const at = (span: number, scroll: number) => fireworks({ center: 0.86, span }, 700, true, 0, BURST, scroll).map((b) => [Math.round(b.x * 100), b.y, b.r]);
    const seen = [3000, 3400, 3800].map((scroll) => {
      const wide = at(0.15, scroll);
      for (const span of [0.14, 0.125, 0.105]) expect(at(span, scroll), `span ${span}`).toEqual(wide);
      return wide.length;
    });
    expect(Math.max(...seen)).toBeGreaterThan(0);
  });

  it('AC-FE-46, AC-FE-47 (RV-fe-4-02): with the still switch on and the camera moving, an open burst moves a quarter of the travel each frame, never in hops', () => {
    let moved = 0;
    for (let scroll = 3000; scroll < 3600; scroll += 5) {
      const next = fireworks({ center: 0.9, span: 0.05 }, 700, true, 0, BURST, scroll + 5);
      for (const b of fireworks({ center: 0.9, span: 0.05 }, 700, true, 0, BURST, scroll)) {
        const same = next.find((n) => n.y === b.y && Math.abs(n.x - b.x) < 20);
        if (!same) continue; // it reached a keep-out box or the edge
        expect(same.x, `scroll ${scroll}`).toBeCloseTo(b.x - 1.25, 6);
        moved++;
      }
    }
    expect(moved).toBeGreaterThan(50);
    // the arena hands the bursts the layers' own scroll, which steps by 64 px under reduced motion only
    expect(arenaSource).toContain('scroll = planScenery(view, AREA, reduced, travel).scroll;');
    expect(arenaSource).toContain('planLayers(planJourney(view, reduced, k), scroll, layers.layerSet)');
    expect(arenaSource).toContain('drawMarket(ops, scroll, phaseMs, reduced || stillScenery,');
  });

  it('AC-FE-46 (RV-fe-1-06): the colours come from the entry alone: other colours in, other colours drawn', () => {
    const drawn = new Set<string>();
    sweep((center, ph) => fireworks({ center, span: 0.05 }, ph, true, 0, ['a', 'b', 'c', 'd'], edge(center)).forEach((x) => drawn.add(x.colour)));
    expect([...drawn].every((c) => 'abcd'.includes(c)) && drawn.size > 1).toBe(true);
    expect(marketSource).not.toMatch(/#[0-9A-Fa-f]{6}/);
  });

  it('AC-FE-46: open and still under still; ring, open and fade on a 4 s cycle otherwise; cut step 10 turns them off', () => {
    const stages = new Set<string>();
    sweep((center, ph) => {
      const s = fireworks({ center, span: 0.05 }, ph, true, 0, BURST, edge(center));
      expect(s.every((x) => x.stage === 'open')).toBe(true);
      expect(s).toEqual(fireworks({ center, span: 0.05 }, ph + 1000, true, 0, BURST, edge(center)));
      expect(fireworks({ center, span: 0.05 }, ph, false, 10, BURST, edge(center))).toEqual([]);
    });
    for (let ph = 0; ph < 4000; ph += 100) fireworks({ center: 0.95, span: 0.05 }, ph, false, 0, BURST, edge(0.95)).forEach((x) => stages.add(x.stage));
    expect([...stages].sort()).toEqual(['fade', 'open', 'ring']);
  });

  it('AC-FE-46: the dusk tint is at most 35% at the top of the far sky, 8% at its bottom, and fades in across the blend into the last setting', () => {
    expect(dusk(planJourney({ center: 0.9, span: 0.05 }, false))).toEqual({ top: 0.35, bottom: 0.08 });
    expect(dusk(planJourney({ center: 0.5, span: 0.05 }, false))).toBeNull();
    const mid = dusk(planJourney({ center: 0.8, span: 0.05 }, false))!;
    expect(mid.top).toBeGreaterThan(0);
    expect(mid.top).toBeLessThan(0.35);
  });

  it('AC-FE-46: pure: the same output for the same inputs', () => {
    sweep((center, ph) => expect(fireworks({ center, span: 0.08 }, ph, false, 0, BURST, edge(center, 0.08))).toEqual(fireworks({ center, span: 0.08 }, ph, false, 0, BURST, edge(center, 0.08))));
  });
});

describe('anchors.json fields (FE/art contract, background gate 1)', () => {
  it('a crowd anchor`s variant and a branch anchor`s kind pick the part`s file; numbers in anchors.json (tileWidth) are ignored', () => {
    const f = marketFrame(input({
      anchors: { tileWidth: 900, crowd: [{ x: 100, y: 166, variant: 2 }, { x: 200, y: 166 }], branch: [{ x: 300, y: 100, kind: 'kumquat' }, { x: 400, y: 100, kind: 'peach' }] },
    }));
    expect(f.crowd.slice(0, 2).map((c) => c.file)).toEqual([2, undefined]);
    expect(f.branches.slice(0, 2).map((b) => b.file)).toEqual([2, 0]);
  });
});

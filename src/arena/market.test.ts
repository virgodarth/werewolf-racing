// WI-20261223-02 the market parts (AC-FE-43). Each part's tests force it on, so they pass whatever ships.
import { describe, expect, it } from 'vitest';
import { forcedOn, PART_KEYS, themeById, type ThemeParts } from '../styles/themes';
import { awningFrame, branchAngle, crowdFrame, lanternAngle, marketFrame, MAX, SUN, type MarketInput } from './market';
import marketSource from './market.ts?raw';

const ALL = forcedOn(themeById('newyear')!).parts;
/** A dense fixture: more anchors of each kind than §4a allows, on a 900 px tile. */
const anchors = {
  crowd: Array.from({ length: 20 }, (_, i) => ({ x: i * 45, y: 246 })),
  lantern: Array.from({ length: 30 }, (_, i) => ({ x: i * 30, y: 112 + (i % 4) * 10 })),
  branch: Array.from({ length: 12 }, (_, i) => ({ x: i * 75, y: 150 })),
  awning: Array.from({ length: 8 }, (_, i) => ({ x: i * 110, y: 150 })),
  cloud: Array.from({ length: 9 }, (_, i) => ({ x: i * 150, y: 40 + i * 6 })),
};
const input = (o: Partial<MarketInput> = {}): MarketInput => ({ anchors, mid: { x: -300, tileW: 900 }, scroll: 1234, phaseMs: 0, still: false, parts: ALL, cutStep: 0, ...o });
const PHASES = [0, 125, 500, 1999, 3000, 6100, 12_345];

describe('market parts (AC-FE-43, FR-270 to FR-276, §4a)', () => {
  it('AC-FE-43: on-screen counts within §4a: crowd ≤ 24 at 3 phases, lanterns ≤ 30, petals ≤ 120, sparkles ≤ 40, branches ≤ 12, awnings ≤ 8, clouds ≤ 6', () => {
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

  it('AC-FE-43: motion bounds: lanterns ±6°, branches ±3°, crowd 6 frames and awnings 4, sun alpha 0.85 to 1.0, clouds at y 52 to 84 and ≤ 8 px/s', () => {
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
      for (const c of f.clouds) expect(c.y >= 52 && c.y <= 84).toBe(true);
      for (const p of f.petals) expect(p.y >= 48 && p.y < 640 && (p.size === 2 || p.size === 3)).toBe(true);
      for (const s of f.sparkles) expect(s.y >= 52 && s.y < 128).toBe(true);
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

  it('AC-FE-43: pure functions of anchor, index and phase: the same input gives the same frame; no Math.random, clock or engine', () => {
    for (const t of PHASES) expect(marketFrame(input({ phaseMs: t }))).toEqual(marketFrame(input({ phaseMs: t })));
    expect(marketSource).not.toMatch(/Math\.random|\bDate\b|performance\.now|from '[^']*engine/);
    expect(PART_KEYS).toContain('sunClouds');
  });
});

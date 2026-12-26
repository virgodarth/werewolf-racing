// WI-20261224-01 AC-FE-04, AC-FE-05 (FR-312 to FR-314, FR-319, NFR-174, NFR-175): the race's fireworks, the finale and the wait.
import { describe, expect, it } from 'vitest';
import { themeById, type Theme } from '../styles/themes';
import { BURST_LIFE } from './burst';
import { settingAt } from './journey';
import { FW_KEEP_OUT } from './market';
import { burstFrame, FINALE, FINALE_MS, finaleAt, finishWait, FRAMES, GLOW_FRAME, glowAlpha, paintSheet, pieceRects, raceBursts, SHEET, type SkyBurst } from './sky-show';

const NY = themeById('newyear')!;
const SPAN = 0.05;
const scrollAt = (c: number, span = SPAN) => (c / span - 0.4) * 1280;
const clear = (b: SkyBurst) => FW_KEEP_OUT.every((k) => Math.hypot(Math.max(k.x0 - b.x, 0, b.x - k.x1), Math.max(k.y0 - b.y, 0, b.y - k.y1)) >= b.r + 8);
/** Every camera place at 0.5% steps, each at 40 phases. */
const sweep = (fn: (c: number, phase: number) => void) => {
  for (let c = 0.05; c <= 1; c += 0.005) for (let ph = 0; ph < 4000; ph += 100) fn(c, ph);
};

describe('fireworks through the race (AC-FE-04)', () => {
  it('at most 3 on screen, 4 in the last setting; radius 20 to 24; in the sky band; 8 px clear of the panel and Top 10', () => {
    const most = [0, 0];
    sweep((c, ph) => {
      const list = raceBursts({ center: c, span: SPAN }, scrollAt(c), ph, false, NY);
      const last = settingAt(c) === 4 ? 1 : 0;
      most[last] = Math.max(most[last]!, list.length);
      for (const b of list) {
        expect(b.r >= 20 && b.r <= 24).toBe(true);
        if (b.alpha === 1) {
          expect(b.y - b.r).toBeGreaterThanOrEqual(50);
          expect(b.y + b.r).toBeLessThanOrEqual(98);
          expect(clear(b)).toBe(true);
        }
      }
    });
    expect(most[0]).toBeGreaterThan(0);
    expect(most[0]).toBeLessThanOrEqual(3);
    expect(most[1]).toBeLessThanOrEqual(4);
  });

  it('NFR-174: at most 2 starts in any second in any 341 px window, and few enough open', () => {
    for (let c = 0.06; c < 1; c += 0.01) {
      const starts: { x: number; r: number; t: number }[] = [];
      let was = new Set<number>();
      for (let t = 0; t < 9000; t += 50) {
        const now = raceBursts({ center: c, span: SPAN }, scrollAt(c), t, false, NY);
        for (const b of now) if (b.ring && !was.has(b.x)) starts.push({ x: b.x, r: b.r, t });
        was = new Set(now.map((b) => b.x));
      }
      for (const a of starts) {
        const x0 = a.x - a.r - 1;
        expect(starts.filter((b) => b.t >= a.t && b.t < a.t + 1000 && b.x + b.r > x0 && b.x - b.r < x0 + 341).length).toBeLessThanOrEqual(2);
      }
    }
  });

  it('FR-314: under still three open bursts in fixed places, whatever the phase and the camera', () => {
    const a = raceBursts({ center: 0.3, span: SPAN }, 1000, 0, true, NY);
    expect(a.map((b) => [b.x, b.y, b.r, b.alpha, b.ring])).toEqual([[60, 74, 24, 1, false], [850, 74, 24, 1, false], [990, 73, 22, 1, false]]);
    expect(a.every(clear)).toBe(true);
    expect(raceBursts({ center: 0.9, span: 0.2 }, 9000, 777, true, NY)).toEqual(a);
  });

  it('§4a: cut step 4 leaves one burst, step 6 none, moving or still', () => {
    const cut = (suiteCut: number): Theme => ({ ...NY, suiteCut });
    sweep((c, ph) => {
      expect(raceBursts({ center: c, span: SPAN }, scrollAt(c), ph, false, cut(4)).length).toBeLessThanOrEqual(1);
      expect(raceBursts({ center: c, span: SPAN }, scrollAt(c), ph, false, cut(6))).toEqual([]);
    });
    expect([4, 6].map((n) => raceBursts({ center: 0.5, span: SPAN }, 0, 0, true, cut(n)).length)).toEqual([1, 0]);
  });
});

describe('the finale (AC-FE-05)', () => {
  it('4 s from the first finisher: null before and after; all eight bursts open from 1.05 to 1.8 s', () => {
    expect([-1, FINALE_MS, 9000].map((ms) => finaleAt(ms, false, 640))).toEqual([null, null, null]);
    for (let ms = 1050; ms < 1800; ms += 10) expect(finaleAt(ms, false, 640)!.bursts).toHaveLength(8);
    expect(finaleAt(0, false, 640)!.bursts).toHaveLength(5);
    expect(finaleAt(3990, false, 640)!.bursts).toHaveLength(5);
    expect(finaleAt(1500, false, 640, 5)!.bursts).toHaveLength(4);
  });

  it('NFR-174: at most 2 starts a second and 8 open in any 341 px window, radius 22 to 24', () => {
    const ev = FINALE.flatMap(([x, , r, at]) => (at === 0 ? [0, 2.2] : [at]).map((t) => ({ x, r, t })));
    for (let x0 = -30; x0 < 1000; x0++) {
      const mine = ev.filter((b) => b.x + b.r > x0 && b.x - b.r < x0 + 341);
      for (const { t } of mine) {
        expect(mine.filter((b) => b.t >= t && b.t <= t + 1).length).toBeLessThanOrEqual(2);
        expect(mine.filter((b) => b.t <= t && t < b.t + BURST_LIFE).length).toBeLessThanOrEqual(8);
      }
    }
    expect(FINALE.every(([, y, r]) => r >= 22 && r <= 24 && y - r >= 50 && y + r <= 98)).toBe(true);
  });

  it('96 pieces from the arch for 2.5 s, fading over the last 0.3 s: 21, 14, 20, 21 and 20 of each kind', () => {
    const at = (ms: number, x = 640) => finaleAt(ms, false, x)!;
    const count = [0, 0, 0, 0, 0];
    for (const p of at(0).pieces) {
      count[p.kind]!++;
      expect([p.x, p.y]).toEqual([640, 208]);
    }
    expect(count).toEqual([21, 14, 20, 21, 20]);
    expect([2199, 2350, 2499].map((ms) => at(ms).alpha > 0.99)).toEqual([true, false, false]);
    expect(at(2500).pieces).toHaveLength(0);
    expect(at(900, -40).pieces).toHaveLength(0); // the arch is off screen: only the fireworks
    expect(at(900, -40).bursts.length).toBeGreaterThan(0);
  });

  it('FR-314: under still the same picture for the whole 4 s, every burst open, the pieces where they are at 0.6 s', () => {
    const copy = (ms: number) => structuredClone(finaleAt(ms, true, 640));
    expect(copy(3999)).toEqual(copy(0));
    expect(copy(0)!.bursts.every((b) => b.alpha === 1 && !b.ring)).toBe(true);
    expect(copy(0)!.pieces).toEqual(structuredClone(finaleAt(600, false, 640)!.pieces));
  });
});

describe('the wait after FINISHED (NFR-175)', () => {
  it('to the end of a running finale, never under 1.5 s; 1.5 s after a skip or with no finisher', () => {
    expect([0, 1000, 2500, 5000].map((gap) => finishWait(gap, false))).toEqual([4000, 3000, 1500, 1500]);
    expect(finishWait(0, true)).toBe(1500);
    expect(finishWait(null, false)).toBe(1500);
  });
});

describe('the sheet', () => {
  it('holds every frame inside its cell, and gives each burst its own', () => {
    for (const f of FRAMES) expect(f.x >= 0 && f.y >= 0 && f.x + f.w <= SHEET.w && f.y + f.h <= SHEET.h).toBe(true);
    for (let kind = 0; kind < 5; kind++) for (const [x, y, w, h] of pieceRects(kind, NY)) expect(x >= -11 && x + w <= 11 && y >= -8 && y + h <= 8).toBe(true);
    const seen = new Set<number>();
    for (const pair of [0, 1, 2]) for (let r = 20; r <= 24; r++) for (const ring of [false, true]) seen.add(burstFrame({ x: 0, y: 0, r, pair, ring, alpha: 1 }));
    expect([...seen].sort((a, b) => a - b)).toEqual(Array.from({ length: 30 }, (_, i) => i));
    const drawn: number[][] = [];
    const g = { fillRect: (...a: number[]) => void drawn.push(a), beginPath() {}, arc() {}, fill() {}, fillStyle: '', globalAlpha: 1 };
    paintSheet(g as unknown as CanvasRenderingContext2D, NY);
    expect(drawn.length).toBeGreaterThan(1000);
    expect(drawn.every(([x, y, w, h]) => FRAMES.some((f, i) => i !== GLOW_FRAME && x! >= f.x && y! >= f.y && x! + w! <= f.x + f.w && y! + h! <= f.y + f.h))).toBe(true);
  });
  it('the lantern glow comes with dusk and grows with night', () => {
    expect([glowAlpha(0, 0), glowAlpha(0.4, 0), glowAlpha(0.4, 1)]).toEqual([0, 0.56, 1]);
  });
});

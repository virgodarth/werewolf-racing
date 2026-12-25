// WI-20261223-02 AC-FE-42: the layer renderer's plan on a recording stub, and the code-drawn track in the entry's colours.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type Phaser from 'phaser';
import { hex } from '../styles/scene';
import { forcedOn, PART_KEYS, themeById } from '../styles/themes';
import { arenaStrings } from './strings';
import { courseK, viewTarget, type View } from './camera';
import { blendWidth, planJourney } from './journey';
import { fireworks, lionAt, marketFrame, MAX } from './market';
import { planScenery, TrackScroll } from './scenery';
import { LAYER_FILES, type LayerSet, type SettingKey } from './layers';
import { BANDS, ORDER, PARALLAX, partsFor, planLayers, withLocNames } from './layer-draw';
import { drawScenery, LOW_TRACK_TOP, TRACK_END } from './scenery-draw';
import layerDrawSource from './layer-draw.ts?raw';

const bmp = (w: number, h: number, tag: string) => ({ width: w, height: h, tag }) as unknown as ImageBitmap;
/** A loader stand-in: `own` settings have their own layers (1,000 px wide tiles at the 1080p band heights), others S1's. */
function sets(own: SettingKey[]): (s: SettingKey) => LayerSet | null {
  const make = (s: SettingKey): LayerSet => ({
    from: s,
    anchors: {},
    layers: Object.fromEntries(LAYER_FILES[s].map((n) => [n, bmp(1000, n.startsWith('far') ? 222 : n === 'mid' ? 228 : n === 'fence' ? 64 : 56, `${s}/${n}`)])),
  });
  return (s) => (own.includes(s) ? make(s) : own.includes('s1') ? make('s1') : null);
}
const at = (center: number, still = false) => planJourney({ center, span: 0.05 }, still);
const tag = (b: ImageBitmap) => (b as unknown as { tag: string }).tag;

describe('layer renderer (AC-FE-42, FR-262, FR-263, FR-267, A-740)', () => {
  it('AC-FE-42: each setting draws its own layers in FR-262 order with parallax far 0.25, mid 0.6, fence and near 1.0', () => {
    expect(PARALLAX).toEqual({ far: 0.25, mid: 0.6, fence: 1, near: 1 });
    const all = sets(['s1', 's2', 's3', 's4', 's5']);
    for (const [center, s] of [[0.1, 's1'], [0.3, 's2'], [0.5, 's3'], [0.7, 's4'], [0.9, 's5']] as const) {
      const { ops, normal } = planLayers(at(center), 0, all);
      expect(normal).toBe(false);
      expect(ops.map((o) => o.name)).toEqual(ORDER.filter((n) => LAYER_FILES[s].includes(n)));
      expect(ops.every((o) => o.from === s && tag(o.bitmap).startsWith(s) && o.alpha === 1)).toBe(true);
    }
    for (const scroll of [0, 400, 1234.5]) {
      const ops = planLayers(at(0.1), scroll, all).ops;
      const x = (n: string) => ops.find((o) => o.name === n)!;
      const expectOffset = (n: string, p: number) => expect(x(n).x).toBeCloseTo(-(((scroll * p) % x(n).tileW) + x(n).tileW) % x(n).tileW, 6);
      expectOffset('far-sky', 0.25);
      expectOffset('mid', 0.6);
      expectOffset('fence', 1);
      expectOffset('near', 1);
    }
  });

  it("AC-FE-42, AC-FE-56: the fence layer's bottom sits on the lowered track's top; no layer reaches into a track row", () => {
    expect(BANDS.fence.bottom).toBe(LOW_TRACK_TOP);
    expect(BANDS).toEqual({ far: { top: 48, bottom: (263 * 720) / 1080 }, mid: { top: LOW_TRACK_TOP - (164 * 720) / 1080, bottom: LOW_TRACK_TOP }, fence: { top: LOW_TRACK_TOP - (64 * 720) / 1080, bottom: (325 * 720) / 1080 }, near: { top: TRACK_END, bottom: 656 } });
    for (const o of planLayers(at(0.1), 0, sets(['s1'])).ops) {
      expect(o.y + o.h <= LOW_TRACK_TOP + 1e-9 || o.y >= TRACK_END, `${o.name}`).toBe(true);
      expect(o.tileW).toBeCloseTo((1000 * o.h) / o.bitmap.height, 6); // the bitmap scaled to its band
    }
  });

  // RV-ux-1-01: the stubs above are built from the bands, so a wrong band agreed with them. These are the shipped files.
  it('AC-FE-42, AC-FE-43 (RV-ux-1-01): every placed layer is drawn at the size it was painted, so its tile is as wide as anchors.json is laid out for', () => {
    const bytes = (f: string) => readFileSync(`public/art/themes/newyear/bg/${f}`);
    const json = (f: string) => JSON.parse(new TextDecoder().decode(bytes(f))) as unknown;
    /** A WebP's pixel size from its header: extended (VP8X), lossless (VP8L) or lossy (VP8). */
    const size = (f: string): [number, number] => {
      const b = bytes(f);
      const u16 = (i: number) => b[i]! | (b[i + 1]! << 8);
      const kind = String.fromCharCode(...b.slice(12, 16));
      if (kind === 'VP8X') return [(u16(24) | (b[26]! << 16)) + 1, (u16(27) | (b[29]! << 16)) + 1];
      if (kind === 'VP8L') return [(u16(21) & 0x3fff) + 1, (((u16(23) << 2) | (u16(21) >> 14)) & 0x3fff) + 1];
      if (kind === 'VP8 ') return [u16(26) & 0x3fff, u16(28) & 0x3fff];
      throw new Error(`${f}: not a WebP`);
    };
    const settings = json('index.json') as SettingKey[];
    expect(settings.length).toBeGreaterThan(0);
    const wrong: string[] = [];
    for (const s of settings) {
      const { tileWidth } = json(`${s}/anchors.json`) as { tileWidth: number };
      const set: LayerSet = { from: s, anchors: {}, layers: Object.fromEntries(LAYER_FILES[s].map((n) => [n, bmp(...size(`${s}/${n}.webp`), n)])) };
      const ops = planLayers(at([0.1, 0.3, 0.5, 0.7, 0.9][Number(s[1]) - 1]!), 0, () => set).ops;
      expect(ops.map((o) => o.name)).toEqual(ORDER.filter((n) => LAYER_FILES[s].includes(n)));
      for (const o of ops) {
        // 1 stage px is 1.5 px at 1080p: the band holds the art's own height, and the tile the width the anchors use
        if (Math.abs(o.h * 1.5 - o.bitmap.height) > 0.01 || Math.abs(o.tileW - tileWidth) > 0.01) wrong.push(`${s}/${o.name}: ${o.bitmap.height} px art in a ${(o.h * 1.5).toFixed(1)} px band, tile ${o.tileW.toFixed(1)} for anchors laid out on ${tileWidth}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('AC-FE-42: the 4% blends cross-fade the two settings; under still a blend snaps at its 0.5 point', () => {
    const all = sets(['s1', 's2', 's3', 's4', 's5']);
    const plan = at(0.4);
    expect(plan.from).not.toBe(plan.to);
    const ops = planLayers(plan, 0, all).ops;
    const alpha = (s: string) => ops.filter((o) => o.from === s).map((o) => o.alpha);
    expect(new Set(alpha('s2')).size).toBe(1);
    expect(alpha('s2')[0]! + alpha('s3')[0]!).toBeCloseTo(1, 9);
    for (const o of planLayers(at(0.4, true), 0, all).ops) expect(o.alpha).toBe(1);
  });

  it('AC-FE-42 (RV-fe-1-01): with only S1 listed a blend is S1 once at full opacity, moving on without a jump, so the market parts hang on one mid layer', () => {
    const s1 = sets(['s1']);
    for (const change of [0.2, 0.4, 0.6, 0.8]) {
      const blends = [-0.019, -0.01, 0, 0.01, 0.019].map((d) => at(change + d)).filter((q) => q.from !== q.to);
      expect(blends.length, `${change}`).toBeGreaterThan(2);
      for (const q of blends) {
        const { ops, normal } = planLayers(q, 1234.5, s1);
        expect(normal).toBe(false);
        expect(ops.map((o) => o.name), `${change} w ${q.w}`).toEqual(ORDER.filter((n) => LAYER_FILES.s1.includes(n))); // each layer once
        expect(ops.every((o) => o.from === 's1' && o.alpha === 1)).toBe(true);
        // crowd, lanterns, branches and awnings are placed on this one mid op: the same place as outside the blend
        const mid = ops.find((o) => o.name === 'mid')!;
        const before = planLayers(at(0.1), 1234.5, s1).ops.find((o) => o.name === 'mid')!;
        expect([mid.x, mid.tileW]).toEqual([before.x, before.tileW]);
      }
    }
    // S1 and S5 listed: the change from S4 (S1 standing in) to S5 still cross-fades two sets
    expect(new Set(planLayers(at(0.8), 0, sets(['s1', 's5'])).ops.map((o) => o.from))).toEqual(new Set(['s1', 's5']));
  });

  it('AC-FE-42: an unlisted setting draws S1 layers and keeps its own header name (FR-267, FR-268)', () => {
    const { ops } = planLayers(at(0.7), 0, sets(['s1']));
    expect(ops.every((o) => o.setting === 's4' && o.from === 's1')).toBe(true);
    const ny = themeById('newyear')!;
    expect(withLocNames(arenaStrings.vi, ny, 'vi').loc_s4).toBe('Làng quê');
    expect(withLocNames(arenaStrings.en, ny, 'en').loc_s1).toBe('Tết market');
    expect(withLocNames(arenaStrings.en, themeById('normal')!, 'en')).toBe(arenaStrings.en);
  });

  it('AC-FE-42: with S1 missing, the Normal scenery with the New Year track; only petals, sparkles (as switched), lion dance, UI animate-in and finish burst animate', () => {
    expect(planLayers(at(0.3), 0, sets([]))).toEqual({ ops: [], normal: true });
    const ny = forcedOn(themeById('newyear')!);
    const on = partsFor(ny, true);
    expect(PART_KEYS.filter((k) => on[k])).toEqual(['petals', 'sparkles', 'lionDance', 'uiIn', 'finishBurst']);
    expect(partsFor(themeById('newyear')!, true).sparkles).toBe(false); // as its switch says
    expect(partsFor(ny, false)).toBe(ny.parts);
  });

  it('AC-FE-42: tiling holds at every course length (ADR-014): every offset lies in (-tile, 0] and the tiles cover the view', () => {
    for (const scroll of [0, 1e3, 12_345.678, 1e6, 3.2e7]) {
      for (const o of planLayers(at(0.9), scroll, sets(['s1', 's5'])).ops) {
        expect(o.x).toBeLessThanOrEqual(0);
        expect(o.x).toBeGreaterThan(-o.tileW);
        expect(Math.ceil((1280 - o.x) / o.tileW)).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('AC-FE-42: layered, the scenery graphics draw only the track, lane lines, markers, arches and bridge, in the entry colours', () => {
    const fills: { c: number; y: number; h: number }[] = [];
    let c = 0;
    const g = { clear: () => g, fillStyle: (x: number) => ((c = x), g), fillRect: (_x: number, y: number, _w: number, h: number) => (fills.push({ c, y, h }), g), fillCircle: () => g };
    const ny = themeById('newyear')!;
    drawScenery(g as unknown as Phaser.GameObjects.Graphics, { center: 0.45, span: 0.05 }, true, 0, 'checker', 0, false, ny, null, 60, true);
    const colours = new Set(fills.map((f) => f.c));
    for (const k of ['road', 'roadDark', 'laneLine', 'speck'] as const) expect(colours.has(hex(ny.colors[k])), k).toBe(true);
    // no sky band, no setting ground, no fence rail and no foreground field: nothing fills y 48 to 196 across the stage
    const norm = themeById('normal')!;
    for (const k of ['field', 'fence'] as const) expect(colours.has(hex(norm.colors[k])), k).toBe(false);
    expect(fills.filter((f) => f.y >= 48 && f.y + f.h <= 196 && f.h > 30)).toEqual([]);
  });

  it('AC-FE-42: pure: no clock, random or engine', () => {
    expect(layerDrawSource).not.toMatch(/Math\.random|\bDate\b|performance\.now|from '[^']*engine/);
  });
});

// The run-speed item (WI-20261223-03, d994fbf3) makes the course's length on screen follow the clock: the view's span and
// the blends scale by courseK. The market street is tied to the camera, so it must hold at every preset. 15 s is no preset.
describe('the Tết market at every clock (WI-20261223-03 FR-240 to FR-250)', () => {
  const CLOCKS = [30, 60, 90, 120, 180, 300, 600];
  const ny = themeById('newyear')!;
  const AREA = { x0: 0, y0: 48, w: 1280, h: 608 };
  const anchors = JSON.parse(new TextDecoder().decode(readFileSync('public/art/themes/newyear/bg/s1/anchors.json'))) as LayerSet['anchors'];
  /** The shipped S1 sizes. */
  const HEIGHT: Record<string, number> = { 'far-sky': 138, 'far-roofs': 138, mid: 164, fence: 64, near: 56 };
  const s1: LayerSet = { from: 's1', anchors, layers: Object.fromEntries(LAYER_FILES.s1.map((n) => [n, bmp(4096, HEIGHT[n]!, `s1/${n}`)])) };
  /** The camera along a course, start to finish, in steps far smaller than a view, with the travel the arena keeps. */
  const course = (clock: number, steps: number, each: (view: View, scroll: number) => void) => {
    const k = courseK(clock);
    const travel = new TrackScroll();
    for (let i = 0; i <= steps; i++) {
      const view = viewTarget({ followedPos: i / steps, candidatePositions: [i / steps], finalStretch: false }, k);
      each(view, planScenery(view, AREA, false, travel.at(view, AREA.w)).scroll);
    }
  };

  it('tiling: from start to finish every layer is drawn once at full opacity and covers the stage, with only S1 listed', () => {
    for (const clock of CLOCKS) {
      course(clock, 4000, (view, scroll) => {
        const { ops, normal } = planLayers(planJourney(view, false, courseK(clock)), scroll, () => s1);
        if (normal || ops.length !== 5 || ops.some((o) => o.alpha !== 1 || o.x > 0 || o.x <= -o.tileW)) throw new Error(`${clock} s at ${view.center}`);
      });
    }
  });

  it('anchors: the crowd, lanterns and stalls keep their place in the street at every clock, never over the caps', () => {
    for (const clock of CLOCKS) {
      let seen = 0;
      course(clock, 400, (view, scroll) => {
        const mid = planLayers(planJourney(view, false, courseK(clock)), scroll, () => s1).ops.find((o) => o.name === 'mid')!;
        const f = marketFrame({ anchors, mid, scroll, phaseMs: 1234, still: false, parts: ny.parts, cutStep: 0 });
        expect(f.crowd.length).toBeLessThanOrEqual(MAX.crowd);
        expect(f.lanterns.length).toBeLessThanOrEqual(MAX.lanterns);
        for (const [part, list] of [['crowd', f.crowd], ['lantern', f.lanterns], ['branch', f.branches], ['awning', f.awnings]] as const) {
          for (const it of list) {
            const at = (((it.x - mid.x) % mid.tileW) + mid.tileW) % mid.tileW;
            const want = (anchors[part] as readonly { x: number }[])[it.k]!.x;
            expect(Math.min(Math.abs(at - want), mid.tileW - Math.abs(at - want)), `${clock} s ${part} ${it.k}`).toBeLessThan(0.01);
            seen++;
          }
        }
      });
      expect(seen).toBeGreaterThan(1000);
    }
  });

  it('speed: the street passes at the same px per second at every clock', () => {
    // mid-course, at the course's mean pace (one course per clock)
    const rate = (clock: number) => {
      const k = courseK(clock);
      const travel = new TrackScroll();
      const at = (t: number) => travel.at(viewTarget({ followedPos: t / clock, candidatePositions: [t / clock], finalStretch: false }, k), AREA.w);
      const a = at(clock / 2);
      for (let i = 1; i < 60; i++) at(clock / 2 + i / 60);
      return at(clock / 2 + 1) - a;
    };
    const at180 = rate(180);
    expect(at180).toBeGreaterThan(50);
    for (const clock of CLOCKS) expect(rate(clock), `${clock} s`).toBeCloseTo(at180, 6);
  });

  it('setting changes: two different sets cross-fade over the widened blend; the dusk and fireworks belong to the last setting', () => {
    const all = sets(['s1', 's2', 's3', 's4', 's5']);
    for (const clock of CLOCKS) {
      const k = courseK(clock);
      const half = blendWidth(k) / 2;
      for (const edge of [0.2, 0.4, 0.6, 0.8]) {
        const froms = (c: number) => new Set(planLayers(planJourney({ center: c, span: 0.05 * k }, false, k), 0, all).ops.map((o) => o.from)).size;
        expect([froms(edge - half * 1.01), froms(edge - half * 0.5), froms(edge + half * 0.5), froms(edge + half * 1.01)], `${clock} s at ${edge}`).toEqual([1, 2, 2, 1]);
      }
      let shown = 0;
      course(clock, 400, (view, scroll) => {
        for (const phase of [0, 700, 1400, 2100, 2800, 3500]) {
          const n = fireworks(view, phase, false, 0, ny.ornament!.burst, scroll).length;
          expect(n).toBeLessThanOrEqual(4);
          if (view.center < 0.8) expect(n).toBe(0);
          shown += n;
        }
      });
      expect(shown, `${clock} s: the finish show`).toBeGreaterThan(0);
    }
  });

  it('lion dance: whole passes inside the clock: 1, 2, 2, 3, 5, 8 and 15', () => {
    const passes = CLOCKS.map((clock) => {
      const starts = new Set<number>();
      for (let ms = 0; ms <= clock * 1000; ms += 100) {
        const l = lionAt(ms, clock, false);
        if (l) starts.add(l.start);
      }
      return starts.size;
    });
    expect(passes).toEqual([1, 2, 2, 3, 5, 8, 15]);
  });
});

// WI-20261224-01 AC-FE-04, AC-FE-05 (FR-312 to FR-314, FR-319, NFR-174, NFR-175): the race's fireworks, the finale and the wait.
import { describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Role } from '../engine';
import { themeById } from '../styles/themes';
import { BURST_LIFE } from './burst';
import { CameraView, courseK, stretchTightens, viewTarget } from './camera';
import { settingAt } from './journey';
import anchorsJson from '../../public/art/themes/newyear/bg/s1/anchors.json';
import type { AnchorPoint } from './layers';
import { FW_KEEP_OUT, placed } from './market';
import { burstFrame, FINALE, FINALE_MS, finaleAt, finishWait, FRAMES, GLOW_FRAME, glowAlpha, paintSheet, pieceRects, RaceShow, SHEET, type SkyBurst } from './sky-show';
import { SkyTint, tintTarget } from './sky';
import { TrackScroll } from './scenery';

const NY = themeById('newyear')!;
const anchors = anchorsJson as unknown as { branch: AnchorPoint[] };
const VIEW = { center: 0.5, span: 0.05 };
const clear = (b: SkyBurst) => FW_KEEP_OUT.every((k) => Math.hypot(Math.max(k.x0 - b.x, 0, b.x - k.x1), Math.max(k.y0 - b.y, 0, b.y - k.y1)) >= b.r + 8);
const onScreen = (b: SkyBurst) => b.x + b.r > 0 && b.x - b.r < 1280;

/** A whole race with the game's own pacing, camera, scroll and tint: the bursts of every frame until the leader finishes. */
function race(clock: number, seed: number, fps: number, avoid = true) {
  const game = createGame(roster.roles as Role[]);
  game.confirmSetup({ names: Array.from({ length: 20 }, (_, i) => `n${i}`), clockSeconds: clock, seed });
  game.revealDone();
  game.startRace(0);
  const [camera, track, tint, show] = [new CameraView(), new TrackScroll(), new SkyTint(), new RaceShow()];
  const k = courseK(clock);
  const frames: { t: number; last: boolean; list: SkyBurst[]; seen: number }[] = [];
  for (let f = 0; ; f++) {
    const t = (f * 1000) / fps;
    game.advance(t);
    const s = game.snapshot();
    const pos = s.top10.map((l) => Math.min(1, s.positions[l]!));
    const stretch = s.state === 'RACING' && s.remainingMs <= clock * 100 + 10_000;
    const view = camera.step(viewTarget({ followedPos: pos[0]!, candidatePositions: pos, finalStretch: stretchTightens(stretch, pos[0]!) }, k), 0, 1000 / fps, false, k);
    if (pos[0]! >= 1) return frames;
    // the page's clock runs on its own: any phase
    const phase = 987_654.3 * seed + t;
    if (tint.step(1000 / fps, tintTarget(view.center, clock, false)).dusk < 0.1) continue;
    const scroll = track.at(view, 1280);
    const trees = placed(anchors.branch, { x: -(((scroll * 0.6) % 2730.67) + 2730.67) % 2730.67, tileW: 2730.67 }, 64, 99);
    const list = show.step(view, scroll, phase, false, NY, avoid ? trees : []);
    // seen: more than half of a burst beside every big crown, 62 px either side of its middle (the outer branches: 40)
    frames.push({ t, last: settingAt(view.center) === 4, list: [...list], seen: list.filter((b) => onScreen(b) && trees.every((a) => a.y > 150 || Math.abs(a.x - b.x) > 40)).length });
  }
}

describe('fireworks through the race (AC-FE-04)', () => {
  const RACES = [30, 60, 90, 120, 180, 300, 600].flatMap((clock) => (clock <= 60 ? [1, 2, 3, 4, 5] : clock <= 180 ? [1, 2] : [1]).map((seed) => ({ clock, seed })));

  it.each(RACES)('$clock s, seed $seed: 2 or 3 bursts nearly always, never none for a second, none pops, every limit holds', ({ clock, seed }) => {
    const frames = race(clock, seed, 30);
    const share = [0, 0, 0, 0, 0];
    let noneSince: number | null = null;
    /** Bursts in the air: a burst keeps its pair, its radius and its height but for the fall. */
    let air: { x: number; y: number; r: number; pair: number; t0: number }[] = [];
    const starts: { x: number; r: number; t: number }[] = [];
    for (const { t, last, list } of frames) {
      const seen = list.filter(onScreen);
      share[seen.length]! += 1 / frames.length;
      if (seen.length) noneSince = null;
      else expect(t - (noneSince ??= t), `none from ${noneSince}`).toBeLessThanOrEqual(1000);
      expect(list.length).toBeLessThanOrEqual(4);
      expect(list.length).toBeLessThanOrEqual(last ? 4 : 3); // the leader never goes back out of the last setting
      const now = list.map((b) => {
        expect(b.r >= 20 && b.r <= 24 && b.y - b.r >= 50 && clear(b), `${JSON.stringify(b)} at ${t}`).toBe(true);
        if (b.alpha === 1) expect(b.y + b.r).toBeLessThanOrEqual(98);
        const was = air.find((a) => a.pair === b.pair && a.r === b.r && b.y - a.y >= 0 && b.y - a.y < 5 && Math.abs(a.x - b.x) < 12);
        if (!was) {
          expect(b.ring, `appears open at ${t}`).toBe(true);
          starts.push({ x: b.x, r: b.r, t });
        }
        return { x: b.x, y: was?.y ?? b.y, r: b.r, pair: b.pair, t0: was?.t0 ?? t };
      });
      for (const a of air) if (!now.some((b) => b.t0 === a.t0 && b.pair === a.pair)) expect(t - a.t0, `vanishes at ${t}`).toBeGreaterThan(BURST_LIFE * 1000 - (a.t0 === frames[0]!.t ? 340 : 70)); // the first may join within its ring
      air = now;
      for (const a of list) {
        const x0 = a.x - a.r;
        expect(list.filter((b) => b.x + b.r > x0 && b.x - b.r < x0 + 341).length).toBeLessThanOrEqual(4);
      }
    }
    for (const a of starts) for (const x0 of [a.x - a.r, a.x + a.r - 341]) expect(starts.filter((b) => b.t >= a.t && b.t <= a.t + 1000 && b.x + b.r > x0 && b.x - b.r < x0 + 341).length).toBeLessThanOrEqual(2);
    expect(share[2]! + share[3]! + share[4]!, `shares ${share.map((x) => x.toFixed(2))}`).toBeGreaterThan(0.85);
  }, 30_000);

  it('launches look for the gaps between the big trees: 2 or more in full view most of the time, and more than without looking', () => {
    const share = (avoid: boolean) => {
      const all = [30, 60, 180].flatMap((clock) => [1, 2, 3].flatMap((seed) => race(clock, seed, 15, avoid)));
      return all.filter((f) => f.seen >= 2).length / all.length;
    };
    const [blind, looking] = [share(false), share(true)];
    expect(looking).toBeGreaterThan(0.85);
    expect(looking).toBeGreaterThan(blind + 0.05);
  }, 30_000);

  it('at 80% of the course the fourth place joins with a new burst; behind it an open one plays to its end', () => {
    const show = new RaceShow();
    const at = (center: number, ph: number) => show.step({ center, span: 0.05 }, 0, ph, false, NY).map((b) => b.x >= 1000 && b.pair === ((Math.floor((ph - 2000) / 2400) + 3) % 3));
    for (let ph = 0; ph < 4500; ph += 10) expect(at(0.79, ph)).not.toContain(true);
    expect(at(0.81, 5000)).not.toContain(true); // it would have begun at 4.4 s
    for (let ph = 5010; ph < 6800; ph += 10) at(0.81, ph);
    expect(at(0.81, 6810)).toContain(true);
    for (let ph = 6820; ph < 8600; ph += 10) expect(at(0.79, ph)).toContain(true);
    for (let ph = 8600; ph < 14_000; ph += 10) expect(at(0.79, ph)).not.toContain(true);
  });

  it('a camera jump or a new start of the show leaves no burst over a panel and none already open', () => {
    const show = new RaceShow();
    for (let ph = 0; ph < 20_000; ph += 16) for (const b of show.step(VIEW, ph % 3000 < 1500 ? 0 : 9000, ph, false, NY)) expect(clear(b)).toBe(true);
    show.reset();
    expect(show.step(VIEW, 0, 24_000 + 1200, false, NY).every((b) => b.ring)).toBe(true);
  });

  it('the finale takes over: the bursts that show fade out within 0.3 s, at most 8 with the finale\'s own', () => {
    const last = { ...VIEW, center: 1 };
    for (let from = 0; from < 2400; from += 50) {
      const show = new RaceShow();
      let list: readonly SkyBurst[] = [];
      for (let t = 0; t <= 4800 + from; t += 50) list = show.step(last, 0, t, false, NY);
      let before = list.map((b) => b.alpha).reduce((a, b) => a + b, 0) + 0.001;
      for (let ms = 0; ms < 400; ms += 16) {
        const own = finaleAt(ms, false, 900)!.bursts.length;
        const left = show.leave(ms, 8 - own);
        expect(own + left.length).toBeLessThanOrEqual(8);
        if (ms === 0) {
          expect(left.length).toBe(Math.min(3, list.length));
          // only one in the last of its own fade may be missing
          for (const b of list) if (!left.some((l) => l.x === b.x)) expect(b.alpha).toBe(0.45);
        }
        const sum = left.reduce((a, b) => a + b.alpha, 0);
        expect(sum).toBeLessThan(before);
        if (sum > 0) before = sum;
        else break;
      }
      expect(show.leave(300, 8)).toEqual([]);
    }
  });

  it('FR-314: under still three open bursts in fixed places, whatever the phase and the camera', () => {
    const show = new RaceShow();
    const a = show.step({ center: 0.3, span: 0.05 }, 1000, 0, true, NY);
    expect(a.map((b) => [b.x, b.y, b.r, b.alpha, b.ring])).toEqual([[60, 74, 24, 1, false], [850, 74, 24, 1, false], [990, 73, 22, 1, false]]);
    expect(a.every(clear)).toBe(true);
    expect(show.step({ center: 0.9, span: 0.2 }, 9000, 777, true, NY)).toEqual(a);
  });

  it('§4a: cut step 4 leaves one burst, step 6 none, moving or still', () => {
    const most = (suiteCut: number, still: boolean) => {
      const show = new RaceShow();
      return Math.max(...Array.from({ length: 800 }, (_, i) => show.step({ center: 0.9, span: 0.05 }, 0, i * 16, still, { ...NY, suiteCut }).length));
    };
    expect([most(0, false), most(4, false), most(6, false), most(4, true), most(6, true)]).toEqual([4, 1, 0, 1, 0]);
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
    const strongest = (ms: number) => Math.max(...at(ms).pieces.map((p) => p.alpha));
    expect([2199, 2350, 2499].map((ms) => strongest(ms) > 0.99)).toEqual([true, false, false]);
    expect(at(2500).pieces).toHaveLength(0);
    expect(at(900, -40).pieces).toHaveLength(0); // the arch is off screen: only the fireworks
    expect(at(900, -40).bursts.length).toBeGreaterThan(0);
  });

  it('NFR-165: pieces show only above the heads, y 176, so none passes between the runners; the sky and the arch stay full of them', () => {
    for (let ms = 0; ms < 2500; ms += 20) {
      const pieces = finaleAt(ms, false, 640)!.pieces;
      for (const p of pieces) if (p.y >= 176) expect(p.alpha, `y ${p.y} at ${ms}`).toBe(0);
      if (ms >= 300 && ms <= 1000) expect(pieces.filter((p) => p.alpha > 0.5 && p.y > 56).length, `at ${ms}`).toBeGreaterThanOrEqual(60);
      if (ms <= 1800) expect(Math.max(...pieces.map((p) => p.x)) - Math.min(...pieces.map((p) => p.x))).toBeGreaterThanOrEqual(ms * 0.5);
    }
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

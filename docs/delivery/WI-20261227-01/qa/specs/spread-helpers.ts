// WI-20261227-01 QA: steps a harness race at 60 frames a second in held page time and reads where every runner is drawn.
// `at` and `widen` are worked out from the drawn x, the engine's positions and the camera view, never read from the code
// under test: x = 1280 × (at + (leader − centre) / span) for the leader, and the others' gaps to it times `widen`.
import { expect, type Page } from '@playwright/test';
import { figureBox, overlapShare } from '../src/arena/draw';
import { installSteps } from './stepped';

export const W = 1280; // the stage's width; trace().shown[].x is in stage px at every viewport
const FRAME = 1000 / 60;
/** One frame of slack on a time limit, for the frame that carries the change. */
export const SLACK_MS = 2 * FRAME;
export const PAN_MS = 400;

export interface Frame {
  t: number;
  state: string;
  c: number;
  span: number;
  followed: number;
  leader: number;
  /** The leader's position, at most 1. */
  p: number;
  pos: number[];
  /** Drawn runners: lane, x, foot y, scale. */
  shown: [number, number, number, number][];
  /** The progress bar's window as course shares, and the leader's label. */
  win: [number, number];
  pct: string;
}
export type Until = { leader: number } | { ms: number } | { state: string } | { followed: number | 'leader' };

export interface Open { n: number; clock: number; seed?: number; theme?: string; reduced?: boolean; query?: string }

/** The start line with time held; go() leaves it. */
export async function openRace(page: Page, o: Open): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  await installSteps(page);
  await page.goto(`arena.html?n=${o.n}&seed=${o.seed ?? 1}&clock=${o.clock}&lang=vi&theme=${o.theme ?? 'normal'}&hold=1${o.query ?? ''}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  await expect.poll(() => page.evaluate(() => (window.__arenaTest!.trace() as { shown: unknown[] }).shown.length), { timeout: 60_000 }).toBeGreaterThan(0);
  await page.evaluate(() => window.__steps.hold());
}
export const go = (page: Page) => page.evaluate(() => window.__arenaTest!.start!());

/** Steps to `until` and returns every `stride`-th frame. */
export const record = (page: Page, until: Until, stride = 1): Promise<Frame[]> =>
  page.evaluate(
    async ({ until, stride, FRAME }) => {
      const api = window.__arenaTest!;
      const bar = document.querySelector<HTMLElement>('.ar-window')!;
      const pct = document.querySelector<HTMLElement>('[data-testid=leader-pct]')!;
      const out: Frame[] = [];
      const max = 330_000 / FRAME; // a 300 s race, whole
      for (let i = 0; ; i++) {
        if (i > max) throw new Error(`record: ${JSON.stringify(until)} not reached`);
        window.__steps.step(FRAME);
        await window.__steps.turn();
        const tr = api.trace() as { at: number; view: { center: number; span: number }; followed: number; shown: { lane: number; x: number; footY: number; scale: number }[] };
        const r = api.race();
        const leader = r.positions.indexOf(Math.max(...r.positions));
        const p = Math.min(1, r.positions[leader]!);
        const done =
          'leader' in until ? p >= until.leader
          : 'ms' in until ? (i + 1) * FRAME >= until.ms
          : 'state' in until ? r.state === until.state
          : tr.followed === (until.followed === 'leader' ? leader : until.followed);
        if (i % stride === 0 || done)
          out.push({
            t: tr.at, state: r.state, c: tr.view.center, span: tr.view.span, followed: tr.followed, leader, p,
            pos: r.positions.map((x) => Number(x.toFixed(8))),
            shown: tr.shown.map((s) => [s.lane, Number(s.x.toFixed(4)), Number(s.footY.toFixed(1)), s.scale]),
            win: [(parseFloat(bar.style.left) - 470) / 770, (parseFloat(bar.style.left) - 470 + parseFloat(bar.style.width)) / 770], // BAR_X, BAR_W in overlay.ts
            pct: pct.hidden ? '' : (pct.textContent ?? ''),
          });
        if (done) return out;
      }
    },
    { until, stride, FRAME },
  );

/** Finds a runner by number and presses Enter, with the page's time held. */
export async function find(page: Page, lane: number): Promise<void> {
  await page.getByTestId('find-input').fill(String(lane + 1));
  await expect(page.getByTestId('find-result')).not.toHaveCount(0);
  await page.getByTestId('find-input').press('Enter');
}
export const followLeader = (page: Page) => page.getByTestId('follow-leader').click();

// ---------- what a frame shows ----------

const xOf = (f: Frame, lane: number) => f.shown.find((s) => s[0] === lane)?.[1];
/** Where a lane's centre stands, as a share of the width. */
export const share = (f: Frame, lane: number): number => (xOf(f, lane) ?? NaN) / W;
/** The place the view gives the leader: 0.65 spread, 0.4 today. */
export const at = (f: Frame): number => share(f, f.leader) - (f.p - f.c) / f.span;
/** How much wider than true the gaps to the leader are; NaN while nobody is 20 px or more behind. */
export function widen(f: Frame): number {
  const L = xOf(f, f.leader)!;
  let best: [number, number] = [0, NaN];
  for (const [l, x] of f.shown) {
    const gap = ((f.p - f.pos[l]!) / f.span) * W;
    if (gap > best[0]) best = [gap, (L - x) / gap];
  }
  return best[0] >= 20 ? best[1] : NaN;
}
/** The largest distance in px between a drawn runner and where the view at a647a12f draws it. Runners over the line run out past it and are left out. */
export const todayError = (f: Frame, pos: readonly number[] = f.pos): number =>
  Math.max(0, ...f.shown.filter(([l]) => pos[l]! <= 1).map(([l, x]) => Math.abs(x - W * (0.4 + (pos[l]! - f.c) / f.span))));
/** The largest distance in px between a drawn runner and one factor for all runners. */
export function oneFactorError(f: Frame): number {
  const k = widen(f);
  if (Number.isNaN(k)) return 0;
  const L = xOf(f, f.leader)!;
  return Math.max(...f.shown.filter(([l]) => f.pos[l]! <= 1).map(([l, x]) => Math.abs(x - (L - (k * (f.p - f.pos[l]!) * W) / f.span))));
}
const onScreen = (f: Frame) => f.shown.map(([, x, y, s]) => figureBox(x, y, s)).filter((b) => b.x1 > 0 && b.x0 < W);
export const seen = (f: Frame): number => onScreen(f).length;
/** Percent of the runners on screen whose box overlaps another's by more than half. */
export function crowding(f: Frame): number {
  const bs = onScreen(f);
  return (100 * bs.filter((b, i) => bs.some((q, j) => j !== i && overlapShare(b, q) > 0.5)).length) / bs.length;
}
/** Pairs drawn in the wrong order. */
export function wrongPairs(f: Frame): number {
  const xs = [...f.shown].filter(([l]) => f.pos[l]! <= 1).sort((a, b) => f.pos[a[0]]! - f.pos[b[0]]!);
  return xs.filter((s, i) => i > 0 && s[1] < xs[i - 1]![1] - 0.01).length;
}
/** The bar's window against the part of the track the scenery shows. */
export const windowError = (f: Frame, a = at(f)): number => {
  const cap = (x: number) => Math.min(1, Math.max(0, x));
  return Math.max(Math.abs(f.win[0] - cap(f.c - f.span * a)), Math.abs(f.win[1] - cap(f.c + f.span * (1 - a))));
};

// ---------- what a race shows (every frame recorded, stride 1) ----------

export const racing = (fs: Frame[]) => fs.filter((f) => f.state === 'RACING');
/** The first frames with the leader at 10%, 20% … 80%. */
export const milestones = (fs: Frame[]) => [1, 2, 3, 4, 5, 6, 7, 8].map((m) => racing(fs).find((f) => f.p >= m / 10)!);
/** Stage px the ground moves back between two frames: the camera's travel less the move of the leader's place. */
const ground = (a: Frame, b: Frame) => ((b.c - a.c) / b.span - (at(b) - at(a))) * W;
/** NFR-211, by phase: [runner-frames on screen, those moving back over the ground faster than 10 px/s]. */
export function slides(fs: Frame[]): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = { '0-1': [0, 0], '1-3': [0, 0], '3-6': [0, 0], '6-85%': [0, 0] };
  const r = racing(fs);
  for (let i = 1; i < r.length; i++) {
    const [a, b] = [r[i - 1]!, r[i]!];
    if (b.p >= 0.85) break;
    const t = (b.t - r[0]!.t) / 1000;
    const e = out[t < 1 ? '0-1' : t < 3 ? '1-3' : t < 6 ? '3-6' : '6-85%']!;
    const g = ground(a, b);
    const was = new Map(a.shown.map((s) => [s[0], s[1]]));
    for (const [l, x] of b.shown) {
      if (x <= 0 || x >= W || !was.has(l)) continue;
      e[0]++;
      if ((x - was.get(l)! + g) * (1000 / (b.t - a.t)) < -10) e[1]++;
    }
  }
  return out;
}
/** px/s of ground from GO to the leader at 85%. */
export function groundRate(fs: Frame[]): number {
  const r = racing(fs).filter((f) => f.p <= 0.85);
  let px = 0;
  for (let i = 1; i < r.length; i++) px += ground(r[i - 1]!, r[i]!);
  return (px * 1000) / (r.at(-1)!.t - r[0]!.t);
}
/** FR-419: frames in which the drawn gap to the back of the pack grows by more than half the leader's advance (and more than the true gap). */
export function growthBreaks(fs: Frame[]): number {
  let n = 0;
  for (let i = 1; i < fs.length; i++) {
    const [a, b] = [fs[i - 1]!, fs[i]!];
    if (Number.isNaN(widen(a)) || Number.isNaN(widen(b))) continue;
    const gap = (f: Frame) => f.p - [...f.pos].sort((x, y) => x - y)[Math.floor(f.pos.length * 0.05)]!;
    if (widen(b) * gap(b) > Math.max(gap(b), widen(a) * gap(a) + 0.5 * (b.p - a.p)) + 1e-5) n++;
  }
  return n;
}
/** The largest change of the leader's place from one frame to the next. */
export const largestAtStep = (fs: Frame[]) => Math.max(0, ...fs.slice(1).map((f, i) => Math.abs(at(f) - at(fs[i]!))));
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** The frames from `ms` after the first one that follows `lane`. */
export function settled(fs: Frame[], lane: number | 'leader', ms = PAN_MS + SLACK_MS): Frame[] {
  const first = fs.find((f) => f.followed === (lane === 'leader' ? f.leader : lane));
  return first ? fs.filter((f) => f.t >= first.t + ms) : [];
}

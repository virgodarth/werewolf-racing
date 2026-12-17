// WI-20261210-01 AC-FE-15 (was WI-02 AC-FE-12): animations by state and the finish beat, read through the harness's
// trace of what each drawn lane shows (window.__arenaTest.trace()). The 30 s preset (A-209). A race where nobody
// crosses (picked runners idle, the rest defeat) cannot be made through the harness, whose engine is paced; it is
// proved in animation.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { trace, waitFrames } from './helpers';

const EVIDENCE = process.env.EVIDENCE_DIR;
const status = (p: Page) => p.getByTestId('arena-status');

/** Samples one drawn lane's frame number and the draw time over `ms`, in the page, once per animation frame. */
const sampleFrames = (p: Page, ms: number) =>
  p.evaluate(
    (span) =>
      new Promise<{ at: number; frame: number; anim: string }[]>((resolve) => {
        const out: { at: number; frame: number; anim: string }[] = [];
        const t0 = performance.now();
        let lane: number | null = null; // follow one lane: the rank order changes while racing
        const f = () => {
          const t = window.__arenaTest!.trace() as { at: number; shown: { lane: number; frame: number; anim: string }[] };
          const s = lane === null ? t.shown[0] : t.shown.find((x) => x.lane === lane);
          if (s && lane === null) lane = s.lane;
          if (s) out.push({ at: t.at, frame: s.frame, anim: s.anim });
          if (performance.now() - t0 < span) requestAnimationFrame(f);
          else resolve(out);
        };
        requestAnimationFrame(f);
      }),
    ms,
  );

/** Frames per ms from samples: counts frame changes, with wrap-around after frame 7. */
const msPerFrame = (s: { at: number; frame: number }[]) => {
  let steps = 0;
  for (let i = 1; i < s.length; i++) steps += (s[i]!.frame - s[i - 1]!.frame + 8) % 8;
  return (s.at(-1)!.at - s[0]!.at) / steps;
};

test('a, c: idle at 150 ms, run at 60 to 120 ms by speed, no lockstep, a stride bob; victory and idle after the finish; onFinishShown once 1,500 ms after FINISHED', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('arena.html?n=30&seed=1&clock=30&lang=en');
  await expect(status(page)).toHaveText('Get ready', { timeout: 30_000 });
  await expect.poll(async () => (await trace(page)).shown.map((s) => s.anim)).toEqual(Array(30).fill('idle')); // row 34: all 30 in view are drawn
  // QA-06: timing, not only the animation name. 1.2 s of idle frames, then 1.2 s of run frames.
  const idle = (await sampleFrames(page, 1200)).filter((s) => s.anim === 'idle');
  expect(msPerFrame(idle)).toBeGreaterThan(135);
  expect(msPerFrame(idle)).toBeLessThan(165);
  await expect(status(page)).toHaveText('In progress', { timeout: 10_000 });
  await expect.poll(async () => new Set((await trace(page)).shown.map((s) => s.anim))).toEqual(new Set(['run']));
  const run = (await sampleFrames(page, 1200)).filter((s) => s.anim === 'run');
  // Natural movement a (Virgo, 2026-12-09): the run frame time follows the runner's speed, within 60 to 120 ms.
  expect(msPerFrame(run)).toBeGreaterThan(55);
  expect(msPerFrame(run)).toBeLessThan(125);
  // b: drawn characters are not in lockstep; d: they bob while running.
  const now = await trace(page);
  expect(new Set(now.shown.map((s) => s.frame)).size).toBeGreaterThan(1);
  await expect.poll(async () => (await trace(page)).shown.some((s) => s.bob > 0)).toBe(true);
  // RV-FE-23: per lane, not on average. Engine speeds are 0.75x to 1.25x base, so legs run at 64 to 107 ms; no
  // drawn lane, re-entering ones included, may sit at the 60 ms clamp. 3 s of frames, about 9 re-entries.
  const fastest = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let min = Infinity;
        const t0 = performance.now();
        const f = () => {
          for (const s of (window.__arenaTest!.trace() as { shown: { anim: string; runMs: number }[] }).shown) {
            if (s.anim === 'run') min = Math.min(min, s.runMs);
          }
          if (performance.now() - t0 < 3000) requestAnimationFrame(f);
          else resolve(min);
        };
        requestAnimationFrame(f);
      }),
  );
  expect(fastest).toBeGreaterThan(60);

  // AC-FE-15 a: from its crossing the winner plays victory while the race runs on (state RACING after the winner).
  await expect(page.getByTestId('event-log')).toContainText('winner lane', { timeout: 60_000 });
  const winnerLane = Number((await page.getByTestId('event-log').textContent())!.match(/winner lane (\d+)/)![1]);
  await expect.poll(async () => (await trace(page)).shown.find((s) => s.lane === winnerLane)?.anim).toBe('victory');
  await expect(status(page)).toHaveText('Finished', { timeout: 60_000 });
  // Every runner of this race crossed: the winner keeps victory, followed as the leader at 0.5x (AC-FE-09 b, amended
  // 2026-12-11: the leader is not zoomed); later finishers idle.
  const t = await trace(page);
  expect(t.shown.find((s) => s.lane === winnerLane)!.scale).toBe(0.5);
  for (const s of t.shown.filter((x) => x.lane !== winnerLane)) expect(s.anim).toBe('idle');
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/arena-finish-victory-idle.png` });
  // c: exactly one onFinishShown, 1,500 ms after the first FINISHED frame (one frame of slack).
  await expect(page.getByTestId('event-log')).toContainText('onFinishShown');
  await waitFrames(page, 60); // QA-02: a window of frames in which a second call would show
  const done = await trace(page);
  expect(done.finishShownAt).toHaveLength(1);
  const after = done.finishShownAt[0]! - done.finishedAt!;
  expect(after).toBeGreaterThanOrEqual(1500);
  expect(after).toBeLessThan(1550);
  expect((await page.getByTestId('event-log').textContent())!.match(/onFinishShown/g)).toHaveLength(1);
});

test('d: under prefers-reduced-motion every character holds frame 0, and a find moves the camera in one cut', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`arena.html?seed=1&clock=30&lang=en&names=${encodeURIComponent('An|Bình|Chi|Dũng|Em')}`);
  await expect(status(page)).toHaveText('In progress', { timeout: 30_000 });
  const samples = await sampleFrames(page, 600);
  expect(samples.length).toBeGreaterThan(10);
  for (const s of samples) expect(s.frame).toBe(0);
  for (const s of (await trace(page)).shown) expect(s.bob).toBe(0); // no bob under reduced motion
  // QA-06: the camera cuts. The frame the target becomes the 1.0x character, it is already at its final x.
  const before = await trace(page);
  const target = before.shown.find((s) => s.scale !== 1)!.lane;
  const name = ['An', 'Bình', 'Chi', 'Dũng', 'Em'][target]!;
  await page.getByTestId('find-input').fill(name);
  await page.getByTestId('find-input').press('Enter'); // A-382 (WI-20261211-01 T-FE-12, §8): one match shows its row; Enter follows
  await expect.poll(async () => (await trace(page)).shown.find((s) => s.lane === target)?.scale, { timeout: 1000 }).toBe(1);
  const a = (await trace(page)).shown.find((s) => s.lane === target)!.x;
  await waitFrames(page, 2);
  const b = (await trace(page)).shown.find((s) => s.lane === target)!.x;
  expect(Math.abs(b - a)).toBeLessThan(20); // no pan: frame to frame it moves only with the race, not across the stage
  await expect(status(page)).toHaveText('Finished', { timeout: 60_000 });
  await waitFrames(page, 30);
  for (const s of (await trace(page)).shown) expect(s.frame).toBe(0);
});

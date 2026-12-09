// AC-FE-12: animations by state and the finish moment. Read through the harness's trace of what each drawn
// lane shows (window.__arenaTest.trace()). The timeout pick (c) is proved in animation.test.ts: at clock ≥ 22 s the
// engine's frozen movement model gives no timeout seed (40,000 races searched, slowest finish 21.9 s).
import { expect, test, type Page } from '@playwright/test';

const EVIDENCE = process.env.EVIDENCE_DIR;
type Shown = { lane: number; anim: string; frame: number; scale: number };
type Trace = { winnerAt: number | null; celebrateFrom: number | null; finishShownAt: number[]; shown: Shown[] };
const trace = (p: Page) => p.evaluate(() => window.__arenaTest?.trace() as Trace | undefined);
const status = (p: Page) => p.getByTestId('arena-status');

test('a, b, d: idle in the countdown, run while racing, then victory and defeat; onFinishShown once at +1,500 ms', async ({ page }) => {
  await page.goto('arena.html?n=30&seed=1&clock=60&lang=en');
  await expect(status(page)).toHaveText('Get ready', { timeout: 30_000 });
  await expect.poll(async () => (await trace(page))?.shown.map((s) => s.anim) ?? []).toEqual(Array(10).fill('idle'));
  await expect(status(page)).toHaveText('Racing', { timeout: 10_000 });
  await expect.poll(async () => new Set((await trace(page))?.shown.map((s) => s.anim))).toEqual(new Set(['run']));
  // Frames advance while racing.
  const f1 = (await trace(page))!.shown[0]!.frame;
  await expect.poll(async () => (await trace(page))!.shown[0]!.frame, { timeout: 2000 }).not.toBe(f1);

  await expect(status(page)).toHaveText('Finished', { timeout: 60_000 });
  const winnerLane = Number((await page.getByTestId('event-log').textContent())!.match(/winner lane (\d+)/)![1]);
  await expect.poll(async () => (await trace(page))!.shown.find((s) => s.lane === winnerLane)?.anim).toBe('victory');
  const t = (await trace(page))!;
  expect(t.shown.find((s) => s.lane === winnerLane)!.scale).toBe(1);
  for (const s of t.shown.filter((x) => x.lane !== winnerLane)) expect(s.anim).toBe('defeat');
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/finish-success-victory-defeat.png` });
  // Defeat plays once (8 x 120 ms) and holds its last frame.
  await page.waitForTimeout(1100);
  for (const s of (await trace(page))!.shown.filter((x) => x.lane !== winnerLane)) expect(s.frame).toBe(7);
  // d: exactly one onFinishShown, 1,500 ms after the winner event (one frame of slack).
  await expect(page.getByTestId('event-log')).toContainText('onFinishShown');
  await page.waitForTimeout(1000);
  const done = (await trace(page))!;
  expect(done.finishShownAt).toHaveLength(1);
  const after = done.finishShownAt[0]! - done.winnerAt!;
  expect(after).toBeGreaterThanOrEqual(1500);
  expect(after).toBeLessThan(1550);
  expect((await page.getByTestId('event-log').textContent())!.match(/onFinishShown/g)).toHaveLength(1);
});

test('e: under prefers-reduced-motion every character holds frame 0', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('arena.html?n=30&seed=1&clock=60&lang=en');
  await expect(status(page)).toHaveText('Racing', { timeout: 30_000 });
  for (let i = 0; i < 5; i++) {
    const t = (await trace(page))!;
    expect(t.shown.length).toBeGreaterThan(0);
    for (const s of t.shown) expect(s.frame).toBe(0);
    await page.waitForTimeout(150);
  }
  await expect(status(page)).toHaveText('Finished', { timeout: 60_000 });
  await page.waitForTimeout(500);
  for (const s of (await trace(page))!.shown) expect(s.frame).toBe(0);
});

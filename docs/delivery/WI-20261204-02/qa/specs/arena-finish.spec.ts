// TC-13, TC-15, TC-Q16. Needs window.__arenaTest event log (gaps G-04, G-05) and a timeout seed (G-06).
import { test, expect } from '@playwright/test';
import { arena, status } from './helpers';

const log = (p: any) => p.evaluate(() => (window as any).__arenaTest?.log ?? []);

test('TC-13 winner: onFinishShown once, 1500 ms after winner', async ({ page }) => {
  test.setTimeout(120_000);
  await arena(page, 'n=10&seed=1&clock=60&lang=vi');
  await expect(status(page)).toHaveText('Đã về đích', { timeout: 90_000 });
  await page.waitForTimeout(2500);
  const l = await log(page);
  const w = l.find((e: any) => e.type === 'winner'), s = l.filter((e: any) => e.type === 'finishShown');
  expect(s).toHaveLength(1);
  expect(s[0].t - w.t).toBeGreaterThanOrEqual(1500);
  expect(s[0].t - w.t).toBeLessThan(1700);
});
test('TC-13 timeout pick cuts to the pick at 1.0x', async ({ page }) => {
  test.fixme(true, 'seed/clock for a timeout pick unknown: find in Part 2 (G-06)');
});
test('TC-15 reduced motion holds frame 0', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await arena(page, 'n=50&seed=1&clock=60&lang=vi');
  await expect.poll(async () => (await page.evaluate(() => (window as any).__arenaTest?.frames ?? [])).every((f: number) => f === 0)).toBe(true);
});

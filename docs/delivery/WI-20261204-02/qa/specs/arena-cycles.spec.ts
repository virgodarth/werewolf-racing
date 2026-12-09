// TC-16. Launch Chrome with --js-flags=--expose-gc (set in playwright.config launchOptions.args).
import { test, expect } from '@playwright/test';
import { arena } from './helpers';

test('TC-16 20 cycles keep heap within 10%', async ({ page }) => {
  test.setTimeout(300_000);
  await arena(page, 'n=200&seed=1&clock=60&lang=vi&cycles=20');
  const heap = () => page.evaluate(() => { (window as any).gc(); return (performance as any).memory.usedJSHeapSize as number; });
  await expect.poll(() => page.evaluate(() => (window as any).__arenaTest?.cycle ?? 0), { timeout: 120_000 }).toBeGreaterThanOrEqual(1);
  const first = await heap();
  await expect.poll(() => page.evaluate(() => (window as any).__arenaTest?.cycle ?? 0), { timeout: 240_000 }).toBeGreaterThanOrEqual(20);
  expect(Math.abs((await heap()) - first) / first).toBeLessThanOrEqual(0.1);
  expect(await page.evaluate(() => (window as any).__arenaTest.created)).toEqual({ arenas: 1 }); // reuse, not recreate
});

// TC-03, TC-17 (last line), TC-Q20. AC-FE-03 a, d; AC-FE-11 e.
import { expect, test } from '@playwright/test';
import { url } from './_shared';

const SEEDS = Array.from({ length: Number(process.env.FAIR ?? 10) }, (_, i) => i + 1);
type Log = { calls: unknown[]; hashes: string[] };
const run = async (browser: import('@playwright/test').Browser, seed: number, extra: string, reduced: boolean) => {
  const ctx = await browser.newContext({ reducedMotion: reduced ? 'reduce' : 'no-preference', viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  await page.clock.install({ time: 0 });
  await page.goto(url({ seed, clock: 30, extra: `log=1&freeze=1&${extra}` }));
  await page.clock.runFor(40_000);
  const log = await page.evaluate(() => (window.__arenaTest as unknown as { log(): Log }).log());
  await ctx.close();
  return JSON.stringify(log);
};

for (const seed of SEEDS) {
  test(`scenery and role lines never change the race, seed ${seed}`, async ({ browser }) => {
    const base = await run(browser, seed, 'scenery=1', false);
    expect(await run(browser, seed, 'scenery=0', false)).toBe(base);
    expect(await run(browser, seed, 'scenery=1', true)).toBe(base);
    expect(await run(browser, seed, 'scenery=0', true)).toBe(base);
    expect(await run(browser, seed, 'scenery=1&rolelines=0', false)).toBe(base);
  });
}

test('selections send no engine command: same seed, same places and times', async ({ page }) => {
  const result = async (select: boolean) => {
    await page.clock.install({ time: 0 });
    await page.goto(url({ seed: 3, clock: 30, extra: 'log=1&freeze=1' }));
    if (select) {
      await page.clock.runFor(5_000);
      await page.getByTestId('find-input').fill('148');
      await page.getByTestId('find-option').first().click();
    }
    await page.clock.runFor(40_000);
    return page.evaluate(() => JSON.stringify((window.__arenaTest as unknown as { log(): { calls: unknown[] } }).log().calls));
  };
  const a = await result(false);
  expect(await result(true)).toBe(a);
});

// WI-20261227-01 TC-04 b (AC-FE-08): real time, headed, nothing else running:
// PERF=1 pnpm exec playwright test e2e/spread-perf.spec.ts --headed
import { expect, test } from '@playwright/test';
import type { ArenaPerf } from '../src/arena/perf';

test.skip(!process.env.PERF, 'PERF=1 only: headed Chrome with the GPU on the reference Mac');
test.use({ headless: false, viewport: { width: 1920, height: 1080 }, launchOptions: { args: [] } });

for (const night of [0, 1]) {
  test(`TC-04 b: 200 names, 30 s, New Year, night ${night}: median 55 fps, 1% low 45 fps`, async ({ page }) => {
    await page.goto(`arena.html?n=200&seed=1&clock=30&lang=vi&theme=newyear&night=${night}`);
    await expect.poll(() => page.evaluate(() => !!window.__arenaPerf), { timeout: 90_000 }).toBe(true);
    const p = (await page.evaluate(() => window.__arenaPerf)) as ArenaPerf;
    console.log(`TC-04 b night ${night}: median ${p.medianFps.toFixed(1)}, 1% low ${p.low1Fps.toFixed(1)}`);
    expect.soft(p.medianFps).toBeGreaterThanOrEqual(55);
    expect.soft(p.low1Fps).toBeGreaterThanOrEqual(45);
  });
}

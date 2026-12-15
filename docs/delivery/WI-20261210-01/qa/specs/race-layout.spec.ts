import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
// TC-28: 3 seeded 200-runner races at 60 s, 1920x1080, leader followed and find=5 (arena.html harness).
// Reads window.__arenaPerf; key names are ASSUMED (Gap G2): frames, tagCollisionFrames, followedXShare35to45, maxPanMs, areaShare, bottomBandShare.
test.use({ viewport: { width: 1920, height: 1080 } });
for (const find of ['', '&find=5']) for (const seed of [11, 22, 33]) {
  test(`TC-28 layout seed ${seed}${find}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(`./arena.html?n=200&seed=${seed}&clock=60${find}`);
    await page.getByTestId('harness').waitFor();
    await expect(page.getByTestId('harness-status')).toHaveText(/done|finished/i, { timeout: 90_000 });
    const p = await page.evaluate(() => (window as any).__arenaPerf);
    expect(p.tagCollisionFrames).toBe(0);
    expect(p.followedXShare35to45).toBeGreaterThanOrEqual(0.95);
    expect(p.maxPanMs).toBeLessThanOrEqual(400 + 50);
    expect(p.areaShare).toBeGreaterThanOrEqual(0.75);
    expect(p.bottomBandShare).toBeLessThanOrEqual(0.10);
  });
}

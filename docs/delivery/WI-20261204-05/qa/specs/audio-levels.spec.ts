// TC-05 (render part), TC-09, TC-Q17. Draft. AC-FE-06 a. Assumes window.__audioLevels (Gap 2).
import { test, expect } from '@playwright/test';
test('TC-09/Q17: offline levels', async ({ page }) => {
  await page.goto('./audio.html');
  await page.waitForFunction(() => (window as any).__audioLevels?.done === true, undefined, { timeout: 60_000 });
  const L = await page.evaluate(() => (window as any).__audioLevels as { cues: Record<string, { kind: 'bed' | 'oneshot'; peakDb: number; rmsDb: number }>; mix: { peakDb: number }; duck: { db: number; ms: number } });
  expect(Object.keys(L.cues)).toHaveLength(15);
  expect(L.mix.peakDb).toBeLessThanOrEqual(-1);
  for (const [id, c] of Object.entries(L.cues)) {
    if (c.kind === 'bed') { expect(c.rmsDb, id).toBeGreaterThanOrEqual(-24); expect(c.rmsDb, id).toBeLessThanOrEqual(-18); }
    else expect(c.rmsDb, id).toBeLessThanOrEqual(-12);
  }
  expect(Math.abs(L.duck.db)).toBeGreaterThanOrEqual(5); expect(Math.abs(L.duck.db)).toBeLessThanOrEqual(7);
  expect(L.duck.ms).toBeLessThanOrEqual(50);
});

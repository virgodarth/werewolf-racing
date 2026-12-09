// TC-10, TC-Q01, TC-Q02, TC-Q19, TC-Q25
import { test, expect } from '@playwright/test';
import { arena, perf, status, waitFinished } from './helpers';

for (const q of ['n=0&seed=1&clock=60', 'n=201&seed=1&clock=60', 'n=10&seed=1&clock=21', 'n=10&seed=1&clock=901', 'n=abc&seed=1&clock=60']) {
  test(`TC-Q01 rejects ${q}`, async ({ page }) => {
    await arena(page, `${q}&lang=en`);
    await expect(page.getByText(/1.{1,3}200/)).toBeVisible();
    await expect(page.getByText(/22.{1,3}900/)).toBeVisible();
    await expect(status(page)).toHaveCount(0);
  });
}
for (const q of ['n=1&clock=22', 'n=200&clock=900']) {
  test(`TC-Q02 starts ${q}`, async ({ page }) => {
    await arena(page, `${q}&seed=1&lang=en`);
    await expect(status(page)).toBeVisible();
  });
}
test('TC-Q25 app shell does not mount the arena', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveCount(0);
});
for (const seed of [1, 2, 3]) {
  test(`TC-10 perf record seed ${seed}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    expect(await perf(page.goto(`/arena.html?n=200&seed=${seed}&clock=60&lang=vi`).then(() => page))).toBeFalsy(); // TC-Q19: absent before FINISHED
    await waitFinished(page, 120_000);
    const p = await perf(page);
    for (const k of ['device', 'medianFps', 'low1Fps', 'longFrames', 'uploadLongFrames', 'peakTextureBytes', 'artBytes', 'popInFrames', 'finishPlaceholderFrames', 'heapBytes']) expect(p).toHaveProperty(k);
    expect(p.peakTextureBytes).toBeLessThanOrEqual(64 * 1024 * 1024);
    await expect(page.getByTestId('perf-panel')).toContainText(String(Math.round(p.medianFps)));
  });
}

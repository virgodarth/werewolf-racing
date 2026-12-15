import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
// TC-26: needs Chrome with --js-flags=--expose-gc (see e2e config). 20 Đua lại rounds with skip, then 20 stop rounds.
test.setTimeout(30 * 60_000);
test('TC-26 heap after round 20 within 10% of round 10 (Race again)', async ({ page }) => {
  await openApp(page); await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await toReady(page, names(20), 30);
  const heaps: number[] = [];
  for (let i = 1; i <= 20; i++) {
    const t0 = Date.now();
    await page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ }).click();
    await startButton(page).click();
    await page.getByRole('button', { name: /Xem kết quả|See results/ }).click({ timeout: 60_000 });
    await page.getByRole('button', { name: /Kết quả chung cuộc|Final results/ }).click({ timeout: 30_000 });
    await page.getByRole('button', { name: /Đua lại|Race again/ }).click();
    await expect(page.getByRole('button', { name: /Ra vạch xuất phát|To the start line|Bắt đầu đua/ }).first()).toBeVisible({ timeout: 1_000 });
    if (i === 10 || i === 20) heaps.push(await page.evaluate(async () => { (window as any).gc?.(); await new Promise((r) => setTimeout(r, 50)); return (performance as any).memory.usedJSHeapSize; }));
    void t0;
  }
  expect(heaps[1]).toBeLessThanOrEqual(heaps[0] * 1.1);
});

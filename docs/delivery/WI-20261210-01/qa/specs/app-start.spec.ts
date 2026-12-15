import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
const deal = dealButton;
test.describe('TC-19, TC-20, TC-Q06, TC-Q23', () => {
  test('TC-19 paste to RACING in <= 5 actions and <= 10 s waiting', async ({ page }) => {
    await openApp(page);
    await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click(); // not counted (A-138)
    const t0 = Date.now(); let actions = 0;
    await fillSetup(page, names(200)); actions++;                 // paste
    await deal(page).click(); actions++;                          // Chia vai (60 s kept)
    await stateIs(page, 'READY', 10_000);
    const ra = page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ });
    await expect(ra).toBeFocused(); await ra.click(); actions++;
    await expect(startButton(page)).toBeFocused();
    await startButton(page).click(); actions++;
    await stateIs(page, 'RACING', 10_000);
    expect(actions).toBeLessThanOrEqual(5);
    expect(Date.now() - t0).toBeLessThan(40_000); // waiting measured by Part 2 trace; coarse bound here
  });
  test('TC-20 Đếm lại returns to the start line with the same list; withdrawn at GO', async ({ page }) => {
    await openApp(page); await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
    await toReady(page, names(20, 'Ai'));
    await page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ }).click();
    await startButton(page).click();
    await page.getByRole('button', { name: /Đếm lại|Restart countdown/ }).click();
    await expect(startButton(page)).toBeVisible();
    await expect(page.getByText(/Đã dừng đua/)).toHaveCount(0);
    await expect(page.getByLabel(/Người chạy, mỗi dòng một tên/)).toHaveCount(0); // no Setup frame
    await startButton(page).click();
    await stateIs(page, 'RACING', 10_000);
    await expect(page.getByRole('button', { name: /Đếm lại|Restart countdown/ })).toHaveCount(0); // TC-Q06
    await expect(page.getByRole('button', { name: /Dừng đua|Stop race/ })).toBeFocused();
  });
});

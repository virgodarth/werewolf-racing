import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
test('TC-22 winner card, count, Xem kết quả after 3 crossings, Verification', async ({ page }) => {
  await openApp(page); await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await toReady(page, names(20), 30);
  await page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ }).click();
  await startButton(page).click();
  await expect(page.getByText('Đã về đích 1 / 20')).toBeVisible({ timeout: 40_000 });
  await expect(page.getByRole('button', { name: /Dừng đua|Stop race/ })).toHaveCount(0); // TC-Q08
  const skip = page.getByRole('button', { name: /Xem kết quả|See results/ });
  await expect(skip).toBeFocused({ timeout: 20_000 });
  await skip.click();
  await expect(page.locator('[data-screen=verification]')).toBeVisible(); // [assumed]
});

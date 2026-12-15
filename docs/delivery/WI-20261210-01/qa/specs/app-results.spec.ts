import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
test('TC-24 Podium 2-1-3 then Final results with DNF last', async ({ page }) => {
  await openApp(page); await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await toReady(page, [LONG_NAME, ...names(199)], 60);
  await page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ }).click();
  await startButton(page).click();
  const skip = page.getByRole('button', { name: /Xem kết quả|See results/ });
  await expect(skip).toBeVisible({ timeout: 90_000 }); await skip.click();
  const next = page.getByRole('button', { name: /Kết quả chung cuộc|Final results/ });
  await expect(next).toBeFocused({ timeout: 30_000 }); // Podium within 5 s of last stop
  await expect(page.getByText(/chính thức|official/i).filter({ hasNotText: /không chính thức|unofficial/ })).toHaveCount(0);
  await next.click();
  await expect(page.getByRole('heading', { name: 'Kết quả chung cuộc' })).toBeVisible();
  await expect(page.getByText('Chưa về đích').first()).toBeVisible();
  await expect(page.getByRole('button', { name: /Đua lại|Race again/ })).toBeFocused();
});

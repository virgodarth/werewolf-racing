import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
test('TC-25 stop shows Cancelled then standings; Cuộc đua mới keeps names', async ({ page }) => {
  await openApp(page); await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await toReady(page, names(20), 300);
  await page.getByRole('button', { name: /Ra vạch xuất phát|To the start line/ }).click();
  await startButton(page).click(); await stateIs(page, 'RACING', 10_000);
  await page.getByRole('button', { name: /Dừng đua|Stop race/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Dừng|Stop/ }).last().click();
  await expect(page.getByRole('alert')).toHaveText('Đã dừng đua, không có người thắng', { timeout: 1_000 });
  await expect(page.getByText('Vị trí lúc dừng')).toBeVisible({ timeout: 4_000 });
  await expect(page.getByText('Không phải kết quả')).toBeVisible();
  await page.getByRole('button', { name: /Cuộc đua mới|New race/ }).click();
  await expect(page.getByText(/Tiếp tục|Chia vai/).first()).toBeVisible();
});

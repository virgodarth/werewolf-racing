// Finishing and Xem kết quả (WI-20261210-01 AC-FE-21), 30 s preset (A-209).
import { expect, test } from '@playwright/test';
import { evidence, flowIs, names, openApp, setLang, skipButton, startButton, toReady } from './app-helpers';

test.setTimeout(90_000);
test.use({ viewport: { width: 1920, height: 1080 } });

test('(a, b, c) the winner card and the finished count rise with each crossing; Dừng đua goes; Xem kết quả is the focused primary', async ({ page }) => {
  await openApp(page, '?seed=51');
  await toReady(page, names(12), 30);
  await startButton(page).click();
  const card = page.getByTestId('winner-card');
  await expect(card).toBeVisible({ timeout: 40_000 });
  await expect(card).toContainText(/Người thắng · Về đích sau \d+,\d\d giây/);
  await expect(card.locator('.winner-card-name')).toHaveText(/^Người chạy \d{3}$/);
  await expect(card.locator('.winner-card-role')).not.toHaveText('');
  const count = page.getByTestId('finished-count');
  await expect(count).toHaveAttribute('role', 'status');
  await expect(count).toHaveText(/^Đã về đích \d+ \/ 12$/);
  await expect(page.getByRole('button', { name: 'Dừng đua' })).toBeHidden();
  await evidence(page, 'finishing-success-vi');
  const skip = skipButton(page);
  await expect(skip).toBeVisible({ timeout: 20_000 });
  await expect(skip).toBeFocused();
  const n = Number((await count.textContent())!.match(/(\d+) \//)![1]);
  expect(n).toBeGreaterThanOrEqual(3);
  await evidence(page, 'finishing-skip-vi');
  await setLang(page, 'en');
  await expect(card).toContainText(/Winner · Crossed after \d+\.\d\d s/);
  await expect(skipButton(page)).toBeVisible();
  await evidence(page, 'finishing-skip-en');
  await skipButton(page).click();
  await flowIs(page, 'Verification', 5_000);
});

test('RV-FE-S4-02: a host typing in the find box keeps focus when Xem kết quả appears; a space typed there does not skip', async ({ page }) => {
  await openApp(page, '?seed=51');
  await toReady(page, names(12), 30);
  await startButton(page).click();
  const find = page.getByTestId('find-input');
  await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 40_000 });
  await find.click();
  await find.pressSequentially('Thu');
  await expect(skipButton(page)).toBeVisible({ timeout: 20_000 });
  await expect(find).toBeFocused();
  await page.keyboard.press('Space');
  await expect(find).toHaveValue('Thu ');
  await expect(page.locator('#app')).toHaveAttribute('data-state', 'RACING');
});

test('RV-FE-S4-04, RV-UX-SB-02: when the winner withdraws a focused Dừng đua, focus moves on; in Verification it rests on the referee panel', async ({ page }) => {
  await openApp(page, '?seed=51');
  await toReady(page, names(12), 30);
  await startButton(page).click();
  const stop = page.getByRole('button', { name: 'Dừng đua' });
  await expect(page.locator('#app')).toHaveAttribute('data-state', 'RACING', { timeout: 10_000 });
  await stop.focus();
  await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 40_000 });
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
  await expect(skipButton(page)).toBeFocused({ timeout: 20_000 });
  await page.keyboard.press('Enter');
  await flowIs(page, 'Verification', 5_000);
  await expect(page.getByRole('status').filter({ hasText: 'Trọng tài kiểm tra' })).toBeFocused();
});

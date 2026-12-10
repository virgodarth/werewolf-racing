// Stop race (AC-FE-06, AC-FE-10): TC-10, TC-11.
import { expect, test } from '@playwright/test';
import { evidence, names, openApp, screen, setLang, startButton, stateIs, toReady } from './app-helpers';

const stopButton = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /^(Dừng cuộc đua|Stop race)$/ });

test('TC-10: stop a race with no winner', async ({ page }) => {
  await openApp(page, '?seed=4');
  const list = names(50);
  await toReady(page, list, 900);
  await expect(stopButton(page)).toHaveCount(0); // not on the Reveal
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  await stopButton(page).click();
  const dialog = page.getByRole('alertdialog', { name: 'Dừng cuộc đua?' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tiếp tục đua' })).toBeFocused();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  // The race keeps moving behind it.
  const clock = page.getByRole('timer');
  const before = await clock.textContent();
  await expect(clock).not.toHaveText(before as string, { timeout: 3_000 });
  await stateIs(page, 'RACING');
  // Focus is trapped in the dialog.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Dừng, không có người thắng' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Tiếp tục đua' })).toBeFocused();
  await evidence(page, 'stop-dialog-success-vi');
  await setLang(page, 'en');
  await expect(page.getByRole('alertdialog', { name: 'Stop the race?' })).toBeVisible();
  await evidence(page, 'stop-dialog-success-en');
  await setLang(page, 'vi');
  await page.getByRole('button', { name: 'Tiếp tục đua' }).focus();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(stopButton(page)).toBeFocused();

  await stopButton(page).click();
  await page.getByRole('button', { name: 'Dừng, không có người thắng' }).click();
  const t0 = Date.now();
  await stateIs(page, 'SETUP', 1_000);
  await expect(screen(page, 'setup')).toBeVisible({ timeout: 1_000 });
  expect(Date.now() - t0).toBeLessThanOrEqual(1_000);
  await expect(page.locator('#setup-names')).toHaveValue(list.join('\n'));
  await expect(page.locator('#setup-clock')).toHaveValue('900');
  await expect(page.getByText('Cuộc đua trước đã dừng, không có người thắng. Tên và đồng hồ được giữ nguyên.')).toBeVisible();
  await evidence(page, 'setup-success-stopped-vi');
  await setLang(page, 'en');
  await expect(page.getByText('The last race was stopped with no winner. Names and clock are kept.')).toBeVisible();
  await evidence(page, 'setup-success-stopped-en');
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByText('The last race was stopped with no winner.')).toBeHidden();
});

test('TC-11: a finish beats an open stop dialog', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, '?seed=12345');
  await toReady(page, ['Thu Hà'], 22);
  await startButton(page).click();
  await stateIs(page, 'START_COUNTDOWN', 2_000);
  await stopButton(page).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await stateIs(page, 'FINISHED', 60_000);
  await expect(dialog).toBeHidden();
  await stateIs(page, 'WINNER_CELEBRATION', 10_000);
  await expect(page.locator('.winner-method')).toHaveText(/^Về đích đầu tiên sau \d+,\d giây$/);
  await expect(stopButton(page)).toHaveCount(0); // and none on Winner
});

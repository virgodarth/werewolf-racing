// Stop race, Cancelled and the standings at stop (WI-20261210-01 AC-FE-23; WI-03 TC-10, TC-11).
import { expect, test } from '@playwright/test';
import { continueRules, evidence, flowIs, names, openApp, presetRadio, screen, setLang, startButton, stateIs, toReady } from './app-helpers';

const stopButton = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ });

test('TC-10, AC-FE-23: stop a race with no winner: Cancelled for 2 s, then the standings, then New race with names and clock kept', async ({ page }) => {
  await openApp(page, '?seed=4');
  const list = names(50);
  await toReady(page, list, 120);
  await expect(stopButton(page)).toHaveCount(0); // not on the Reveal
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  await stopButton(page).click();
  const dialog = page.getByRole('alertdialog', { name: 'Dừng đua?' });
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
  // (b) within 1 s, as an alert, for 2 s
  const notice = page.getByTestId('cancel-notice');
  await expect(notice).toBeVisible({ timeout: 1_000 });
  expect(Date.now() - t0).toBeLessThanOrEqual(1_000);
  await expect(notice).toHaveAttribute('role', 'alert');
  await expect(notice).toHaveText('Đã dừng đua, không có người thắng');
  await flowIs(page, 'Cancelled');
  await stateIs(page, 'SETUP');
  await evidence(page, 'cancelled-success-vi');
  // (c) then the standings: no ranks, distance as a percentage, not a result
  const standings = page.getByTestId('standings');
  await expect(standings).toBeVisible({ timeout: 3_000 });
  expect(Date.now() - t0).toBeGreaterThanOrEqual(1_900);
  await expect(notice).toBeHidden();
  await expect(standings).toContainText('Vị trí lúc dừng');
  await expect(standings).toContainText('Không phải kết quả');
  const rows = standings.locator('.standings-row');
  await expect(rows).toHaveCount(50);
  const pcts = (await rows.locator('.standings-pct').allTextContents()).map((t) => Number(t.replace('%', '')));
  expect(pcts.every((p, i) => /^\d+$/.test(String(p)) && (i === 0 || pcts[i - 1]! >= p))).toBe(true);
  expect(pcts[0]).toBeGreaterThan(0);
  await expect(standings.locator('.rank-pos')).toHaveCount(0);
  const again = page.getByRole('button', { name: 'Cuộc đua mới' });
  await expect(again).toBeFocused();
  await evidence(page, 'standings-success-vi');
  await setLang(page, 'en');
  await expect(standings).toContainText('Positions at stop');
  await evidence(page, 'standings-success-en');
  await setLang(page, 'vi');
  // (d) its one action shows the Rules card, then Setup with names and clock kept
  await again.click();
  await flowIs(page, 'Rules');
  await continueRules(page);
  await expect(screen(page, 'setup')).toBeVisible();
  await expect(page.locator('#setup-names')).toHaveValue(list.join('\n'));
  await expect(presetRadio(page, 120)).toHaveAttribute('aria-checked', 'true');
});

test('TC-11: a finish beats an open stop dialog', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, '?seed=12345');
  await toReady(page, ['Thu Hà'], 30);
  await startButton(page).click();
  await stateIs(page, 'START_COUNTDOWN', 2_000);
  await stopButton(page).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 60_000 });
  await expect(dialog).toBeHidden();
  await expect(stopButton(page)).toBeHidden(); // withdrawn once a winner is recorded (A-198)
  await flowIs(page, 'Podium', 10_000);
  await expect(page.getByTestId('podium-place').locator('.podium-detail')).toHaveText(/^\d+,\d\d giây$/);
});

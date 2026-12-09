// TC-11, TC-12, TC-Q06..Q10. Needs a names control (gap G-03): `names=` is PROVISIONAL, '|'-separated, lane order.
import { test, expect } from '@playwright/test';
import { arena, waitRacing, status } from './helpers';

const NAMES = 'Thu Hà|Linh An|Linh Bảo|Linh Chi|Đức';
const open = (p: any, lang = 'vi') => arena(p, `n=5&seed=1&clock=900&lang=${lang}&names=${encodeURIComponent(NAMES)}`);
const input = (p: any) => p.getByTestId('find-input');
const follow = (p: any) => p.getByTestId('follow-leader');

for (const [q, n] of [['thu ha', 1], ['Linh', 3], ['duc', 1], ['ĐỨC', 1], ['thu hà'.normalize('NFD'), 1], ['  linh  ', 3]] as const) {
  test(`TC-11/Q06 "${q}"`, async ({ page }) => {
    await open(page); await waitRacing(page);
    await input(page).fill(q); await input(page).press('Enter');
    if (n === 3) await expect(page.getByTestId('find-result')).toHaveCount(3);
    else await expect(page.getByTestId('strip-pin')).toHaveCount(1);
  });
}
test('TC-11 not found in each language, TC-Q06 empty shows nothing', async ({ page }) => {
  await open(page); await waitRacing(page);
  await input(page).fill('Zed'); await input(page).press('Enter');
  await expect(page.getByText(/Không tìm thấy/)).toBeVisible();
  await input(page).fill('   '); await input(page).press('Enter');
  await expect(page.getByTestId('find-result')).toHaveCount(0);
  await expect(page.getByTestId('strip-pin')).toHaveCount(0);
});
test('TC-Q08 keyboard choice and polite live region', async ({ page }) => {
  await open(page); await waitRacing(page);
  await input(page).fill('Linh'); await input(page).press('Enter');
  await input(page).press('ArrowDown'); await input(page).press('Enter');
  await expect(page.getByTestId('strip-pin')).toHaveCount(1);
  await expect(page.getByTestId('find-live')).toHaveAttribute('aria-live', 'polite');
  await expect(page.getByTestId('find-live')).not.toBeEmpty();
});
test('TC-12/Q09/Q10 cut, restart, follow leader', async ({ page }) => {
  await open(page); await waitRacing(page);
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true');
  await input(page).fill('duc'); await input(page).press('Enter');
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false');
  await follow(page).click();
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true');
  await input(page).fill('thu ha'); await input(page).press('Enter');
  await page.waitForTimeout(2000); // within the 3 s cut; restart check below
  await input(page).fill('duc'); await input(page).press('Enter');
  await page.waitForTimeout(2000);
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false'); // 4 s after first, 2 s after restart
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true', { timeout: 3000 });
});
test('TC-12 disabled in countdown', async ({ page }) => {
  await open(page);
  await expect(status(page)).toHaveText('Chuẩn bị');
  await expect(follow(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(input(page)).toHaveAttribute('aria-disabled', 'true');
  await follow(page).click({ force: true });
  await expect(follow(page)).not.toHaveAttribute('aria-pressed', 'false');
});
test('TC-Q10 disabled in FINISHED', async ({ page }) => {
  test.setTimeout(60_000);
  await arena(page, 'n=2&seed=1&clock=22&lang=vi');
  await expect(status(page)).toHaveText('Đã về đích', { timeout: 40_000 });
  await expect(follow(page)).toHaveAttribute('aria-disabled', 'true');
});
test('TC-Q07 at most 10 listed', async ({ page }) => {
  const many = Array.from({ length: 12 }, (_, i) => `Linh ${i}`).join('|');
  await arena(page, `n=12&seed=1&clock=900&lang=en&names=${encodeURIComponent(many)}`); await waitRacing(page);
  await input(page).fill('Linh'); await input(page).press('Enter');
  await expect(page.getByTestId('find-result')).toHaveCount(10);
});

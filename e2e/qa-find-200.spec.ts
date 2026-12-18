// WI-20261211-01 QA: TC-10 and TC-Q14 at 200 runners (runner 148 "Lan Anh", runner 5 named "148"). AC-FE-10 a.
import { expect, test, type Page } from '@playwright/test';

const names = Array.from({ length: 200 }, (_, i) => (i === 147 ? 'Lan Anh' : i === 4 ? '148' : `Người chơi ${i + 1}`));
const input = (p: Page) => p.getByTestId('find-input');
const rows = (p: Page) => p.getByTestId('find-result');

test.beforeEach(async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=300&lang=vi&names=${encodeURIComponent(names.join('|'))}`);
  await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
});

for (const q of ['148', 'Người chạy 148', 'nguoi chay 148', 'Runner 148']) {
  test(`TC-10: "${q}" lists runner 148 first`, async ({ page }) => {
    await input(page).fill(q);
    await expect(page.getByTestId('find-result-name').first()).toHaveText('Lan Anh');
  });
}
test('TC-10: "lan a" includes runner 148 among the name matches', async ({ page }) => {
  await input(page).fill('lan a');
  await expect(page.getByTestId('find-result-name').filter({ hasText: 'Lan Anh' })).toHaveCount(1);
});
test('TC-10: "201" gives name matches or none, never a runner 201', async ({ page }) => {
  await input(page).fill('201');
  await expect(page.getByTestId('find-result-sub').filter({ hasText: 'Người chạy 201' })).toHaveCount(0);
});
test('TC-Q14: runner 148 and the runner named "148" both list, number match first, at most 10 rows', async ({ page }) => {
  await input(page).fill('148');
  await expect(rows(page).first()).toContainText('Lan Anh');
  await expect(page.getByTestId('find-result-name').filter({ hasText: /^148$/ })).toHaveCount(1);
  expect(await rows(page).count()).toBeLessThanOrEqual(10);
});
test('TC-Q14: "007" and "Runner  7" are runner 7; "0" gives no number match', async ({ page }) => {
  for (const q of ['007', 'Runner  7']) {
    await input(page).fill(q);
    await expect(page.getByTestId('find-result-name').first()).toHaveText('Người chơi 7');
  }
  await input(page).fill('0');
  await expect(page.getByTestId('find-result-sub').filter({ hasText: 'Người chạy 0' })).toHaveCount(0);
});

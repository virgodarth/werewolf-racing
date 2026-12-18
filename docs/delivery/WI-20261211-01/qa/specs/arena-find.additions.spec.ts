// TC-10, TC-11, TC-Q14 to Q16. AC-FE-10. To be merged into e2e/arena-find.spec.ts in Part 2.
import { expect, test, type Page } from '@playwright/test';
import { url } from './_shared';

const names = Array.from({ length: 200 }, (_, i) => (i === 147 ? 'Lan Anh' : i === 4 ? '148' : i === 5 ? '<img src=x onerror=window.__x=1>' : `Người chơi ${i + 1}`));
const open = (p: Page, lang: 'vi' | 'en' = 'vi') => p.goto(`arena.html?seed=1&clock=300&lang=${lang}&names=${encodeURIComponent(names.join('|'))}`);
const type = async (p: Page, q: string) => { await p.getByTestId('find-input').fill(q); };

test.beforeEach(async ({ page }) => { await open(page); await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 }); });

for (const [q, first] of [['148', 'Lan Anh'], ['Người chạy 148', 'Lan Anh'], ['nguoi chay 148', 'Lan Anh'], ['Runner 148', 'Lan Anh'], ['007', 'Người chơi 7'], ['Runner  7', 'Người chơi 7']] as const) {
  test(`number query "${q}" lists the runner first`, async ({ page }) => {
    await type(page, q);
    await expect(page.getByTestId('find-option').first()).toContainText(first);
  });
}
test('"lan a" includes Lan Anh among the matches', async ({ page }) => { await type(page, 'lan a'); await expect(page.getByTestId('find-option').filter({ hasText: 'Lan Anh' })).toHaveCount(1); });
test('"201" gives names or the empty line, never a runner 201', async ({ page }) => {
  await type(page, '201');
  await expect(page.getByTestId('find-option').filter({ hasText: /Người chạy 201/ })).toHaveCount(0);
});
test('0 matches: status line, role=status', async ({ page }) => {
  await type(page, 'zzzz');
  await expect(page.getByRole('status').filter({ hasText: 'Không tìm thấy “zzzz”' })).toBeVisible();
});
test('rows: listbox/option, >= 44 px, rank text, at most 10', async ({ page }) => {
  await type(page, 'Người');
  await expect(page.getByRole('listbox')).toBeVisible();
  const opts = page.getByRole('option');
  expect(await opts.count()).toBeLessThanOrEqual(10);
  await expect(opts.first()).toContainText(/Người chạy \d+ · Hạng \d+/);
  expect((await opts.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
test('the runner named "148" and runner 148 both list, number first', async ({ page }) => {
  await type(page, '148');
  const t = await page.getByTestId('find-option').allTextContents();
  expect(t[0]).toContain('Lan Anh');
  expect(t.some((x) => x.includes('148') && !x.includes('Lan Anh'))).toBe(true);
});
test('names reach rows as text only', async ({ page }) => {
  await type(page, 'img');
  await expect(page.getByTestId('find-option').first()).toContainText('<img');
  expect(await page.evaluate(() => (window as unknown as { __x?: number }).__x)).toBeUndefined();
});

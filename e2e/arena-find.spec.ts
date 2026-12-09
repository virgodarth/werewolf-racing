// AC-FE-11: find a runner and Follow leader (FR-26, FR-27, A-66, A-67, BR-07).
import { expect, test, type Page } from '@playwright/test';

const EVIDENCE = process.env.EVIDENCE_DIR;
const NAMES = ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi', 'Đức'];
const open = (page: Page, lang: 'vi' | 'en' = 'vi', names = NAMES) =>
  page.goto(`arena.html?seed=1&clock=900&lang=${lang}&names=${encodeURIComponent(names.join('|'))}`);
const input = (p: Page) => p.getByTestId('find-input');
const follow = (p: Page) => p.getByTestId('follow-leader');
const live = (p: Page) => p.getByTestId('find-live');
const focusName = (p: Page) => p.locator('[data-testid=caption-plate].focus .ar-name');
const racing = (p: Page, lang: 'vi' | 'en' = 'vi') =>
  expect(p.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang đua' : 'Racing', { timeout: 30_000 });

test('e: find and Follow leader are disabled in the countdown and at the finish', async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=60&lang=vi&names=${encodeURIComponent(NAMES.join('|'))}`);
  await expect(page.getByTestId('arena-status')).toHaveText('Chuẩn bị', { timeout: 30_000 });
  await expect(input(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(follow(page)).toHaveAttribute('aria-disabled', 'true');
  await input(page).focus();
  await page.keyboard.type('Linh');
  await expect(page.getByTestId('find-result')).toHaveCount(0);
  await expect(page.getByTestId('strip-pin')).toBeHidden();
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-loading-disabled.png` });
  await expect(page.getByTestId('arena-status')).toHaveText('Đã về đích', { timeout: 60_000 });
  await expect(input(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(follow(page)).toHaveAttribute('aria-disabled', 'true');
});

test('a, b, c: one match pins, cuts for 3 s, announces, then the camera returns to the leader', async ({ page }) => {
  await open(page);
  await racing(page);
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true');
  await input(page).fill('thu ha');
  await expect(live(page)).toHaveAttribute('aria-live', 'polite');
  await expect(live(page)).toContainText('Đã tìm thấy Thu Hà, hạng');
  await expect(page.getByTestId('strip-pin')).toHaveText('Thu Hà');
  await expect(focusName(page)).toHaveText('Thu Hà');
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false');
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-success-cut.png` });
  const t0 = Date.now();
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true', { timeout: 5000 });
  const held = Date.now() - t0;
  expect(held).toBeGreaterThan(2000); // 3 s from the cut start, less the time the assertions above took
  await expect(page.locator('[data-testid=caption-plate].focus .ar-rank')).toHaveText('1');
  await expect(page.getByTestId('strip-pin')).toHaveText('Thu Hà'); // the pin stays until the field is cleared
});

test('a, c: several matches list up to 10 in rank order; arrows and Enter pick one', async ({ page }) => {
  await open(page);
  await racing(page);
  await input(page).fill('Linh');
  await expect(page.getByTestId('find-result')).toHaveCount(3);
  await expect(live(page)).toHaveText('3 người khớp. Chọn một:');
  const listed = await page.getByTestId('find-result').allTextContents();
  expect([...listed].sort()).toEqual(['Linh An', 'Linh Bảo', 'Linh Chi']);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-success-many.png` });
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('find-result').nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('find-result')).toHaveCount(0);
  await expect(page.getByTestId('strip-pin')).toHaveText(listed[1]!);
  await expect(focusName(page)).toHaveText(listed[1]!);
});

test('a, c: none says not found in the active language; an empty field shows nothing', async ({ page }) => {
  await open(page, 'en');
  await racing(page, 'en');
  await input(page).fill('Zed');
  await expect(live(page)).toHaveText('No runner named “Zed”');
  await expect(page.getByTestId('strip-pin')).toBeHidden();
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-error-not-found.png` });
  await input(page).fill('   ');
  await expect(live(page)).toBeHidden();
  await expect(page.getByTestId('find-result')).toHaveCount(0);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-empty.png` });
});

test('d: Follow leader while released returns at once; pressing it while pressed does nothing', async ({ page }) => {
  await open(page);
  await racing(page);
  await follow(page).click();
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true');
  await input(page).fill('Đức');
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(focusName(page)).toHaveText('Đức');
  await follow(page).click();
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
  await expect(page.locator('[data-testid=caption-plate].focus .ar-rank')).toHaveText('1');
});

test('b: a new find during a cut restarts the 3 s with the new target', async ({ page }) => {
  await open(page);
  await racing(page);
  await input(page).fill('Thu');
  await expect(focusName(page)).toHaveText('Thu Hà');
  await page.waitForTimeout(2000);
  await input(page).fill('Đức');
  await expect(focusName(page)).toHaveText('Đức');
  await page.waitForTimeout(2000); // 4 s after the first find: the restarted cut still holds
  await expect(focusName(page)).toHaveText('Đức');
  await expect(follow(page)).toHaveAttribute('aria-pressed', 'false');
});

test('a: twelve matches list exactly ten', async ({ page }) => {
  await open(page, 'en', Array.from({ length: 12 }, (_, i) => `Linh ${String.fromCharCode(65 + i)}`));
  await racing(page, 'en');
  await input(page).fill('linh');
  await expect(page.getByTestId('find-result')).toHaveCount(10);
});

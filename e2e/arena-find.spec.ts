// Find a runner by number or name (WI-20261211-01 AC-FE-10; FR-104 to FR-106, A-339, A-340, A-383, Q-43; built AC-FE-11 e
// of WI-20261210-01 for the disabled states). What a selection does to the camera and the marks is journey-follow.spec.ts.
// A-382 (T-FE-12): the 3 s cut cases moved to journey-follow.spec.ts with the persistent follow that replaces the cut.
import { expect, test, type Page } from '@playwright/test';

const EVIDENCE = process.env.EVIDENCE_DIR;
const NAMES = ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi', 'Đức'];
const open = (page: Page, lang: 'vi' | 'en' = 'vi', names = NAMES, extra = '') =>
  page.goto(`arena.html?seed=1&clock=300&lang=${lang}&names=${encodeURIComponent(names.join('|'))}${extra}`);
const input = (p: Page) => p.getByTestId('find-input');
const follow = (p: Page) => p.getByTestId('follow-leader');
const live = (p: Page) => p.getByTestId('find-live');
const rows = (p: Page) => p.getByTestId('find-result');
const racing = (p: Page, lang: 'vi' | 'en' = 'vi') =>
  expect(p.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 30_000 });

test('e: find and Follow leader are disabled in the countdown; typing there lists nothing', async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=60&lang=vi&names=${encodeURIComponent(NAMES.join('|'))}`);
  await expect(page.getByTestId('arena-status')).toHaveText('Chuẩn bị', { timeout: 30_000 });
  await expect(input(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(follow(page)).toHaveAttribute('aria-disabled', 'true');
  await input(page).focus();
  await page.keyboard.type('Linh');
  await expect(rows(page)).toHaveCount(0);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-loading-disabled.png` });
});

test('b: on the start line the rows show the sprite, the name and "Người chạy {n}" with no rank', async ({ page }) => {
  await open(page, 'vi', NAMES, '&hold=1');
  await expect(page.getByTestId('leaderboard-name')).toHaveText(NAMES, { timeout: 30_000 });
  await expect(input(page)).toHaveAttribute('aria-disabled', 'false');
  await input(page).fill('Linh');
  await expect(rows(page)).toHaveCount(3);
  await expect(page.getByTestId('find-result-sub')).toHaveText(['Người chạy 2', 'Người chạy 3', 'Người chạy 4']);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-start-line-rows.png` });
});

for (const lang of ['vi', 'en'] as const) {
  test(`a, b, c: several matches: number first, then names by rank; rows of ≥ 44 px with sprite, name, number and rank (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await open(page, lang);
    await racing(page, lang);
    await input(page).fill('Linh');
    await expect(rows(page)).toHaveCount(3);
    await expect(live(page)).toHaveText(lang === 'vi' ? '3 người khớp. Chọn một:' : '3 runners match. Pick one:');
    await expect(page.getByRole('listbox', { name: lang === 'vi' ? 'Tìm người chơi' : 'Find a participant' })).toBeVisible();
    await expect(rows(page).first()).toHaveAttribute('role', 'option');
    const ranks = await rows(page).evaluateAll((els) => els.map((e) => Number((e as HTMLElement).dataset.rank)));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    const subs = await page.getByTestId('find-result-sub').allTextContents();
    const lanes = await rows(page).evaluateAll((els) => els.map((e) => Number((e as HTMLElement).dataset.lane)));
    subs.forEach((s, i) => expect(s).toBe(lang === 'vi' ? `Người chạy ${lanes[i]! + 1} · Hạng ${ranks[i]}` : `Runner ${lanes[i]! + 1} · Rank ${ranks[i]}`));
    expect([...(await page.getByTestId('find-result-name').allTextContents())].sort()).toEqual(['Linh An', 'Linh Bảo', 'Linh Chi']);
    // ≥ 44 px rows at 1080p and a 48 px sprite showing frame 0 of the idle strip
    const geo = await rows(page).first().evaluate((e) => {
      const stage = document.querySelector('[data-testid=arena-stage]') as HTMLElement;
      const k = stage.getBoundingClientRect().width / stage.offsetWidth;
      const sp = e.querySelector('.ar-find-sprite') as HTMLElement;
      return { row: e.getBoundingClientRect().height, sprite: sp.getBoundingClientRect().height, bg: getComputedStyle(sp).backgroundImage, k };
    });
    expect(geo.row).toBeGreaterThanOrEqual(44);
    expect(geo.sprite).toBeCloseTo(48, 0);
    expect(geo.bg).toMatch(/art\/(sprites\/[A-Z]\d{3}|fallback\/PLACEHOLDER)\/idle\.webp/);
    if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-success-many-${lang}.png` });
    // a number query lists that runner first
    await input(page).fill(lang === 'vi' ? 'Người chạy 3' : 'Runner 3');
    await expect(rows(page)).toHaveCount(1);
    await expect(page.getByTestId('find-result-name')).toHaveText('Linh Bảo');
    await input(page).fill('5');
    await expect(page.getByTestId('find-result-name')).toHaveText('Đức');
    await expect(rows(page).first()).toHaveAttribute('aria-selected', 'true'); // §8: the row alone, selected
    if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-success-one-${lang}.png` });
  });

  test(`c: no match says not found with role="status"; an out-of-range number gives the same line (${lang})`, async ({ page }) => {
    await open(page, lang);
    await racing(page, lang);
    await input(page).fill('Zed');
    await expect(live(page)).toHaveText(lang === 'vi' ? 'Không tìm thấy “Zed”' : 'No runner named “Zed”');
    await expect(live(page)).toHaveAttribute('role', 'status');
    await expect(rows(page)).toHaveCount(0);
    if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-error-not-found-${lang}.png` });
    await input(page).fill('6'); // five runners: 6 is out of range and no name starts with it
    await expect(live(page)).toHaveText(lang === 'vi' ? 'Không tìm thấy “6”' : 'No runner named “6”');
    await input(page).fill('   ');
    await expect(live(page)).toHaveText('');
    await expect(rows(page)).toHaveCount(0);
    if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/find-empty-${lang}.png` });
  });
}

test('a: twelve matches list exactly ten', async ({ page }) => {
  await open(page, 'en', Array.from({ length: 12 }, (_, i) => `Linh ${String.fromCharCode(65 + i)}`));
  await racing(page, 'en');
  await input(page).fill('linh');
  await expect(rows(page)).toHaveCount(10);
});

test('d: names reach the rows only through textContent (R-016)', async ({ page }) => {
  const evil = '<img src=x onerror=window.__pwned=1>';
  await open(page, 'en', [evil, 'An']);
  await racing(page, 'en');
  await input(page).fill('<img');
  await expect(page.getByTestId('find-result-name')).toHaveText(evil);
  expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
  expect(await page.locator('.ar-find-list img').count()).toBe(0);
});

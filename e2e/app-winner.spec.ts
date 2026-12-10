// Winner (AC-FE-07, AC-FE-08 d): TC-12, TC-14.
import { expect, test, type Page } from '@playwright/test';
import { evidence, LONG_NAME, names, openApp, raceToWinner, setLang, toReady } from './app-helpers';

test('TC-12: the winner screen after a finish, in English then Vietnamese', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, '?seed=21');
  await setLang(page, 'en');
  const list = names(19);
  list.splice(3, 0, LONG_NAME);
  await toReady(page, list, 60);
  await raceToWinner(page);
  const winnerName = (await page.locator('.winner-name').textContent()) ?? '';
  expect(list).toContain(winnerName);
  await expect(page.locator('.winner-name')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('.winner-role .fchip')).toHaveText(/^(Village|Werewolf|Independent|Special)$/);
  await expect(page.locator('.winner-role .role-name')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.winner-method')).toHaveText(/^First over the line after \d+\.\d s$/);
  // At most two lines of the fitted heading
  const fit = await page.locator('.winner-name').evaluate((e) => ({ h: e.scrollHeight, px: parseFloat(getComputedStyle(e).fontSize), sw: e.scrollWidth, cw: e.clientWidth }));
  expect(fit.h).toBeLessThanOrEqual(Math.ceil(fit.px * (1.15 * 2 + 0.1)) + 1); // 2 lines plus 0.05em padding each side
  expect(fit.sw).toBeLessThanOrEqual(fit.cw);
  // Victory at 256 px, animating over 8 frames
  const canvas = page.locator('canvas.victory');
  expect(await canvas.evaluate((c: HTMLCanvasElement) => [c.width, c.height, c.offsetWidth, c.offsetHeight])).toEqual([256, 256, 256, 256]);
  await expect(canvas).toHaveAttribute('data-source', /role|placeholder/);
  await expect.poll(async () => canvas.getAttribute('data-frame'), { timeout: 3_000 }).not.toBe('0');
  // Rankings: an ordered list, winner first, the top 10 in view, the rest scrolls
  const rows = page.locator('ol.rank-list > li');
  await expect(rows).toHaveCount(20);
  await expect(rows.first().locator('.rank-name')).toHaveText(winnerName);
  await expect(rows.first().locator('.rank-pos')).toHaveText('1');
  const inView = await page.locator('ol.rank-list').evaluate((ol) => {
    const box = ol.getBoundingClientRect();
    return [...ol.children].filter((li) => li.getBoundingClientRect().bottom <= box.bottom + 0.5).length;
  });
  expect(inView).toBeGreaterThanOrEqual(10);
  expect(await page.locator('ol.rank-list').evaluate((ol) => ol.scrollHeight > ol.clientHeight)).toBe(true);
  await expect(page.getByRole('button', { name: 'Race again' })).toBeFocused();
  // RV-FE-S4-01: focus on Race again tells a screen reader who won and how.
  await expect(page.getByRole('button', { name: 'Race again' })).toHaveAccessibleDescription(new RegExp(`^${winnerName} .+ First over the line after \\d+\\.\\d s$`));
  await expect(page.locator('.confetti .piece').first()).toBeAttached();
  await evidence(page, 'winner-success-finish-en');
  await setLang(page, 'vi');
  await expect(page.locator('.winner-method')).toHaveText(/^Về đích đầu tiên sau \d+,\d giây$/);
  await expect(rows.first().locator('.rank-time')).toHaveText(/^\d+,\d giây$/);
  await evidence(page, 'winner-success-finish-vi');
});

for (const size of [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
]) {
  test(`AC-FE-07 a: a 40-code-point winner name fits 2 lines at ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(size);
    await openApp(page, '?seed=1');
    await toReady(page, [LONG_NAME], 22); // one runner: this name wins
    await raceToWinner(page);
    await expect(page.locator('.winner-name')).toHaveText(LONG_NAME);
    const fit = await page.locator('.winner-name').evaluate((e) => ({ h: e.scrollHeight, px: parseFloat(getComputedStyle(e).fontSize), sw: e.scrollWidth, cw: e.clientWidth }));
    expect(fit.px).toBeGreaterThanOrEqual(64);
    expect(fit.h).toBeLessThanOrEqual(Math.ceil(fit.px * (1.15 * 2 + 0.1)) + 1); // 2 lines plus 0.05em padding each side
    expect(fit.sw).toBeLessThanOrEqual(fit.cw);
  });
}

async function session(page: Page): Promise<{ roles: string[]; winners: string[] }> {
  await openApp(page, '?seed=12345');
  await toReady(page, names(20), 22);
  const roles = await page.locator('.card').evaluateAll((cards) =>
    cards.map((c) => `${c.querySelector('.card-name')!.textContent}=${c.querySelector('.role-name')!.textContent}`).sort(),
  );
  const winners: string[] = [];
  for (let i = 0; i < 3; i++) {
    await raceToWinner(page);
    winners.push((await page.locator('.winner-name').textContent()) ?? '');
    if (i < 2) {
      await page.getByRole('button', { name: 'Đua lại' }).click();
      await expect(page.locator('[data-screen=reveal]')).toBeVisible();
    }
  }
  return { roles, winners };
}

test('TC-14: a debug seed replays the session across page loads', async ({ page }) => {
  test.setTimeout(300_000);
  const a = await session(page);
  const b = await session(page);
  expect(a.roles).toHaveLength(20);
  expect(b).toEqual(a);
});

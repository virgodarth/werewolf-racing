// QA lane, WI-20261223-03. TC-05, TC-Q01 to TC-Q05, TC-Q12 to TC-Q14 in the app shell.
// Titles start "WI-20261223-03" so `-g TC-Q02` in AC-FE-06's command never matches these cases.
import { expect, test, type Page } from '@playwright/test';
import { app, dealButton, fillSetup, flowIs, langFromStartLine, names, openApp, presetRadio, startButton, stateIs, toReady } from './app-helpers';

const group = (page: Page) => page.getByRole('radiogroup', { name: /^(Đồng hồ cuộc đua|Race clock)$/ });
// By accessible name, as AC-FE-06's presetRadio does for 600.
const marathon = (page: Page) => page.getByRole('radio', { name: /^✓? ?Marathon, 10 (phút|minutes)$/ });
const win = (page: Page) => page.getByTestId('preset-window');
const stopButton = (page: Page) => page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ });

test.use({ viewport: { width: 1920, height: 1080 } });

test('WI-20261223-03 TC-Q01 seven presets in order, 60 s checked', async ({ page }) => {
  await openApp(page);
  const radios = group(page).getByRole('radio');
  await expect(radios).toHaveCount(7);
  await expect(radios).toHaveText([/30 s/, /60 s/, /90 s/, /120 s/, /180 s/, /300 s/, /Marathon · 10:00/]);
  await expect(presetRadio(page, 60)).toHaveAttribute('aria-checked', 'true');
  await expect(radios.and(page.locator('[aria-checked=true]'))).toHaveCount(1);
});

test('WI-20261223-03 TC-Q02 Marathon label and accessible name in VI and EN; the others keep "{t} s"', async ({ page }) => {
  await openApp(page);
  await expect(page.getByRole('radio', { name: /Marathon, 10 phút$/ })).toContainText('Marathon · 10:00');
  for (const t of [30, 60, 90, 120, 180, 300]) await expect(presetRadio(page, t)).toHaveCount(1);
  await langFromStartLine(page, 'en');
  await expect(page.getByRole('radio', { name: /Marathon, 10 minutes$/ })).toContainText('Marathon · 10:00');
  for (const t of [30, 60, 90, 120, 180, 300]) await expect(presetRadio(page, t)).toHaveCount(1);
});

test('WI-20261223-03 TC-05 Marathon on setup in Vietnamese: 600 s, window 510 to 570; the harness refuses clock=450', async ({ page }) => {
  await openApp(page);
  await marathon(page).click();
  await expect(marathon(page)).toHaveAttribute('aria-checked', 'true');
  await expect(win(page)).toHaveText('Người về đích đầu tiên dự kiến sau 510 đến 570 giây');
  await page.goto('arena.html?n=1&seed=1&clock=450&lang=vi');
  await expect(page.getByTestId('harness-status')).toContainText('Not started', { timeout: 30_000 });
});

test('WI-20261223-03 TC-Q03 window in English at 600 s and 30 s', async ({ page }) => {
  await openApp(page);
  await langFromStartLine(page, 'en');
  await marathon(page).click();
  await expect(win(page)).toHaveAttribute('aria-live', 'polite');
  await expect(win(page)).toHaveText('First finish expected at 510 to 570 s');
  await presetRadio(page, 30).click();
  await expect(win(page)).toHaveText('First finish expected at 26 to 28 s');
});

test('WI-20261223-03 TC-Q04 ArrowRight from 300 s reaches the Marathon; ArrowLeft returns', async ({ page }) => {
  await openApp(page);
  await presetRadio(page, 300).click();
  await page.keyboard.press('ArrowRight');
  await expect(marathon(page)).toHaveAttribute('aria-checked', 'true');
  await expect(marathon(page)).toBeFocused();
  await expect(win(page)).toHaveText('Người về đích đầu tiên dự kiến sau 510 đến 570 giây');
  await page.keyboard.press('ArrowLeft');
  await expect(presetRadio(page, 300)).toHaveAttribute('aria-checked', 'true');
});

test('WI-20261223-03 TC-Q05 no clock control during a Marathon; after a stop, New race shows the Marathon kept', async ({ page }) => {
  await openApp(page, '?seed=4');
  await marathon(page).click();
  await toReady(page, names(2));
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  await expect(group(page)).toBeHidden();
  await stopButton(page).click();
  await page.getByRole('button', { name: 'Dừng, không có người thắng' }).click();
  await flowIs(page, 'Cancelled');
  await page.getByRole('button', { name: 'Cuộc đua mới' }).click({ timeout: 10_000 });
  await flowIs(page, /Rules|Assembly/, 10_000);
  if ((await app(page).getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await expect(marathon(page)).toHaveAttribute('aria-checked', 'true');
  await expect(win(page)).toHaveText('Người về đích đầu tiên dự kiến sau 510 đến 570 giây');
});

test('WI-20261223-03 TC-Q12 at 30 s the "Nước rút" panel shows during the race, before any finisher', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page, '?seed=1');
  await toReady(page, names(200), 30);
  await startButton(page).click();
  const panel = page.getByTestId('final-stretch');
  await expect(panel).toBeVisible({ timeout: 40_000 });
  await expect(panel).toContainText('Nước rút');
  await expect(app(page)).toHaveAttribute('data-state', 'RACING');
  await expect(page.getByTestId('finished-count')).toBeHidden();
});

test('WI-20261223-03 TC-Q13 picking the Marathon writes nothing to the address, storage or a request (R-016)', async ({ page }) => {
  const queries: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.search) queries.push(u.search);
  });
  await openApp(page);
  const href = page.url();
  await marathon(page).click();
  await fillSetup(page, ['Ánh', 'Bảo']);
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  expect(page.url()).toBe(href);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(queries.filter((q) => /600|Ánh|Bảo|%C3%81nh|B%E1%BA%A3o/.test(q))).toEqual([]);
});

for (const size of [{ width: 375, height: 812 }, { width: 1920, height: 1080 }]) {
  test(`WI-20261223-03 TC-Q14 seven presets: no clip, no overlap, inside the viewport at ${size.width}×${size.height}, VI and EN`, async ({ page }) => {
    await page.setViewportSize(size);
    await openApp(page);
    for (const lang of ['vi', 'en'] as const) {
      if (lang === 'en') await langFromStartLine(page, 'en');
      // the stage is placed before the first painted frame, but a read in the same task as the click comes earlier
      await expect(page.locator('.screen-setup .preset').first()).toBeInViewport();
      const m = await page.evaluate(() => {
        const bs = [...document.querySelectorAll<HTMLElement>('.screen-setup .preset')];
        const r = bs.map((b) => b.getBoundingClientRect());
        const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return {
          count: bs.length,
          clipped: bs.filter((b) => b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight).map((b) => b.textContent),
          overlaps: r.flatMap((a, i) => r.slice(i + 1).filter((b) => overlap(a, b)).map(() => i)),
          outside: r.filter((x) => x.left < 0 || x.right > window.innerWidth).length,
        };
      });
      expect(m.count, lang).toBe(7);
      expect(m.clipped, lang).toEqual([]);
      expect(m.overlaps, lang).toEqual([]);
      expect(m.outside, lang).toBe(0);
    }
  });
}

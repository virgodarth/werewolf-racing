// Race chrome (WI-20261210-01 AC-FE-20): the clock, Dừng đua and its v3 dialog, FinalStretch, find and Follow the leader.
import { expect, test, type Page } from '@playwright/test';
import { evidence, flowIs, names, openApp, setLang, startButton, stateIs, toReady } from './app-helpers';

test.setTimeout(90_000);

/** Rendered px of an element's font at a 1920x1080 viewport (the stage scales 1.5x). */
const fontPx = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize) * (e.getBoundingClientRect().height / (e as HTMLElement).offsetHeight || 1));

test.use({ viewport: { width: 1920, height: 1080 } });

test('(a, b) the clock reads time left in m:ss at 76 px; Dừng đua opens the v3 dialog in the countdown and in RACING', async ({ page }) => {
  await openApp(page, '?seed=21');
  await toReady(page, names(20), 60);
  await expect(page.getByTestId('race-clock-label')).toHaveText('Thời gian còn lại');
  const timer = page.getByRole('timer');
  await expect(timer).toHaveText('1:00');
  expect(await fontPx(page, '.ar-clock-digits')).toBeGreaterThanOrEqual(75);
  await expect(page.getByRole('button', { name: 'Dừng đua' })).toBeHidden(); // not in READY (A-71)
  await startButton(page).click();
  const stop = page.getByRole('button', { name: 'Dừng đua' });
  await expect(stop).toBeVisible();
  await stateIs(page, 'RACING', 10_000);
  await expect(timer).toHaveText(/^0:5\d$/);
  await stop.click();
  const dialog = page.getByRole('alertdialog', { name: 'Dừng đua?' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tiếp tục đua' })).toBeFocused();
  await evidence(page, 'race-stop-dialog-vi');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(stop).toBeFocused();
  await evidence(page, 'race-success-vi');
  await setLang(page, 'en');
  await expect(page.getByTestId('race-clock-label')).toHaveText('Time left');
  await evidence(page, 'race-success-en');
});

test('(c) FinalStretch hides the top-bar clock and shows "Nước rút" with the clock at 120 px', async ({ page }) => {
  await openApp(page, '?seed=31');
  await toReady(page, names(30), 30);
  await startButton(page).click();
  await flowIs(page, 'FinalStretch', 30_000); // 30 s preset: due at race time 17 s (AC-FE-17 b)
  const panel = page.getByTestId('final-stretch');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Nước rút');
  await expect(page.getByTestId('race-clock')).toBeHidden();
  await expect(panel.getByRole('timer')).toHaveText(/^0:1[0-3]$/);
  expect(await fontPx(page, '.stretch-clock')).toBeGreaterThanOrEqual(119);
  // RV-UX-SA-02: the lead banner sits below the panel in FinalStretch, so a lead change stays visible (both in stage px)
  const { bannerTop, panelBottom } = await page.evaluate(() => {
    const banner = document.querySelector('[data-testid=lead-banner]') as HTMLElement;
    const p = document.querySelector('[data-testid=final-stretch]') as HTMLElement;
    return { bannerTop: parseFloat(getComputedStyle(banner).top), panelBottom: p.offsetTop + p.offsetHeight };
  });
  expect(bannerTop).toBeGreaterThanOrEqual(panelBottom);
  await evidence(page, 'race-finalstretch-vi');
  await setLang(page, 'en');
  await expect(panel).toContainText('Final stretch');
  await evidence(page, 'race-finalstretch-en');
});

test('(d) find works in RACING; Follow the leader is aria-pressed and returns at once', async ({ page }) => {
  await openApp(page, '?seed=41');
  const list = names(40);
  await toReady(page, list, 60);
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  const follow = page.getByRole('button', { name: 'Theo dõi dẫn đầu' });
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  await page.getByTestId('find-input').fill(list[17]!);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('follow-status')).toHaveText('Đang theo dõi 18'); // A-382 (T-FE-13): the follow status replaces the cut notice
  await expect(follow).toHaveAttribute('aria-pressed', 'false');
  await follow.click();
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
});

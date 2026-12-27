// QA draft v3 (WI-20261223-02, Part 1, Brief v3): TC-01, TC-Q01 to TC-Q05, TC-Q20. Story 12.1 (FR-210, FR-211, FR-212 changed, NG-72, R-016).
// Dates go through openApp(page, { today }) (ruling G-02) via openAt.
import { expect, test } from '@playwright/test';
import { app, continueRules, flowIs, langFromStartLine, screen } from './app-helpers';
import { LABELS, openAt, themeSel } from './newyear-helpers';

test.describe('TC-01: the date picks the theme', () => {
  for (const [ymd, want] of [['2027-01-10', 'newyear'], ['2027-02-21', 'normal'], ['2026-12-26', 'christmas']] as const) {
    test(`TC-01 ${ymd} gives ${want}`, async ({ page }) => {
      await openAt(page, ymd);
      await expect(themeSel(page)).toHaveValue(want);
      if (want === 'newyear') await expect(themeSel(page).locator('option:checked')).toHaveText(LABELS.vi[2]);
    });
  }
});

test.describe('TC-Q01: window edges', () => {
  const cases = [['2026-11-30', 'normal'], ['2026-12-01', 'christmas'], ['2026-12-26', 'christmas'], ['2026-12-27', 'newyear'], ['2027-01-01', 'newyear'], ['2027-02-20', 'newyear'], ['2027-02-21', 'normal']] as const;
  for (const [ymd, want] of cases)
    for (const hms of ['00:00:30', '23:59:30'])
      test(`TC-Q01 ${ymd} ${hms} gives ${want}`, async ({ page }) => {
        await openAt(page, ymd, hms);
        await expect(themeSel(page)).toHaveValue(want);
      });
});

test.describe('TC-Q02: local calendar date (Asia/Ho_Chi_Minh)', () => {
  test.use({ timezoneId: 'Asia/Ho_Chi_Minh' });
  test('TC-Q02 local 27 Dec 00:30 (UTC 26 Dec) gives newyear', async ({ page }) => {
    await openAt(page, '2026-12-27', '00:30:00');
    await expect(themeSel(page)).toHaveValue('newyear');
  });
  test('TC-Q02 local 26 Dec 23:30 gives christmas', async ({ page }) => {
    await openAt(page, '2026-12-26', '23:30:00');
    await expect(themeSel(page)).toHaveValue('christmas');
  });
});

test.describe('TC-Q02: local calendar date (America/Los_Angeles)', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });
  test('TC-Q02 local 20 Feb 23:30 (UTC 21 Feb) gives newyear', async ({ page }) => {
    await openAt(page, '2027-02-20', '23:30:00');
    await expect(themeSel(page)).toHaveValue('newyear');
  });
});

test('TC-Q03: a page open across midnight on 26 Dec keeps Christmas', async ({ page }) => {
  await openAt(page, '2026-12-26', '23:59:50');
  await expect(themeSel(page)).toHaveValue('christmas');
  await page.clock.setFixedTime(new Date('2026-12-27T00:00:10'));
  // Round trip through the start line and New race back to Setup, without a reload.
  await langFromStartLine(page, 'vi');
  await expect(screen(page, 'setup')).toBeVisible();
  await expect(themeSel(page)).toHaveValue('christmas');
});

test('TC-Q04: the pick stays in memory only; nothing stored or sent', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await openAt(page, '2026-12-20');
  await themeSel(page).selectOption('newyear');
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await continueRules(page);
  await expect(themeSel(page)).toHaveValue('christmas');
  expect(page.url()).not.toMatch(/theme|newyear|2026|2027/);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
  expect(urls.filter((u) => /[?&](theme|date|today)=/.test(u))).toEqual([]);
});

test('TC-Q05: English labels in order, unclipped at 1280x720 and 1920x1080', async ({ page }) => {
  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(size);
    await openAt(page, '2027-01-10');
    await langFromStartLine(page, 'en');
    await expect(page.locator('label[for=setup-theme]')).toHaveText('Theme');
    await expect(themeSel(page).locator('option')).toHaveText([...LABELS.en]);
    await themeSel(page).selectOption('newyear');
    expect(await themeSel(page).evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  }
});

test('TC-02 step 3: Vietnamese labels in order', async ({ page }) => {
  await openAt(page, '2026-12-20');
  await expect(themeSel(page).locator('option')).toHaveText([...LABELS.vi]);
});

test('TC-Q20: under New Year no visible Setup text calls a role official, beyond the shipped credit', async ({ page }) => {
  await openAt(page, '2027-01-10');
  for (const lang of ['vi', 'en'] as const) {
    if (lang === 'en') await langFromStartLine(page, 'en');
    await flowIs(page, 'Assembly');
    const text = await screen(page, 'setup').innerText();
    // app-setup.spec.ts TC-04: the credit itself says "unofficial" / "không chính thức"; nothing else may say official.
    const hits = text.split('\n').filter((l) => /official|chính thức/i.test(l) && !/unofficial|không chính thức/i.test(l));
    expect(hits, lang).toEqual([]);
  }
});

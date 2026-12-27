// QA draft (WI-20261225-03, Part 1): the new Normal in the app. TC-01, TC-04, TC-05, TC-06, TC-Q01 to TC-Q05, TC-Q17,
// TC-Q20 to TC-Q22, TC-Q25, TC-Q26. Races use the 30 s or 60 s clock.
import { expect, test, type Page } from '@playwright/test';
import { app, buttonNamed, evidence, flowIs, names, openApp, raceToPodium, setLang, startButton, stateIs, toReady } from './app-helpers';
import { sha256 } from './scene-hash';
import { ROLES, INDEX, PLACEHOLDER, STAND_IN, STILL, artReady, canvasSize, clippedText, idsOf, listStills, openNormalApp, requests, wrongSize } from './normal-look-helpers';

const theme = (page: Page) => page.locator('#setup-theme');
const root = (page: Page) => page.getByTestId('arena-root');
const placeholderAsked = (seen: string[]) => seen.filter((p) => PLACEHOLDER.test(p));

test('TC-01: with Normal picked, all 195 roles load a still or a stand-in and none fails', async ({ page }) => {
  const seen = requests(page);
  const failed: string[] = [];
  page.on('response', (r) => void (/\/art\/themes\/normal\//.test(r.url()) && !r.ok() && failed.push(r.url())));
  const warnings: string[] = [];
  page.on('console', (m) => void (/placeholder/i.test(m.text()) && warnings.push(m.text())));
  await openNormalApp(page);
  await artReady(page);
  expect([...new Set([...idsOf(seen, STILL), ...idsOf(seen, STAND_IN)])].sort()).toEqual([...ROLES].sort());
  expect(failed).toEqual([]);
  expect(warnings).toEqual([]);
});

test('TC-Q01 a: a listed role loads its still, an unlisted one its stand-in only', async ({ page }) => {
  await listStills(page, ['V001', 'I141']);
  const seen = requests(page);
  await openNormalApp(page);
  await artReady(page);
  expect(idsOf(seen, STILL)).toEqual(['I141', 'V001']);
  expect(idsOf(seen, STAND_IN)).toEqual(ROLES.filter((r) => r !== 'V001' && r !== 'I141').sort());
});

for (const [why, still] of [['answers 404', 404], ['has the wrong size', 'size']] as const) {
  test(`TC-Q01 b: a listed still that ${why} gives the stand-in`, async ({ page }) => {
    await listStills(page, ['V001'], 404);
    if (still === 'size') await page.route(STILL, wrongSize);
    const seen = requests(page);
    await openNormalApp(page);
    await artReady(page);
    expect(idsOf(seen, STAND_IN)).toContain('V001');
  });
}

test('TC-Q01 c: still and stand-in both fail: the placeholder shows in the find list and on the podium, and the race ends normally', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await listStills(page, ROLES, 404);
  await page.route(STAND_IN, (r) => r.fulfill({ status: 404, body: '' }));
  await openNormalApp(page);
  await toReady(page, names(3), 30);
  await page.getByTestId('find-input').fill('Người chạy 002');
  await expect(page.getByTestId('find-result').first().locator('.ar-find-sprite')).toHaveCSS('background-image', PLACEHOLDER);
  await page.getByTestId('find-input').fill('');
  await raceToPodium(page);
  await expect(page.getByTestId('victory-pose')).toHaveAttribute('data-source', 'placeholder');
  expect(errors).toEqual([]);
});

for (const [what, answer] of [
  ['404', { status: 404, body: '' }],
  ['a web page with status 200', { status: 200, contentType: 'text/html', body: '<!doctype html>' }],
  ['not a list', { status: 200, contentType: 'application/json', body: '{"V001":true}' }],
  ['an empty list', { status: 200, contentType: 'application/json', body: '[]' }],
] as const) {
  test(`TC-Q02: the approved list is ${what}: every role shows its stand-in`, async ({ page }) => {
    await page.route(INDEX, (r) => r.fulfill(answer));
    const seen = requests(page);
    await openNormalApp(page);
    await artReady(page);
    expect(idsOf(seen, STAND_IN)).toEqual([...ROLES].sort());
    expect(idsOf(seen, STILL)).toEqual([]);
  });
}

for (const id of ['christmas', 'newyear']) {
  test(`TC-Q03: under ${id} a missing file falls back to art/sprites, never to a still or a stand-in`, async ({ page }) => {
    await page.route(`**/art/themes/${id}/index.json`, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '["V001"]' }));
    await page.route(`**/art/themes/${id}/V001/*.webp`, (r) => r.fulfill({ status: 404, body: '' }));
    await openApp(page, { today: id === 'christmas' ? '2026-12-20' : '2027-01-10' });
    const seen = requests(page);
    await page.reload(); // the look is this day's default: watch a full load
    await artReady(page, id);
    expect(seen.some((p) => /\/art\/sprites\/V001\/run\.webp$/.test(p))).toBe(true);
    expect(seen.filter((p) => p.includes('/art/themes/normal/'))).toEqual([]);
  });
}

test('TC-Q04: the start line stays empty until every dealt still is ready', async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((ok) => (release = ok));
  await page.route(/\/art\/themes\/normal\/(stand-in\/)?[VWIN]\d{3}\.webp$/, async (r) => {
    await gate;
    await r.continue();
  });
  await openNormalApp(page);
  await toReady(page, names(6), 30);
  await expect(root(page)).toHaveAttribute('data-held', 'true');
  await evidence(page, 'normal-look-loading');
  release();
  await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
  await expect(root(page)).toHaveAttribute('data-pop-in', '0');
});

test('TC-Q05: find list and podium show the new picture', async ({ page }) => {
  test.setTimeout(120_000);
  await openNormalApp(page);
  await artReady(page);
  await toReady(page, names(3), 30);
  await page.getByTestId('find-input').fill('Người chạy 001');
  await expect(page.getByTestId('find-result').first().locator('.ar-find-sprite')).toHaveCSS('background-image', /art\/themes\/normal\/(stand-in\/)?[VWIN]\d{3}\.webp/);
  await page.getByTestId('find-input').fill('');
  await raceToPodium(page);
  await expect(page.getByTestId('podium-place')).toHaveCount(3);
  await expect(page.getByTestId('victory-pose')).toHaveAttribute('data-source', 'role');
  await evidence(page, 'normal-look-podium');
});

test('TC-05: in Vietnamese the host finds a runner, follows the leader, mutes and stops the race', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openNormalApp(page);
  await toReady(page, names(200), 60);
  await startButton(page).click();
  await stateIs(page, 'RACING', 15_000);
  const find = page.getByRole('combobox', { name: 'Tìm người chơi' });
  await find.fill('Người chạy 150');
  await find.press('Enter');
  await expect(page.getByTestId('follow-status')).toHaveText('Đang theo dõi 150');
  await expect(page.getByTestId('strip-pin')).toHaveText('150');
  const follow = page.getByRole('button', { name: 'Theo dõi dẫn đầu' });
  await expect(follow).toHaveAttribute('aria-pressed', 'false');
  expect(await clippedText(page), 'a found runner').toEqual([]);
  await follow.click();
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('strip-pin')).toBeHidden();
  const sound = page.getByRole('button', { name: 'Âm thanh' });
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  expect(await clippedText(page), 'the leader followed').toEqual([]);
  await page.getByRole('button', { name: 'Dừng đua' }).click();
  await page.getByRole('button', { name: 'Dừng, không có người thắng' }).click();
  await flowIs(page, 'Cancelled');
  await expect(page.getByTestId('standings')).toBeVisible();
});

const NAMES = {
  vi: { start: 'Bắt đầu đua', newRace: 'Cuộc đua mới', restart: 'Đếm lại', stop: 'Dừng đua', sound: 'Âm thanh', full: 'Toàn màn hình', follow: 'Theo dõi dẫn đầu', find: 'Tìm người chơi' },
  en: { start: 'Start the race', newRace: 'New race', restart: 'Restart countdown', stop: 'Stop race', sound: 'Sound', full: 'Fullscreen', follow: 'Follow the leader', find: 'Find a participant' },
} as const;
for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
  for (const lang of ['vi', 'en'] as const) {
    test(`TC-Q17: every control has its name and is at least 30 stage px high, start line to racing (${lang}, ${size.width} px)`, async ({ page }) => {
      await page.setViewportSize(size);
      await openNormalApp(page);
      await toReady(page, names(12), 30);
      await setLang(page, lang);
      const t = NAMES[lang];
      const check = async (buttons: string[]) => {
        for (const c of [...buttons.map((name) => page.getByRole('button', { name, exact: true })), page.getByRole('combobox', { name: t.find })]) {
          await expect(c).toBeVisible();
          expect((await c.boundingBox())!.height / (size.height / 720)).toBeGreaterThanOrEqual(29.5);
          await c.click({ trial: true }); // nothing lies over it
        }
        expect(await clippedText(page)).toEqual([]);
      };
      const always = ['VI', 'EN', t.sound, t.full, t.follow];
      await check([t.start, t.newRace, ...always]);
      await page.getByRole('button', { name: t.start }).click();
      await stateIs(page, 'START_COUNTDOWN', 5_000);
      await expect(page.getByRole('button', { name: t.restart })).toBeVisible();
      await stateIs(page, 'RACING', 10_000);
      await check([t.stop, ...always]);
    });
  }
}

test('TC-06: Normal, then Christmas, then Normal again: size, pictures and look change together', async ({ page, browser, baseURL }) => {
  test.setTimeout(180_000);
  const size = { width: 1920, height: 1080 };
  await page.setViewportSize(size);
  await openNormalApp(page);
  await raceOnce(page);
  expect(await canvasSize(page)).toEqual([1920, 1080]);
  await toSetup(page);
  const seen = requests(page);
  await theme(page).selectOption('christmas');
  await artReady(page, 'christmas');
  await toReady(page, names(6), 30);
  expect(await canvasSize(page)).toEqual([1280, 720]);
  expect(seen.filter((p) => p.includes('/art/themes/normal/'))).toEqual([]);
  await expect(root(page)).toHaveAttribute('data-scene-theme', 'christmas');
  await buttonNamed(page, 'new_race').click();
  await backToSetup(page);
  await theme(page).selectOption('normal');
  await artReady(page);
  await toReady(page, names(6), 30);
  expect(await canvasSize(page)).toEqual([1920, 1080]);

  // Christmas after Normal is pixel for pixel Christmas on its own: the first deal of ?seed=7 on the start line
  const shot = async (viaNormal: boolean) => {
    const ctx = await browser.newContext({ viewport: size, reducedMotion: 'reduce', baseURL });
    const p = await ctx.newPage();
    await openApp(p, { query: '?seed=7' });
    if (viaNormal) {
      await theme(p).selectOption('normal');
      await artReady(p);
    }
    await theme(p).selectOption('christmas');
    await artReady(p, 'christmas');
    await toReady(p, names(6), 30);
    await expect(root(p)).toHaveAttribute('data-held', 'false');
    await p.evaluate(() => document.fonts.ready.then(() => (document.activeElement as HTMLElement | null)?.blur()));
    let last = '';
    await expect.poll(async () => {
      const h = sha256(await p.screenshot({ animations: 'disabled', caret: 'hide' }));
      const same = h === last;
      last = h;
      return same;
    }).toBe(true);
    await ctx.close();
    return last;
  };
  expect(await shot(true)).toBe(await shot(false));
});
async function raceOnce(page: Page): Promise<void> {
  await toReady(page, names(6), 30);
  await raceToPodium(page);
}
async function toSetup(page: Page): Promise<void> {
  await buttonNamed(page, 'new_race').click();
  await backToSetup(page);
}
async function backToSetup(page: Page): Promise<void> {
  await flowIs(page, /Rules|Assembly/, 10_000);
  if ((await app(page).getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await flowIs(page, 'Assembly', 10_000);
}

for (const [width, height, want] of [[1920, 1080, [1920, 1080]], [900, 506, [1920, 1080]], [899, 506, [1280, 720]], [812, 375, [1280, 720]]] as const) {
  test(`TC-Q20: a ${width} px wide window draws the race at ${want.join(' x ')}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openNormalApp(page);
    await artReady(page);
    expect(await canvasSize(page)).toEqual([...want]);
  });
}

test('TC-Q21: ?parts=-look gives today\'s Normal: old pictures and the 1280 x 720 canvas, for this page only', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  const seen = requests(page);
  await openNormalApp(page, '?seed=7&parts=-look');
  await artReady(page);
  expect(seen.filter((p) => p.includes('/art/themes/normal/'))).toEqual([]);
  expect(seen.filter((p) => /\/art\/sprites\/V001\//.test(p))).not.toEqual([]);
  expect(await canvasSize(page)).toEqual([1280, 720]);
  await openNormalApp(page); // the same tab without the switch: nothing was stored
  await artReady(page);
  expect(await canvasSize(page)).toEqual([1920, 1080]);
});

test('TC-Q22: on 21 February 2027 Normal is the default and opens with the new look', async ({ page }) => {
  await openApp(page, { today: '2027-02-21' });
  const seen = requests(page);
  await page.reload();
  await expect(root(page)).toHaveAttribute('data-scene-theme', 'normal', { timeout: 30_000 });
  await artReady(page);
  expect([...new Set([...idsOf(seen, STILL), ...idsOf(seen, STAND_IN)])]).toHaveLength(195);
});

test('TC-Q25: a name with markup stays plain text on the tag, in the Top 10 and on the podium (R-016)', async ({ page }) => {
  test.setTimeout(120_000);
  const evil = '<img src=x onerror=window.__pwned=1>';
  await openNormalApp(page);
  await toReady(page, [evil], 30);
  await startButton(page).click();
  await stateIs(page, 'RACING', 15_000);
  await expect(page.getByTestId('leaderboard-list')).toContainText('<img');
  await expect(page.locator('[data-testid=name-tag]:not([hidden])')).toContainText('<img');
  await flowIs(page, 'Podium', 60_000);
  await expect(page.getByTestId('podium-place')).toContainText(evil);
  expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
});

for (const lang of ['vi', 'en'] as const) {
  test(`TC-Q26: in the Final stretch one clock grows at the top left and the status reads the stretch words (${lang})`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await openNormalApp(page);
    await toReady(page, names(12), 30);
    await setLang(page, lang);
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    const clock = page.getByRole('timer').filter({ visible: true });
    await expect(clock).toHaveCount(1);
    const fontPx = () => clock.evaluate((e) => (parseFloat(getComputedStyle(e).fontSize) * e.getBoundingClientRect().height) / (e as HTMLElement).offsetHeight / 1.5);
    expect(await fontPx()).toBeCloseTo(40, 0);
    await flowIs(page, 'FinalStretch', 40_000);
    await expect(page.getByText(lang === 'vi' ? 'Nước rút' : 'Final stretch', { exact: true }).filter({ visible: true })).toHaveCount(1);
    await expect(clock).toHaveCount(1);
    await expect.poll(fontPx).toBeCloseTo(56, 0);
    const b = (await clock.boundingBox())!;
    expect((b.y + b.height) / 1.5).toBeLessThanOrEqual(64 + 1);
    expect(b.x / 1.5).toBeLessThan(330);
    expect(await clippedText(page)).toEqual([]);
    await evidence(page, `normal-look-final-stretch-${lang}`);
  });
}

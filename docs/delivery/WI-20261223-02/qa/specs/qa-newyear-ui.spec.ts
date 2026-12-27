// QA draft v3 (WI-20261223-02, Part 1, Brief v3, design spec 2.1): screens and race UI. TC-06, TC-07, TC-09, TC-10 step 3,
// TC-12 step 3, TC-Q17, TC-Q29, TC-Q31, TC-Q32, TC-Q34, TC-Q35, TC-Q37 to TC-Q40. Ornament signal: `data-ui-ornament` on
// arena-root (FAQ Q-10). Positions are stage px (design spec 2.1): panel y 52 to 116, banner top ≤ 122, bottom ≤ 155
// (≤ 160, ruling N-16). Q-212 (a): if version 13 is late, the gold border, Top 10 restyle, greeting and celebrate are n/a
// at M1; the compact panel and the moved banner still ship.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { LONG_NAME, app, flowIs, langFromStartLine, names, raceToPodium, screen, setLang, startButton, stateIs, toReady } from './app-helpers';
import {
  CELEBRATE_LIST, GREETING, LAYER_REQ, LISTED, STILL, STRETCH, clipped, greetingLine, openAt, requests, routeIndex, routeSeq,
  serveLayerDir, serveThemeStrips, stillToggle, themeSel,
} from './newyear-helpers';

const NY = '2027-01-10';
const root = (page: Page) => page.getByTestId('arena-root');
/** 40-code-point names (Q-11's LONG_NAME, last letter varied), so any lead change shows one. */
const LONG = ['Ý', 'A', 'B', 'C', 'D', 'E'].map((c) => LONG_NAME.slice(0, -1) + c);
const ROSTER: string[] = JSON.parse(readFileSync('docs/discovery/werewolf-chase/role-roster-195.json', 'utf8')).roles.map((r: { id: string }) => r.id);

/** Box in stage px (layout offsets inside the stage, before its scale) and the time to full opacity. */
async function boxIn(page: Page, testid: string): Promise<{ ms: number; top: number; bottom: number; border: string; fits: boolean }> {
  return page.evaluate((id) => new Promise((resolve) => {
    const t0 = performance.now();
    const tick = () => {
      const b = document.querySelector(`[data-testid=${id}]`) as HTMLElement | null;
      if (b && b.offsetParent && getComputedStyle(b).opacity === '1') {
        const cs = getComputedStyle(b);
        resolve({ ms: performance.now() - t0, top: b.offsetTop, bottom: b.offsetTop + b.offsetHeight, border: `${cs.borderTopWidth} ${cs.borderTopColor}`, fits: b.scrollWidth <= b.clientWidth + 1 });
      } else requestAnimationFrame(tick);
    };
    tick();
  }), testid);
}

for (const size of [{ width: 1920, height: 1080 }, { width: 375, height: 812 }])
  for (const lang of ['vi', 'en'] as const)
    test(`TC-06: New Year race UI at ${size.width}x${size.height} in ${lang}: compact banner and panel end above stage y 160, gold border, 40-code-point name fits, in within 400 ms`, async ({ page }) => {
      await page.setViewportSize(size);
      await openAt(page, NY);
      if (lang === 'en') await langFromStartLine(page, 'en');
      await toReady(page, LONG, 30);
      await expect(root(page)).toHaveAttribute('data-ui-ornament', /.+/);
      await startButton(page).click();
      await page.getByTestId('lead-banner').waitFor({ state: 'attached', timeout: 30_000 });
      const b = await boxIn(page, 'lead-banner');
      expect(b.top).toBeLessThanOrEqual(122);
      expect(b.bottom).toBeLessThanOrEqual(160);
      expect(b.border).toBe('2px rgb(244, 169, 58)'); // ny.gold #F4A93A (n/a at M1 under Q-212 (a))
      expect(b.fits).toBe(true);
      expect(b.ms).toBeLessThanOrEqual(400);
      await flowIs(page, 'FinalStretch', 30_000);
      const p = await boxIn(page, 'final-stretch');
      expect(p.top).toBe(52);
      expect(p.bottom).toBeLessThanOrEqual(116);
      await expect(page.getByTestId('final-stretch')).toContainText(STRETCH.ny[lang]);
      expect(await page.getByTestId('final-stretch').locator('[aria-hidden=true]').count()).toBeGreaterThanOrEqual(1);
      expect(await clipped(page, '[data-testid=final-stretch], [data-testid=lead-banner]')).toEqual([]);
    });

test('TC-Q31 and TC-10 step 3: under Normal and Christmas the race UI, top bar and loads are as today', async ({ page }) => {
  const layer = requests(page, LAYER_REQ);
  for (const theme of ['normal', 'christmas'] as const) {
    await openAt(page, '2026-12-20');
    await themeSel(page).selectOption(theme);
    await toReady(page, names(30), 30);
    await expect(root(page)).not.toHaveAttribute('data-ui-ornament', /.*/);
    await expect(stillToggle(page)).toHaveCount(0);
    await startButton(page).click();
    await flowIs(page, 'FinalStretch', 30_000);
    await expect(page.getByTestId('final-stretch')).toContainText(STRETCH.normal.vi);
    expect(await page.getByTestId('lead-banner').evaluate((e) => getComputedStyle(e).top), theme).toBe('56px'); // today's place
  }
  expect(layer).toEqual([]);
});

test('TC-Q32: under reduced motion the banner appears at rest (no animate-in)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openAt(page, NY);
  await toReady(page, LONG, 30);
  await startButton(page).click();
  await page.getByTestId('lead-banner').waitFor({ state: 'attached', timeout: 30_000 });
  expect((await boxIn(page, 'lead-banner')).ms).toBeLessThanOrEqual(50);
  expect(await page.getByTestId('lead-banner').evaluate((e) => e.getAnimations().length)).toBe(0);
});

test('TC-Q29: the still switch: New Year only, between Stop race and VI/EN, aria-checked, 44 px, session only', async ({ page }) => {
  await openAt(page, NY);
  await expect(stillToggle(page)).toHaveCount(0); // not on Setup
  await toReady(page, names(3), 30);
  await expect(stillToggle(page)).toBeVisible();
  await expect(stillToggle(page)).toHaveText(STILL.vi);
  await expect(stillToggle(page)).toHaveAttribute('aria-checked', 'false');
  expect((await stillToggle(page).boundingBox())!.height).toBeGreaterThanOrEqual(44); // V3-G03: AC says 44, design 2.1 says the bar's size
  const order = await page.locator('.ar-top button, .ar-top [role=switch]').evaluateAll((es) => es.map((e) => e.textContent?.trim() ?? ''));
  const i = order.findIndex((t) => t === STILL.vi);
  expect(order[i - 1]).toMatch(/^(Dừng đua|Stop race)$/);
  expect(order[i + 1]).toBe('VI');
  await stillToggle(page).click();
  await expect(stillToggle(page)).toHaveAttribute('aria-checked', 'true');
  await setLang(page, 'en');
  await expect(stillToggle(page)).toHaveText(STILL.en);
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  const clock = page.getByTestId('race-clock');
  const t1 = await clock.textContent();
  await expect(clock).not.toHaveText(t1 ?? '', { timeout: 3_000 }); // the race runs on
  await raceToPodium(page);
  await expect(stillToggle(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Final results' }).click();
  await page.getByRole('button', { name: 'Race again' }).click();
  await flowIs(page, 'Ready');
  await expect(stillToggle(page)).toHaveAttribute('aria-checked', 'true'); // held for the session
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
  await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await toReady(page, names(3), 30);
  await expect(stillToggle(page)).toHaveAttribute('aria-checked', 'false');
});

test('TC-Q40 (ruling V2-N04): under reduced motion the switch shows checked and disabled with a note', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openAt(page, NY);
  await toReady(page, names(3), 30);
  await expect(stillToggle(page)).toHaveAttribute('aria-checked', 'true');
  await expect(stillToggle(page)).toHaveAttribute('aria-disabled', 'true');
  const described = await stillToggle(page).evaluate((e) => {
    const ids = (e.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    return ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ') + (e.getAttribute('title') ?? '');
  });
  expect(described).toMatch(/\S/); // V3-G04: the note's wording is not given
});

test('TC-Q37 (FAQ Q-04): the app page ignores the harness flags ?force=1&still=1&phasestep=1', async ({ page }) => {
  await openAt(page, NY, undefined, '?force=1&still=1&phasestep=1');
  await toReady(page, names(3), 30);
  await expect(stillToggle(page)).toHaveAttribute('aria-checked', 'false');
});

async function podiumWith(page: Page, celebrate: string[] | number | { body: string }): Promise<string[]> {
  await routeIndex(page, 'newyear', [ROSTER]);
  await routeSeq(page, CELEBRATE_LIST, [celebrate as never]);
  await serveThemeStrips(page, 'newyear');
  const seen = requests(page, /\/celebrate\.webp$/);
  await openAt(page, NY);
  await toReady(page, names(12), 30);
  expect(seen, 'nothing before the podium').toEqual([]);
  await raceToPodium(page);
  await expect(page.getByTestId('podium-place').first()).toBeVisible();
  return seen;
}

test('TC-07: roles listed in celebrate.json play celebrate on the podium; 1 to 3 requests', async ({ page }) => {
  const seen = await podiumWith(page, ROSTER);
  await expect(page.locator('[data-testid=podium-place] [data-clip]').first()).toHaveAttribute('data-clip', 'celebrate', { timeout: 10_000 });
  expect(seen.length).toBeGreaterThanOrEqual(1);
  expect(seen.length).toBeLessThanOrEqual(3);
});

test('TC-Q34: a failing celebrate strip keeps victory', async ({ page }) => {
  await page.route(/\/celebrate\.webp$/, (r) => r.fulfill({ status: 500, body: '' }));
  await podiumWith(page, ROSTER);
  await expect(page.locator('[data-testid=podium-place] [data-clip=celebrate]')).toHaveCount(0);
  await expect(page.locator('[data-testid=podium-place] [data-clip=victory]').first()).toBeVisible();
});

for (const [label, answer] of [['missing (404)', 404], ['not JSON', { body: 'nope' }], ['empty', []]] as const)
  test(`TC-Q38: celebrate.json ${label}: no celebrate request, victory plays, no notice`, async ({ page }) => {
    const seen = await podiumWith(page, answer as never);
    expect(seen).toEqual([]);
    await expect(page.locator('[data-testid=podium-place] [data-clip=celebrate]')).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

test('TC-Q39: Normal and Christmas podiums request no celebrate.json and no celebrate strip', async ({ page }) => {
  const seen = requests(page, /celebrate\.(webp|json)$/);
  for (const theme of ['normal', 'christmas'] as const) {
    await openAt(page, '2026-12-20');
    await themeSel(page).selectOption(theme);
    await toReady(page, names(3), 30);
    await raceToPodium(page);
  }
  expect(seen).toEqual([]);
});

test('TC-09: in VI the arena greeting reads Chúc Mừng Năm Mới on the banners and the arch, unclipped', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('arena.html?n=40&seed=7&clock=60&lang=vi&hold=1&theme=newyear');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  for (const at of [0.25, 0.99]) {
    await page.evaluate((c) => window.__arenaTest!.viewAt(c), at);
    await expect(page.locator('#arena').getByText(GREETING.vi, { exact: true }).first()).toBeVisible();
  }
  const bad = await page.locator('#arena').getByText(GREETING.vi, { exact: true }).evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(bad).toBe(0);
});

test.describe('TC-Q17: the greeting line follows the pick', () => {
  test('TC-Q17 steps 1 to 3: Setup in VI and EN at x 1248 in #FFF2D5; none under Normal; Christmas its own', async ({ page }) => {
    await openAt(page, NY);
    await expect(greetingLine(page)).toHaveText(GREETING.vi);
    const box = (await greetingLine(page).boundingBox())!;
    expect(Math.abs(box.x + box.width - 1248)).toBeLessThanOrEqual(2); // 1280x720: stage px = CSS px
    expect(await greetingLine(page).evaluate((e) => getComputedStyle(e).color)).toBe('rgb(255, 242, 213)');
    expect(await clipped(page, '[data-testid=ny-greeting]')).toEqual([]);
    await themeSel(page).selectOption('normal');
    await expect(greetingLine(page)).toHaveCount(0);
    await themeSel(page).selectOption('christmas');
    await expect(screen(page, 'setup').getByText(GREETING.vi, { exact: true })).toHaveCount(0);
    await themeSel(page).selectOption('newyear');
    await langFromStartLine(page, 'en');
    await expect(greetingLine(page)).toHaveText(GREETING.en);
  });

  test('TC-Q17 step 4: EN race to Podium and Results show Happy New Year', async ({ page }) => {
    await openAt(page, NY);
    await langFromStartLine(page, 'en');
    await toReady(page, names(2), 30);
    await raceToPodium(page);
    await expect(screen(page, 'podium').getByText(GREETING.en, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Final results' }).click();
    await flowIs(page, 'Results');
    await expect(screen(page, 'results').getByText(GREETING.en, { exact: true })).toBeVisible();
  });

  test('TC-Q17 step 5: with the role index failing the Podium greeting still shows', async ({ page }) => {
    await routeIndex(page, 'newyear', [500]);
    await openAt(page, NY);
    await toReady(page, names(2), 30);
    await raceToPodium(page);
    await expect(screen(page, 'podium').getByText(GREETING.vi, { exact: true })).toBeVisible();
  });
});

test('TC-12 step 3: at 50 Mbps every bg/ and anim/ file of the listed settings is fetched within 10 s of the pick', async ({ page }) => {
  test.skip(!(await serveLayerDir(page)), 'ruling V2-N07: needs LAYER_DIR until the layers are placed');
  await routeIndex(page, 'newyear', [LISTED]);
  await serveThemeStrips(page, 'newyear');
  await openAt(page, '2026-12-20');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: 50e6 / 8, uploadThroughput: 20e6 / 8 });
  const done: { url: string; ok: boolean; t: number }[] = [];
  page.on('requestfinished', async (r) => {
    if (LAYER_REQ.test(new URL(r.url()).pathname)) done.push({ url: r.url(), ok: (await r.response())!.ok(), t: Date.now() });
  });
  const t0 = Date.now();
  await themeSel(page).selectOption('newyear');
  await expect.poll(() => done.some((d) => /bg\/index\.json$/.test(d.url))).toBe(true);
  await page.waitForTimeout(10_000); // the window the NFR names; then every started file must have finished
  expect(done.every((d) => d.ok && d.t - t0 <= 10_000)).toBe(true);
  expect(done.some((d) => /\/anim\//.test(d.url))).toBe(true);
});

test('TC-Q35 (FAQ Q-02): a pick of Normal while New Year layers load stops New Year loads', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await serveLayerDir(page);
  await openAt(page, NY);
  await themeSel(page).selectOption('normal');
  const after = requests(page, LAYER_REQ);
  await toReady(page, names(3), 30);
  await expect(root(page)).toHaveAttribute('data-scene-theme', 'normal');
  expect(after).toEqual([]);
  expect(errors).toEqual([]);
});

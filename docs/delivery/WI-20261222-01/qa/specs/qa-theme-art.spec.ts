// WI-20261222-01 QA: theme strips, fallback, caches (TC-02, TC-Q05 to TC-Q11, TC-Q14, TC-Q15, TC-Q19). Story 10.1, AC-FE-03.
// Strips are counted from page 'request' events; theme strip bytes are proxied from the normal set (Gap G-09).
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { waitFrames } from './helpers';
import { dealButton, fillSetup, names, openApp, raceToPodium, screen, stateIs, toLineButton, toReady } from './app-helpers';
import {
  answerIndex, arenaRoot, fallbackLines, newRaceToSetup, pickTheme, proxyThemeToNormal, recordConsole, recordPageErrors,
  recordStrips, stripsOf, stripsReady, throttle50, type Strip,
} from './qa-theme-helpers';

const ROLES = 195;
const under = (list: Strip[], prefix: string) => list.filter((s) => s.path.includes(prefix));
/** Role strips only: NFR-78's 780 counts 4 per role, not the FR-31 placeholder set under art/fallback/. */
const roleStrips = (list: Strip[]) => list.filter((s) => !s.path.includes('/art/fallback/'));
const allNormalRequested = (list: Strip[]) => expect.poll(() => new Set(under(list, '/art/sprites/').map((s) => s.path)).size, { timeout: 60_000 }).toBeGreaterThanOrEqual(4 * ROLES);

test('TC-02, TC-Q19: listed, failed and unlisted roles; then Normal uses only art/sprites', async ({ page }) => {
  test.setTimeout(300_000);
  const strips = recordStrips(page);
  const log = recordConsole(page);
  const errors = recordPageErrors(page);
  const indexHits: string[] = [];
  page.on('request', (r) => r.url().endsWith('/art/themes/christmas/index.json') && indexHits.push(r.url()));
  await proxyThemeToNormal(page, ['V001']);
  await page.route('**/art/themes/christmas/V020/**', (route) => route.fulfill({ status: 404, body: 'gone' }));
  await answerIndex(page, '["V001","V020"]');
  await openApp(page);
  await expect.poll(() => stripsOf(strips, 'V002').length, { timeout: 60_000 }).toBeGreaterThanOrEqual(4);
  await expect.poll(() => under(stripsOf(strips, 'V020'), '/art/sprites/').length, { timeout: 60_000 }).toBe(4);

  expect(stripsOf(strips, 'V001').every((s) => s.path.includes('/art/themes/christmas/V001/'))).toBe(true);
  expect(stripsOf(strips, 'V001')).toHaveLength(4);
  expect(under(stripsOf(strips, 'V002'), '/art/themes/')).toEqual([]);
  expect(indexHits).toHaveLength(1);
  expect(fallbackLines(log, 'V001')).toEqual([]);
  expect(fallbackLines(log, 'V020')).toEqual(['arena: role V020 theme christmas uses normal (failed)']);
  expect(fallbackLines(log, 'V002')).toEqual(['arena: role V002 theme christmas uses normal (unlisted)']);

  await toReady(page, names(40), 30);
  await expect(page.getByRole('alert')).toHaveCount(0); // §8 Error: nothing on screen
  await raceToPodium(page);
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  await newRaceToSetup(page);

  const mark = strips.length;
  await pickTheme(page, 'normal');
  await toReady(page, names(40), 30);
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'normal');
  await raceToPodium(page);
  expect(under(strips.slice(mark), '/art/themes/')).toEqual([]);
  expect(indexHits).toHaveLength(1);
  expect(errors).toEqual([]);
});

const badIndexes: [string, string, number][] = [
  ['404', 'missing', 404],
  ['an object', '{"V001":1}', 200],
  ['not JSON', 'not json', 200],
  ['an array of numbers', '[42]', 200],
];
for (const [label, body, status] of badIndexes) {
  test(`TC-Q05, TC-Q06: index.json ${label} lists no role; every role loads its normal set`, async ({ page }) => {
    test.setTimeout(120_000);
    const strips = recordStrips(page);
    const log = recordConsole(page);
    const errors = recordPageErrors(page);
    await answerIndex(page, body, status);
    await openApp(page);
    await allNormalRequested(strips);
    expect(strips.filter((s) => /\/art\/themes\/[^/]+\/[^/]+\//.test(s.path))).toEqual([]);
    const unlisted = log.filter((l) => /^arena: role \S+ theme christmas uses normal \(unlisted\)$/.test(l));
    expect(new Set(unlisted).size).toBe(ROLES);
    expect(unlisted).toHaveLength(ROLES); // once per role per load
    expect(errors).toEqual([]);
  });
}

test('TC-Q07: a listed role whose theme and normal strips both fail gets the placeholder, logged once', async ({ page }) => {
  const log = recordConsole(page);
  const errors = recordPageErrors(page);
  await answerIndex(page, '["V001"]');
  await page.route(/\/art\/(themes\/christmas|sprites)\/V001\//, (route) => route.fulfill({ status: 404, body: 'gone' }));
  await openApp(page);
  await expect.poll(() => fallbackLines(log, 'V001'), { timeout: 60_000 }).toEqual(['arena: role V001 theme christmas uses placeholder (failed)']);
  expect(errors).toEqual([]);
});

test('TC-Q08: picks during a load drop the older answers; the same pick twice requests nothing', async ({ page }) => {
  test.setTimeout(180_000);
  const strips = recordStrips(page);
  const errors = recordPageErrors(page);
  await page.route(/\/art\/.*\.webp$/, async (route) => {
    await new Promise((r) => setTimeout(r, 1_500));
    await route.fallback();
  });
  await openApp(page);
  await pickTheme(page, 'normal');
  await pickTheme(page, 'christmas');
  await expect.poll(() => strips.length, { timeout: 30_000 }).toBeGreaterThan(0);
  await stripsReady(page, 'christmas', 120_000);
  const settled = strips.length;
  await pickTheme(page, 'christmas'); // already picked: does nothing (FAQ Q-02)
  await page.waitForTimeout(2_000); // a negative needs a quiet window: a reload would request at once (no state to wait on)
  expect(strips.length).toBe(settled);
  await fillSetup(page, names(40), 30);
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await expect(page.locator('.art-progress')).not.toHaveText(/\d+\/\d+/); // the element stays; its progress text goes
  await toLineButton(page).click();
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'christmas');
  expect(errors).toEqual([]);
});

test('TC-Q09: the find list and the podium follow the theme folder', async ({ page }) => {
  test.setTimeout(180_000);
  const strips = recordStrips(page);
  // Part 2: the real index lists all 195 and every set is shipped, so no route is needed
  const index = JSON.parse(readFileSync('public/art/themes/christmas/index.json', 'utf8')) as string[];
  expect(index).toHaveLength(ROLES);
  await openApp(page);
  await stripsReady(page, 'christmas');
  await toReady(page, names(40), 30);
  await waitFrames(page, 3); // the overlay ignores input until its first frame (overlay.ts onInput: !this.last)
  await page.getByTestId('find-input').fill('Người chạy 00');
  const sprite = page.getByTestId('find-result').first().locator('.ar-find-sprite');
  await expect(sprite).toHaveAttribute('style', /art\/themes\/christmas\//);
  const mark = strips.length;
  await raceToPodium(page);
  await expect(screen(page, 'podium').locator('canvas.victory')).toHaveAttribute('data-source', 'role');
  expect(strips.slice(mark).filter((s) => s.path.includes('/art/sprites/'))).toEqual([]);
});

test('TC-Q10: data-scene-theme names christmas at load, then normal after a pick and a deal', async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page);
  await toReady(page, names(3), 30);
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'christmas');
  await newRaceToSetup(page);
  await pickTheme(page, 'normal');
  await toReady(page, names(3), 30);
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'normal');
});

test('TC-Q11: at 50 Mbps, strips ready within 10 s of a deal after 30 s, and of a pick; ≤ 780 + 4 per fallback', async ({ page }) => {
  test.setTimeout(300_000);
  await throttle50(page);
  const strips = recordStrips(page);
  const log = recordConsole(page);
  await openApp(page);
  await page.waitForTimeout(30_000); // AC-FE-03 e: the host spends 30 s on Setup before the deal
  await fillSetup(page, names(200), 60);
  const dealt = Date.now();
  await dealButton(page).click();
  await stripsReady(page, 'christmas', 10_000); // G-02 ruling
  console.log(`TC-Q11 e: ready ${Date.now() - dealt} ms after the deal`);
  const fallbacks = (from: number) => new Set(log.slice(from).filter((l) => /^arena: role \S+ theme \S+ uses /.test(l)).map((l) => l.split(' ')[2])).size;
  console.log(`TC-Q11: ${roleStrips(strips).length} role strips and ${strips.length - roleStrips(strips).length} placeholder strips at load`);
  expect(roleStrips(strips).length).toBeLessThanOrEqual(780 + 4 * fallbacks(0));

  await toLineButton(page).click();
  await newRaceToSetup(page);
  const mark = strips.length;
  const logMark = log.length;
  const picked = Date.now();
  await pickTheme(page, 'normal');
  await stripsReady(page, 'normal', 10_000); // G-02 ruling
  console.log(`TC-Q11 d: ready ${Date.now() - picked} ms after the pick`);
  expect(roleStrips(strips.slice(mark)).length).toBeLessThanOrEqual(780 + 4 * fallbacks(logMark));
  expect(under(strips.slice(mark), '/art/themes/')).toEqual([]);
});

test('TC-Q14: a Christmas race requests no concept sheet and nothing from art/work', async ({ page }) => {
  test.setTimeout(180_000);
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await openApp(page);
  await toReady(page, names(40), 30);
  await raceToPodium(page);
  expect(urls.filter((u) => /concept-sheets|\/art\/work\/|sheet\.webp/.test(u))).toEqual([]);
});

test('TC-Q15: after a pick of Normal, no request goes to art/themes', async ({ page }) => {
  test.setTimeout(120_000);
  const urls: string[] = [];
  page.on('request', (r) => urls.push(new URL(r.url()).pathname));
  await openApp(page);
  await pickTheme(page, 'normal'); // the change handler bumps the generation before selectOption returns
  const mark = urls.length; // Part 2: marked after the pick; Christmas fetches already in flight are not "after"
  await toReady(page, names(40), 30);
  expect(urls.slice(mark).filter((p) => p.includes('/art/themes/'))).toEqual([]);
});

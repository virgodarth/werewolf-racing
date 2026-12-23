// WI-20261223-01 screens by theme. normal (AC-FE-11 screen half, NFR-87, A-611): under Normal the 8 screen views hash
// as at the merge base. SCREEN_HASH_RECORD=1 writes the record instead (T-FE-01, run on the merge base's build).
// wording, greeting, undress (AC-FE-15, AC-FE-16): the theme's words, greeting line and its removal on setup, podium
// and results. An on-case skips when its part ships switched off (Brief §e2e on-cases).
import { expect, test, type Page } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { strings } from '../src/app/strings';
import { themeById } from '../src/styles/themes';
import { buttonNamed, fillSetup, flowIs, langFromStartLine, names, openApp, raceToPodium, screen, startButton, stateIs, toReady } from './app-helpers';
import { MASKS, screenHashes } from './screen-hash';

type Lang = 'vi' | 'en';
type Kind = 'setup' | 'podium' | 'results';
const XMAS = themeById('christmas')!;
const WORDS = XMAS.wording!;
const exact = (t: string) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
const line = (page: Page, kind: Kind) => screen(page, kind).getByTestId('greeting-line');

/** Opens the app under the default theme with `query`, sets `lang`, and walks to `kind` with 12 names on 30 s. */
async function reach(page: Page, kind: Kind, lang: Lang = 'vi', query = '?seed=7', list = names(12)): Promise<void> {
  await openApp(page, query);
  if (lang === 'en') await langFromStartLine(page, 'en');
  if (kind === 'setup') return;
  await toReady(page, list, 30);
  await raceToPodium(page);
  if (kind === 'results') {
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
  }
}

/** On one screen: 0 pairs of visible buttons share an accessible name, and each name contains its visible text (NFR-94). */
async function namesDistinct(page: Page, kind: Kind): Promise<void> {
  const got = await screen(page, kind)
    .getByRole('button')
    .evaluateAll((bs) => bs.filter((b) => (b as HTMLElement).offsetParent !== null).map((b) => ({ acc: b.getAttribute('aria-label') ?? (b.textContent ?? '').trim(), vis: (b as HTMLElement).innerText.trim() })));
  for (const b of got) expect(b.acc, 'accessible name contains the visible text').toContain(b.vis);
  expect(new Set(got.map((b) => b.acc)).size, JSON.stringify(got)).toBe(got.length);
}

const RECORD = join(process.cwd(), 'docs/delivery/WI-20261223-01/normal-screen-hashes.json');

test('normal: setup, podium and results under Normal hash as at the merge base, VI and EN (reduced motion, 1920x1080)', async ({ page }) => {
  test.setTimeout(900_000);
  const got = { ...(await screenHashes(page, 'vi')), ...(await screenHashes(page, 'en')) };
  if (process.env.SCREEN_HASH_RECORD) {
    // A-611: a second full run must agree before anything is recorded
    const again = { ...(await screenHashes(page, 'vi')), ...(await screenHashes(page, 'en')) };
    expect(again, 'two captures of the record agree').toEqual(got);
    writeFileSync(RECORD, `${JSON.stringify({ ...got, masks: MASKS.join(', ') || 'none' }, null, 2)}\n`);
    return;
  }
  const { masks: _masks, ...want } = JSON.parse(readFileSync(RECORD, 'utf8')) as Record<string, string>;
  expect(got).toEqual(want);
});

for (const lang of ['vi', 'en'] as const) {
  test(`wording ${lang}: setup, podium and results show the 5 words; final and field labels unchanged; names distinct (AC-FE-15)`, async ({ page }) => {
    test.skip(!XMAS.parts.wording, 'shipped off');
    test.setTimeout(240_000);
    const w = WORDS[lang];
    const n = strings[lang];
    await reach(page, 'setup', lang);
    const s = screen(page, 'setup');
    await expect(s.getByRole('heading', { level: 1 })).toHaveText(w.setup_title);
    await expect(s.getByRole('button', { name: exact(w.deal) })).toBeVisible();
    await expect(page.getByLabel(n.names_label)).toBeVisible();
    await expect(s.getByText(n.clock_label, { exact: true })).toBeVisible();
    await namesDistinct(page, 'setup');
    await toReady(page, names(12), 30);
    // the arena bar keeps Normal's New race (A-601)
    await expect(page.getByRole('button', { name: exact(n.new_race) })).toBeVisible();
    await raceToPodium(page);
    const p = screen(page, 'podium');
    await expect(p.getByRole('heading', { level: 1 })).toHaveText(w.podium);
    for (const k of ['race_again', 'new_race'] as const) await expect(p.getByRole('button', { name: exact(w[k]) })).toBeVisible();
    await expect(p.getByRole('button', { name: exact(n.final) })).toBeVisible();
    await namesDistinct(page, 'podium');
    await p.getByRole('button', { name: exact(n.final) }).click();
    await flowIs(page, 'Results');
    const r = screen(page, 'results');
    await expect(r.getByRole('heading', { level: 1 })).toHaveText(n.final);
    for (const k of ['race_again', 'new_race'] as const) await expect(r.getByRole('button', { name: exact(w[k]) })).toBeVisible();
    await namesDistinct(page, 'results');
  });
}

test('wording: Reveal and Cancelled keep Normal "Cuộc đua mới" (AC-FE-15, A-601)', async ({ page }) => {
  test.skip(!XMAS.parts.wording, 'shipped off');
  await openApp(page, '?seed=7');
  await toReady(page, names(12), 120);
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  await page.getByRole('button', { name: exact(strings.vi.stop) }).click();
  await page.getByRole('button', { name: exact(strings.vi.stop_confirm) }).click();
  await flowIs(page, 'Cancelled');
  await expect(screen(page, 'cancelled').getByRole('button', { name: exact(strings.vi.new_race) })).toBeVisible({ timeout: 5_000 });
  await expect(page.getByRole('button', { name: /Giáng Sinh/ })).toHaveCount(0);
});

test('wording off: ?parts=-wording reads Normal on setup, podium and results; the greeting stays (AC-FE-15)', async ({ page }) => {
  test.setTimeout(180_000);
  const n = strings.vi;
  await reach(page, 'podium', 'vi', '?seed=7&parts=-wording');
  const p = screen(page, 'podium');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(n.podium);
  for (const k of ['race_again', 'new_race'] as const) await expect(p.getByRole('button', { name: exact(n[k]) })).toBeVisible();
  if (XMAS.parts.greeting) await expect(line(page, 'podium')).toHaveText(XMAS.greeting!.vi);
  await p.getByRole('button', { name: exact(n.new_race) }).click();
  await flowIs(page, /Rules|Assembly/);
  if ((await page.locator('#app').getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  const s = screen(page, 'setup');
  await expect(s.getByRole('heading', { level: 1 })).toHaveText(n.setup_title);
  await expect(s.getByRole('button', { name: exact(n.deal) })).toBeVisible();
});

for (const lang of ['vi', 'en'] as const) {
  test(`greeting ${lang}: one <p lang> line on setup, podium and results, after the title, not live (AC-FE-16)`, async ({ page }) => {
    test.skip(!XMAS.parts.greeting, 'shipped off');
    test.setTimeout(240_000);
    const check = async (kind: Kind) => {
      const l = line(page, kind);
      await expect(l).toHaveCount(1);
      await expect(l).toHaveText(XMAS.greeting![lang]);
      await expect(l).toHaveAttribute('lang', lang);
      expect(await l.evaluate((e) => [e.tagName, !!e.closest('[aria-live]'), e.previousElementSibling?.tagName])).toEqual(['P', false, 'H1']);
    };
    await reach(page, 'setup', lang);
    await check('setup');
    await toReady(page, names(12), 30);
    await raceToPodium(page);
    await check('podium');
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
    await check('results');
  });
}

test('greeting: the line switches with the interface language (AC-FE-16, Q-06)', async ({ page }) => {
  test.skip(!XMAS.parts.greeting, 'shipped off');
  await openApp(page);
  await expect(line(page, 'setup')).toHaveText(XMAS.greeting!.vi);
  await langFromStartLine(page, 'en');
  await expect(line(page, 'setup')).toHaveText(XMAS.greeting!.en);
  await expect(line(page, 'setup')).toHaveCount(1);
});

test('undress: picking Normal on setup removes greeting and décor at once and the words read Normal; Christmas again gives exactly one line (AC-FE-16, FR-198)', async ({ page }) => {
  await openApp(page);
  const s = screen(page, 'setup');
  await fillSetup(page, names(3));
  await page.locator('#setup-theme').selectOption('normal');
  // same task as the pick (Q-05): read synchronously right after the change event
  const now = await page.locator('#setup-theme').evaluate((sel: HTMLSelectElement) => {
    sel.value = 'christmas';
    sel.dispatchEvent(new Event('change'));
    sel.value = 'normal';
    sel.dispatchEvent(new Event('change'));
    return document.querySelectorAll('[data-testid=greeting-line], [data-testid=screen-decor]').length;
  });
  expect(now).toBe(0);
  await expect(s.getByRole('heading', { level: 1 })).toHaveText(strings.vi.setup_title);
  await expect(s.getByRole('button', { name: exact(strings.vi.deal) })).toBeVisible();
  await page.locator('#setup-theme').selectOption('christmas');
  if (XMAS.parts.greeting) await expect(line(page, 'setup')).toHaveCount(1);
});

test('undress: under Normal no greeting or décor element is in the DOM on setup, podium or results (AC-FE-16, A-602)', async ({ page }) => {
  test.setTimeout(180_000);
  await openApp(page, '?seed=7');
  await page.locator('#setup-theme').selectOption('normal');
  const none = async () => expect(page.locator('[data-testid=greeting-line], [data-testid=screen-decor]')).toHaveCount(0);
  await none();
  await toReady(page, names(12), 30);
  await raceToPodium(page);
  await none();
  await buttonNamed(page, 'final').click();
  await flowIs(page, 'Results');
  await none();
});

test('undress: ?parts= never turns a part on under Normal and writes nothing (A-614)', async ({ page }) => {
  for (const q of ['?parts=greeting', '?parts=+setupDecor', '?parts=-nosuchpart']) {
    await openApp(page, q);
    await page.locator('#setup-theme').selectOption('normal');
    await expect(page.locator('[data-testid=greeting-line], [data-testid=screen-decor]')).toHaveCount(0);
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
  }
});

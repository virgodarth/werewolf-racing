// WI-20261223-01 screens by theme. normal (AC-FE-11 screen half, NFR-87, A-611): under Normal the 8 screen views hash
// as at the merge base. SCREEN_HASH_RECORD=1 writes the record instead (T-FE-01, run on the merge base's build).
// wording, greeting, undress (AC-FE-15, AC-FE-16): the theme's words, greeting line and its removal on setup, podium
// and results. layout, contrast, still, gate (AC-FE-20, AC-FE-21 screen half): the screens under the default theme.
// An on-case skips when its part ships switched off (Brief §e2e on-cases).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { strings } from '../src/app/strings';
import { themeById } from '../src/styles/themes';
import { buttonNamed, evidence, fillSetup, flowIs, langFromStartLine, names, openApp, raceToPodium, screen, startButton, stateIs, toLineButton, toReady, toReveal } from './app-helpers';
import { waitFrames } from './helpers';
import { sha256 } from './scene-hash';
import { MASKS, screenHashes, STABLE_RASTER } from './screen-hash';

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

/**
 * FE-A-01: the byte-exact Normal hashes flaked by a few anti-aliased pixels (rounded corners) between runs of one build.
 * Partial raster re-rasters only invalidated rects, so a screen's pixels depended on its paint history (a theme picked
 * then unpicked left 2-level differences on the preset buttons' corners). Full software raster of every tile, no LCD
 * text and a fixed sRGB profile make them depend on the DOM alone; round 2 adds no scrollbars and a settled capture state
 * (screen-hash.ts). Worker-scoped, so it holds for the whole file.
 */
test.use({ launchOptions: { args: STABLE_RASTER } });

// WI-20261224-01 (R-025, Virgo: "All three themes"): the Podium has its own stand now, so this record holds with it off
test('normal: setup, podium and results under Normal hash as recorded, VI and EN (reduced motion, 1920x1080)', async ({ page }) => {
  test.setTimeout(900_000);
  const STAND_OFF = '?seed=7&parts=-victoryStand';
  const got = { ...(await screenHashes(page, 'vi', STAND_OFF)), ...(await screenHashes(page, 'en', STAND_OFF)) };
  if (process.env.SCREEN_HASH_RECORD) {
    // A-611: a second full run must agree before anything is recorded
    const again = { ...(await screenHashes(page, 'vi', STAND_OFF)), ...(await screenHashes(page, 'en', STAND_OFF)) };
    expect(again, 'two captures of the record agree').toEqual(got);
    writeFileSync(RECORD, `${JSON.stringify({ ...got, masks: MASKS.join(', ') || 'none' }, null, 2)}\n`);
    return;
  }
  const { masks: _masks, ...want } = JSON.parse(readFileSync(RECORD, 'utf8')) as Record<string, string>;
  // WI-20261223-02 (A-863): the theme select widened with New Year's longer option, so this record's unmasked setup
  // captures no longer compare; theme-records.spec.ts compares Normal setup with only that select covered
  const played = (h: Record<string, string>) => Object.fromEntries(Object.entries(h).filter(([k]) => !k.startsWith('setup-')));
  expect(Object.keys(played(want))).toHaveLength(4);
  expect(played(got)).toEqual(played(want));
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
  // RV-cr-1-03 (1): the Reveal's own New race reads Normal's words
  await toReveal(page, names(12), 120);
  await expect(screen(page, 'reveal').getByRole('button', { name: exact(strings.vi.new_race) })).toBeVisible();
  await expect(screen(page, 'reveal').getByRole('button', { name: /Giáng Sinh/ })).toHaveCount(0);
  await toLineButton(page).click();
  await flowIs(page, 'Ready', 10_000);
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
  // RV-cr-1-03 (2): results reads as Normal too
  await p.getByRole('button', { name: exact(n.final) }).click();
  await flowIs(page, 'Results');
  const r = screen(page, 'results');
  await expect(r.getByRole('heading', { level: 1 })).toHaveText(n.final);
  for (const k of ['race_again', 'new_race'] as const) await expect(r.getByRole('button', { name: exact(n[k]) })).toBeVisible();
  await expect(r.getByRole('button', { name: /Giáng Sinh/ })).toHaveCount(0);
  await r.getByRole('button', { name: exact(n.new_race) }).click();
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
    await evidence(page, `setup-dressed-empty-${lang}`);
    await toReady(page, names(12), 30);
    await raceToPodium(page);
    await check('podium');
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
    await check('results');
  });
}

test('greeting: a failed theme index (CR-02) still gets the words, greeting and décor on setup and the podium (A-578)', async ({ page }) => {
  test.skip(!XMAS.parts.greeting || !XMAS.parts.wording, 'shipped off');
  test.setTimeout(180_000);
  await page.route('**/art/themes/*/index.json', (r) => r.abort());
  await reach(page, 'setup');
  await expect(line(page, 'setup')).toHaveText(XMAS.greeting!.vi);
  await expect(screen(page, 'setup').getByRole('heading', { level: 1 })).toHaveText(WORDS.vi.setup_title);
  if (XMAS.parts.setupDecor) await expect(screen(page, 'setup').getByTestId('screen-decor')).toHaveCount(1);
  await toReady(page, names(12), 30);
  await raceToPodium(page);
  const p = screen(page, 'podium');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(WORDS.vi.podium);
  await expect(line(page, 'podium')).toHaveText(XMAS.greeting!.vi);
  if (XMAS.parts.podiumDecor) await expect(p.getByTestId('screen-decor')).toHaveCount(1);
  await evidence(page, 'podium-dressed-error-vi');
});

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

/** Every visible control's centre hits the control itself (NFR-95); returns the misses. */
const controlMisses = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button, input:not([type=hidden]), select, textarea, a[href], [role=radio]')]
      .filter((e) => e.offsetParent !== null && e.getBoundingClientRect().width > 0)
      .filter((e) => {
        const r = e.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !(hit && (hit === e || e.contains(hit) || (e.tagName === 'INPUT' && hit.tagName === 'LABEL')));
      })
      .map((e) => {
        const r = e.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return `${e.outerHTML.slice(0, 80)} under ${hit?.outerHTML.slice(0, 80) ?? 'nothing'}`;
      }),
  );
const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

/** Walks setup (12 names), podium and results (or up to `until`) under the default theme, calling `at` on each. */
async function eachScreen(page: Page, lang: Lang, at: (kind: Kind) => Promise<void>, query = '?seed=7', until: Kind = 'results'): Promise<void> {
  // a screen shown this frame is fitted to the window by its ResizeObserver on the next one (fitStage)
  const settled = async (kind: Kind) => {
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await waitFrames(page, 2);
    await at(kind);
  };
  await reach(page, 'setup', lang, query);
  await fillSetup(page, names(12), 30);
  await settled('setup');
  if (until === 'setup') return;
  await toReady(page, names(12), 30);
  await raceToPodium(page);
  await settled('podium');
  if (until === 'podium') return;
  await buttonNamed(page, 'final').click();
  await flowIs(page, 'Results');
  await settled('results');
}

for (const [w, h] of [[1920, 1080], [375, 812]] as const)
  for (const lang of ['vi', 'en'] as const)
    test(`layout ${w}x${h} ${lang}: on setup, podium and results every control is hit at its centre and nothing scrolls sideways (AC-FE-20, NFR-95)`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.setViewportSize({ width: w, height: h });
      await eachScreen(page, lang, async (kind) => {
        expect(await controlMisses(page), `${kind}: controls not hit at their centre`).toEqual([]);
        expect(await noSideScroll(page), `${kind}: sideways scroll`).toBe(true);
        const d = screen(page, kind).getByTestId('screen-decor');
        for (const e of await d.all()) {
          await expect(e).toHaveAttribute('aria-hidden', 'true');
          expect(await e.evaluate((x) => getComputedStyle(x).pointerEvents)).toBe('none');
        }
      });
    });

for (const lang of ['vi', 'en'] as const)
  test(`contrast ${lang}: axe finds 0 color-contrast violations on setup, podium and results (AC-FE-20, NFR-92)`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.emulateMedia({ reducedMotion: 'reduce' }); // confetti still, so axe reads settled colours
    await eachScreen(page, lang, async (kind) => {
      const r = await new AxeBuilder({ page }).include(`[data-screen=${kind}]`).withRules(['color-contrast']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))), `${kind} ${lang}`).toEqual([]);
    });
  });

test('still: under reduced motion, setup, podium and results are equal in two screenshots 1 s apart (AC-FE-20, NFR-93)', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await eachScreen(page, 'vi', async (kind) => {
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.waitForTimeout(500); // the podium pose draws once per strip; let both strips land
    const a = await page.screenshot({ caret: 'hide' });
    await page.waitForTimeout(1000); // the case is "1 s apart" (NFR-93): the wait is the measurement
    const b = await page.screenshot({ caret: 'hide' });
    expect(sha256(b), kind).toBe(sha256(a));
  });
});

const GATE = join(process.cwd(), 'art/work/suite-gate');
for (const reduced of [false, true])
  for (const lang of ['vi', 'en'] as const)
    test(`gate ${lang}${reduced ? ' reduced' : ''}: setup, podium and results at 1920x1080 for the suite gate (AC-FE-21, FR-205)`, async ({ page }) => {
      test.setTimeout(240_000);
      mkdirSync(GATE, { recursive: true });
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await eachScreen(page, lang, async (kind) => {
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await page.screenshot({ path: join(GATE, `screen-${kind}-${lang}${reduced ? '-reduced' : ''}.png`), caret: 'hide' });
      });
    });

/** Every box of the screen outside the décor and the greeting line, with its computed look (A-602: on and off equal). */
const probe = (page: Page, kind: Kind) =>
  page.evaluate((k) =>
    [...document.querySelectorAll<HTMLElement>(`[data-screen=${k}] *`)]
      // a results row's text depends on how far each runner got when the race was skipped, so only the row box counts
      .filter((e) => !e.closest('[data-testid=screen-decor]') && !e.closest('[data-testid=greeting-line]') && !e.closest('.results-row > *'))
      .map((e) => {
        const r = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return `${e.tagName}.${e.className}|${r.x},${r.y},${r.width},${r.height}|${cs.color}|${cs.backgroundColor}|${cs.transform}|${cs.zIndex}|${cs.opacity}`;
      }),
  kind);

/** Décor shapes that meet a control or a text box on the screen (FR-202: covers none). */
const decorHits = (page: Page, kind: Kind) =>
  page.evaluate((k) => {
    const root = document.querySelector(`[data-screen=${k}]`)!;
    const shapes = [...root.querySelectorAll('[data-testid=screen-decor] svg > *')].map((s) => s.getBoundingClientRect());
    // the part of a box its scrolling ancestors show (a row scrolled out of the results list is not under the décor)
    const visible = (e: Element): DOMRect => {
      let r = e.getBoundingClientRect();
      for (let a = e.parentElement; a; a = a.parentElement) {
        if (getComputedStyle(a).overflowY === 'visible') continue;
        const c = a.getBoundingClientRect();
        const x = Math.max(r.left, c.left), y = Math.max(r.top, c.top);
        r = new DOMRect(x, y, Math.max(0, Math.min(r.right, c.right) - x), Math.max(0, Math.min(r.bottom, c.bottom) - y));
      }
      return r;
    };
    const own = (e: Element) => [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');
    const boxes = [...root.querySelectorAll<HTMLElement>('*')]
      .filter((e) => !e.closest('[data-testid=screen-decor]') && e.offsetParent !== null)
      .filter((e) => own(e) || e.matches('button, input, select, textarea, canvas'))
      .map((e) => ({ what: `${e.tagName}.${e.className} ${(e.textContent ?? '').slice(0, 30)}`, r: visible(e) }));
    const meet = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    return boxes.filter((b) => b.r.width > 0 && b.r.height > 0 && shapes.some((s) => meet(s, b.r))).map((b) => b.what);
  }, kind);

const DECOR = [
  ['setup', 'setupDecor'],
  ['podium', 'podiumDecor'],
  ['results', 'resultsDecor'],
] as const;

for (const [kind, part] of DECOR) {
  const slug = `${kind}-decor`;
  test(`${slug}: one aria-hidden, pointer-events-free, still layer that covers no control or text, VI and EN at 1920x1080 and 375x812 (FR-${kind === 'setup' ? 198 : kind === 'podium' ? 199 : 200}, FR-202, FR-203)`, async ({ page }) => {
    test.skip(!XMAS.parts[part], 'shipped off');
    test.setTimeout(480_000);
    page.setDefaultTimeout(30_000);
    for (const [w, h] of [[1920, 1080], [375, 812]] as const)
      for (const lang of ['vi', 'en'] as const) {
        await page.setViewportSize({ width: w, height: h });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await eachScreen(page, lang, async (at) => {
          if (at !== kind) return;
          const d = screen(page, kind).getByTestId('screen-decor');
          await expect(d).toHaveCount(1);
          await expect(d).toHaveAttribute('aria-hidden', 'true');
          expect(await d.evaluate((e) => [getComputedStyle(e).pointerEvents, e.querySelectorAll('svg > *').length > 20, e.getAnimations({ subtree: true }).length, e.querySelector('[tabindex], a, button') === null])).toEqual(['none', true, 0, true]);
          expect(await decorHits(page, kind), `${kind} ${lang} ${w}x${h}`).toEqual([]);
          if (w === 1920) await evidence(page, `${kind}-decor-success-${lang}`);
        }, '?seed=7', kind);
      }
  });

  test(`${slug}: ?parts=-${part} and picking Normal remove it and leave the rest of the screen as with it on (FR-202, FR-204, A-614)`, async ({ page }) => {
    test.skip(!XMAS.parts[part], 'shipped off');
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    let on: string[] = [];
    await eachScreen(page, 'vi', async (at) => {
      if (at === kind) on = await probe(page, kind);
    }, '?seed=7', kind);
    await eachScreen(page, 'vi', async (at) => {
      if (at !== kind) return;
      await expect(screen(page, kind).getByTestId('screen-decor')).toHaveCount(0);
      if (XMAS.parts.greeting) await expect(line(page, kind)).toHaveText(XMAS.greeting!.vi);
      expect(await probe(page, kind)).toEqual(on);
      await evidence(page, `${kind}-decor-off-vi`);
    }, `?seed=7&parts=-${part}`, kind);
    if (kind === 'setup') {
      await openApp(page); // no ?parts=: the pick alone removes it
      await expect(screen(page, 'setup').getByTestId('screen-decor')).toHaveCount(1);
      await page.locator('#setup-theme').selectOption('normal');
      await expect(page.getByTestId('screen-decor')).toHaveCount(0);
      await page.locator('#setup-theme').selectOption('christmas');
      await expect(screen(page, 'setup').getByTestId('screen-decor')).toHaveCount(1);
    }
  });
}

test('results-decor: with 200 names the results list still scrolls above the décor (FR-200)', async ({ page }) => {
  test.skip(!XMAS.parts.resultsDecor, 'shipped off');
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await reach(page, 'results', 'vi', '?seed=7', names(200));
  await expect(screen(page, 'results').getByTestId('screen-decor')).toHaveCount(1);
  const list = page.getByTestId('results-rest');
  await list.hover();
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => list.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  expect(await decorHits(page, 'results')).toEqual([]);
});

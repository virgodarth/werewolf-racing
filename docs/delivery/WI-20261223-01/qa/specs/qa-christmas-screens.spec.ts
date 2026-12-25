// QA draft (WI-20261223-01, Part 1): setup, podium and results cases of qa/test-cases.md (app page).
// Titles start with the case ID (-g <ID>). Locators: roles and visible text first; proposed test IDs in christmas-helpers.ts (G-01).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { app, fillSetup, flowIs, langFromStartLine, names, openApp, raceToPodium, screen, stateIs, toReady } from './app-helpers';
import { waitFrames } from './helpers';
import { controlMisses, GREETING, ID, noSideScroll, NORMAL, stillPair, WORDS } from './christmas-helpers';
import { sha256 } from './scene-hash';

type Lang = 'vi' | 'en';
type Kind = 'setup' | 'podium' | 'results';
const themeSel = (page: Page) => page.locator('#setup-theme');
// a 30 s race runs slower than wall time when the machine is loaded (frame-stepped clock); wait generously, never sleep
const RACE_MS = 150_000;
test.describe.configure({ timeout: 600_000 });
const exact = (s: string) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

/** Opens the app (Christmas is the default), sets the language, and walks to `kind` with 12 names on 30 s. */
async function reach(page: Page, kind: Kind, lang: Lang = 'vi', query = '?seed=7', list = names(12)): Promise<void> {
  await openApp(page, query);
  if (lang === 'en') await langFromStartLine(page, 'en');
  if (kind !== 'setup') {
    await toReady(page, list, 30);
    await raceToPodium(page, RACE_MS);
    if (kind === 'results') {
      await page.getByRole('button', { name: exact(WORDS[lang].final) }).click();
      await flowIs(page, 'Results');
    }
  }
  // a screen's first frame is laid out before the stage scale applies (seen at 375x812): judge it once it has settled
  await waitFrames(page, 3);
}

async function buttonNamesDistinct(page: Page, kind: Kind) {
  const btns = screen(page, kind).getByRole('button');
  const n = await btns.count();
  const seen = new Set<string>();
  for (let i = 0; i < n; i++) {
    const b = btns.nth(i);
    if (!(await b.isVisible())) continue;
    const acc = (await b.getAttribute('aria-label')) ?? (await b.innerText());
    const vis = (await b.innerText()).trim();
    expect(acc, 'accessible name contains the visible text').toContain(vis);
    expect(seen.has(acc), `duplicate button name ${acc}`).toBe(false);
    seen.add(acc);
  }
}

test.describe('TC-09 Christmas words, Normal undresses', () => {
  test('TC-09 steps 1, 2: VI podium words, distinct names; the arena bar reads Normal "Cuộc đua mới"', async ({ page }) => {
    await openApp(page, '?seed=7');
    await toReady(page, names(12), 30);
    await expect(page.getByRole('button', { name: exact(NORMAL.vi.new_race) })).toBeVisible();
    await raceToPodium(page, RACE_MS);
    const p = screen(page, 'podium');
    await expect(p.getByRole('heading', { level: 1 })).toHaveText(WORDS.vi.podium);
    for (const k of ['final', 'race_again', 'new_race'] as const) await expect(p.getByRole('button', { name: exact(WORDS.vi[k]) })).toBeVisible();
    await buttonNamesDistinct(page, 'podium');
  });

  test('TC-09 step 3: picking Normal on setup removes greeting and décor at once, words read Normal', async ({ page }) => {
    await openApp(page);
    const s = screen(page, 'setup');
    await expect(s.getByTestId(ID.line)).toHaveText(GREETING.vi);
    await themeSel(page).selectOption('normal');
    await expect(s.getByTestId(ID.line)).toHaveCount(0);
    await expect(s.getByTestId(ID.decor)).toHaveCount(0);
    await expect(s.getByRole('heading', { level: 1 })).toHaveText(NORMAL.vi.setup_title);
    await expect(s.getByRole('button', { name: exact(NORMAL.vi.deal) })).toBeVisible();
  });
});

test('TC-Q11: EN words on setup, podium, results; "Final results" and field labels unchanged', async ({ page }) => {
  await reach(page, 'setup', 'en');
  const s = screen(page, 'setup');
  await expect(s.getByRole('heading', { level: 1 })).toHaveText(WORDS.en.setup_title);
  await expect(s.getByRole('button', { name: exact(WORDS.en.deal) })).toBeVisible();
  await expect(page.getByLabel('Runners, one name per line')).toBeVisible();
  await toReady(page, names(12), 30);
  await raceToPodium(page, RACE_MS);
  await expect(screen(page, 'podium').getByRole('heading', { level: 1 })).toHaveText(WORDS.en.podium);
  await page.getByRole('button', { name: exact(WORDS.en.final) }).click();
  await flowIs(page, 'Results');
  const r = screen(page, 'results');
  await expect(r.getByRole('heading', { level: 1 })).toHaveText(WORDS.en.final);
  for (const k of ['race_again', 'new_race'] as const) await expect(r.getByRole('button', { name: exact(WORDS.en[k]) })).toBeVisible();
  await buttonNamesDistinct(page, 'results');
});

test('TC-Q12: Reveal and Cancelled keep Normal "Cuộc đua mới"', async ({ page }) => {
  await openApp(page, '?seed=7');
  await fillSetup(page, names(12), 30);
  await screen(page, 'setup').getByRole('button', { name: exact(WORDS.vi.deal) }).click();
  await stateIs(page, 'READY', 10_000);
  await expect(screen(page, 'reveal').getByRole('button', { name: /Giáng Sinh/ })).toHaveCount(0);
  // Cancelled: start, stop and confirm (app-stop.spec.ts flow), then read the button
  await page.getByRole('button', { name: /^(Ra vạch xuất phát)$/ }).click();
  await page.getByRole('button', { name: /^(Bắt đầu đua)$/ }).click();
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('button', { name: 'Dừng, không có người thắng' }).click();
  await flowIs(page, 'Cancelled');
  await expect(screen(page, 'cancelled').getByRole('button', { name: exact(NORMAL.vi.new_race) })).toBeVisible();
});

test('TC-Q13: ?parts=-wording keeps Normal words, greeting still shown', async ({ page }) => {
  await reach(page, 'podium', 'vi', '?seed=7&parts=-wording');
  const p = screen(page, 'podium');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(NORMAL.vi.podium);
  await expect(p.getByRole('button', { name: exact(NORMAL.vi.race_again) })).toBeVisible();
  await expect(p.getByTestId(ID.line)).toHaveText(GREETING.vi);
});

test('TC-Q14: setup with no names shows décor and greeting; worded Deal disabled with its reason', async ({ page }) => {
  await openApp(page);
  const s = screen(page, 'setup');
  await expect(s.getByTestId(ID.decor)).toHaveCount(1);
  await expect(s.getByTestId(ID.line)).toHaveText(GREETING.vi);
  await expect(s.getByRole('button', { name: exact(WORDS.vi.deal) })).toHaveAttribute('aria-disabled', 'true');
});

test('TC-Q15: over 200 names, the issue list is not covered by décor', async ({ page }) => {
  await openApp(page);
  await fillSetup(page, names(201));
  await expect(screen(page, 'setup').getByRole('button', { name: exact(WORDS.vi.deal) })).toHaveAttribute('aria-disabled', 'true');
  expect(await controlMisses(page, '[data-screen=setup]')).toEqual([]);
  await expect(screen(page, 'setup').getByTestId(ID.line)).toHaveText(GREETING.vi);
});

test('TC-Q16: a failed Christmas index (CR-02) still gets décor and words', async ({ page }) => {
  await page.route('**/art/themes/christmas/index.json', (r) => r.abort());
  await reach(page, 'podium');
  const p = screen(page, 'podium');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(WORDS.vi.podium);
  await expect(p.getByTestId(ID.line)).toHaveText(GREETING.vi);
});

test('TC-Q17: Normal then Christmas again: exactly one greeting line and one décor layer', async ({ page }) => {
  await openApp(page);
  await themeSel(page).selectOption('normal');
  await themeSel(page).selectOption('christmas');
  const s = screen(page, 'setup');
  await expect(s.getByTestId(ID.line)).toHaveCount(1);
  await expect(s.getByTestId(ID.decor)).toHaveCount(1);
  await expect(s.getByRole('heading', { level: 1 })).toHaveText(WORDS.vi.setup_title);
});

for (const kind of ['setup', 'podium', 'results'] as const) {
  test(`TC-Q18 ${kind}: the greeting line is a <p lang>, not live`, async ({ page }) => {
    await reach(page, kind);
    const line = screen(page, kind).getByTestId(ID.line);
    await expect(line).toHaveText(GREETING.vi);
    expect(await line.evaluate((e) => e.tagName)).toBe('P');
    await expect(line).toHaveAttribute('lang', 'vi');
    expect(await line.evaluate((e) => !!e.closest('[aria-live]'))).toBe(false);
  });
}

test('TC-Q19: under Normal no greeting or décor element exists on setup, podium, results', async ({ page }) => {
  await openApp(page, '?seed=7');
  await themeSel(page).selectOption('normal');
  await expect(page.getByTestId(ID.line)).toHaveCount(0);
  await expect(page.getByTestId(ID.decor)).toHaveCount(0);
  await toReady(page, names(12), 30);
  await raceToPodium(page, RACE_MS);
  await expect(page.getByTestId(ID.line)).toHaveCount(0);
  await expect(page.getByTestId(ID.decor)).toHaveCount(0);
  await page.getByRole('button', { name: exact(NORMAL.vi.final) }).click();
  await flowIs(page, 'Results');
  await expect(page.getByTestId(ID.line)).toHaveCount(0);
  await expect(page.getByTestId(ID.decor)).toHaveCount(0);
});

test('TC-Q20: results with 200 names still scrolls under décor', async ({ page }) => {
  await reach(page, 'results', 'vi', '?seed=7', names(200));
  const list = page.getByTestId('results-rest');
  await list.hover();
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => list.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
});

test('TC-Q21: Race again and New race keep the Christmas words and dress', async ({ page }) => {
  await reach(page, 'podium');
  await page.getByRole('button', { name: exact(WORDS.vi.race_again) }).click();
  await flowIs(page, 'Ready');
  await raceToPodium(page, RACE_MS);
  await expect(screen(page, 'podium').getByTestId(ID.line)).toHaveText(GREETING.vi);
  await page.getByRole('button', { name: exact(WORDS.vi.new_race) }).click();
  await flowIs(page, /Rules|Assembly/);
  if ((await app(page).getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await expect(screen(page, 'setup').getByRole('heading', { level: 1 })).toHaveText(WORDS.vi.setup_title);
  await expect(screen(page, 'setup').getByTestId(ID.decor)).toHaveCount(1);
});

test('TC-Q08 app: ?parts= can never turn a part on under Normal, and writes nothing', async ({ page }) => {
  for (const q of ['?parts=greeting', '?parts=+setupDecor', '?parts=-nosuchpart']) {
    await openApp(page, q);
    await themeSel(page).selectOption('normal');
    await expect(page.getByTestId(ID.line)).toHaveCount(0);
    await expect(page.getByTestId(ID.decor)).toHaveCount(0);
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
  }
});

for (const [w, h] of [[1920, 1080], [375, 812]] as const) {
  for (const lang of ['vi', 'en'] as const) {
    test(`TC-10 ${w}x${h} ${lang}: décor aria-hidden, no pointer events, controls hit, no side scroll`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      for (const kind of ['setup', 'podium', 'results'] as const) {
        await reach(page, kind, lang);
        const d = screen(page, kind).getByTestId(ID.decor);
        await expect(d).toHaveCount(1);
        await expect(d).toHaveAttribute('aria-hidden', 'true');
        expect(await d.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe('none');
        expect(await controlMisses(page, `[data-screen=${kind}]`), `${kind}: controls not hit at their centre`).toEqual([]);
        expect(await noSideScroll(page), `${kind}: sideways scroll`).toBe(true);
      }
    });
  }
}

test('TC-10 step 4: podium signal block, poses and confetti equal with podiumDecor on and off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const probe = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-screen=podium] *')]
        .filter((e) => !e.closest('[data-testid=screen-decor]') && !e.closest('[data-testid=greeting-line]'))
        .map((e) => {
          const r = e.getBoundingClientRect();
          const cs = getComputedStyle(e);
          return `${e.tagName}.${e.className}|${r.x},${r.y},${r.width},${r.height}|${cs.color}|${cs.backgroundColor}|${cs.transform}|${cs.zIndex}`;
        }),
    );
  await reach(page, 'podium');
  const on = await probe();
  await reach(page, 'podium', 'vi', '?seed=7&parts=-podiumDecor');
  expect(await probe()).toEqual(on);
});

for (const [kind, part] of [['setup', 'setupDecor'], ['results', 'resultsDecor']] as const) {
  test(`TC-10 step 5: ?parts=-${part} removes only the ${kind} décor`, async ({ page }) => {
    await reach(page, kind, 'vi', `?seed=7&parts=-${part}`);
    await expect(screen(page, kind).getByTestId(ID.decor)).toHaveCount(0);
    await expect(screen(page, kind).getByTestId(ID.line)).toHaveText(GREETING.vi);
  });
}

for (const lang of ['vi', 'en'] as const) {
  test(`TC-04 step 2 ${lang}: axe colour-contrast on setup, podium, results`, async ({ page }) => {
    for (const kind of ['setup', 'podium', 'results'] as const) {
      await reach(page, kind, lang);
      const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(r.violations, `${kind} ${lang}`).toEqual([]);
    }
  });
}

test('TC-04 step 4: reduced motion, setup, podium and results hold still for 1 s', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const kind of ['setup', 'podium', 'results'] as const) {
    await reach(page, kind);
    const [a, b] = await stillPair(page);
    expect(sha256(b), kind).toBe(sha256(a));
  }
});

test('TC-Q23: 375x812, the worded Deal and the greeting line are not clipped', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openApp(page);
  await fillSetup(page, names(12));
  const s = screen(page, 'setup');
  for (const loc of [s.getByRole('button', { name: exact(WORDS.vi.deal) }), s.getByTestId(ID.line)]) {
    expect(await loc.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  }
});

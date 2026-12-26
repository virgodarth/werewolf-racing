// WI-20261223-01 T-FE-01 (AC-FE-01, NFR-87, A-611): sha256 of setup (empty and with 12 names), the podium and final
// results, in VI and EN, under Normal picked in #setup-theme, ?seed=7, the 60 s clock, reduced motion, fonts loaded,
// 1920x1080. Each screen is captured until two captures in a row agree (the podium pose settles); masks are named.
import { expect, type Page } from '@playwright/test';
import { app, buttonNamed, continueRules, dealButton, flowIs, langFromStartLine, names, openApp, presetRadio, screen, setLang, startButton, stateIs, toLineButton, toReveal } from './app-helpers';
import { sha256 } from './scene-hash';

export const SCREENS = ['setup-empty', 'setup-12', 'podium', 'results'] as const;
export type ScreenKey = `${(typeof SCREENS)[number]}-${'vi' | 'en'}`;
/** A-611: regions that change on their own are masked here and named in the record; none so far. */
export const MASKS: readonly string[] = [];

/**
 * FE-A-01: Chrome flags that make a screen's pixels depend on the DOM alone (full software raster, no partial raster, no
 * LCD text, sRGB, no scrollbars), for the baseline and the head alike. theme-screens.spec.ts launches with these.
 */
export const STABLE_RASTER = ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-rasterization', '--disable-partial-raster', '--disable-lcd-text', '--force-color-profile=srgb', '--hide-scrollbars'];

async function capture(page: Page, name: string, masks: readonly string[] = MASKS): Promise<string> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // FE-A-01 round 2: settle the capture state: no focus (ring, caret) and every textarea scrolled to its top
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    for (const t of document.querySelectorAll('textarea')) t.scrollTop = 0;
  });
  // a masked element is hidden, not covered: its place is kept, so a neighbour that shifts still shows, while its own
  // width (the select grows with its longest option) does not
  const style = masks.map((m) => `${m}{visibility:hidden!important}`).join('');
  let prev = '';
  for (let i = 0; i < 20; i++) {
    const h = sha256(await page.screenshot({ animations: 'disabled', caret: 'hide', style }));
    if (h === prev) {
      if (masks.length === 0) return h;
      // a masked element's left, top and height are part of the hash, so one that moved still fails; read once the
      // captures agree, since the stage is scaled to the window only after its first layout
      const at = await page.evaluate((sels) => sels.map((q) => document.querySelector(q)!.getBoundingClientRect()).map((r) => [r.x, r.y, r.height].map((v) => v.toFixed(2))), [...masks]);
      return sha256(Buffer.from(`${h} ${JSON.stringify(at)}`));
    }
    prev = h;
    await page.waitForTimeout(250);
  }
  throw new Error(`${name}: no two captures in a row agree`);
}

/** Opens the app as the record wants it: Normal picked, seed 7, reduced motion, the language set from the start line. */
export async function openNormal(page: Page, lang: 'vi' | 'en', query = '?seed=7', theme = 'normal'): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page, query);
  if (lang === 'en') await langFromStartLine(page, 'en');
  await page.locator('#setup-theme').selectOption(theme);
}

/**
 * WI-20261223-02 T-FE-11 (AC-FE-01, A-611): the setup captures can mask regions a later theme changes by design, named in
 * the record: the theme select, whose longest option gives it its width (187.5 px before New Year, 294 px with it).
 */
export const SETUP_MASKS: readonly string[] = ['#setup-theme'];

export async function screenHashes(page: Page, lang: 'vi' | 'en', query?: string, theme?: string, setupOnly = false, setupMasks: readonly string[] = MASKS): Promise<Record<string, string>> {
  await openNormal(page, lang, query, theme);
  const out: Record<string, string> = {};
  out[`setup-empty-${lang}`] = await capture(page, 'setup-empty', setupMasks);
  await presetRadio(page, 60).click();
  await page.getByLabel(/Người chạy, mỗi dòng một tên|Runners, one name per line/).fill(names(12).join('\n'));
  out[`setup-12-${lang}`] = await capture(page, 'setup-12', setupMasks);
  if (setupOnly) return out;
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await toLineButton(page).click();
  await flowIs(page, 'Ready', 10_000);
  // no Skip to results: the race runs to its own end, so the places and the results' details are the same every run
  await startButton(page).click();
  await flowIs(page, 'Podium', 150_000);
  await expect(screen(page, 'podium')).toBeVisible();
  out[`podium-${lang}`] = await capture(page, 'podium');
  await page.getByRole('button', { name: /^(Kết quả chung cuộc|Final results)$/ }).click();
  await flowIs(page, 'Results');
  await expect(screen(page, 'results')).toBeVisible();
  out[`results-${lang}`] = await capture(page, 'results');
  return out;
}

/**
 * WI-20261223-02 T-FE-11 (AC-FE-01, NFR-136, A-863): the race UI under a theme, deterministic: Playwright's clock is
 * paused at the start and stepped 100 ms at a time, so the FinalStretch panel, the lead-change banner and the Top 10 are
 * captured at the same race moment every run (seed 7, 12 runners, the 30 s clock, reduced motion, 1920x1080). The
 * banner at the first step it shows; the panel and the Top 10 22.5 s after Start. The canvas is hidden.
 * WI-20261224-01 T-FE-01 (NFR-160): also the Reveal (VI only: the language is picked at the start line), the whole race
 * page over the hidden canvas, and, after a stop at that same moment, Cancelled, its standings and the Rules card.
 */
/** 3 s countdown plus 19.5 s of a 30 s race: 10.5 s left, inside FinalStretch (from 13 s left). */
const FINAL_AT_MS = 22_500;
export async function raceUiHashes(page: Page, theme: string, lang: 'vi' | 'en', query = '?seed=7'): Promise<Record<string, string>> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date('2026-12-20T12:00:00') });
  await page.goto(`./${query}`);
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await continueRules(page);
  await page.locator('#setup-theme').selectOption(theme);
  const out: Record<string, string> = {};
  await toReveal(page, names(12), 30);
  await expect(app(page), "the theme's strips have loaded").toHaveAttribute('data-strips-ready', theme, { timeout: 60_000 });
  if (lang === 'vi') out['reveal-vi'] = await capture(page, 'reveal');
  await toLineButton(page).click();
  await flowIs(page, 'Ready', 10_000);
  if (lang === 'en') await setLang(page, 'en');
  await page.clock.pauseAt(new Date('2026-12-20T13:00:00'));
  // the panels are translucent over the WebGL canvas, whose runner strips arrive on the network's time: hide it, so
  // only the HTML race UI is hashed
  await page.addStyleTag({ content: '.arena-host canvas { visibility: hidden !important; }' });
  await expect(page.locator('.arena-host canvas'), 'the scenery is hidden').toBeHidden();
  await startButton(page).click();
  const shot = async (testid: string) => {
    const el = page.getByTestId(testid);
    await expect(el, testid).toBeVisible();
    return sha256(await el.screenshot({ animations: 'disabled', caret: 'hide' }));
  };
  // a fixed race moment, not the first step FinalStretch is seen: the flow attribute can follow a step late
  for (let ms = 100; ms <= FINAL_AT_MS; ms += 100) {
    await page.clock.runFor(100);
    if (!out[`banner-${lang}`] && (await page.getByTestId('lead-banner').isVisible())) out[`banner-${lang}`] = await shot('lead-banner');
  }
  await flowIs(page, 'FinalStretch', 5_000);
  out[`panel-${lang}`] = await shot('final-stretch');
  out[`top10-${lang}`] = await shot('leaderboard-list');
  out[`race-page-${lang}`] = await capture(page, 'race page');
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('button', { name: /^(Dừng, không có người thắng|Stop, no winner)$/ }).click();
  await page.clock.runFor(100);
  await flowIs(page, 'Cancelled');
  await expect(page.getByTestId('cancel-notice')).toBeVisible();
  out[`cancelled-${lang}`] = await capture(page, 'cancelled');
  await page.clock.runFor(2_500); // the notice shows for 2 s
  await expect(page.getByTestId('standings')).toBeVisible();
  out[`standings-${lang}`] = await capture(page, 'standings');
  await buttonNamed(page, 'new_race').click();
  await page.clock.runFor(100);
  await expect(screen(page, 'rules')).toBeVisible();
  out[`rules-${lang}`] = await capture(page, 'rules');
  const want = ['banner', 'cancelled', 'panel', 'race-page', 'rules', 'standings', 'top10'].map((k) => `${k}-${lang}`);
  expect(Object.keys(out).sort(), `${theme} ${lang}: every picture taken`).toEqual([...want, ...(lang === 'vi' ? ['reveal-vi'] : [])].sort());
  return out;
}

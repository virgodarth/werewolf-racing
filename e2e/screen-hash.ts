// WI-20261223-01 T-FE-01 (AC-FE-01, NFR-87, A-611): sha256 of setup (empty and with 12 names), the podium and final
// results, in VI and EN, under Normal picked in #setup-theme, ?seed=7, the 60 s clock, reduced motion, fonts loaded,
// 1920x1080. Each screen is captured until two captures in a row agree (the podium pose settles); masks are named.
import { expect, type Page } from '@playwright/test';
import { dealButton, flowIs, langFromStartLine, names, openApp, presetRadio, screen, startButton, stateIs, toLineButton } from './app-helpers';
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

async function capture(page: Page, name: string): Promise<string> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // FE-A-01 round 2: settle the capture state: no focus (ring, caret) and every textarea scrolled to its top
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    for (const t of document.querySelectorAll('textarea')) t.scrollTop = 0;
  });
  let prev = '';
  for (let i = 0; i < 20; i++) {
    const h = sha256(await page.screenshot({ animations: 'disabled', caret: 'hide', mask: MASKS.map((m) => page.locator(m)) }));
    if (h === prev) return h;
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

export async function screenHashes(page: Page, lang: 'vi' | 'en', query?: string, theme?: string): Promise<Record<string, string>> {
  await openNormal(page, lang, query, theme);
  const out: Record<string, string> = {};
  out[`setup-empty-${lang}`] = await capture(page, 'setup-empty');
  await presetRadio(page, 60).click();
  await page.getByLabel(/Người chạy, mỗi dòng một tên|Runners, one name per line/).fill(names(12).join('\n'));
  out[`setup-12-${lang}`] = await capture(page, 'setup-12');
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

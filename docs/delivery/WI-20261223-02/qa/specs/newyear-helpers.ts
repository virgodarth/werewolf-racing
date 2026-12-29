// QA draft v3 (WI-20261223-02, Part 1, Brief v3, design spec 2.1): shared bits for qa-newyear-*.spec.ts. Moves to e2e/ in Part 2.
// Rulings G-01 (test ids), G-02 (openApp takes { today }), G-04 (one attempt per Try again), G-05 (preview at 4173).
// Rulings V2-G01 (trace().market, trace().layers), V2-N02 (data-clip), V2-N04 (still under reduced motion), V2-N06, V2-N07.
import { expect, type Page, type Route } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { openApp } from './app-helpers';

export const GREETING = { en: 'Happy New Year', vi: 'Chúc Mừng Năm Mới' } as const;
export const LABELS = { vi: ['Thường', 'Giáng Sinh', 'Chúc Mừng Năm Mới'], en: ['Normal', 'Christmas', 'Happy New Year'] } as const;
/** A-744 header names, S1 to S5 (design spec "Settings at M1 and M2"). */
export const PLACES = {
  vi: ['Chợ Tết', 'Chợ hoa', 'Bến sông', 'Làng quê', 'Phố đèn lồng'],
  en: ['Tết market', 'Flower market', 'Riverside', 'Village fields', 'Lantern street'],
} as const;
export const NOTICE = {
  en: { text: 'Theme pictures could not load: runners show their normal look.', retry: 'Try again', busy: 'Trying again…', scenery: 'Some New Year scenery could not load: a simpler scene shows instead.' },
  vi: { text: 'Không tải được hình chủ đề: nhân vật hiện dáng thường.', retry: 'Thử lại', busy: 'Đang thử lại…', scenery: 'Không tải được một phần cảnh Tết: cảnh đơn giản hơn sẽ hiện thay.' },
} as const;
export const STILL = { vi: 'Cảnh tĩnh', en: 'Still scenery' } as const;
export const STRETCH = { ny: { vi: 'NƯỚC RÚT', en: 'FINAL STRETCH' }, normal: { vi: 'Nước rút', en: 'Final stretch' } } as const;
export const LISTED = ['V001', 'V002'];
/** Settings' course shares S1 to S5 (scene-hash.ts VIEWS). */
export const SETTING_AT = [0.1, 0.3, 0.45, 0.7, 0.9] as const;

const STRIP = /\/art\/(sprites|themes\/[^/]+)\/([A-Z0-9]+)\/(idle|run|victory|defeat|celebrate)\.webp$/;

export const themeSel = (page: Page) => page.locator('#setup-theme');
export const notice = (page: Page) => page.getByTestId('theme-notice');
export const retryButton = (page: Page) => page.getByTestId('theme-notice-retry');
export const sceneryNotice = (page: Page) => page.getByTestId('scenery-notice');
export const greetingLine = (page: Page) => page.getByTestId('ny-greeting');
/** AC-FE-47 v3: a role="switch" with aria-checked, between Stop race and VI/EN. */
export const stillToggle = (page: Page) => page.getByRole('switch', { name: /^(Cảnh tĩnh|Still scenery)$/ });
export const namesBox = (page: Page) => page.getByTestId('setup-names');

/**
 * Ruling G-02: openApp(page, { today }). FE's pin (feat/WI-20261223-02-code) fixes local noon of `today`; a time of day
 * (TC-Q01 edges, TC-Q02 time zones, TC-Q03 midnight) needs `today` to accept YYYY-MM-DDTHH:MM:SS (gap V3-G05).
 */
export const openAt = (page: Page, ymd: string, hms?: string, query = '') => openApp(page, { today: hms ? `${ymd}T${hms}` : ymd, query });

export type Answer = number | 'abort' | 'hold' | string[] | { body: string };
/** Routes a URL; answers are used in order, the last repeats. 'hold' waits for release(), then answers 500. */
export async function routeSeq(page: Page, url: string | RegExp, answers: Answer[]): Promise<{ times: number[]; release: () => void }> {
  const times: number[] = [];
  let release = () => {};
  await page.route(url, async (r: Route) => {
    times.push(Date.now());
    let a = answers[Math.min(times.length - 1, answers.length - 1)]!;
    if (a === 'hold') {
      await new Promise<void>((res) => { release = res; });
      a = 500;
    }
    if (a === 'abort') return r.abort('failed');
    if (typeof a === 'number') return r.fulfill({ status: a, body: '' });
    if (Array.isArray(a)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(a) });
    return r.fulfill({ status: 200, contentType: 'application/json', body: a.body });
  });
  return { times, release: () => release() };
}
export const routeIndex = (page: Page, theme: string, answers: Answer[]) => routeSeq(page, `**/art/themes/${theme}/index.json`, answers);
export const BG_INDEX = '**/art/themes/newyear/bg/index.json';
export const CELEBRATE_LIST = '**/art/themes/newyear/celebrate.json';
export const STANDIN_LABEL = /Stand-in: Virgo's reference plate, not shipped|Ảnh tạm: ảnh tham khảo của Virgo, không phát hành/;

/** Serves a theme folder's strips from the normal files (celebrate from victory), as theme-art.spec.ts does. */
export async function serveThemeStrips(page: Page, theme: string): Promise<void> {
  await page.route(`**/art/themes/${theme}/*/*.webp`, (r) => {
    const m = STRIP.exec(new URL(r.request().url()).pathname);
    if (!m) return r.fallback();
    const anim = m[3] === 'celebrate' ? 'victory' : m[3];
    return r.fulfill({ status: 200, contentType: 'image/webp', body: readFileSync(`public/art/sprites/${m[2]}/${anim}.webp`) });
  });
}

/** Ruling V2-N07: until FE/art places the M1 folder, bg/ and anim/ come from LAYER_DIR (FE/art's staged files), as FAQ Q-09. */
export async function serveLayerDir(page: Page): Promise<boolean> {
  const dir = process.env.LAYER_DIR;
  if (!dir) return false;
  await page.route(/\/art\/themes\/newyear\/(bg|anim)\//, (r) => {
    const rel = new URL(r.request().url()).pathname.replace(/^.*\/art\/themes\/newyear\//, '');
    try {
      return r.fulfill({ status: 200, body: readFileSync(`${dir}/${rel}`) });
    } catch {
      return r.fulfill({ status: 404, body: '' });
    }
  });
  return true;
}

/** Request paths from now on that match. */
export function requests(page: Page, re: RegExp): string[] {
  const seen: string[] = [];
  page.on('request', (r) => {
    const p = new URL(r.url()).pathname;
    if (re.test(p)) seen.push(p);
  });
  return seen;
}
export const strips = (page: Page) => requests(page, STRIP);
export const LAYER_REQ = /\/art\/themes\/newyear\/(bg|anim)\//;

/** Ruling V2-G01: the harness trace's New Year fields (setting state: approved / fallback / normal, and decoded). */
export type MarketTrace = {
  market?: { lion: { x: number; frame: number } | null; burstFiredAtMs: number | null; still: boolean };
  layers?: Record<'s1' | 's2' | 's3' | 's4' | 's5', { state: 'approved' | 'fallback' | 'normal'; decoded: boolean }>;
};
export const mtrace = (page: Page) => page.evaluate(() => window.__arenaTest!.trace() as unknown as MarketTrace);

/** Harness under New Year, 1920x1080, overlay hidden (scene-hash.ts openScene with v2 flags). */
export async function openNy(page: Page, flags = '', reduced = true, lang: 'vi' | 'en' = 'vi', hideOverlay = true): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.goto(`arena.html?n=40&seed=7&clock=60&lang=${lang}&hold=1&theme=newyear${flags}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  if (hideOverlay) await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' });
}

/** Elements whose text overflows or clips its marks (R-010; AC-FE-13's box rule): returns their texts. */
export const clipped = (page: Page, sel: string) =>
  page.locator(sel).evaluateAll((els) =>
    els.flatMap((el) => {
      const e = el as HTMLElement;
      const cs = getComputedStyle(e);
      const g = document.createElement('canvas').getContext('2d')!;
      g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = g.measureText(e.textContent ?? '');
      const ok = e.scrollWidth <= e.clientWidth + 1 && e.clientHeight >= Math.floor(m.fontBoundingBoxAscent + m.fontBoundingBoxDescent);
      return ok ? [] : [e.textContent ?? ''];
    }),
  );

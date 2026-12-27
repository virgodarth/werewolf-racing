// QA draft (WI-20261225-03, Part 1): shared bits for qa-normal-look-*.spec.ts. Moves to e2e/ in Part 2.
// Brief section 8 names no test ids, so these use the ids main already has (gap G-01) and the harness trace (gap G-02).
import { expect, type Page, type Route } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { openApp } from './app-helpers';

export const ROLES: string[] = JSON.parse(readFileSync('docs/discovery/werewolf-chase/role-roster-195.json', 'utf8')).roles.map((r: { id: string }) => r.id);
export const PLACES = {
  vi: ['Quảng trường làng', 'Cánh đồng lúa', 'Bờ sông', 'Rừng tre', 'Lễ hội đèn lồng'],
  en: ['Village square', 'Rice fields', 'Riverside', 'Bamboo grove', 'Lantern festival'],
} as const;

// ---------- art requests (Brief section 7) ----------

export const INDEX = /\/art\/themes\/normal\/index\.json$/;
export const STILL = /\/art\/themes\/normal\/([VWIN]\d{3})\.webp$/;
export const STAND_IN = /\/art\/themes\/normal\/stand-in\/([VWIN]\d{3})\.webp$/;
export const PLACEHOLDER = /\/art\/fallback\/PLACEHOLDER\//;
/** Any other picture in Normal's folder: a scene piece (the API sketch does not name the files, gap G-03). */
export const isScenePiece = (url: string) => {
  const p = new URL(url).pathname;
  return /\/art\/themes\/normal\/.+\.(webp|png)$/.test(p) && !STILL.test(p) && !STAND_IN.test(p);
};

export function requests(page: Page): string[] {
  const seen: string[] = [];
  page.on('request', (r) => seen.push(new URL(r.url()).pathname));
  return seen;
}
export const idsOf = (paths: string[], re: RegExp) => [...new Set(paths.map((p) => re.exec(p)?.[1]).filter((x): x is string => !!x))].sort();

const anImage = readFileSync('public/art/fallback/PLACEHOLDER/idle.webp');
/** The approved list says `ids`, and every listed still answers with that role's stand-in file: no still is needed. */
export async function listStills(page: Page, ids: string[], still: 'ok' | number = 'ok'): Promise<void> {
  await page.route(INDEX, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ids) }));
  await page.route(STILL, (r: Route) => {
    if (still !== 'ok') return r.fulfill({ status: still, body: '' });
    const id = STILL.exec(new URL(r.request().url()).pathname)![1]!;
    return r.fulfill({ status: 200, contentType: 'image/webp', body: readFileSync(`public/art/themes/normal/stand-in/${id}.webp`) });
  });
}
/** A real picture of the wrong size (1024 x 128): "does not load" by content, not by status. */
export const wrongSize = (r: Route) => r.fulfill({ status: 200, contentType: 'image/webp', body: anImage });

// ---------- the app ----------

/** Setup with Normal picked. The default look depends on the date (New Year until 2027-02-20), so it is always picked. */
export async function openNormalApp(page: Page, query = '?seed=7'): Promise<void> {
  await openApp(page, { query });
  await page.locator('#setup-theme').selectOption('normal');
  await expect(page.getByTestId('arena-root')).toHaveAttribute('data-scene-theme', 'normal');
}
export const artReady = (page: Page, theme = 'normal') => expect(page.locator('#app')).toHaveAttribute('data-strips-ready', theme, { timeout: 60_000 });
export const canvasSize = (page: Page) => page.locator('[data-testid=arena-stage] canvas').first().evaluate((c) => [(c as HTMLCanvasElement).width, (c as HTMLCanvasElement).height]);

// ---------- the arena test page ----------

export interface HarnessOptions { n?: number; seed?: number; lang?: 'vi' | 'en'; clock?: 30 | 60; extra?: string; look?: boolean; theme?: string; paused?: boolean; reduced?: boolean; size?: { width: number; height: number } }

/** `paused`: Playwright's clock drives the race (runFor), so a sampled moment is the same on every run. */
export async function openHarness(page: Page, o: HarnessOptions = {}): Promise<void> {
  await page.setViewportSize(o.size ?? { width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  if (o.paused) {
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
  }
  await page.goto(`arena.html?n=${o.n ?? 200}&seed=${o.seed ?? 3}&clock=${o.clock ?? 60}&lang=${o.lang ?? 'vi'}&theme=${o.theme ?? 'normal'}${o.look === false ? '' : '&look=1'}${o.extra ?? ''}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}

export type Shown = { lane: number; anim: string; x: number; row: number; bob: number; scale: number; footY: number };
export type Frame = { shown: Shown[]; followed: number | null; startLineHeld: boolean; state: string; positions: number[]; crossedAtMs: (number | null)[]; places: { place: number; lane: number; method: string }[]; leaderPct: number | null };
export const frame = (page: Page): Promise<Frame> =>
  page.evaluate(() => {
    const t = window.__arenaTest!.trace() as { shown: Shown[]; followed: number | null; startLineHeld: boolean };
    const r = window.__arenaTest!.race();
    const pct = /(\d+)\s*%/.exec(document.querySelector('[data-testid=leader-pct]')?.textContent ?? '');
    return { shown: t.shown, followed: t.followed, startLineHeld: t.startLineHeld, state: r.state, positions: r.positions, crossedAtMs: r.crossedAtMs, places: r.places, leaderPct: pct ? Number(pct[1]) : null };
  });
/** Every lane, best first: crossed lanes by time, then by position. */
export const ranked = (f: Frame) =>
  f.positions.map((_, l) => l).sort((a, b) => (f.crossedAtMs[a] ?? Infinity) - (f.crossedAtMs[b] ?? Infinity) || f.positions[b]! - f.positions[a]! || a - b);

/** Paused clock only: steps the race until `done`, calling `each` at every step. */
export async function step(page: Page, done: (f: Frame) => boolean, each: (f: Frame) => void = () => {}, ms = 100, limitMs = 75_000): Promise<Frame> {
  for (let t = 0; t <= limitMs; t += ms) {
    const f = await frame(page);
    each(f);
    if (done(f)) return f;
    await page.clock.runFor(ms);
  }
  throw new Error('the awaited race moment never came');
}

// The design spec's road: 0.10 px down per px right; each row nearer the viewer stands 45 px further left, from the
// middle row. Whether the 45 px also applies inside a row is not said (gap G-05), so half a row is allowed for it.
export const SLOPE = 0.1;
export const ROW_SLANT = 45;
export const ROW_TOLERANCE = ROW_SLANT / 2;
/** Stage x measured along the road, before the slant of the row (FR-363). `row` is 0 at the far kerb. */
export const alongRoad = (s: Shown) => s.x + ROW_SLANT * (s.row - 2);
/** The runner's depth on the road: the height of its feet with the slope taken out. */
export const depthOf = (s: Shown) => s.footY - SLOPE * s.x;

// ---------- tags and HUD ----------

export type Tag = { lane: number; name: string; num: string; crown: boolean; tri: boolean; role: string | null };
export const shownTags = (page: Page): Promise<Tag[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-testid=name-tag]:not([hidden])')].map((t) => {
      const vis = (sel: string) => {
        const e = t.querySelector(sel);
        return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
      };
      const text = (sel: string) => (vis(sel) ? (t.querySelector(sel)!.textContent ?? '') : '');
      return { lane: Number(t.dataset.lane), name: text('.ar-tag-name'), num: text('.ar-tag-num'), crown: vis('[data-icon=crown]'), tri: vis('[data-icon=triangle]'), role: text('.ar-tag-role') || null };
    }),
  );

/** A visible element's box in stage px (1280 x 720). */
export const stageBox = (page: Page, testid: string) =>
  page.getByTestId(testid).evaluate((e) => {
    const s = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect();
    const r = e.getBoundingClientRect();
    const k = s.width / 1280;
    return { x0: (r.left - s.left) / k, y0: (r.top - s.top) / k, x1: (r.right - s.left) / k, y1: (r.bottom - s.top) / k };
  });

/** Text in the race overlay that is cut off, ends in an ellipsis by CSS, or leaves the stage. */
export const clippedText = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const s = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect();
    const bad: string[] = [];
    for (const e of document.querySelectorAll<HTMLElement>('[data-testid=arena-overlay] *, .race-actions *')) {
      const own = [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');
      if (!own || e.getClientRects().length === 0 || getComputedStyle(e).visibility === 'hidden' || e.closest('.ar-sr-only, .sr-only, .ar-tag-probe')) continue;
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      const cut = cs.display !== 'inline' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1);
      const out = r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1;
      if (cut || out || cs.textOverflow === 'ellipsis') bad.push(`${e.dataset.testid ?? e.className}: "${e.textContent}"`);
    }
    return bad;
  });

/** The lowest contrast of an element's text against the pixels really behind it (text hidden for the capture). */
export async function textContrast(page: Page, selector: string): Promise<number> {
  const el = page.locator(selector).first();
  const color = await el.evaluate((e) => getComputedStyle(e).color);
  await el.evaluate((e) => e.style.setProperty('color', 'transparent', 'important'));
  const png = await el.screenshot({ animations: 'disabled' });
  await el.evaluate((e) => e.style.removeProperty('color'));
  return page.evaluate(async ([b64, col]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const g = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data;
    const lum = (r: number, gr: number, b: number) => {
      const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(gr) + 0.0722 * f(b);
    };
    const [r, gr, b] = col!.match(/[\d.]+/g)!.map(Number) as [number, number, number];
    const t = lum(r, gr, b);
    let worst = 21;
    for (let i = 0; i < d.length; i += 4) {
      const p = lum(d[i]!, d[i + 1]!, d[i + 2]!);
      worst = Math.min(worst, (Math.max(t, p) + 0.05) / (Math.min(t, p) + 0.05));
    }
    return worst;
  }, [png.toString('base64'), color] as const);
}

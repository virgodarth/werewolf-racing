// WI-20261224-01: what the Tết suite's specs share. Every race here runs on stepped time (stepped.ts), so it takes
// under a second to play and shows the same pictures each time; TC-04, TC-08 and TC-11 use real time.
import { expect, test, type Page } from '@playwright/test';
import { inflateSync } from 'node:zlib';
import type { SuiteTrace } from '../src/arena/arena';
import { app, buttonNamed, continueRules, flowIs, names, openApp, screen, setLang, startButton, toReady, type ScreenName } from './app-helpers';
import { flashScanner, type FlashResult } from './flash-scan';
import { themeById } from '../src/styles/themes';
import { placedSettings, sceneryDrawn } from './layer-fixture';
import { installSteps } from './stepped';

export const DAY = { newyear: '2027-01-10', normal: '2027-02-21', christmas: '2026-12-20' } as const;
export type ThemeId = keyof typeof DAY;
export const SCENES = ['street', 'porch', 'river'] as const;
export const STANDS = ['lacquer', 'banhchung', 'dinh'] as const;
export const PAIRS = SCENES.flatMap((scene) => STANDS.map((stand) => ({ scene, stand })));
export const FRAME = 1000 / 60;
/** A held page's clock starts here: above any real load time, and one number for every run. */
const START = 600_000;

/** Opens the app on a day whose default theme is `theme`, with the time still running. */
export async function openTheme(page: Page, theme: ThemeId, query = '', rules: 'continue' | 'keep' = 'continue'): Promise<void> {
  await installSteps(page);
  await openApp(page, { today: DAY[theme], query, rules });
}

export const hold = (page: Page, at?: number) => page.evaluate((t) => window.__steps.hold(t), at);
export const release = (page: Page) => page.evaluate(() => window.__steps.release());
/** `ms` of page time, in frames of `each` ms. */
export const pass = (page: Page, ms: number, each = FRAME) =>
  page.evaluate(
    async ([n, d]) => {
      for (let i = 0; i < n; i++) window.__steps.step(d), await window.__steps.turn();
    },
    [Math.round(ms / each), each] as const,
  );

/** From the start line, on held time, to a flow state. The time stays held. */
export async function raceTo(page: Page, flow: 'Racing' | 'Finishing' | 'Verification' | 'Podium', afterMs = 0): Promise<void> {
  await hold(page);
  await startButton(page).click();
  await page.evaluate((want) => window.__steps.until(() => document.getElementById('app')!.dataset.flow === want, 100, 60_000), flow);
  if (afterMs) await pass(page, afterMs, 100);
}

export type Shown = 'rules' | 'setup' | 'podium' | 'results' | 'notice' | 'standings';
export const sectionOf = (s: Shown): ScreenName => (s === 'notice' || s === 'standings' ? 'cancelled' : s);

/** Every font in, so a text has one width from its first frame to its last. */
const fonts = (page: Page) => page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())).then(() => undefined));
/** On held time: the scene and the stand are on the screen (null: this look has none), its text is in its own fonts. */
export async function settled(page: Page, shown: Shown, look: { scene?: string | null; stand?: string | null }): Promise<void> {
  await fonts(page);
  const root = screen(page, sectionOf(shown));
  await expect(root).toBeVisible();
  const drawn = (id: 'backdrop' | 'stand', attr: string) => async () => {
    await page.evaluate(() => window.__steps.step(0));
    const c = root.getByTestId(id);
    return (await c.count()) && (await c.isVisible()) ? await c.getAttribute(attr) : null;
  };
  if (look.scene !== undefined && shown !== 'setup') await expect.poll(drawn('backdrop', 'data-scene'), { message: `${shown}: the scene behind the screen`, timeout: 8_000 }).toBe(look.scene);
  if (look.stand !== undefined && shown === 'podium') await expect.poll(drawn('stand', 'data-stand'), { message: 'the victory stand', timeout: 8_000 }).toBe(look.stand);
  if (shown === 'podium') await expect(root.locator('canvas[data-source]:not([data-source=role])'), 'figures still without their own drawing').toHaveCount(0, { timeout: 8_000 });
  await page.evaluate(() => (window.__steps.step(0), window.__steps.painted()));
}

/**
 * Podium, Results, Rules, Setup and both Cancelled views in one language, `at` on each with the time held. The still
 * switch, the language and the pinned look go through all of them as one host would see them.
 */
export async function walk(page: Page, o: { theme?: ThemeId; query: string; lang?: 'vi' | 'en'; list?: string[]; until?: Shown }, at: (shown: Shown) => Promise<void>): Promise<void> {
  const list = o.list ?? names(12);
  await openTheme(page, o.theme ?? 'newyear', o.query);
  await expect(app(page)).toHaveAttribute('data-strips-ready', o.theme ?? 'newyear', { timeout: 60_000 }); // or a runner may wear Normal's clothes
  await toReady(page, list, 30);
  if (o.lang === 'en') await setLang(page, 'en');
  await raceTo(page, 'Podium');
  await at('podium');
  if (o.until === 'podium') return;
  await buttonNamed(page, 'final').click();
  await flowIs(page, 'Results');
  await at('results');
  if (o.until === 'results') return;
  await screen(page, 'results').getByRole('button').filter({ hasText: /mới|New/ }).click();
  await flowIs(page, 'Rules');
  await at('rules');
  if (o.until === 'rules') return;
  await continueRules(page);
  await expect(screen(page, 'setup')).toBeVisible();
  await at('setup');
  if (o.until === 'setup') return;
  await release(page);
  await toReady(page, list, 30);
  await raceTo(page, 'Racing', 3_000);
  await stopRace(page);
  await at('notice');
  await page.evaluate(() => window.__steps.until(() => (document.querySelector('[data-testid=standings]') as HTMLElement).offsetParent !== null, 100, 5_000));
  await at('standings');
}

export async function stopRace(page: Page): Promise<void> {
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('alertdialog').getByRole('button').last().click();
  await flowIs(page, 'Cancelled');
}

export interface Tag {
  x: number;
  y: number;
  w: number;
  h: number;
  hidden: boolean;
}
export type RaceTrace = { suite: SuiteTrace; leaderPos: number; view: { center: number }; tags: Tag[] };
/** The race page (arena.html) on the start line, the time held at one fixed moment, its scenery drawn. */
export async function openRace(page: Page, query: string, theme = 'newyear'): Promise<void> {
  await installSteps(page);
  await page.goto(`arena.html?lang=vi&hold=1&theme=${theme}${query}`);
  await fonts(page); // before the arena is made: it keeps each tag's width as first measured
  if (theme === 'newyear' || placedSettings(`public/${themeById(theme)!.folder}`).includes('s1')) await sceneryDrawn(page);
  await page.waitForFunction(() => !!window.__arenaTest?.start, null, { timeout: 60_000 });
  await hold(page, START);
  // the runners' legs moved in real time until now: hiding and showing the arena starts them afresh, so that two runs of
  // one seed show the same pictures
  await page.evaluate((ms) => {
    window.__arenaTest!.setActive(false);
    window.__steps.step(ms);
    window.__arenaTest!.setActive(true);
    window.__steps.step(ms);
  }, FRAME);
}
export const go = (page: Page) => page.evaluate(() => (window.__arenaTest!.start!(), window.__steps.until(() => window.__arenaTest!.race().state === 'RACING', 50, 10_000)));
export const raceTrace = (page: Page) => page.evaluate(() => window.__arenaTest!.trace() as RaceTrace);

/** Errors a user or a developer would see. A blocked file's own network line is the browser's, not the game's. */
export function watchErrors(page: Page): string[] {
  const out: string[] = [];
  page.on('pageerror', (e) => out.push(`uncaught: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load resource') && out.push(m.text()));
  return out;
}

/** An 8-bit RGB or RGBA PNG without interlace, as Chrome writes a screenshot, to RGBA. */
export function decodePng(file: Buffer): { w: number; h: number; rgba: Uint8Array } {
  const w = file.readUInt32BE(16), h = file.readUInt32BE(20), bpp = file[25] === 6 ? 4 : 3;
  if (file[24] !== 8 || ![2, 6].includes(file[25]!) || file[28] !== 0) throw new Error('decodePng: not an 8-bit RGB(A) picture');
  const parts: Buffer[] = [];
  for (let at = 8; at < file.length; ) {
    const n = file.readUInt32BE(at);
    if (file.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(file.subarray(at + 8, at + 8 + n));
    at += n + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const rgba = new Uint8Array(w * h * 4);
  const line = w * bpp;
  for (let y = 0; y < h; y++) {
    const from = y * (line + 1), kind = raw[from], here = from + 1, above = here - line - 1;
    for (let i = 0; i < line; i++) {
      const a = i >= bpp ? raw[here + i - bpp]! : 0, b = y ? raw[above + i]! : 0, c = y && i >= bpp ? raw[above + i - bpp]! : 0;
      if (kind === 1) raw[here + i]! += a;
      else if (kind === 2) raw[here + i]! += b;
      else if (kind === 3) raw[here + i]! += (a + b) >> 1;
      else if (kind === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        raw[here + i]! += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
    }
    for (let x = 0, i = here, o = y * w * 4; x < w; x++, i += bpp, o += 4) (rgba[o] = raw[i]!), (rgba[o + 1] = raw[i + 1]!), (rgba[o + 2] = raw[i + 2]!), (rgba[o + 3] = 255);
  }
  return { w, h, rgba };
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
/** The pixels of `box` that differ by more than `by` in some channel between two pictures of one size. */
export function changed(a: Buffer, b: Buffer, box?: Box, by = 0): number {
  const p = decodePng(a), q = decodePng(b);
  expect([q.w, q.h]).toEqual([p.w, p.h]);
  const r = box ?? { x: 0, y: 0, width: p.w, height: p.h };
  let n = 0;
  for (let y = Math.max(0, Math.ceil(r.y)); y < Math.min(p.h, Math.floor(r.y + r.height)); y++)
    for (let x = Math.max(0, Math.ceil(r.x)); x < Math.min(p.w, Math.floor(r.x + r.width)); x++) {
      const i = (y * p.w + x) * 4;
      if (Math.max(Math.abs(p.rgba[i]! - q.rgba[i]!), Math.abs(p.rgba[i + 1]! - q.rgba[i + 1]!), Math.abs(p.rgba[i + 2]! - q.rgba[i + 2]!)) > by) n++;
    }
  return n;
}
export const inset = (b: Box, by: number): Box => ({ x: b.x + by, y: b.y + by, width: b.width - 2 * by, height: b.height - 2 * by });
export const shot = (page: Page) => page.screenshot({ caret: 'hide' });

/** Every visible line of text in `root`: its box and colour, in window px. */
export const textLines = (page: Page, root: string) =>
  page.evaluate((sel) => {
    const out: { text: string; colour: string; x: number; y: number; width: number; height: number; control: boolean }[] = [];
    const section = document.querySelector(sel)!;
    const all = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    for (let n = all.nextNode(); n; n = all.nextNode()) {
      const e = n.parentElement!;
      if (!n.textContent!.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.sr-only, option, [aria-disabled=true]')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) out.push({ text: n.textContent!.trim(), colour: getComputedStyle(e).color, x: r.x, y: r.y, width: r.width, height: r.height, control: !!e.closest('button') });
    }
    return out;
  }, root);

const linear = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = (r: number, g: number, b: number) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
/**
 * Each line's contrast with the worst pixel behind its letters: one picture with the letters see-through. The box is
 * taken in from the line's top and bottom, which hold no letters, so a round badge's corners do not count.
 */
export async function lowContrast(page: Page, root: string, least = 4.5): Promise<string[]> {
  const lines = await textLines(page, root);
  const style = await page.addStyleTag({ content: `${root} * { color: transparent !important; -webkit-text-stroke-color: transparent !important; text-shadow: none !important; transition: none !important; }` });
  const { w, h, rgba } = decodePng(await shot(page));
  await style.evaluate((e) => (e as HTMLElement).remove());
  const low: string[] = [];
  for (const t of lines) {
    const [r, g, b] = t.colour.match(/[\d.]+/g)!.map(Number) as [number, number, number];
    const ink = luminance(r, g, b);
    let worst = 21;
    for (let y = Math.max(0, Math.ceil(t.y + t.height * 0.25)); y < Math.min(h, t.y + t.height * 0.8); y++)
      for (let x = Math.max(0, Math.ceil(t.x)); x < Math.min(w, t.x + t.width); x++) {
        const i = (y * w + x) * 4, back = luminance(rgba[i]!, rgba[i + 1]!, rgba[i + 2]!);
        worst = Math.min(worst, (Math.max(ink, back) + 0.05) / (Math.min(ink, back) + 0.05));
      }
    if (worst < least) low.push(`"${t.text}" ${worst.toFixed(2)}:1`);
  }
  return low;
}
export const meets = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

export const report = (what: string, r: FlashResult) => test.info().annotations.push({ type: 'flashes', description: `${what}: ${r.frames} frames, at most ${r.max.general} general and ${r.max.red} red in 1 s, ${r.over} of ${r.windows} windows over 3` });
export const quiet = (what: string, r: FlashResult) => {
  report(what, r);
  expect(r.over, `${what}: windows with more than 3 flashes in 1 s (at most ${r.max.general} general, ${r.max.red} red)`).toBe(0);
};

/** Scans `ms` of a screen as the browser puts it together: scene, fireworks, stand, confetti, runners, glass and text. */
export async function scanScreen(page: Page, ms: number): Promise<FlashResult> {
  const cdp = await page.context().newCDPSession(page);
  const scan = flashScanner();
  const capture = () => cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  let next = capture();
  for (let left = Math.round(ms / FRAME); left > 0; left--) {
    const { data } = await next;
    await cdp.send('Runtime.evaluate', { expression: `__steps.step(${FRAME}), __steps.turn()`, awaitPromise: true });
    next = capture(); // the browser draws the next frame while this one is read
    scan.push(decodePng(Buffer.from(data, 'base64')).rgba);
  }
  await next;
  await cdp.detach();
  return scan.result();
}

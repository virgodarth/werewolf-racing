// Helpers for the app specs (WI-03). The app marks #app with data-state (the snapshot's state) and data-roster.
// Waits are on page state, never fixed sleeps. Screenshots for the merge reviewer go to $EVIDENCE_DIR when it is set.
import { expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { strings, type AppStrings } from '../src/app/strings';
import { THEMES } from '../src/styles/themes';

export const app = (page: Page) => page.locator('#app');
export type ScreenName = 'rules' | 'setup' | 'reveal' | 'arena' | 'verification' | 'podium' | 'results' | 'cancelled';
export const screen = (page: Page, name: ScreenName) => page.locator(`[data-screen=${name}]`);
export const stateIs = (page: Page, state: string, timeout = 30_000) => expect(app(page)).toHaveAttribute('data-state', state, { timeout });
/** The flow state (R-017): WINNER_CELEBRATION and SETUP each cover several, so specs wait on this. */
export const flowIs = (page: Page, flow: string | RegExp, timeout = 30_000) => expect(app(page)).toHaveAttribute('data-flow', flow, { timeout });

/** WI-20261223-02 A-692: the browser's calendar day for openApp, `E2E_TODAY` (YYYY-MM-DD), default 2026-12-20 (Christmas). */
export const E2E_TODAY = process.env.E2E_TODAY ?? '2026-12-20';

/**
 * A-692, ruling V3-1: fakes Date only, from `day` (YYYY-MM-DD at local noon, or a local YYYY-MM-DDTHH:MM:SS) and
 * advancing with real elapsed time, before the page loads, so the date default (FR-211) sees that day; stays across
 * reloads. Not page.clock: installing it replaces `performance` with a fake whose `memory` is a function, so
 * heapAfterGc read null and app-cycles TC-13 and TC-20 failed (measured at cccbaff).
 */
export const pinToday = (page: Page, day: string) =>
  page.addInitScript((at: number) => {
    const Real = Date;
    const offset = at - Real.now();
    class Pinned extends Real {
      constructor(...a: unknown[]) {
        if (a.length === 0) super(Real.now() + offset);
        else super(...(a as [number]));
      }
      static override now(): number {
        return Real.now() + offset;
      }
    }
    (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  }, new Date(day.includes('T') ? day : `${day}T12:00:00`).getTime());

export interface OpenOptions {
  query?: string;
  roster?: string;
  rules?: 'continue' | 'keep';
  /** Overrides the E2E_TODAY pin (a case that asserts the default sets its own day); YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS. */
  today?: string;
}

/**
 * Opens the app with the date pinned to E2E_TODAY (or `today`), waits for the roster check and, unless `rules` is kept,
 * presses Tiếp tục on the Rules card. `openApp(page, { today })` or the older positional form.
 */
export async function openApp(page: Page, query: string | OpenOptions = '', roster = 'ok', rules: 'continue' | 'keep' = 'continue'): Promise<void> {
  const o: OpenOptions = typeof query === 'string' ? { query, roster, rules } : query;
  await pinToday(page, o.today ?? E2E_TODAY);
  await page.goto(`./${o.query ?? ''}`);
  roster = o.roster ?? 'ok';
  rules = o.rules ?? 'continue';
  await expect(app(page)).toHaveAttribute('data-roster', roster, { timeout: 30_000 });
  if (rules === 'continue') await continueRules(page);
}

export const continueRules = (page: Page) => page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
/** A clock preset by its seconds; 600 s is the Marathon, named "Marathon, 10 minutes" / "Marathon, 10 phút" (WI-20261223-03 FR-244). */
export const presetRadio = (page: Page, seconds: number) =>
  page.getByRole('radio', { name: seconds === 600 ? /^Marathon, 10 (minutes|phút)$/ : new RegExp(`^✓? ?${seconds} s$`) });

export const names = (n: number, prefix = 'Người chạy') => Array.from({ length: n }, (_, i) => `${prefix} ${String(i + 1).padStart(3, '0')}`);

/** Q-11: a 40-code-point Vietnamese name for the fit checks (NFR-14). */
export const LONG_NAME = 'Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý';

export async function fillSetup(page: Page, list: string[], clock?: number): Promise<void> {
  if (clock !== undefined) await presetRadio(page, clock).click();
  await page.getByLabel(/Người chạy, mỗi dòng một tên|Runners, one name per line/).fill(list.join('\n'));
}

const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * WI-20261223-01 A-604: a key's every name, exactly: VI and EN from strings.ts plus every theme's wording of it, so a
 * spec passes with a theme's words on or off.
 */
export const named = (key: keyof AppStrings): RegExp => {
  const all = (['vi', 'en'] as const).flatMap((l) => [strings[l][key], ...THEMES.map((t) => (t.wording?.[l] as Partial<AppStrings> | undefined)?.[key])]);
  return new RegExp(`^(${[...new Set(all.filter((x): x is string => !!x))].map(escape).join('|')})$`);
};
export const buttonNamed = (page: Page, key: keyof AppStrings) => page.getByRole('button', { name: named(key) });

export const dealButton = (page: Page) => buttonNamed(page, 'deal');
export const startButton = (page: Page) => page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ });
export const toLineButton = (page: Page) => page.getByRole('button', { name: /^(Ra vạch xuất phát|To the start line)$/ });
export const skipButton = (page: Page) => page.getByRole('button', { name: /^(Xem kết quả|Skip to results)$/ });

/** Setup to the Reveal in READY: paste, Deal the roles, wait for the flip to end. */
export async function toReveal(page: Page, list: string[], clock?: number): Promise<void> {
  await fillSetup(page, list, clock);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
}

/** Setup to the start line (flow Ready): the Reveal, then Ra vạch xuất phát. */
export async function toReady(page: Page, list: string[], clock?: number): Promise<void> {
  await toReveal(page, list, clock);
  await toLineButton(page).click();
  await flowIs(page, 'Ready', 10_000);
}

/** The start line to the Podium; Xem kết quả as soon as it shows (A-209). */
export async function raceToPodium(page: Page, timeout = 60_000): Promise<void> {
  await startButton(page).click();
  await skipWhenOffered(page, timeout);
  await flowIs(page, 'Podium', timeout);
  await expect(screen(page, 'podium')).toBeVisible();
}

/** Presses Xem kết quả if it shows before the race ends on its own. */
export async function skipWhenOffered(page: Page, timeout = 60_000): Promise<void> {
  const skip = skipButton(page);
  await Promise.race([skip.waitFor({ state: 'visible', timeout }).then(() => skip.click()).catch(() => {}), expect(app(page)).toHaveAttribute('data-flow', /Verification|Podium/, { timeout })]);
}

export const setLang = (page: Page, lang: 'vi' | 'en') =>
  page.getByRole('button', { name: lang === 'vi' ? 'VI' : 'EN', exact: true }).click();

/**
 * WI-20261211-01 AC-FE-19 (A-382, A-441): VI/EN sits in the race screen's top bar only, and the language chosen there
 * stays for every later screen of the page load. From Setup (dealing two runners) or the Reveal: set the language on
 * the start line, then Cuộc đua mới back to Setup.
 */
export async function langFromStartLine(page: Page, lang: 'vi' | 'en'): Promise<void> {
  if (await screen(page, 'reveal').isVisible()) {
    await toLineButton(page).click();
    await flowIs(page, 'Ready', 10_000);
  } else await toReady(page, names(2), 30);
  await setLang(page, lang);
  await buttonNamed(page, 'new_race').click();
  await flowIs(page, /Rules|Assembly/, 10_000);
  if ((await app(page).getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  await flowIs(page, 'Assembly', 10_000);
}

/** One screenshot per built state, named `<screen>-<state>-<lang>.png` (the run's evidence, outside the repo). */
export async function evidence(page: Page, file: string): Promise<void> {
  const dir = process.env.EVIDENCE_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: join(dir, `${file}.png`) });
}

/** Heap after a forced GC (Chrome with --js-flags=--expose-gc). */
export const heapAfterGc = (page: Page) =>
  page.evaluate(async () => {
    (window as unknown as { gc?: () => void }).gc?.();
    await new Promise((r) => setTimeout(r, 50));
    return (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? null;
  });

/** On one screen: 0 pairs of visible buttons share an accessible name, and each name contains its visible text (NFR-94). */
export async function namesDistinct(page: Page, kind: ScreenName): Promise<void> {
  const got = await screen(page, kind)
    .getByRole('button')
    .evaluateAll((bs) => bs.filter((b) => (b as HTMLElement).offsetParent !== null).map((b) => ({ acc: b.getAttribute('aria-label') ?? (b.textContent ?? '').trim(), vis: (b as HTMLElement).innerText.trim() })));
  for (const b of got) expect(b.acc, 'accessible name contains the visible text').toContain(b.vis);
  expect(new Set(got.map((b) => b.acc)).size, JSON.stringify(got)).toBe(got.length);
}

/** Visible controls that are not the element hit at their own centre (NFR-95). */
export const controlMisses = (page: Page) =>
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
export const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

// Helpers for the app specs (WI-03). The app marks #app with data-state (the snapshot's state) and data-roster.
// Waits are on page state, never fixed sleeps. Screenshots for the merge reviewer go to $EVIDENCE_DIR when it is set.
import { expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const app = (page: Page) => page.locator('#app');
export const screen = (page: Page, name: 'setup' | 'reveal' | 'arena' | 'winner') => page.locator(`[data-screen=${name}]`);
export const stateIs = (page: Page, state: string, timeout = 30_000) => expect(app(page)).toHaveAttribute('data-state', state, { timeout });

/** Opens the app and waits for the roster check to finish. */
export async function openApp(page: Page, query = '', roster = 'ok'): Promise<void> {
  await page.goto(`./${query}`);
  await expect(app(page)).toHaveAttribute('data-roster', roster, { timeout: 30_000 });
}

export const names = (n: number, prefix = 'Người chạy') => Array.from({ length: n }, (_, i) => `${prefix} ${String(i + 1).padStart(3, '0')}`);

/** Q-11: a 40-code-point Vietnamese name for the fit checks (NFR-14). */
export const LONG_NAME = 'Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý';

export async function fillSetup(page: Page, list: string[], clock?: number): Promise<void> {
  if (clock !== undefined) await page.getByLabel(/Đồng hồ cuộc đua|Race clock/).fill(String(clock));
  await page.getByLabel(/Người chạy, mỗi dòng một tên|Runners, one name per line/).fill(list.join('\n'));
}

export const dealButton = (page: Page) => page.getByRole('button', { name: /^(Chia vai|Deal the roles)$/ });
export const startButton = (page: Page) => page.getByRole('button', { name: /^(Bắt đầu đua|Start the race)$/ });

/** Setup to READY: paste, Deal the roles, wait for the flip to end. */
export async function toReady(page: Page, list: string[], clock?: number): Promise<void> {
  await fillSetup(page, list, clock);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
}

/** READY to the Winner screen. */
export async function raceToWinner(page: Page, timeout = 60_000): Promise<void> {
  await startButton(page).click();
  await stateIs(page, 'WINNER_CELEBRATION', timeout);
  await expect(screen(page, 'winner')).toBeVisible();
}

export const setLang = (page: Page, lang: 'vi' | 'en') =>
  page.getByRole('button', { name: lang === 'vi' ? 'Tiếng Việt' : 'English', exact: true }).click();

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

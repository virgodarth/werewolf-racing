// QA draft (WI-20261223-01, Part 1): shared bits for qa-christmas-*.spec.ts. Moves to e2e/ in Part 2.
// Test IDs and trace shapes as ruled in the run ledger (G-01, G-02 closed).
import { expect, type Page } from '@playwright/test';
import { waitFrames } from './helpers';

export const ID = { chip: 'greeting-chip', line: 'greeting-line', decor: 'screen-decor' } as const;
export const GREETING = { en: 'Merry Christmas', vi: 'Giáng Sinh an lành' } as const;

/** Design spec wording table (A-585 keeps the Q-132 words). */
export const WORDS = {
  vi: { setup_title: 'Thiết lập cuộc đua Giáng Sinh', deal: 'Chia vai Giáng Sinh', podium: 'Bục trao giải Giáng Sinh', race_again: 'Đua lại mừng Giáng Sinh', new_race: 'Cuộc đua Giáng Sinh mới', final: 'Kết quả chung cuộc' },
  en: { setup_title: 'Christmas race setup', deal: 'Deal the Christmas roles', podium: 'Christmas podium', race_again: 'Race again for Christmas', new_race: 'New Christmas race', final: 'Final results' },
} as const;
export const NORMAL = {
  vi: { setup_title: 'Thiết lập cuộc đua', deal: 'Chia vai', podium: 'Bục trao giải', race_again: 'Đua lại', new_race: 'Cuộc đua mới', final: 'Kết quả chung cuộc' },
  en: { setup_title: 'Race setup', deal: 'Deal the roles', podium: 'Podium', race_again: 'Race again', new_race: 'New race', final: 'Final results' },
} as const;

export type Box = { x: number; y: number; width: number; height: number };
export type GreetingTrace = { which: 'b25' | 'b75' | 'finish'; box: Box; boardOnScreen: boolean; clearOfPanels: boolean; hidden: boolean };
type XTrace = { sleigh: Box | null; greetings: GreetingTrace[] };
export const xtrace = (page: Page) => page.evaluate(() => window.__arenaTest!.trace() as unknown as XTrace);

/** Harness under Playwright's paused clock (journey-fairness.spec.ts pattern), held on the start line. */
export async function openHeld(page: Page, query: string, reduced = false): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(`arena.html?hold=1&${query}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}

/** Starts the held race and runs the paused clock until elapsed race time reaches `ms`. */
export async function runToElapsed(page: Page, ms: number, clockSeconds: number): Promise<void> {
  if ((await page.evaluate(() => window.__arenaTest!.race().state)) === 'READY') await page.evaluate(() => window.__arenaTest!.start!());
  for (;;) {
    const r = await page.evaluate(() => window.__arenaTest!.race());
    // START_COUNTDOWN comes between READY and RACING (FE/arena ruling); elapsed counts only in RACING.
    if (!['RACING', 'READY', 'START_COUNTDOWN'].includes(r.state)) throw new Error(`left RACING at ${r.state}`);
    if (r.state === 'RACING' && clockSeconds * 1000 - r.remainingMs >= ms) break;
    await page.clock.runFor(100);
  }
  await page.clock.runFor(50);
}

export const overlaps = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Every visible control's centre hits the control (NFR-95). Returns the misses. */
// Scoped to the shown screen.
export const controlMisses = (page: Page, scope = 'body') =>
  page.evaluate((scope) => {
    const sel = 'button, input:not([type=hidden]), select, textarea, a[href], [role=radio], [role=button]';
    return [...document.querySelectorAll<HTMLElement>(`${scope} :is(${sel})`)]
      .filter((e) => e.offsetParent !== null && e.getBoundingClientRect().width > 0)
      .filter((e) => {
        e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // judged where the host scrolls to it; 'center' would scroll the stage's overflow-hidden wrappers
        const r = e.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !(hit && (hit === e || e.contains(hit) || hit.contains(e) || (e.tagName === 'INPUT' && hit.tagName === 'LABEL')));
      })
      .map((e) => e.outerHTML.slice(0, 80));
  }, scope);

export const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

export async function stillPair(page: Page): Promise<[Buffer, Buffer]> {
  await waitFrames(page, 3);
  const a = await page.screenshot();
  await page.waitForTimeout(1000); // the case is "two frames 1 s apart" (NFR-93): the wait is the measurement, not a sync
  return [a, await page.screenshot()];
}

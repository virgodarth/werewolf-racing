// TC-02, TC-Q01..Q04, TC-Q28 (AC-FE-02), QA lane copy; independent of arena-race-reset.spec.ts.
// Needs the trace counters phaserHidden, phaserVisible, phaserBlur, phaserFocus (Brief §7).
import { expect, test } from '@playwright/test';
import { countGlDraws, glDraws, trace, waitFrames } from './helpers';

type HideTrace = Awaited<ReturnType<typeof trace>> & { phaserHidden: number; phaserVisible: number; phaserBlur: number; phaserFocus: number };
const t = (p: import('@playwright/test').Page) => trace(p) as Promise<HideTrace>;

test('TC-02: hide, show, blur, focus reach Phaser; its loop stays stopped; the arena keeps stepping', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await countGlDraws(page);
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  const start = await t(page);
  expect([start.phaserHidden, start.phaserVisible, start.phaserBlur, start.phaserFocus]).toEqual([0, 0, 0, 0]); // TC-Q02

  const setHidden = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);

  let last = start.ticks;
  const step = async () => {
    await waitFrames(page, 10);
    const s = await t(page);
    expect(s.phaserLoopRunning).toBe(false);
    expect(s.ticks).toBeGreaterThan(last);
    last = s.ticks;
    return s;
  };

  await setHidden(true);
  expect((await step()).phaserHidden).toBe(1);
  await setHidden(false);
  expect((await step()).phaserVisible).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  expect((await step()).phaserBlur).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const end = await step();
  expect([end.phaserHidden, end.phaserVisible, end.phaserBlur, end.phaserFocus]).toEqual([1, 1, 1, 1]);

  // TC-Q04: remove the overrides, the real values come back
  await page.evaluate(() => {
    delete (document as unknown as Record<string, unknown>).hidden;
    delete (document as unknown as Record<string, unknown>).visibilityState;
  });
  expect(await page.evaluate(() => document.hidden)).toBe(false);

  // TC-Q01: inactive canvas draws nothing
  await page.evaluate(() => window.__arenaTest!.setActive(false));
  await waitFrames(page, 5);
  const before = await glDraws(page);
  await waitFrames(page, 60);
  expect(await glDraws(page)).toBe(before);

  // TC-Q28 / R-016: nothing persisted
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(errors).toEqual([]); // TC-Q03
});

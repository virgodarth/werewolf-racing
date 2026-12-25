// A new race shows only the new race (RV-FE-02, RV-FE-08), and the arena runs one frame loop (RV-FE-01, AC-FE-06 a).
import { expect, test } from '@playwright/test';
import { countGlDraws, glDraws, trace, waitFrames } from './helpers';

const FIRST = ['An', 'Bình', 'Chi', 'Dũng', 'Em', 'Giang', 'Hà', 'Khoa', 'Lan', 'Minh'];
const FIXED = ['Nga', 'Oanh', 'Phúc', 'Quân', 'Rạng', 'Sơn', 'Tâm', 'Uyên', 'Vy', 'Xuân'];
const status = (p: import('@playwright/test').Page) => p.getByTestId('arena-status');

test('RV-FE-02: stopped in the countdown and dealt again, the board and name tags show the new names', async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=60&lang=en&names=${encodeURIComponent(FIRST.join('|'))}`);
  await expect(status(page)).toHaveText('Get ready', { timeout: 30_000 });
  await expect(page.getByTestId('leaderboard-name')).toHaveText(FIRST);
  await page.evaluate((names) => window.__arenaTest!.newRace(names), FIXED);
  await expect(status(page)).toHaveText('Get ready');
  await expect(page.getByTestId('leaderboard-name')).toHaveText(FIXED);
  // Version 5 hooks: visible name tags (a pool of 50, hidden ones carry `hidden`) show only the new race's names.
  await expect
    .poll(async () => {
      const tags = await page.locator('[data-testid=name-tag]:not([hidden]) .ar-tag-name').allTextContents(); // A-382: the name part (T-FE-10)
      return tags.length > 0 && tags.every((t) => FIXED.includes(t));
    })
    .toBe(true);
});

test('RV-FE-08: Race again with no READY frame drops the old pin, find text and announcement', async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=60&lang=en&names=${encodeURIComponent(FIRST.join('|'))}`);
  await expect(status(page)).toHaveText('In progress', { timeout: 30_000 });
  await page.getByTestId('find-input').fill('Khoa');
  await page.getByTestId('find-input').press('Enter'); // A-382 (T-FE-12, T-FE-13): Enter follows; the follow status replaces the pin's name
  await expect(page.getByTestId('follow-status')).toHaveText(/^Following \d+$/);
  await expect(page.getByTestId('event-log')).toContainText('onFinishShown', { timeout: 100_000 });
  await page.evaluate(() => window.__arenaTest!.raceAgain());
  await expect(status(page)).toHaveText('Get ready');
  await expect(page.getByTestId('strip-pin')).toBeHidden();
  await expect(page.getByTestId('follow-status')).toHaveText(''); // empty, still in the tree (RV-UX-Sc-02)
  await expect(page.getByTestId('follow-status')).not.toHaveAttribute('hidden');
  await expect(page.getByTestId('find-input')).toHaveValue('');
  await expect(page.getByTestId('find-live')).toHaveText('');
});

test('RV-FE-01: Phaser runs no frame loop of its own; while inactive the canvas renders nothing', async ({ page }) => {
  await countGlDraws(page);
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await expect(status(page)).toHaveText('In progress', { timeout: 30_000 });
  expect((await trace(page)).phaserLoopRunning).toBe(false);
  await page.evaluate(() => window.__arenaTest!.setActive(false));
  await waitFrames(page, 5);
  const before = await glDraws(page);
  await waitFrames(page, 60);
  expect(await glDraws(page)).toBe(before);
});

test('AC-FE-02 (CH-05): hide, show, blur and focus reach Phaser; our loop keeps ticking and Phaser runs none of its own', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await countGlDraws(page);
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await expect(status(page)).toHaveText('In progress', { timeout: 30_000 });
  const visibility = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  const steps = [
    () => visibility(true),
    () => visibility(false),
    () => page.evaluate(() => window.dispatchEvent(new Event('blur'))),
    () => page.evaluate(() => window.dispatchEvent(new Event('focus'))),
  ];
  for (const step of steps) {
    const before = (await trace(page)).ticks;
    await step();
    await waitFrames(page, 10);
    const t = await trace(page);
    expect(t.phaserLoopRunning).toBe(false); // c: Phaser's own loop stays stopped
    expect(t.ticks).toBeGreaterThan(before); // c: our loop keeps reading the engine, document.hidden overridden included
  }
  const t = await trace(page);
  expect([t.phaserHidden, t.phaserVisible, t.phaserBlur, t.phaserFocus]).toEqual([1, 1, 1, 1]); // b: all four reached Phaser
  await page.evaluate(() => window.__arenaTest!.setActive(false));
  await waitFrames(page, 5);
  const gl = await glDraws(page);
  await waitFrames(page, 60);
  expect(await glDraws(page)).toBe(gl); // d
  expect(errors).toEqual([]); // e
});

test('AC-FE-05 b (Q-90): the progress-bar Graphics reaches Phaser with miterLimit 1; the other Graphics keep the default', async ({ page }) => {
  // Test-only probe: a setter on Object.prototype records each value Phaser's Graphics constructor assigns to
  // defaultMiterLimit, so a misspelt or dropped option shows here, where the held views cannot see it.
  await page.addInitScript(() => {
    const seen: number[] = [];
    (window as unknown as { __miter: number[] }).__miter = seen;
    Object.defineProperty(Object.prototype, 'defaultMiterLimit', {
      configurable: true,
      set(this: object, v: number) {
        seen.push(v);
        Object.defineProperty(this, 'defaultMiterLimit', { value: v, writable: true, configurable: true, enumerable: true });
      },
    });
  });
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await expect(status(page)).toHaveText('In progress', { timeout: 30_000 });
  const seen = await page.evaluate(() => (window as unknown as { __miter: number[] }).__miter);
  expect(seen).toEqual([10, 10, 10, 1]); // ArenaScene.create: scenery, land (WI-20261223-02 FR-300), under, bar
});

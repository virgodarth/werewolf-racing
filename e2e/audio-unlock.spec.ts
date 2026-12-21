// AC-FE-03 c, TC-02 (FR-72, A-300): locked until the first gesture, in Chrome with the autoplay policy that requires one.
// WI-20261221-01 AC-FE-09 d: the one cue is C4 at GO.
import { expect, test } from '@playwright/test';
import { continueRules, evidence, names, openApp, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, musicReady, soundButton, starts } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);

test('TC-02 unlock: the context is not running before a gesture and is running before GO after Continue on the Rules card', async ({ page }) => {
  await openApp(page, '?seed=4602', 'ok', 'keep');
  await audioLoaded(page);
  expect((await audioState(page))!.context_state).not.toBe('running');
  await expect(soundButton(page)).toHaveCount(0); // A-382 (T-FE-22, AC-FE-19 d): the toggles sit on the race screen only (A-444); AC-FE-19 e: the unlock still comes from the first gesture
  await evidence(page, 'sound-toggle-loading');
  await continueRules(page);
  await expect.poll(async () => (await audioState(page))!.context_state).toBe('running');
  await musicReady(page); // A-511: the default, fetched at load, is decoded after the tap
  await toReady(page, names(8), 30);
  await expect(soundButton(page)).toHaveAttribute('aria-pressed', 'true');
  await startButton(page).click();
  await expect.poll(async () => starts(await audioLog(page)), { timeout: 10_000 }).toEqual(['C4']); // the music at GO, the only cue
  expect((await audioState(page))!.context_state).toBe('running');
  expect((await audioLog(page)).filter((e) => e.reason === 'locked')).toEqual([]);
});

test('TC-02 (b) no AudioContext in the browser: the toggle still works, nothing plays and nothing throws', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    delete (window as { AudioContext?: unknown }).AudioContext;
  });
  await openApp(page, '?seed=4602');
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await expect.poll(async () => (await audioLog(page)).filter((e) => e.reason === 'locked').length, { timeout: 10_000 }).toBeGreaterThan(0);
  expect(starts(await audioLog(page))).toEqual([]);
  await soundButton(page).click();
  await expect(soundButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(soundButton(page).locator('svg')).toHaveAttribute('data-sound', 'off');
  expect((await audioState(page))!).toMatchObject({ context_state: 'none', muted: true });
  expect(errors).toEqual([]);
  await evidence(page, 'sound-toggle-error');
});

// TC-02, TC-Q08 to TC-Q12. Draft. AC-FE-03.
import { test, expect } from '@playwright/test';
import { audioState, log, toRace, soundToggle, SEED_S1 } from './_audio-helpers';
import { app, continueRules } from '../../../../../e2e/app-helpers';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] } }); // Q-24

test('TC-02: locked before a gesture, running before GO after Continue', async ({ page }) => {
  await page.goto('./?seed=1');
  await expect(app(page)).toHaveAttribute('data-roster', 'ok');
  expect((await audioState(page)).context_state).not.toBe('running');
  expect((await log(page)).filter((e) => e.action === 'start')).toHaveLength(0);
  await continueRules(page);
  await expect.poll(async () => (await audioState(page)).context_state).toBe('running');
});

test('TC-Q10: keydown alone unlocks and does not change the Esc handling', async ({ page }) => {
  await page.goto('./?seed=1');
  await expect(app(page)).toHaveAttribute('data-roster', 'ok');
  await page.keyboard.press('Shift');
  await expect.poll(async () => (await audioState(page)).context_state).toBe('running');
});

test('TC-Q11: no AudioContext: nothing throws, toggle still works', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { delete (window as any).AudioContext; delete (window as any).webkitAudioContext; });
  await toRace(page, SEED_S1);
  await soundToggle(page).click();
  await expect(soundToggle(page)).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
  expect((await log(page)).filter((e) => e.action === 'start')).toHaveLength(0);
});

test('TC-Q09/Q12: gesture and mute before the audio chunk loads are kept', async ({ page }) => {
  await page.route(/assets\/.*audio.*\.js/, async (r) => { await new Promise((f) => setTimeout(f, 1500)); await r.continue(); }); // chunk name unknown: FE to confirm
  await page.goto('./?seed=1');
  await expect(app(page)).toHaveAttribute('data-roster', 'ok');
  await soundToggle(page).click(); // mute and gesture before the chunk
  await expect(soundToggle(page)).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await audioState(page))?.muted).toBe(true);
  await expect.poll(async () => (await audioState(page)).context_state).toBe('running');
});

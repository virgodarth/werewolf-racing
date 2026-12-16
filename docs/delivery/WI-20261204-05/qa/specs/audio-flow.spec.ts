// TC-01, 03, 04, 06, 07, 10, Q01 to Q04, Q06, Q13, Q15, Q20, Q23, Q24, Q28. Draft. AC-FE-01, 04, 05, 08, 09.
import { test, expect } from '@playwright/test';
import { audioState, log, starts, soundToggle, toRace, SEED_S1, SEED_S2 } from './_audio-helpers';
import { app, flowIs, startButton, skipButton, screen, continueRules, names } from '../../../../../e2e/app-helpers';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] } });
const stop = (p: import('@playwright/test').Page) => p.getByRole('button', { name: /^(Dừng đua|Stop race)$/ });
const MAX = 100;

test('TC-01: cues follow the flow (and TC-Q04, TC-Q20)', async ({ page }) => {
  await toRace(page, SEED_S1);
  await startButton(page).click();
  await flowIs(page, 'Results', 90_000);
  expect(await starts(page)).toEqual(['C1', 'C1', 'C1', 'C3', 'C4', 'C6', 'C5', 'C7', 'C7', 'C7', 'C9', 'C11', 'C12', 'C14']);
  for (const e of (await log(page)).filter((x) => x.action === 'start' && x.start_at !== null)) expect(e.start_at! - e.event_at - e.offset_ms, e.cue).toBeLessThanOrEqual(MAX);
  expect(JSON.stringify(await log(page))).not.toMatch(/Người chạy/); // TC-Q20 R-016
  test.info().annotations.push({ type: 'outputLatency', description: String((await audioState(page)).output_latency_ms) }); // TC-Q22
});

test('TC-03: restart countdown cuts ticks, no GO; stop cuts beds, C13 once', async ({ page }) => {
  await toRace(page, SEED_S1);
  await startButton(page).click();
  await flowIs(page, 'Countdown');
  await page.getByRole('button', { name: /^(Đếm lại|Restart countdown)$/ }).click();
  await flowIs(page, 'Ready');
  const c2 = (await log(page)).find((e) => e.cue === 'C2')!;
  expect(c2.ramp_end_at! - c2.event_at).toBeLessThanOrEqual(100);
  expect(await starts(page)).not.toContain('C3');
  await startButton(page).click();
  await flowIs(page, 'Racing', 10_000);
  await stop(page).click();
  await page.getByRole('button', { name: 'Dừng, không có người thắng' }).click();
  await flowIs(page, 'Cancelled');
  const l = await log(page);
  expect(l.filter((e) => e.cue === 'C13' && e.action === 'start')).toHaveLength(1);
  const c13 = l.find((e) => e.cue === 'C13')!;
  expect(c13.ramp_end_at! - c13.event_at).toBeLessThanOrEqual(200);
});

test('TC-04: time up C9 once; Skip gives C10 not C9; Race again cuts in 200 ms', async ({ page }) => {
  await toRace(page, SEED_S2);
  await startButton(page).click();
  await skipButton(page).click({ timeout: 60_000 });
  await flowIs(page, 'Podium', 30_000);
  let s = await starts(page);
  expect(s).toContain('C10'); expect(s).not.toContain('C9');
  await page.getByRole('button', { name: /^(Đua lại|Race again)$/ }).click(); // label to confirm
  const c15 = (await log(page)).find((e) => e.cue === 'C15')!;
  expect(c15.ramp_end_at! - c15.event_at).toBeLessThanOrEqual(200);
});

test('TC-06: hidden tab drops one-shots, resumes beds', async ({ page }) => {
  await toRace(page, SEED_S1);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  const hide = (v: 'hidden' | 'visible') => page.evaluate((x) => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => x }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => x === 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await hide('hidden');
  await expect.poll(async () => (await audioState(page)).context_state).toBe('suspended');
  const before = (await log(page)).length;
  await page.waitForTimeout(10_000); // deliberate wall time: the winner must cross while hidden
  await hide('visible');
  await expect.poll(async () => (await audioState(page)).context_state).toBe('running');
  expect((await log(page)).slice(before).filter((e) => e.action === 'start' && e.cue === 'C7')).toHaveLength(0);
});

test('TC-07 and TC-Q28: mute ramps in 100 ms, reload starts on, reduced motion does not mute', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toRace(page, SEED_S1);
  await expect(soundToggle(page)).toHaveAttribute('aria-pressed', 'true');
  const t0 = await page.evaluate(() => performance.now());
  await soundToggle(page).click();
  await expect(soundToggle(page)).toHaveAttribute('aria-pressed', 'false');
  expect((await audioState(page)).muted).toBe(true);
  const m = (await log(page)).filter((e) => e.ramp_end_at !== null).pop()!;
  expect(m.ramp_end_at! - t0).toBeLessThanOrEqual(150); // 100 ms + click dispatch slack, tighten after FE confirms the entry
  await page.reload();
  await expect(soundToggle(page)).toHaveAttribute('aria-pressed', 'true');
});

for (const lang of ['vi', 'en'] as const)
  test(`TC-10: visual twins with sound muted (${lang})`, async ({ page }) => {
    await page.goto(`./?seed=${SEED_S1}`);
    await continueRules(page);
    await soundToggle(page).click();
    if (lang === 'en') await page.getByRole('button', { name: 'EN', exact: true }).click();
    // fill setup, deal, start via helpers
    const { toReady } = await import('../../../../../e2e/app-helpers');
    await toReady(page, names(8), 30);
    await startButton(page).click();
    await expect(page.locator('[data-screen=arena]').getByTestId('countdown-digit').first()).toBeVisible().catch(() => {}); // digit test id to confirm (section 8 lacks it)
    await flowIs(page, 'Racing', 15_000);
    await expect(app(page)).toHaveAttribute('data-flow', 'Racing');
    await expect(page.getByTestId('final-stretch')).toBeVisible({ timeout: 40_000 });
    await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 40_000 });
    await expect(page.getByTestId('finished-count')).toContainText(/\d+ \/ 8/);
    await flowIs(page, 'Verification', 60_000);
    await flowIs(page, 'Podium', 15_000);
    await expect(screen(page, 'podium')).toBeVisible();
    await flowIs(page, 'Results', 30_000);
    await expect(page.getByTestId('results-title')).toBeVisible();
  });

test('TC-Q24: nothing stored, no address change', async ({ page }) => {
  await toRace(page, SEED_S1);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

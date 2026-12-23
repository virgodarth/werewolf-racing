// WI-20261211-01 AC-FE-19 (Virgo 2026-12-16 "only show when racing", Q-73 to Q-76, A-440 to A-444): VI/EN, sound and
// fullscreen sit in the race screen's top bar from the start line to Finishing, and nowhere else. The language and the
// mute state chosen there carry over to the screens without them and to the next race, in memory only.
import { expect, test, type Page } from '@playwright/test';
import { app, continueRules, dealButton, evidence, fillSetup, flowIs, names, openApp, setLang, skipWhenOffered, startButton, stateIs, toLineButton } from './app-helpers';
import { audioLoaded, audioState, soundButton } from './audio-helpers';

const toggles = (page: Page) => [
  page.getByRole('button', { name: 'VI', exact: true }),
  page.getByRole('button', { name: 'EN', exact: true }),
  soundButton(page),
  page.getByRole('button', { name: /^(Toàn màn hình|Fullscreen)$/ }),
];
async function shown(page: Page, label: string): Promise<void> {
  for (const t of toggles(page)) await expect(t, label).toBeVisible();
}
async function absent(page: Page, label: string): Promise<void> {
  for (const t of toggles(page)) await expect(t, label).toBeHidden();
}

test('toggles: absent on Rules, Setup and Reveal; shown from the start line to Finishing; absent on Verification, the Podium and Results', async ({ page }) => {
  test.setTimeout(150_000);
  await openApp(page, '?seed=8', 'ok', 'keep');
  await flowIs(page, 'Rules');
  await absent(page, 'Rules');
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi'); // (c) a load starts in Vietnamese
  await continueRules(page);
  await absent(page, 'Setup');
  await fillSetup(page, names(12), 30);
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await absent(page, 'Reveal');
  await toLineButton(page).click();
  await flowIs(page, 'Ready');
  await shown(page, 'Ready');
  // WI-20261223-02 FAQ Q-18: the still toggle is not rendered under Christmas (the pinned day's default) or Normal
  await expect(page.getByTestId('still-toggle')).toBeHidden();
  await expect(soundButton(page)).toHaveAttribute('aria-pressed', 'true'); // (c) sound on, as built
  await evidence(page, 'toggles-start-line-vi');
  // (b) the language set on the start line, and a mute
  await setLang(page, 'en');
  await soundButton(page).click();
  await expect(soundButton(page)).toHaveAttribute('aria-pressed', 'false');
  await startButton(page).click();
  await stateIs(page, 'START_COUNTDOWN', 2_000);
  await shown(page, 'Countdown');
  await flowIs(page, 'Racing', 10_000);
  await shown(page, 'Racing');
  await flowIs(page, /FinalStretch|Finishing/, 40_000);
  await shown(page, 'FinalStretch or Finishing');
  await flowIs(page, 'Finishing', 40_000);
  await shown(page, 'Finishing');
  await skipWhenOffered(page);
  await flowIs(page, /Verification|Podium/, 15_000);
  if ((await app(page).getAttribute('data-flow')) === 'Verification') {
    await absent(page, 'Verification');
    await evidence(page, 'toggles-verification-absent-en');
  }
  await flowIs(page, 'Podium', 15_000);
  await absent(page, 'Podium');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en'); // the language chosen while racing stays
  await audioLoaded(page);
  expect((await audioState(page))!.muted).toBe(true); // the mute carries over (Q-73)
  await evidence(page, 'toggles-podium-absent-en');
  await page.getByRole('button', { name: 'Final results' }).click();
  await flowIs(page, 'Results');
  await absent(page, 'Results');
  expect((await audioState(page))!.muted).toBe(true);
  // the next race: the language and the mute are still the host's choice
  await page.getByRole('button', { name: 'Race again' }).click();
  await flowIs(page, 'Ready');
  await shown(page, 'Ready again');
  await expect(page.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(soundButton(page)).toHaveAttribute('aria-pressed', 'false');
  // a reload starts in Vietnamese with sound on (A-441, A-443)
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await absent(page, 'Rules after reload');
});

test('toggles: absent on Cancelled; the stop path keeps the language', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, '?seed=8');
  await fillSetup(page, names(6), 60);
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await toLineButton(page).click();
  await flowIs(page, 'Ready');
  await setLang(page, 'en');
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  await page.getByRole('button', { name: 'Stop race' }).click();
  await page.getByRole('button', { name: 'Stop, no winner' }).click();
  await flowIs(page, 'Cancelled');
  await absent(page, 'Cancelled');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await evidence(page, 'toggles-cancelled-absent-en');
});

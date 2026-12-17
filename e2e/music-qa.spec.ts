// WI-20261216-01 QA lane (TC-Q08, Q26, Q27, Q30, Q31): independent checks beside FE's `music` cases. Chrome with the autoplay
// policy that needs a gesture (Q-24); the 8-runner, 30 s, seed 4602 race of WI-05's TC-01.
import { expect, test, type Page } from '@playwright/test';
import { flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, setVisibility, soundButton, type CueLogEntry } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(150_000);
type Entry = CueLogEntry & { tune?: string; fallback_from?: string };
const SEED = 4602;
const log = (page: Page) => audioLog(page) as Promise<Entry[]>;
const c4Start = async (page: Page) => (await log(page)).find((e) => e.cue === 'C4' && e.action === 'start');

async function toRacing(page: Page, track: string): Promise<void> {
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await page.locator('#setup-music').selectOption(track);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(() => c4Start(page)).toBeTruthy();
}

for (const id of ['merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king']) {
  test(`music QA TC-Q26 ${id}: C4 start carries the ID and starts within 100 ms of GO; only that entry has a tune`, async ({ page }) => {
    await toRacing(page, id);
    const e = (await c4Start(page))!;
    expect(e.tune).toBe(id);
    expect(e.start_at! - e.event_at - e.offset_ms).toBeLessThanOrEqual(100);
    const all = await log(page);
    expect(all.filter((x) => 'tune' in x).map((x) => `${x.cue}:${x.action}`)).toEqual(['C4:start']); // TC-Q08
    expect(JSON.stringify(all)).not.toMatch(/Giáng sinh|Merry Christmas|Jingle Bells|Mountain King|Chuông|vua núi/); // TC-Q30: IDs only
    expect(all.find((x) => x.cue === 'C4' && x.action === 'start')).not.toHaveProperty('fallback_from');
  });
}

test('music QA TC-Q31 Race again keeps the track: the second race logs the same C4 tune', async ({ page }) => {
  await toRacing(page, 'deck-the-halls');
  await flowIs(page, 'Podium', 90_000);
  await page.getByRole('button', { name: /^(Kết quả chung cuộc|Final results)$/ }).click();
  await flowIs(page, 'Results');
  await page.getByRole('button', { name: /^(Đua lại|Race again)$/ }).click();
  await flowIs(page, 'Ready');
  const before = (await log(page)).length;
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await log(page)).slice(before).find((e) => e.cue === 'C4' && e.action === 'start')?.tune).toBe('deck-the-halls');
});

test('music QA TC-Q27 mute and a hidden tab with a tune: the bed keeps running and restarts carry the same track', async ({ page }) => {
  await toRacing(page, 'william-tell');
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  await soundButton(page).click();
  expect((await audioState(page))!.muted).toBe(true);
  expect((await audioState(page))!.bed).toBe('C4'); // FAQ Q-04: beds run under the muted master
  await soundButton(page).click();
  expect((await audioState(page))!.muted).toBe(false);
  await setVisibility(page, 'hidden');
  await setVisibility(page, 'visible');
  const starts = (await log(page)).filter((e) => e.cue === 'C4' && e.action === 'start');
  expect(starts.length).toBeGreaterThanOrEqual(1);
  expect(starts.every((e) => e.tune === 'william-tell')).toBe(true);
});

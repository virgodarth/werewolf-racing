// WI-20261216-01 QA attempt 2 (TC-Q23, Q28, Q29, Q36, Q27 with the file track): the cases left open in run-1, plus the
// paths G3's fixes touched (tellAudio in shell.ts, the setup status line, the loader, the cache, the catch-up).
import { expect, test, type Page } from '@playwright/test';
import { app, dealButton, fillSetup, flowIs, names, openApp, presetRadio, startButton, stateIs, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, setVisibility, type CueLogEntry } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
type Entry = CueLogEntry & { tune?: string; fallback_from?: string };
const log = (page: Page) => audioLog(page) as Promise<Entry[]>;
const music = (page: Page) => page.locator('#setup-music');
const status = (page: Page) => page.locator('#setup-music-status');
const c4Starts = async (page: Page) => (await log(page)).filter((e) => e.cue === 'C4' && e.action === 'start');
const SEED = 4602;
const AUDIO_CHUNK = '**/assets/audio-*.js';

test('music QA2 TC-Q23 role data unavailable: the picker behaves as the presets do and keeps its pick', async ({ page }) => {
  await page.route('**/role-roster-195-*.json', (r) => r.fulfill({ status: 404, body: 'gone' }));
  await openApp(page, '', 'unavailable');
  await expect(page.getByRole('alert')).toContainText('Không tải được dữ liệu vai');
  await expect(music(page)).toBeVisible();
  expect(await music(page).isEnabled()).toBe(await presetRadio(page, 60).isEnabled()); // ruling G3
  await music(page).selectOption('deck-the-halls');
  await expect(music(page)).toHaveValue('deck-the-halls');
  await expect(status(page)).toHaveText(''); // a synthesised pick shows no status
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
});

test('music QA2 TC-Q36 an invalid list and a Deal leave the pick unchanged through New race', async ({ page }) => {
  test.setTimeout(60_000);
  await openApp(page);
  await music(page).selectOption('jingle-bells');
  await fillSetup(page, names(201)); // 201 / 200: Deal is disabled
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(music(page)).toHaveValue('jingle-bells');
  await fillSetup(page, names(3));
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
  await expect(music(page)).toHaveValue('jingle-bells');
  await dealButton(page).click();
  await stateIs(page, 'READY', 10_000);
  await page.getByRole('button', { name: /^(Cuộc đua mới|New race)$/ }).click();
  const cont = page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ });
  if (await cont.isVisible()) await cont.click();
  await expect(music(page)).toHaveValue('jingle-bells');
});

test('music QA2 TC-Q29 a synthesised pick made before the audio chunk loads still plays as C4', async ({ page }) => {
  test.setTimeout(150_000);
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  await page.route(AUDIO_CHUNK, async (route) => { await held; await route.continue(); });
  await openApp(page, `?seed=${SEED}`);
  await music(page).selectOption('jingle-bells');
  release();
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await c4Starts(page))[0]?.tune).toBe('jingle-bells');
});

test('music QA2 TC-Q29 the file pick made before the audio chunk loads: one request once it loads, then it plays as C4', async ({ page }) => {
  test.setTimeout(150_000);
  const seen: string[] = [];
  page.on('request', (r) => /\/music\//.test(r.url()) && seen.push(r.url()));
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  await page.route(AUDIO_CHUNK, async (route) => { await held; await route.continue(); });
  await openApp(page, `?seed=${SEED}`);
  await music(page).selectOption('north-pole-gp');
  await expect(status(page)).toHaveText(/Đang tải nhạc…|Loading music…/, { timeout: 1_000 });
  expect(seen).toEqual([]); // nothing is fetched before the module is there
  release();
  await audioLoaded(page);
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  expect(seen).toHaveLength(1);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await c4Starts(page))[0]?.tune).toBe('north-pole-gp');
  expect((await c4Starts(page))[0]).not.toHaveProperty('fallback_from');
});

test('music QA2 TC-Q27 the file track through a hidden tab: every C4 start carries north-pole-gp', async ({ page }) => {
  test.setTimeout(150_000);
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await music(page).selectOption('north-pole-gp');
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  await setVisibility(page, 'hidden');
  await setVisibility(page, 'visible');
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  const starts = await c4Starts(page);
  expect(starts.length).toBeGreaterThanOrEqual(1);
  expect(starts.every((e) => e.tune === 'north-pole-gp')).toBe(true);
});

test('music QA2 TC-Q28 300 s clock, Deck the Halls: C4 runs unbroken over several loops until C5 takes over at about 260 s', async ({ page }) => {
  test.setTimeout(420_000);
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await music(page).selectOption('deck-the-halls');
  await toReady(page, names(8), 300);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await c4Starts(page))[0]).toBeTruthy();
  const t0 = Date.now();
  await expect.poll(async () => (await audioState(page))!.bed, { timeout: 400_000, intervals: [1_000] }).toBe('C5');
  const secs = (Date.now() - t0) / 1000;
  test.info().annotations.push({ type: 'C5 after C4 start (s)', description: secs.toFixed(1) });
  expect(secs).toBeGreaterThan(200); // several 8..24 s buffers: it looped rather than ended
  expect(secs).toBeLessThan(275);
  const all = await log(page);
  expect(all.filter((e) => e.cue === 'C4' && e.action === 'start')).toHaveLength(1); // one start: the loop is the mixer's, never a restart
  expect(all.filter((e) => e.action === 'drop')).toEqual([]);
});

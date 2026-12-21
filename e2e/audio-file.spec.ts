// WI-20261216-01 v2 AC-FE-12 (FR-128 to FR-134, NFR-57, NFR-60, Story 8.3, TC-12): Virgo's "North Pole GP" file track
// in the app: fetched only when picked, one plain GET, played as C4 once decoded, and "Race beat" when it cannot load.
import { expect, test, type Browser, type Page, type Request, type Route } from '@playwright/test';
import { evidence, flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, expectLatency, type CueLogEntry } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(150_000);

const SEED = 4602; // WI-05 TC-01's race: its final stretch starts before the first crossing (Q-25)
const FILE = '**/music/north-pole-gp.mp3';
type Entry = CueLogEntry & { tune?: string; fallback_from?: string };
const music = (page: Page) => page.locator('#setup-music');
const status = (page: Page) => page.locator('#setup-music-status');
const musicRequests = (page: Page) => {
  const seen: Request[] = [];
  page.on('request', (r) => /\/music\//.test(r.url()) && seen.push(r));
  return seen;
};

/** The seed 4602 race at 30 s with `track` picked, run to the Podium with no Skip; the cue log and the podium names. */
async function raceWith(page: Page, track: string, waitReady = true) {
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await music(page).selectOption(track);
  if (track !== 'race-beat' && waitReady) await expect(status(page)).toHaveText('', { timeout: 30_000 });
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'FinalStretch', 60_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C5');
  await flowIs(page, 'Podium', 90_000);
  return { log: (await audioLog(page)) as Entry[], podium: await page.locator('.podium-name').allTextContents() };
}
async function inContext<T>(browser: Browser, f: (page: Page) => Promise<T>): Promise<T> {
  const ctx = await browser.newContext();
  try {
    return await f(await ctx.newPage());
  } finally {
    await ctx.close();
  }
}

test('music file (a, b, e): picking North Pole GP makes one plain GET to music/north-pole-gp.mp3; the status clears when it is ready', async ({ page }) => {
  const seen = musicRequests(page);
  await openApp(page);
  await audioLoaded(page);
  await expect(music(page).locator('option').nth(6)).toHaveText('North Pole GP');
  expect(seen).toHaveLength(0);
  await music(page).selectOption('north-pole-gp');
  await expect(status(page)).toHaveText('Đang tải nhạc…', { timeout: 100 });
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  expect(seen).toHaveLength(1);
  const r = seen[0]!;
  expect(new URL(r.url()).pathname).toMatch(/\/music\/north-pole-gp\.mp3$/);
  expect(new URL(r.url()).search).toBe('');
  expect(r.method()).toBe('GET');
  expect(r.postData()).toBeNull();
  await music(page).selectOption('race-beat');
  await music(page).selectOption('north-pole-gp'); // released on the pick-away, so fetched again (AC-FE-10 e)
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  expect(seen.length).toBeLessThanOrEqual(2);
});

test('music file (d): decoded, it plays as C4 within 100 ms of GO and C5 replaces it at the final stretch', async ({ page }) => {
  const { log } = await raceWith(page, 'north-pole-gp');
  const c4 = log.filter((e) => e.cue === 'C4');
  expect(c4).toEqual([expect.objectContaining({ action: 'start', tune: 'north-pole-gp' })]);
  expect(c4[0]).not.toHaveProperty('fallback_from');
  expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
  expect(log.find((e) => e.cue === 'C5' && e.action === 'start')!.seq).toBeGreaterThan(c4[0]!.seq);
  expect(log.filter((e) => e.action === 'drop')).toEqual([]);
  expectLatency(log);
  await evidence(page, 'audio-music-file-podium');
});

test('music file (c): with the request aborted, the failure text shows and the race plays Race beat on time with the same places', async ({ browser }) => {
  const failed = await inContext(browser, async (page) => {
    await page.route(FILE, (route) => route.abort());
    await openApp(page, `?seed=${SEED}`);
    await audioLoaded(page);
    await music(page).selectOption('north-pole-gp');
    await expect(status(page)).toHaveText('Không tải được nhạc, sẽ phát Nhịp đua. Chọn lại để thử lại.', { timeout: 15_000 });
    await page.close();
    const again = await page.context().newPage();
    await again.route(FILE, (route) => route.abort());
    return raceWith(again, 'north-pole-gp', false);
  });
  const c4 = failed.log.filter((e) => e.cue === 'C4');
  expect(c4).toEqual([expect.objectContaining({ action: 'start', tune: 'race-beat', fallback_from: 'north-pole-gp' })]);
  expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
  expectLatency(failed.log);
  const beat = await inContext(browser, (page) => raceWith(page, 'race-beat'));
  expect(failed.podium.length).toBeGreaterThan(0);
  expect(failed.podium).toEqual(beat.podium);
});

// WI-20261220-01 AC-FE-05 (FR-140, FR-141, FR-129 to FR-134, Story 8.4 scenarios 1 and 3): a folder file, "Werewolf Howl",
// behaves as North Pole GP does: one plain GET on the pick, C4 once decoded, "Race beat" when it cannot load or decode.
const HOWL = '**/music/werewolf-howl.mp3';

test('folder file (a): picking Werewolf Howl makes one GET to music/werewolf-howl.mp3 with no query and no body', async ({ page }) => {
  const seen = musicRequests(page);
  await openApp(page);
  await audioLoaded(page);
  await expect(music(page).locator('option[value="werewolf-howl"]')).toHaveText('Werewolf Howl');
  expect(seen).toHaveLength(0);
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).toHaveText('Đang tải nhạc…', { timeout: 100 });
  await evidence(page, 'setup-music-howl-loading');
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  await evidence(page, 'setup-music-howl-success');
  expect(seen).toHaveLength(1);
  const r = seen[0]!;
  expect(new URL(r.url()).pathname).toMatch(/\/music\/werewolf-howl\.mp3$/);
  expect(new URL(r.url()).search).toBe('');
  expect(r.method()).toBe('GET');
  expect(r.postData()).toBeNull();
});

test('folder file (b): the seed 4602 race at 30 s logs C4 start with tune werewolf-howl within 100 ms of GO', async ({ page }) => {
  const { log } = await raceWith(page, 'werewolf-howl');
  const c4 = log.filter((e) => e.cue === 'C4');
  expect(c4).toEqual([expect.objectContaining({ action: 'start', tune: 'werewolf-howl' })]);
  expect(c4[0]).not.toHaveProperty('fallback_from');
  expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
  expectLatency(log);
});

for (const [name, answer] of [
  ['(c) the request aborted', (route: Route) => route.abort()],
  ['(c2) a 200 answer that is not audio', (route: Route) => route.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'this is not an mp3 file' })],
] as const) {
  test(`folder file ${name}: the failure line shows and C4 starts on time with race-beat, fallback_from werewolf-howl`, async ({ page }) => {
    await page.route(HOWL, answer);
    await openApp(page, `?seed=${SEED}`);
    await audioLoaded(page);
    await music(page).selectOption('werewolf-howl');
    await expect(status(page)).toHaveText('Không tải được nhạc, sẽ phát Nhịp đua. Chọn lại để thử lại.', { timeout: 15_000 });
    if (name.startsWith('(c)')) await evidence(page, 'setup-music-howl-error');
    await toReady(page, names(8), 30);
    await startButton(page).click();
    await flowIs(page, 'Racing', 30_000);
    await expect.poll(async () => (await audioLog(page)).some((e) => e.cue === 'C4'), { timeout: 15_000 }).toBe(true);
    const c4 = ((await audioLog(page)) as Entry[]).filter((e) => e.cue === 'C4');
    expect(c4).toEqual([expect.objectContaining({ action: 'start', tune: 'race-beat', fallback_from: 'werewolf-howl' })]);
    expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
  });
}

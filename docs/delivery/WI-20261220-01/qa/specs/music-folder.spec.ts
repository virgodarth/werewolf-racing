// WI-20261220-01 QA (Brief v2 TC-03, TC-04, TC-05, TC-Q01..Q03, TC-Q09): folder music tracks in the app.
// Draft: moved into e2e/ in Part 2. Uses only #setup-music, #setup-music-status and the existing helpers.
import { expect, test, type Page, type Request } from '@playwright/test';
import { flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, type CueLogEntry } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(150_000);

const SEED = 4602;
const HOWL = '**/music/werewolf-howl.mp3';
const FAIL_VI = 'Không tải được nhạc, sẽ phát Nhịp đua. Chọn lại để thử lại.';
type Entry = CueLogEntry & { tune?: string; fallback_from?: string };
const music = (p: Page) => p.locator('#setup-music');
const status = (p: Page) => p.locator('#setup-music-status');
const musicRequests = (p: Page) => {
  const seen: Request[] = [];
  p.on('request', (r) => /\/music\//.test(r.url()) && seen.push(r));
  return seen;
};
async function race(p: Page, track: string, waitReady: boolean) {
  await openApp(p, `?seed=${SEED}`);
  await audioLoaded(p);
  await music(p).selectOption(track);
  if (waitReady) await expect(status(p)).toHaveText('', { timeout: 30_000 });
  await toReady(p, names(8), 30);
  await startButton(p).click();
  await flowIs(p, 'Podium', 120_000);
  return (await audioLog(p)) as Entry[];
}

test('TC-03 nine tracks: today seven, then the folder files, Race beat selected', async ({ page }) => {
  await openApp(page);
  const values = await music(page).locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
  expect(values).toEqual(['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king', 'north-pole-gp', 'werewolf-howl', 'werewolf-start']);
  await expect(music(page).locator('option').nth(7)).toHaveText('Werewolf Howl');
  await expect(music(page).locator('option').nth(8)).toHaveText('Werewolf Start');
  await expect(music(page)).toHaveValue('race-beat');
});

test('TC-04 a folder file: one plain GET, C4 tune werewolf-howl within 100 ms of GO', async ({ page }) => {
  const seen = musicRequests(page);
  const log = await race(page, 'werewolf-howl', true);
  expect(seen).toHaveLength(1);
  const u = new URL(seen[0]!.url());
  expect(u.pathname).toMatch(/\/music\/werewolf-howl\.mp3$/);
  expect(u.search).toBe('');
  expect(seen[0]!.method()).toBe('GET');
  expect(seen[0]!.postData()).toBeNull();
  const c4 = log.filter((e) => e.cue === 'C4' && e.action === 'start');
  expect(c4).toEqual([expect.objectContaining({ tune: 'werewolf-howl' })]);
  expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
});

for (const [id, fail] of [
  ['TC-05 aborted', (r: import('@playwright/test').Route) => r.abort()],
  ['TC-Q02 200 not audio', (r: import('@playwright/test').Route) => r.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'not audio' })],
] as const) {
  test(`${id}: failure line, then Race beat on time with fallback_from`, async ({ page }) => {
    await page.route(HOWL, fail);
    await openApp(page, `?seed=${SEED}`);
    await audioLoaded(page);
    await music(page).selectOption('werewolf-howl');
    await expect(status(page)).toHaveText(FAIL_VI, { timeout: 15_000 });
    const log = await race(page, 'werewolf-howl', false);
    const c4 = log.filter((e) => e.cue === 'C4' && e.action === 'start');
    expect(c4).toEqual([expect.objectContaining({ tune: 'race-beat', fallback_from: 'werewolf-howl' })]);
    expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
  });
}

test('TC-Q01 loading: status shows while the file is held, clears once decoded', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  await page.route(HOWL, async (route) => { await held; await route.continue(); });
  await openApp(page);
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).not.toHaveText(''); // exact vi "Loading music…" text: see Gaps 2
  release();
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
});

test('TC-Q03 language switch keeps a folder pick and its label', async ({ page }) => {
  await openApp(page);
  await music(page).selectOption('werewolf-start');
  await page.getByRole('button', { name: /English|EN/ }).click(); // locator confirmed against app-language.spec.ts in Part 2
  await expect(music(page)).toHaveValue('werewolf-start');
  await expect(music(page).locator('option:checked')).toHaveText('Werewolf Start');
});

test('TC-Q09 no music request until a folder track is picked', async ({ page }) => {
  const seen = musicRequests(page);
  await openApp(page);
  for (const t of ['jingle-bells', 'mountain-king', 'race-beat']) await music(page).selectOption(t);
  await expect(music(page)).toHaveValue('race-beat');
  expect(seen).toHaveLength(0);
});

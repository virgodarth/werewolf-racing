// WI-20261221-01 AC-FE-05 e, AC-FE-06 (FR-150, FR-151, Q-112): a file track in the app. A pick is one plain GET; a file
// not decoded at GO joins the race late; a file that cannot load or decode leaves the race silent with FR-151's message.
// WI-20261216-01 and WI-20261220-01 cases that expected the "Race beat" fallback are rewritten here: there is no fallback.
import { expect, test, type Page, type Request, type Route } from '@playwright/test';
import { evidence, flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, type CueLogEntry } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(150_000);

const SEED = 4602;
const DEFAULT = '**/music/north-pole-gp.mp3'; // the first track today (FR-145)
const HOWL = '**/music/werewolf-howl.mp3';
const FAILED_VI = 'Không tải được nhạc, cuộc đua sẽ không có nhạc. Chọn bài khác hoặc tải lại trang để thử lại.'; // FR-151, word for word
type Entry = CueLogEntry & { tune?: string };
const music = (page: Page) => page.locator('#setup-music');
const status = (page: Page) => page.locator('#setup-music-status');
const requestsTo = (page: Page, file: RegExp) => {
  const seen: Request[] = [];
  page.on('request', (r) => file.test(new URL(r.url()).pathname) && seen.push(r));
  return seen;
};
const c4Log = async (page: Page) => ((await audioLog(page)) as Entry[]).filter((e) => e.cue === 'C4');

test('music file (a): picking Werewolf Howl makes one plain GET with no query and no body; the status clears when it is ready', async ({ page }) => {
  const seen = requestsTo(page, /\/music\/werewolf-howl\.mp3$/);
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
  expect(new URL(r.url()).search).toBe('');
  expect(r.method()).toBe('GET');
  expect(r.postData()).toBeNull();
});

for (const [name, answer] of [
  ['the request aborted', (route: Route) => route.abort()],
  ['a 200 answer that is not audio', (route: Route) => route.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'this is not an mp3 file' })],
] as const) {
  test(`AC-FE-06 failure, ${name}: FR-151's message shows, the race runs silent, the pick stays, and picking again makes one new GET`, async ({ page }) => {
    const seen = requestsTo(page, /\/music\/werewolf-howl\.mp3$/);
    await page.route(HOWL, answer);
    await openApp(page, `?seed=${SEED}`);
    await audioLoaded(page);
    await music(page).selectOption('werewolf-howl');
    await expect(status(page)).toHaveText(FAILED_VI, { timeout: 15_000 });
    if (name.includes('aborted')) await evidence(page, 'setup-music-howl-error');
    await toReady(page, names(8), 30);
    await startButton(page).click();
    await flowIs(page, 'Podium', 90_000); // the whole race runs, on time, with no music
    const c4 = await c4Log(page);
    expect(c4.filter((e) => e.action === 'start')).toEqual([]);
    expect(c4).toEqual([expect.objectContaining({ action: 'drop', reason: 'not-ready' })]);
    expect(JSON.stringify(await audioLog(page))).not.toMatch(/fallback_from|race-beat/);
    await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
    await page.getByRole('button', { name: 'Cuộc đua mới' }).click();
    await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
    await expect(music(page)).toHaveValue('werewolf-howl'); // the pick is kept
    await expect(status(page)).toHaveText(FAILED_VI);
    expect(seen).toHaveLength(1);
    await music(page).selectOption('werewolf-start');
    await music(page).selectOption('werewolf-howl');
    await expect(status(page)).toHaveText(FAILED_VI, { timeout: 15_000 });
    expect(seen).toHaveLength(2); // one new GET for the re-pick
  });
}

test('AC-FE-05 (e) late start: the default\'s response held past GO and released in Racing logs a not-ready drop, then a late start of north-pole-gp', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  await page.route(DEFAULT, async (route) => {
    await held;
    await route.continue();
  });
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await expect(music(page)).toHaveValue('north-pole-gp');
  await expect(status(page)).toHaveText('Đang tải nhạc…');
  await toReady(page, names(8), 60);
  await startButton(page).click();
  await flowIs(page, 'Racing', 30_000);
  await expect.poll(async () => (await c4Log(page)).length, { timeout: 10_000 }).toBe(1);
  release();
  await expect.poll(async () => (await c4Log(page)).map((e) => [e.action, e.reason, e.tune ?? null]), { timeout: 30_000 }).toEqual([
    ['drop', 'not-ready', null],
    ['start', 'late', 'north-pole-gp'],
  ]);
  await evidence(page, 'audio-music-late-start');
});

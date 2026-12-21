// WI-20261221-01 QA (Brief v1 TC-02 to TC-06, TC-Q01 to TC-Q13; Story 8.5): the race plays only the picked mp3.
// Draft: moved into e2e/ in Part 2. Uses only #setup-music, #setup-music-status, the cue log and state, and the existing helpers.
// Expected track lists come from listMusic over the real folder (A-482); TC-02 also pins today's three labels (Brief TC-02).
import { readdirSync, statSync } from 'node:fs';
import { expect, test, type Page, type Request, type Route } from '@playwright/test';
import { listMusic, RESERVED } from '../src/build/music-files';
import { app, continueRules, evidence, flowIs, langFromStartLine, names, openApp, raceToPodium, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, setVisibility, soundButton, type CueLogEntry } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(180_000);

const SEED = 4602; // 8 runners at 30 s: the clock reaches 0:00 with one runner running (Q-25)
const NPGP = '**/music/north-pole-gp.mp3';
const HOWL = '**/music/werewolf-howl.mp3';
const START = '**/music/werewolf-start.mp3';
const FAIL = {
  vi: 'Không tải được nhạc, cuộc đua sẽ không có nhạc. Chọn bài khác hoặc tải lại trang để thử lại.',
  en: "Couldn't load the music; the race will have no music. Pick another track or reload the page to retry.",
};
const LOADING_VI = 'Đang tải nhạc…';
const DIR = 'public/music';
// RESERVED's shape after T-FE-02 is the FE lane's (API sketch: North Pole GP's ID and label); adjust the import in Part 2 if renamed.
const TRACKS = listMusic(
  readdirSync(DIR, { withFileTypes: true }).map((d) => ({ name: d.name, isFile: d.isFile(), bytes: d.isFile() ? statSync(`${DIR}/${d.name}`).size : 0 })),
  RESERVED,
).tracks;

type Entry = CueLogEntry & { tune?: string; fallback_from?: string };
const music = (p: Page) => p.locator('#setup-music');
const status = (p: Page) => p.locator('#setup-music-status');
const log = async (p: Page) => (await audioLog(p)) as Entry[];
const c4 = async (p: Page, action: Entry['action']) => (await log(p)).filter((e) => e.cue === 'C4' && e.action === action);
const raceAgain = (p: Page) => p.getByRole('button', { name: /^(Đua lại|Race again)$/ });
const musicRequests = (p: Page) => {
  const seen: Request[] = [];
  p.on('request', (r) => /\/music\//.test(r.url()) && seen.push(r));
  return seen;
};
/** Holds a route until release() is called. */
async function hold(p: Page, glob: string) {
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await p.route(glob, async (route: Route) => {
    await gate;
    await route.continue();
  });
  return release;
}
const expectPlainGet = (r: Request, file: string) => {
  expect(new URL(r.url()).pathname).toMatch(new RegExp(`/music/${file}$`));
  expect(new URL(r.url()).search).toBe('');
  expect(r.method()).toBe('GET');
  expect(r.postData()).toBeNull();
};
/** Opens Setup with a gesture (Continue is a real click, so the context unlocks) and waits for the default to decode. */
async function openDecoded(p: Page, query = `?seed=${SEED}`) {
  await openApp(p, query);
  await audioLoaded(p);
  await expect(status(p)).toHaveText('', { timeout: 30_000 });
}
/** Every C4 entry, and only C4 (FR-148); never a stop or a fallback (FR-147, FR-127). */
async function onlyC4(p: Page) {
  const all = await log(p);
  expect(all.map((e) => e.cue).filter((c) => c !== 'C4')).toEqual([]);
  expect(all.filter((e) => (e.action as string) === 'stop')).toEqual([]);
  expect(JSON.stringify(all)).not.toMatch(/fallback_from|race-beat/);
}

test('TC-02 the dropdown lists the folder files in both languages, the first selected, and one GET for it before GO', async ({ page }) => {
  const seen = musicRequests(page);
  await openApp(page);
  expect(TRACKS.map((t) => t.label)).toEqual(['North Pole GP', 'Werewolf Howl', 'Werewolf Start']); // Brief TC-02 with today's folder (G-1)
  await expect(music(page).locator('option')).toHaveText(TRACKS.map((t) => t.label));
  expect(await music(page).locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))).toEqual(TRACKS.map((t) => t.id));
  await expect(music(page)).toHaveValue(TRACKS[0]!.id);
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  await evidence(page, 'setup-music-success-vi');
  await langFromStartLine(page, 'en');
  await expect(music(page).locator('option')).toHaveText(TRACKS.map((t) => t.label));
  await expect(music(page)).toHaveValue(TRACKS[0]!.id);
  await evidence(page, 'setup-music-success-en');
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, /Racing|FinalStretch/, 30_000);
  expect(seen).toHaveLength(1);
  expectPlainGet(seen[0]!, 'north-pole-gp\\.mp3');
});

test('TC-03 a whole race logs one C4 start for werewolf-howl at GO, plays on through the end screens, and one cut at Race again', async ({ page }) => {
  await openDecoded(page);
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  await toReady(page, names(8), 60);
  expect(await log(page)).toEqual([]);
  await startButton(page).click();
  await flowIs(page, /Racing|FinalStretch/, 30_000);
  await expect.poll(async () => (await c4(page, 'start')).length, { timeout: 5_000 }).toBe(1);
  const [s] = await c4(page, 'start');
  expect(s).toMatchObject({ tune: 'werewolf-howl', reason: null });
  expect(s!.start_at! - s!.event_at).toBeLessThanOrEqual(100);
  for (const flow of ['Verification', 'Podium']) {
    await flowIs(page, flow, 120_000);
    expect((await audioState(page))!.bed).toBe('C4');
  }
  await page.getByRole('button', { name: /^(Kết quả chung cuộc|Final results)$/ }).click();
  await flowIs(page, 'Results');
  expect((await audioState(page))!.bed).toBe('C4');
  expect(await c4(page, 'cut')).toEqual([]);
  await raceAgain(page).click();
  await flowIs(page, 'Ready');
  const cuts = await c4(page, 'cut');
  expect(cuts).toHaveLength(1);
  expect(cuts[0]!.ramp_end_at! - cuts[0]!.event_at).toBeLessThanOrEqual(200);
  expect((await audioState(page))!.bed).toBeNull();
  expect(await c4(page, 'start')).toHaveLength(1);
  await onlyC4(page);
});

test('TC-04 the default held at GO: the race starts on time with drop not-ready, then a late start for north-pole-gp', async ({ page }) => {
  const release = await hold(page, NPGP);
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await expect(status(page)).toHaveText(LOADING_VI);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 30_000);
  await expect.poll(async () => (await c4(page, 'drop')).map((e) => e.reason)).toEqual(['not-ready']);
  expect(await c4(page, 'start')).toEqual([]);
  release();
  await expect.poll(async () => (await c4(page, 'start')).length, { timeout: 30_000 }).toBe(1);
  expect((await c4(page, 'start'))[0]).toMatchObject({ reason: 'late', tune: 'north-pole-gp' });
  expect(await app(page).getAttribute('data-flow')).toMatch(/Racing|FinalStretch|Finishing|Verification|Podium|Results/);
  await onlyC4(page);
});

test('TC-05 an aborted file: FR-151 text by the dropdown, pick kept, the race runs with no C4 start', async ({ page }) => {
  await page.route(HOWL, (r) => r.abort());
  await openDecoded(page);
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).toHaveText(FAIL.vi, { timeout: 15_000 });
  await evidence(page, 'setup-music-error-vi');
  await expect(music(page)).toHaveValue('werewolf-howl');
  await toReady(page, names(8), 30);
  await raceToPodium(page, 90_000);
  expect(await c4(page, 'start')).toEqual([]);
  await onlyC4(page);
});

test('TC-06 sound off and on, and a hidden tab on the Podium: the music stays and nothing stops', async ({ page }) => {
  await openDecoded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await expect.poll(async () => (await audioState(page))!.bed, { timeout: 30_000 }).toBe('C4');
  await soundButton(page).click();
  await expect.poll(async () => (await audioState(page))!.muted).toBe(true);
  await soundButton(page).click();
  await expect.poll(async () => (await audioState(page))!.muted).toBe(false);
  expect((await audioState(page))!.bed).toBe('C4');
  await flowIs(page, 'Podium', 120_000);
  await setVisibility(page, 'hidden');
  await expect.poll(async () => (await audioState(page))!.context_state).toBe('suspended');
  await setVisibility(page, 'visible');
  await expect.poll(async () => (await audioState(page))!.context_state).toBe('running');
  expect((await audioState(page))!.bed).toBe('C4');
  expect(await c4(page, 'cut')).toEqual([]);
  await onlyC4(page);
});

test('TC-Q01 at page load with no gesture the loading line shows while the default downloads and clears when it ends', async ({ page }) => {
  const seen = musicRequests(page);
  const release = await hold(page, NPGP);
  await page.goto('./');
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  // A synthetic click is not a pointerdown, touchend or keydown, so it does not unlock (shell.ts UNLOCK_EVENTS).
  await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).evaluate((b) => (b as HTMLButtonElement).click());
  await expect(status(page)).toHaveText(LOADING_VI);
  await evidence(page, 'setup-music-loading-vi');
  release();
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  expect((await audioState(page))?.context_state ?? 'none').not.toBe('running');
  expect(seen).toHaveLength(1);
});

test('TC-Q02 a pick after the unlock shows the line until decoded and makes one GET', async ({ page }) => {
  await openDecoded(page);
  const seen = musicRequests(page);
  const release = await hold(page, START);
  await music(page).selectOption('werewolf-start');
  await expect(status(page)).toHaveText(LOADING_VI, { timeout: 100 });
  release();
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  expect(seen).toHaveLength(1);
  expectPlainGet(seen[0]!, 'werewolf-start\\.mp3');
});

test('TC-Q03 a 200 answer that is not audio shows the English FR-151 text and the race has no C4 start', async ({ page }) => {
  await page.route(HOWL, (r) => r.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'this is not an mp3 file' }));
  await openDecoded(page);
  await langFromStartLine(page, 'en');
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).toHaveText(FAIL.en, { timeout: 15_000 });
  await evidence(page, 'setup-music-error-en');
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 30_000);
  expect(await c4(page, 'start')).toEqual([]);
});

test('TC-Q04 after a failure the pick stays; picking away and back makes one new GET and the file then plays', async ({ page }) => {
  let fail = true;
  await page.route(HOWL, (r) => (fail ? r.abort() : r.continue()));
  await openDecoded(page);
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).toHaveText(FAIL.vi, { timeout: 15_000 });
  await expect(music(page)).toHaveValue('werewolf-howl');
  fail = false;
  await music(page).selectOption('werewolf-start');
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  const seen = musicRequests(page);
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  expect(seen.filter((r) => /werewolf-howl\.mp3$/.test(new URL(r.url()).pathname))).toHaveLength(1);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await expect.poll(async () => (await c4(page, 'start')).map((e) => e.tune), { timeout: 30_000 }).toEqual(['werewolf-howl']);
  await onlyC4(page);
});

test('TC-Q05 the pick survives Race again and New race, nothing is stored, and a reload selects the first track', async ({ page }) => {
  await openApp(page);
  await music(page).selectOption('werewolf-start');
  await toReady(page, names(3), 30);
  await raceToPodium(page);
  await raceAgain(page).click();
  await flowIs(page, 'Ready');
  await page.getByRole('button', { name: /^(Cuộc đua mới|New race)$/ }).click();
  if ((await app(page).getAttribute('data-flow')) === 'Rules') await continueRules(page);
  await expect(music(page)).toHaveValue('werewolf-start');
  expect(page.url()).not.toMatch(/music|tune|werewolf/);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await continueRules(page);
  await expect(music(page)).toHaveValue(TRACKS[0]!.id);
});

test('TC-Q06 a confirmed stop logs one C4 cut within 200 ms', async ({ page }) => {
  await openDecoded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await expect.poll(async () => (await audioState(page))!.bed, { timeout: 30_000 }).toBe('C4');
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('button', { name: /^(Dừng, không có người thắng|Stop, no winner)$/ }).click();
  await flowIs(page, 'Cancelled');
  const cuts = await c4(page, 'cut');
  expect(cuts).toHaveLength(1);
  expect(cuts[0]!.ramp_end_at! - cuts[0]!.event_at).toBeLessThanOrEqual(200);
  expect((await audioState(page))!.bed).toBeNull();
  await onlyC4(page);
});

for (const [name, query, n, skip] of [
  ['(a) the clock reaches 0:00 with a runner running', `?seed=${SEED}`, 8, false],
  ['(b) Skip to results', '?seed=21', 5, true],
] as const) {
  test(`TC-Q07 ${name}: no cut, the music plays on the Podium`, async ({ page }) => {
    await openDecoded(page, query);
    await toReady(page, names(n), 30);
    if (skip) await raceToPodium(page, 90_000);
    else {
      await startButton(page).click();
      await flowIs(page, 'Podium', 120_000);
    }
    expect((await audioState(page))!.bed).toBe('C4');
    expect(await c4(page, 'start')).toHaveLength(1);
    expect(await c4(page, 'cut')).toEqual([]);
    await onlyC4(page);
  });
}

test('TC-Q08 Restart countdown logs nothing', async ({ page }) => {
  await openDecoded(page, '?seed=9');
  await toReady(page, names(5), 30);
  await startButton(page).click();
  await page.getByRole('button', { name: /^(Đếm lại|Restart countdown)$/ }).click();
  await flowIs(page, 'Ready');
  expect(await log(page)).toEqual([]);
});

test('TC-Q09 a file decoded after Race again starts nothing', async ({ page }) => {
  const release = await hold(page, NPGP);
  await openApp(page, '?seed=21');
  await audioLoaded(page);
  await toReady(page, names(5), 30);
  await raceToPodium(page, 90_000);
  await raceAgain(page).click();
  await flowIs(page, 'Ready');
  const done = page.waitForResponse(/\/music\/north-pole-gp\.mp3$/);
  release();
  await done;
  await expect.poll(async () => (await audioState(page))!.bed, { timeout: 5_000 }).toBeNull();
  expect(await c4(page, 'start')).toEqual([]);
});

test('TC-Q10 a late decode while the tab is hidden starts nothing until it returns, then starts late', async ({ page }) => {
  const release = await hold(page, NPGP);
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 30_000);
  await setVisibility(page, 'hidden');
  const done = page.waitForResponse(/\/music\/north-pole-gp\.mp3$/);
  release();
  await done;
  expect(await c4(page, 'start')).toEqual([]);
  await setVisibility(page, 'visible');
  await expect.poll(async () => (await c4(page, 'start')).map((e) => e.reason), { timeout: 30_000 }).toEqual(['late']);
});

test('TC-Q11 (a) a late start under mute is muted until sound is turned on', async ({ page }) => {
  const release = await hold(page, NPGP);
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await soundButton(page).click();
  await expect.poll(async () => (await audioState(page))!.muted).toBe(true);
  await flowIs(page, 'Racing', 30_000);
  release();
  await expect.poll(async () => (await c4(page, 'start')).map((e) => e.reason), { timeout: 30_000 }).toEqual(['late']);
  expect((await audioState(page))!.muted).toBe(true);
  await soundButton(page).click();
  await expect.poll(async () => (await audioState(page))!.muted).toBe(false);
  expect((await audioState(page))!.bed).toBe('C4');
});

test('TC-Q11 (b) GO while hidden starts the music on return with reason catch-up', async ({ page }) => {
  await openDecoded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await setVisibility(page, 'hidden');
  await flowIs(page, 'Racing', 30_000);
  expect(await c4(page, 'start')).toEqual([]);
  await setVisibility(page, 'visible');
  await expect.poll(async () => (await c4(page, 'start')).map((e) => e.reason), { timeout: 10_000 }).toEqual(['catch-up']);
  await onlyC4(page);
});

test('TC-Q12 a pick while the default still downloads: only the picked file plays', async ({ page }) => {
  const release = await hold(page, NPGP);
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await music(page).selectOption('werewolf-howl');
  await expect(status(page)).toHaveText('', { timeout: 30_000 });
  release();
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await expect.poll(async () => (await c4(page, 'start')).map((e) => e.tune), { timeout: 30_000 }).toEqual(['werewolf-howl']);
  await flowIs(page, 'FinalStretch', 60_000);
  expect((await c4(page, 'start')).map((e) => e.tune)).toEqual(['werewolf-howl']);
});

test('TC-Q13 no AudioContext: FR-151 text, no request to music/, the race still runs', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).AudioContext;
    delete (window as unknown as Record<string, unknown>).webkitAudioContext;
  });
  const seen = musicRequests(page);
  await openApp(page, '?seed=21');
  await expect(status(page)).toHaveText(FAIL.vi, { timeout: 15_000 });
  await toReady(page, names(5), 30);
  await raceToPodium(page, 90_000);
  expect(seen).toHaveLength(0);
});

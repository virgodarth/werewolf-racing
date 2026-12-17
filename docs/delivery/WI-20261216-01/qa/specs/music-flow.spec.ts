// WI-20261216-01 QA draft: TC-07, TC-Q08, Q11, Q26, Q27, Q29, Q30, Q31, Q35. Goes beside e2e/audio-flow.spec.ts (FE's `-g music` cases).
import { expect, test, type Page } from '@playwright/test';
import { flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, setVisibility, soundButton, starts, type CueLogEntry } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(150_000);
const SEED = 4602; // AC-FE-07: the 8-runner, 30 s race of WI-05 TC-01
const IDS = ['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king'];
const OTHER = ['C1', 'C3', 'C5', 'C6', 'C7', 'C11', 'C12'];
const finalButton = (p: Page) => p.getByRole('button', { name: /^(Kết quả chung cuộc|Final results)$/ });
const key = (log: CueLogEntry[]) => log.filter((e) => OTHER.includes(e.cue)).map((e) => `${e.cue}:${e.action}`);

async function runRace(page: Page, tune: string): Promise<CueLogEntry[]> {
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await page.locator('#setup-music').selectOption(tune);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Podium', 90_000);
  await finalButton(page).click();
  await flowIs(page, 'Results');
  await expect.poll(async () => starts(await audioLog(page)).at(-1)).toBe('C14');
  return audioLog(page);
}

test('music TC-07, Q08, Q30, Q35 merry-christmas replaces C4 only; the other cues equal the Race beat run', async ({ browser }) => {
  const ctrl = await (await browser.newContext({ ...AUTOPLAY_LAUNCH })).newPage();
  const base = await runRace(ctrl, 'race-beat');
  const page = await browser.newPage();
  const log = await runRace(page, 'merry-christmas');
  const c4 = log.filter((e) => e.cue === 'C4');
  expect(c4.map((e) => e.action)).toEqual(['start', 'stop']);
  expect(c4[0]).toMatchObject({ action: 'start', tune: 'merry-christmas' });
  expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
  expect(log.findIndex((e) => e.cue === 'C4' && e.action === 'stop')).toBeLessThan(log.findIndex((e) => e.cue === 'C5' && e.action === 'start'));
  expect(key(log)).toEqual(key(base));
  // Q08: `tune` is on C4 start only, and holds an ID, never a name (Q-07)
  expect(log.filter((e) => 'tune' in e).map((e) => `${e.cue}:${e.action}`)).toEqual(['C4:start']);
  expect(JSON.stringify(log)).not.toMatch(/Merry Christmas|Chúc mừng/);
  expect(base.find((e) => e.cue === 'C4' && e.action === 'start')).toMatchObject({ tune: 'race-beat' });
});

for (const id of IDS.slice(2)) {
  test(`music TC-Q26 ${id}: C4 start carries the ID and starts within 100 ms of GO`, async ({ page }) => {
    await openApp(page, `?seed=${SEED}`);
    await audioLoaded(page);
    await page.locator('#setup-music').selectOption(id);
    await toReady(page, names(8), 30);
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    await expect.poll(async () => (await audioLog(page)).find((e) => e.cue === 'C4' && e.action === 'start')).toBeTruthy();
    const e = (await audioLog(page)).find((x) => x.cue === 'C4' && x.action === 'start')!;
    expect(e.tune).toBe(id);
    expect(e.start_at! - e.event_at - e.offset_ms).toBeLessThanOrEqual(100);
  });
}

test('music TC-Q31 Race again keeps the track: the second race logs the same C4 tune', async ({ page }) => {
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await page.locator('#setup-music').selectOption('deck-the-halls');
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('button', { name: /^(Dừng, không có người thắng|Stop, no winner)$/ }).click();
  await page.getByRole('button', { name: /^(Đua lại|Race again)$/ }).click();
  await flowIs(page, 'Ready');
  const before = (await audioLog(page)).length;
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await audioLog(page)).slice(before).find((e) => e.cue === 'C4' && e.action === 'start')?.tune).toBe('deck-the-halls');
});

test('music TC-Q29 a pick made before the first gesture still plays', async ({ page }) => {
  await page.route('**/assets/*audio*.js', async (r) => { await new Promise((ok) => setTimeout(ok, 2000)); await r.continue(); }); // delays the audio chunk
  await openApp(page, `?seed=${SEED}`);
  await page.locator('#setup-music').selectOption('jingle-bells');
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await audioLog(page)).find((e) => e.cue === 'C4' && e.action === 'start')?.tune).toBe('jingle-bells');
});

test('music TC-Q27 hidden tab and mute with a tune: the bed keeps its track and nothing from the hidden spell plays', async ({ page }) => {
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await page.locator('#setup-music').selectOption('william-tell');
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  await soundButton(page).click();
  expect((await audioState(page))!.muted).toBe(true);
  expect((await audioState(page))!.bed).toBe('C4'); // FAQ Q-04: the bed keeps running under the mute
  await soundButton(page).click();
  expect((await audioState(page))!.muted).toBe(false);
  await setVisibility(page, 'hidden');
  await setVisibility(page, 'visible');
  const c4 = (await audioLog(page)).filter((e) => e.cue === 'C4' && e.action === 'start');
  expect(c4.every((e) => e.tune === 'william-tell')).toBe(true);
});

test('music TC-Q11 the track at Start is the track that plays, whatever options.set does later', async ({ page }) => {
  await openApp(page, `?seed=${SEED}`);
  await audioLoaded(page);
  await page.locator('#setup-music').selectOption('mountain-king');
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await expect.poll(async () => (await audioLog(page)).find((e) => e.cue === 'C4' && e.action === 'start')?.tune).toBe('mountain-king');
});

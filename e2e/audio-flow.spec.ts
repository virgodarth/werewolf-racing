// AC-FE-04 b, AC-FE-05, AC-FE-08, AC-FE-09; TC-01, TC-03, TC-04, TC-06, TC-07, TC-10: cues in the real app, read from
// the cue log the audio module publishes (Brief §6), in Chrome with the autoplay policy that needs a gesture (Q-24).
import { expect, test, type Page } from '@playwright/test';
import { app, continueRules, evidence, flowIs, names, openApp, raceToPodium, screen, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, expectLatency, reportOutputLatency, setVisibility, soundButton, starts } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(150_000);

/**
 * Q-25: found by a search over seeds with the engine alone (deterministic): 8 runners at 30 s, FinalStretch starts at
 * race time 17 s before the first crossing (about 27 s), three runners cross for the places and the clock reaches 0:00
 * with one runner still running (seeds 1 to 4601 all end with every runner across).
 */
const TC01_SEED = 4602;
const finalButton = (page: Page) => page.getByRole('button', { name: /^(Kết quả chung cuộc|Final results)$/ });

async function startTc01(page: Page): Promise<void> {
  await openApp(page, `?seed=${TC01_SEED}`);
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  await startButton(page).click();
}

test('TC-01 cues follow the flow from Countdown to Final results, within 100 ms of each event', async ({ page }) => {
  await startTc01(page);
  await flowIs(page, 'Podium', 90_000); // no Skip: the clock runs out with a runner still running
  await finalButton(page).click();
  await flowIs(page, 'Results');
  await expect.poll(async () => starts(await audioLog(page)).at(-1)).toBe('C14');
  const log = await audioLog(page);
  expect(starts(log)).toEqual(['C1', 'C1', 'C1', 'C3', 'C4', 'C6', 'C5', 'C7', 'C7', 'C7', 'C9', 'C11', 'C12', 'C14']);
  expect(log.filter((e) => e.action === 'drop')).toEqual([]);
  expectLatency(log);
  await reportOutputLatency(page, test.info());
});

test('TC-03 Restart countdown at 2 cuts the ticks within 100 ms, plays no GO, and the next countdown ticks from 3', async ({ page }) => {
  await startTc01(page);
  await expect.poll(async () => starts(await audioLog(page)).length, { timeout: 5_000 }).toBe(2);
  await page.getByRole('button', { name: /^(Đếm lại|Restart countdown)$/ }).click();
  await flowIs(page, 'Ready');
  let log = await audioLog(page);
  const cut = log.find((e) => e.cue === 'C2')!;
  expect(cut).toMatchObject({ action: 'cut' });
  expect(cut.ramp_end_at! - cut.event_at).toBeLessThanOrEqual(100);
  expect(starts(log)).not.toContain('C3');
  await startButton(page).click();
  await flowIs(page, 'Racing', 10_000);
  log = await audioLog(page);
  expect(starts(log.filter((e) => e.seq > cut.seq))).toEqual(['C1', 'C1', 'C1', 'C3', 'C4', 'C6']);
  expectLatency(log);
});

test('TC-03 a confirmed stop cuts the beds within 200 ms and logs C13 once', async ({ page }) => {
  await startTc01(page);
  await flowIs(page, 'Racing', 10_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('button', { name: /^(Dừng, không có người thắng|Stop, no winner)$/ }).click();
  await flowIs(page, 'Cancelled');
  const log = await audioLog(page);
  expect(log.filter((e) => e.cue === 'C13')).toHaveLength(1);
  expect((await audioState(page))!.bed).toBeNull();
  expectLatency(log);
});

test('TC-04 Race again and New race from the Podium silence everything within 200 ms', async ({ page }) => {
  await openApp(page, '?seed=21');
  await audioLoaded(page);
  await toReady(page, names(5), 30);
  await raceToPodium(page);
  await page.getByRole('button', { name: /^(Đua lại|Race again)$/ }).click();
  await flowIs(page, 'Ready');
  let log = await audioLog(page);
  expect(log.at(-1)).toMatchObject({ cue: 'C15', action: 'cut' });
  await raceToPodium(page);
  await page.getByRole('button', { name: /^(Cuộc đua mới|New race)$/ }).click();
  await expect(app(page)).toHaveAttribute('data-flow', /Rules|Assembly/);
  log = await audioLog(page);
  expect(log.filter((e) => e.cue === 'C15')).toHaveLength(2);
  expect(log.filter((e) => e.cue === 'C10').length).toBe(2); // each race was skipped to results
  expect(log.filter((e) => e.cue === 'C9')).toEqual([]);
  expect((await audioState(page))!).toMatchObject({ bed: null, voices: 0 });
  expectLatency(log);
});

test('TC-06 hidden tab: nothing plays while hidden, no one-shot for the winner, and the current beds resume', async ({ page }) => {
  await startTc01(page);
  await flowIs(page, 'FinalStretch', 30_000);
  await setVisibility(page, 'hidden');
  await expect.poll(async () => (await audioState(page))!.context_state).toBe('suspended');
  const hiddenFrom = (await audioLog(page)).length;
  await flowIs(page, 'Finishing', 30_000); // the winner crosses while hidden
  await expect(page.getByTestId('finished-count')).toHaveText(/Đã về đích [3-7] \/ 8/, { timeout: 15_000 }); // and places 2 and 3
  await setVisibility(page, 'visible');
  await expect.poll(async () => (await audioState(page))!.context_state).toBe('running');
  await page.waitForTimeout(300); // let a few views pass
  const log = (await audioLog(page)).slice(hiddenFrom);
  expect(starts(log).filter((c) => c === 'C7')).toEqual([]);
  expect(log.filter((e) => e.cue === 'C7').every((e) => e.action === 'drop' && (e.reason === 'hidden' || e.reason === 'catch-up'))).toBe(true);
  const s = (await audioState(page))!;
  if ((await app(page).getAttribute('data-flow')) === 'Finishing' && !starts(log).includes('C9')) expect(s.bed).toBe('C5');
});

test('TC-07 mute: off at −60 dB, aria-pressed false and the crossed speaker; reduced motion does not mute; a reload starts on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startTc01(page);
  const sound = soundButton(page);
  await expect(sound).toHaveAttribute('aria-pressed', 'true'); // reduced motion alone does not mute (FR-75)
  await expect(sound.locator('svg')).toHaveAttribute('data-sound', 'on');
  expect((await audioState(page))!.muted).toBe(false);
  await flowIs(page, 'Racing', 10_000);
  await evidence(page, 'sound-toggle-success-on');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect(sound.locator('svg')).toHaveAttribute('data-sound', 'off');
  expect((await audioState(page))!).toMatchObject({ muted: true, bed: 'C4' });
  await evidence(page, 'sound-toggle-success-off');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  expect((await audioState(page))!).toMatchObject({ muted: false, bed: 'C4', voices: 0 });
  await sound.click();
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await continueRules(page);
  await toReady(page, names(3), 30); // A-382 (T-FE-22, AC-FE-19 d): the toggles sit on the race screen only: a reload's sound state is read on the start line
  await expect(soundButton(page)).toHaveAttribute('aria-pressed', 'true');
  await audioLoaded(page);
  expect((await audioState(page))!.muted).toBe(false);
});

/** The FR-77 twins seen during one race, in order, sampled every frame in the page. */
async function recordTwins(page: Page): Promise<void> {
  await page.evaluate(() => {
    const seen: string[] = [];
    const q = (s: string) => document.querySelector(s) as HTMLElement | null;
    const shown = (e: HTMLElement | null) => !!e && !e.hidden && e.offsetParent !== null;
    const add = (s: string) => seen.at(-1) !== s && !seen.includes(s) && seen.push(s);
    const frame = () => {
      const d = q('.countdown-digit');
      if (d && shown(q('.countdown')) && d.textContent) add(`digit ${d.textContent}`);
      if (q('[data-testid=arena-status]')?.textContent === 'Đang diễn ra') add('status Đang diễn ra');
      const fs = q('[data-testid=final-stretch]');
      if (shown(fs) && fs!.textContent!.includes('Nước rút')) add('final-stretch Nước rút');
      if (shown(q('[data-testid=winner-card]'))) add('winner-card');
      const c = q('[data-testid=finished-count]');
      if (shown(c) && c!.textContent) add(`finished-count ${c!.textContent}`);
      for (const t of document.querySelectorAll<HTMLElement>('[role=timer]')) if (shown(t) && t.textContent === '0:00') add('clock 0:00');
      const flow = document.querySelector('#app')!.getAttribute('data-flow');
      if (flow === 'Verification' || flow === 'Podium') add(`flow ${flow}`);
      if (shown(q('#results-title'))) add(`results-title ${q('#results-title')!.textContent}`);
      requestAnimationFrame(frame);
    };
    (window as unknown as { __twins: string[] }).__twins = seen;
    requestAnimationFrame(frame);
  });
}

async function twinsOfTc01(page: Page, muted: boolean): Promise<string[]> {
  await openApp(page, `?seed=${TC01_SEED}`);
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  if (muted) await soundButton(page).click(); // A-382 (T-FE-22, AC-FE-19 d): the toggles sit on the race screen only
  await recordTwins(page);
  await startButton(page).click();
  await flowIs(page, 'FinalStretch', 30_000);
  if (muted) await evidence(page, 'visual-twins-final-stretch-muted');
  await expect(page.getByTestId('winner-card')).toBeVisible({ timeout: 30_000 });
  if (muted) await evidence(page, 'visual-twins-winner-card-muted');
  await flowIs(page, 'Podium', 60_000);
  await finalButton(page).click();
  await flowIs(page, 'Results');
  await expect(page.locator('#results-title')).toBeVisible();
  if (muted) await evidence(page, 'visual-twins-results-muted');
  const twins = () => page.evaluate(() => (window as unknown as { __twins: string[] }).__twins);
  await expect.poll(twins).toContain('results-title Kết quả chung cuộc'); // the recorder's frame after the title shows
  return twins();
}

test('TC-10 visual twins: with sound muted every cued event shows its visual state, exactly as with sound on', async ({ browser }) => {
  test.setTimeout(240_000);
  const run = async (muted: boolean) => {
    const page = await browser.newPage();
    try {
      return await twinsOfTc01(page, muted);
    } finally {
      await page.close();
    }
  };
  const mutedTwins = await run(true);
  const onTwins = await run(false);
  for (const t of ['digit 3', 'digit 2', 'digit 1', 'status Đang diễn ra', 'final-stretch Nước rút', 'winner-card', 'finished-count Đã về đích 1 / 8', 'clock 0:00', 'flow Verification', 'flow Podium', 'results-title Kết quả chung cuộc'])
    expect(mutedTwins, t).toContain(t);
  expect(mutedTwins).toEqual(onTwins);
});

test('TC-10 visual twin of a stop with sound muted: the Cancelled notice with role="alert"', async ({ page }) => {
  await openApp(page, `?seed=${TC01_SEED}`);
  await audioLoaded(page);
  await toReady(page, names(8), 30);
  await soundButton(page).click(); // A-382 (T-FE-22, AC-FE-19 d): the toggles sit on the race screen only
  await startButton(page).click();
  await flowIs(page, 'Racing', 10_000);
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('button', { name: /^(Dừng, không có người thắng|Stop, no winner)$/ }).click();
  await flowIs(page, 'Cancelled');
  await expect(screen(page, 'cancelled').getByRole('alert')).toBeVisible();
  await evidence(page, 'visual-twins-cancelled-muted');
});

// WI-20261216-01 AC-FE-07 (FR-123, FR-125, FR-127, Story 8.2): TC-01's race with a tune picked, against the same seed
// with Race beat. The cues of the race other than C4 must not change with the track.
const SAME_CUES = new Set(['C1', 'C3', 'C5', 'C6', 'C7', 'C11', 'C12']);

async function tc01With(page: Page, track: string) {
  await openApp(page, `?seed=${TC01_SEED}`);
  await audioLoaded(page);
  await page.locator('#setup-music').selectOption(track);
  await toReady(page, names(8), 30);
  await startButton(page).click();
  await flowIs(page, 'FinalStretch', 60_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C5'); // C5 has taken over from C4
  await flowIs(page, 'Podium', 90_000);
  await finalButton(page).click();
  await flowIs(page, 'Results');
  await expect.poll(async () => starts(await audioLog(page)).at(-1)).toBe('C14');
  return audioLog(page);
}

test('AC-FE-07 music: with Merry Christmas picked, C4 logs the track ID within 100 ms of GO, C5 takes over, and the other cues match Race beat', async ({ browser }) => {
  const run = async (track: string) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const log = await tc01With(page, track);
    if (track === 'merry-christmas') await evidence(page, 'audio-music-results');
    await ctx.close();
    return log;
  };
  const tune = await run('merry-christmas');
  const c4 = tune.filter((e) => e.cue === 'C4');
  expect(c4).toEqual([expect.objectContaining({ action: 'start', tune: 'merry-christmas' })]);
  expect(c4[0]!.start_at! - c4[0]!.event_at).toBeLessThanOrEqual(100);
  expect(tune.filter((e) => 'tune' in e)).toHaveLength(1); // only the C4 start carries it (A-412)
  const c5 = tune.find((e) => e.cue === 'C5' && e.action === 'start')!;
  expect(c5.seq).toBeGreaterThan(c4[0]!.seq);
  expect(tune.filter((e) => e.action === 'drop')).toEqual([]);
  expectLatency(tune);
  const beat = await run('race-beat');
  expect(beat.find((e) => e.cue === 'C4')).toMatchObject({ action: 'start', tune: 'race-beat' });
  const cues = (log: typeof tune) => log.filter((e) => SAME_CUES.has(e.cue)).map((e) => [e.cue, e.action]);
  expect(cues(tune)).toEqual(cues(beat));
});

// WI-20261221-01 AC-FE-10, Story 8.5 scenario 2 (FR-147, FR-148, FR-153): in Chrome, the picked file is the only sound.
// It starts at GO, plays on through Verification, the Podium and Results, and is cut within 200 ms at Race again or a
// confirmed stop; the cue log holds nothing but C4. Replaces audio-flow.spec.ts, music-qa.spec.ts and music-qa2.spec.ts;
// their mute and visual-twin cases (FR-74, FR-75, FR-77) are kept here.
import { expect, test, type Page } from '@playwright/test';
import { app, continueRules, evidence, flowIs, names, openApp, screen, startButton, toReady } from './app-helpers';
import { AUTOPLAY_LAUNCH, audioLoaded, audioLog, audioState, expectLatency, musicReady, reportOutputLatency, setVisibility, soundButton } from './audio-helpers';

test.use(AUTOPLAY_LAUNCH);
test.setTimeout(180_000);

const TC01_SEED = 4602;
const finalButton = (page: Page) => page.getByRole('button', { name: /^(Kết quả chung cuộc|Final results)$/ });
const music = (page: Page) => page.locator('#setup-music');

/** A-511: the seed 4602 race with `track` picked and decoded before Start. */
async function startWith(page: Page, track: string, clock = 60) {
  await openApp(page, `?seed=${TC01_SEED}`);
  await audioLoaded(page);
  if ((await music(page).inputValue()) !== track) await music(page).selectOption(track);
  await musicReady(page);
  await toReady(page, names(8), clock);
  await startButton(page).click();
}

test('AC-FE-10: with Werewolf Howl decoded, the seed 4602 race at 60 s starts C4 within 100 ms of GO, plays on through Verification, the Podium and Results, and Race again cuts it within 200 ms', async ({ page }) => {
  await startWith(page, 'werewolf-howl');
  await flowIs(page, 'Racing', 10_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  const [go] = await audioLog(page);
  expect(go).toMatchObject({ cue: 'C4', action: 'start', reason: null, tune: 'werewolf-howl' });
  expect(go!.start_at! - go!.event_at).toBeLessThanOrEqual(100);
  for (const flow of ['Verification', 'Podium'] as const) {
    await flowIs(page, flow, 90_000);
    expect((await audioState(page))!.bed, flow).toBe('C4');
    expect(await audioLog(page), flow).toHaveLength(1);
  }
  await evidence(page, 'audio-music-podium-playing');
  await finalButton(page).click();
  await flowIs(page, 'Results');
  await page.waitForTimeout(500);
  expect((await audioState(page))!.bed).toBe('C4');
  expect(await audioLog(page)).toHaveLength(1);
  await page.getByRole('button', { name: /^(Đua lại|Race again)$/ }).click();
  await flowIs(page, 'Ready');
  await expect.poll(async () => (await audioLog(page)).length).toBe(2);
  const log = await audioLog(page);
  expect(log[1]).toMatchObject({ cue: 'C4', action: 'cut' });
  expect(log[1]!.ramp_end_at! - log[1]!.event_at).toBeLessThanOrEqual(200);
  expect(log.filter((e) => e.cue !== 'C4' || e.action === 'stop')).toEqual([]);
  expect((await audioState(page))!.bed).toBeNull();
  expectLatency(log);
  await reportOutputLatency(page, test.info());
});

test('AC-FE-07 (c) in Chrome: a confirmed stop cuts the music within 200 ms and logs one C4 cut', async ({ page }) => {
  await startWith(page, 'north-pole-gp', 30);
  await flowIs(page, 'Racing', 10_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  await page.getByRole('button', { name: /^(Dừng đua|Stop race)$/ }).click();
  await page.getByRole('button', { name: /^(Dừng, không có người thắng|Stop, no winner)$/ }).click();
  await flowIs(page, 'Cancelled');
  await expect.poll(async () => (await audioLog(page)).map((e) => [e.cue, e.action])).toEqual([['C4', 'start'], ['C4', 'cut']]);
  expect((await audioState(page))!.bed).toBeNull();
  expectLatency(await audioLog(page));
});

test('AC-FE-09 (c) in Chrome: a hidden tab suspends the context; on return it runs again and the music was never stopped or restarted', async ({ page }) => {
  await startWith(page, 'north-pole-gp', 30);
  await flowIs(page, 'Racing', 10_000);
  await expect.poll(async () => (await audioState(page))!.bed).toBe('C4');
  await setVisibility(page, 'hidden');
  await expect.poll(async () => (await audioState(page))!.context_state).toBe('suspended');
  await page.waitForTimeout(1_000);
  await setVisibility(page, 'visible');
  await expect.poll(async () => (await audioState(page))!.context_state).toBe('running');
  expect((await audioState(page))!.bed).toBe('C4');
  expect((await audioLog(page)).map((e) => [e.cue, e.action])).toEqual([['C4', 'start']]);
});

test('TC-07 mute: off at −60 dB, aria-pressed false and the crossed speaker; reduced motion does not mute; a reload starts on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startWith(page, 'north-pole-gp', 30);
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
  expect((await audioState(page))!).toMatchObject({ muted: false, bed: 'C4' });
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

test('TC-10 visual twins: with sound muted every flow event shows its visual state, exactly as with sound on', async ({ browser }) => {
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

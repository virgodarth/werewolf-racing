// Start line, countdown and Đếm lại (WI-20261210-01 AC-FE-19, AC-FE-27 a; WI-03 TC-06, TC-09, TC-22).
import { expect, test, type Page } from '@playwright/test';
import { app, dealButton, evidence, flowIs, names, openApp, screen, skipWhenOffered, setLang, startButton, stateIs, toLineButton, toReady, toReveal } from './app-helpers';

const restartButton = (page: Page) => page.getByRole('button', { name: /^(Đếm lại|Restart countdown)$/ });
const arenaRoot = (page: Page) => page.getByTestId('arena-root');

/** Records each countdown digit shown, with performance.now(), and the time RACING was reached. */
const recordCountdown = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { __cd: { seen: [string, number][]; racingAt: number | null } };
    w.__cd = { seen: [], racingAt: null };
    const digit = document.querySelector('.countdown-digit') as HTMLElement;
    const box = document.querySelector('.countdown') as HTMLElement;
    const app = document.getElementById('app') as HTMLElement;
    const f = () => {
      const t = box.hidden ? '' : (digit.textContent ?? '');
      const last = w.__cd.seen[w.__cd.seen.length - 1];
      if (t && (!last || last[0] !== t)) w.__cd.seen.push([t, performance.now()]);
      if (app.dataset.state === 'RACING' && w.__cd.racingAt === null) w.__cd.racingAt = performance.now();
      if (w.__cd.racingAt === null) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
const countdownLog = (page: Page) => page.evaluate(() => (window as unknown as { __cd: { seen: [string, number][]; racingAt: number | null } }).__cd);

test('AC-FE-27 a, TC-06: paste to race in four host actions and at most 10 s of waiting', async ({ page }) => {
  await openApp(page);
  const list = names(200);
  list.splice(50, 0, '');
  list.splice(120, 0, '   ');
  list.splice(170, 0, '');
  const textarea = page.getByTestId('setup-names');
  // Action 1: paste
  const ms = await textarea.evaluate(async (t: HTMLTextAreaElement, text) => {
    const t0 = performance.now();
    t.focus();
    t.value = text;
    t.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
    const count = document.querySelector('.count') as HTMLElement;
    while (count.textContent !== '200 / 200') await new Promise((r) => requestAnimationFrame(r));
    return performance.now() - t0;
  }, list.join('\n'));
  expect(ms).toBeLessThanOrEqual(200);
  // Action 2: Deal the roles
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
  const t0 = Date.now();
  await dealButton(page).click();
  // Action 3: Ra vạch xuất phát, when it is enabled; action 4: Bắt đầu đua (Tiếp tục on the Rules card is before the paste, A-138)
  await expect(toLineButton(page)).toHaveAttribute('aria-disabled', 'false', { timeout: 5_000 });
  await toLineButton(page).click();
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  expect(Date.now() - t0).toBeLessThanOrEqual(10_000);
});

test('TC-09: the countdown counts 3, 2, 1 from the press, and a double press starts one countdown', async ({ page }) => {
  await openApp(page, '?seed=1');
  await toReady(page, names(10), 60);
  await recordCountdown(page);
  const pressedAt = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Bắt đầu đua') as HTMLButtonElement;
    const t = performance.now();
    b.click();
    b.click(); // the second press is ignored (FR-14)
    return t;
  });
  await expect(screen(page, 'arena')).toBeVisible();
  await expect(page.locator('.countdown-digit')).toHaveText('3');
  await evidence(page, 'countdown-success-vi');
  await setLang(page, 'en');
  await expect(page.locator('.countdown-digit')).toHaveText(/[123]/);
  await evidence(page, 'countdown-success-en');
  await stateIs(page, 'RACING', 10_000);
  await expect(page.locator('.countdown')).toBeHidden();
  const log = await countdownLog(page);
  expect(log.seen.map(([d]) => d)).toEqual(['3', '2', '1']);
  const [, t2] = log.seen[1]!;
  const [, t1] = log.seen[2]!;
  // "About one second apart" (TC-09), measured with performance.now in the page; windows are wide for SwiftShader (RV-QA-05).
  expect(t2 - pressedAt).toBeGreaterThan(900);
  expect(t2 - pressedAt).toBeLessThan(1_600);
  expect(t1 - t2).toBeGreaterThan(900);
  expect(t1 - t2).toBeLessThan(1_500);
  expect(log.racingAt! - pressedAt).toBeGreaterThanOrEqual(2_990);
  expect(log.racingAt! - pressedAt).toBeLessThan(4_000); // one countdown, from the first press
});

test('TC-22: reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page, '?seed=2');
  await toReady(page, names(5), 30);
  await startButton(page).click();
  await expect(page.locator('.countdown-digit')).toHaveText('3');
  const running = () => page.locator('.countdown-digit').evaluate((e) => e.getAnimations().filter((a) => a.playState === 'running').length);
  expect(await running()).toBe(0);
  await expect(page.locator('.countdown-digit')).toHaveText('2');
  expect(await running()).toBe(0);
  await skipWhenOffered(page, 60_000);
  await flowIs(page, 'Podium', 60_000);
  await expect(page.getByTestId('confetti-piece').first()).toBeAttached();
  expect(await page.locator('.confetti').evaluate((c) => c.getAnimations({ subtree: true }).length)).toBe(0);
  const canvas = page.getByTestId('victory-pose');
  await expect(canvas).toHaveAttribute('data-source', /placeholder|role/);
  // The strip is drawn (data-source set above); sample data-frame on every animation frame for 1 s of page time (RV-QA-02).
  const frames = await canvas.evaluate(
    (c) =>
      new Promise<string[]>((resolve) => {
        const seen = new Set<string>();
        const t0 = performance.now();
        const f = () => {
          seen.add(c.getAttribute('data-frame') ?? '');
          if (performance.now() - t0 >= 1_000) resolve([...seen]);
          else requestAnimationFrame(f);
        };
        f();
      }),
  );
  expect(frames).toEqual(['0']);
  await expect(app(page)).toHaveAttribute('data-state', 'WINNER_CELEBRATION');
});

test.describe('AC-FE-19: the start line and Đếm lại', () => {
  test('(a) after the flips Ra vạch xuất phát is focused; the start line shows runners, ticks at 0, the preset clock and Bắt đầu đua focused', async ({ page }) => {
    await openApp(page, '?seed=5');
    await toReveal(page, names(12), 90);
    await expect(toLineButton(page)).toBeFocused();
    await evidence(page, 'reveal-success-vi');
    await toLineButton(page).click();
    await flowIs(page, 'Ready');
    await expect(screen(page, 'arena')).toBeVisible();
    await expect(startButton(page)).toBeFocused();
    await expect(page.getByRole('button', { name: 'Cuộc đua mới' })).toBeVisible();
    await expect(page.getByTestId('find-input')).toBeVisible();
    await expect(page.getByRole('timer').first()).toHaveText('1:30');
    await expect(page.locator('.ar-board h2')).toHaveText('Vạch xuất phát');
    await expect(page.getByTestId('leaderboard-list')).toHaveJSProperty('tagName', 'UL');
    await expect(page.getByTestId('leader-pct')).toBeHidden();
    // FE5-03: the start line holds the figures until their strips are resident, and lets go while the host waits.
    await expect(arenaRoot(page)).toHaveAttribute('data-held', 'false', { timeout: 15_000 });
    await evidence(page, 'start-line-success-vi');
    await setLang(page, 'en');
    await expect(page.locator('.ar-board h2')).toHaveText('On the start line');
    await evidence(page, 'start-line-success-en');
  });

  test('(b, c) Đếm lại before race time 0 returns to the start line with the same runners, no Setup frame and no stop notice', async ({ page }) => {
    await openApp(page, '?seed=9');
    await toReady(page, names(15), 30);
    await expect(page.getByTestId('leaderboard-row')).toHaveCount(10); // the start list renders on the first arena frame
    const before = await page.getByTestId('leaderboard-row').allTextContents();
    await page.evaluate(() => {
      const w = window as unknown as { __seen: Set<string> };
      w.__seen = new Set();
      new MutationObserver(() => w.__seen.add(`${document.getElementById('app')!.dataset.state}/${document.getElementById('app')!.dataset.flow}`)).observe(document.getElementById('app')!, { attributes: true });
    });
    await startButton(page).click();
    await expect(restartButton(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Dừng đua' })).toBeVisible();
    await evidence(page, 'countdown-restart-vi');
    await restartButton(page).click();
    await flowIs(page, 'Ready');
    await expect(startButton(page)).toBeFocused();
    await expect.poll(() => page.getByTestId('leaderboard-row').allTextContents()).toEqual(before);
    const seen = await page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen]);
    expect(seen.filter((x) => /SETUP|Cancelled|Assembly/.test(x))).toEqual([]);
    await expect(screen(page, 'cancelled')).toBeHidden();
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('FR-14: a double click or Enter twice on Bắt đầu đua starts one countdown and nothing else', async ({ page }) => {
    await openApp(page, '?seed=4');
    await toReady(page, names(6), 30);
    await startButton(page).dblclick();
    await expect(restartButton(page)).toBeVisible();
    // Both presses are handled before the countdown's next digit: a second countdown, a restart or a stop dialog
    // would already show when "2" does (RVQ-01: a condition, not a fixed sleep).
    await expect(page.locator('.countdown-digit')).toHaveText('2', { timeout: 3_000 });
    await stateIs(page, 'START_COUNTDOWN');
    await expect(page.getByRole('alertdialog')).toBeHidden();
    await restartButton(page).click(); // back to the start line, then the keyboard
    await flowIs(page, 'Ready');
    await expect(startButton(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(page.locator('.countdown-digit')).toHaveText('2', { timeout: 3_000 });
    await stateIs(page, 'START_COUNTDOWN');
    await expect(page.getByRole('alertdialog')).toBeHidden();
    // RV-UX-SA-03: the withdrawn Bắt đầu đua hands focus to the race controls group, never the body; at GO to Dừng đua
    await expect(page.getByRole('group', { name: 'Chuẩn bị' })).toBeFocused();
    await stateIs(page, 'RACING', 5_000);
    await expect(page.getByRole('button', { name: 'Dừng đua' })).toBeFocused();
  });

  test('(d) at race time 0 Đếm lại is withdrawn', async ({ page }) => {
    await openApp(page, '?seed=3');
    await toReady(page, names(6), 30);
    await startButton(page).click();
    await restartButton(page).focus();
    await stateIs(page, 'RACING', 10_000);
    await expect(restartButton(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Dừng đua' })).toBeFocused();
    // FE5-03 on the app: the strips were resident on the start line, so nothing pops in at GO.
    // Three seconds of racing, read from the race clock (30 s preset), not a fixed sleep (RVQ-01).
    await expect(page.getByRole('timer').first()).toHaveText('0:27', { timeout: 10_000 });
    await expect(arenaRoot(page)).toHaveAttribute('data-pop-in', '0');
  });
});

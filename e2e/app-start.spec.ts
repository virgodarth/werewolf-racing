// Start and countdown (AC-FE-03, AC-FE-05, AC-FE-07 d): TC-06, TC-09, TC-22.
import { expect, test, type Page } from '@playwright/test';
import { app, dealButton, evidence, names, openApp, screen, setLang, startButton, stateIs, toReady } from './app-helpers';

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

test('TC-06: paste to race in three host actions', async ({ page }) => {
  await openApp(page);
  const list = names(200);
  list.splice(50, 0, '');
  list.splice(120, 0, '   ');
  list.splice(170, 0, '');
  const textarea = page.locator('#setup-names');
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
  // Action 3: Start the race, when it is enabled
  await expect(startButton(page)).toHaveAttribute('aria-disabled', 'false', { timeout: 5_000 });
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
  await toReady(page, names(5), 22);
  await startButton(page).click();
  await expect(page.locator('.countdown-digit')).toHaveText('3');
  const running = () => page.locator('.countdown-digit').evaluate((e) => e.getAnimations().filter((a) => a.playState === 'running').length);
  expect(await running()).toBe(0);
  await expect(page.locator('.countdown-digit')).toHaveText('2');
  expect(await running()).toBe(0);
  await stateIs(page, 'WINNER_CELEBRATION', 60_000);
  await expect(page.locator('.confetti .piece').first()).toBeAttached();
  expect(await page.locator('.confetti').evaluate((c) => c.getAnimations({ subtree: true }).length)).toBe(0);
  const canvas = page.locator('canvas.victory');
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

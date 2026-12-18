// AC-FE-13: handle.setStrings(strings, lang) swaps every overlay string within 200 ms, keeps focus, and changes
// nothing in the game, the camera or the find state. Driven through the harness hook __arenaTest.setLang.
import { expect, test } from '@playwright/test';
import { arenaStrings, fill } from '../src/arena/strings';

const EVIDENCE = process.env.EVIDENCE_DIR;
const NAMES = ['Thu Hà', 'Linh An', 'Linh Bảo', 'Linh Chi', 'Đức'];

test('vi to en during a find cut: strings within 200 ms, focus, camera, find and race unchanged', async ({ page }) => {
  await page.goto(`arena.html?seed=1&clock=300&lang=vi&names=${encodeURIComponent(NAMES.join('|'))}`);
  await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
  const input = page.getByTestId('find-input');
  await input.fill('Đức');
  await input.press('Enter'); // A-382 (T-FE-12, T-FE-13): one match shows its row; Enter follows
  await expect(page.getByTestId('follow-leader')).toHaveAttribute('aria-pressed', 'false');
  await input.focus();

  const state = () =>
    page.evaluate(() => ({
      focusIsInput: document.activeElement?.getAttribute('data-testid') === 'find-input',
      value: (document.querySelector('[data-testid=find-input]') as HTMLInputElement).value,
      pin: document.querySelector('[data-testid=strip-pin]')?.textContent,
      followedTag: document.querySelector('[data-testid=name-tag].followed:not([hidden]) .ar-tag-name')?.textContent,
      pressed: document.querySelector('[data-testid=follow-leader]')?.getAttribute('aria-pressed'),
      board: [...document.querySelectorAll('[data-testid=leaderboard-name]')].map((e) => e.textContent).sort(),
    }));
  const before = await state();

  // Swap and wait, in the page, for the first frame that shows English everywhere.
  const ms = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const t0 = performance.now();
        window.__arenaTest!.setLang('en');
        const check = () => {
          const root = document.querySelector('[data-testid=arena-overlay]') as HTMLElement;
          const done =
            root.lang === 'en' &&
            document.querySelector('[data-testid=arena-status]')!.textContent === 'In progress' &&
            document.querySelector('[data-testid=follow-leader]')!.textContent === 'Follow the leader' &&
            /^Following \d+$/.test(document.querySelector('[data-testid=follow-status]')!.textContent ?? ''); // the follow status speaks the pick (RV-UX-Sc-01)
          if (done) resolve(performance.now() - t0);
          else requestAnimationFrame(check);
        };
        check();
      }),
  );
  expect(ms).toBeLessThan(200);

  const text = await page.getByTestId('arena-overlay').innerText();
  // The overlay's own strings, from the table itself, so the check follows the string table version (v3, AC-FE-25).
  const keys = ['time_left', 'follow', 'find_label', 'start_line', 'finish_line'] as const;
  for (const k of keys) expect(text, k).not.toContain(arenaStrings.vi[k]);
  for (const k of [...keys, 'top10'] as const) expect(text, k).toContain(arenaStrings.en[k]);
  expect(text).toContain(fill(arenaStrings.en.participants, { n: 5 }));
  const after = await state();
  expect(after).toEqual(before);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/language-success-en-during-cut.png` });
});

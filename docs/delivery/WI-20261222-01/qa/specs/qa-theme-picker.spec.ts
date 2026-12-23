// WI-20261222-01 QA: the theme picker (TC-01, TC-Q01 to TC-Q04, TC-Q16, TC-Q18). Story 10.1, AC-FE-01, AC-FE-02.
import { expect, test } from '@playwright/test';
import { app, flowIs, langFromStartLine, names, openApp, raceToPodium, skipWhenOffered, startButton, toReady } from './app-helpers';
import { arenaRoot, newRaceToSetup, pickTheme, themeSelect } from './qa-theme-helpers';

const optionTexts = (page: import('@playwright/test').Page) => themeSelect(page).locator('option').allTextContents();
const picked = (page: import('@playwright/test').Page) => themeSelect(page).evaluate((s: HTMLSelectElement) => s.selectedOptions[0]?.textContent ?? '');

test('TC-01: Christmas is picked on a fresh load; labels follow the interface language', async ({ page }) => {
  await openApp(page);
  await expect(themeSelect(page)).toBeVisible();
  await expect(themeSelect(page)).toHaveAccessibleName(/\S/); // a <label for> names it
  expect(await optionTexts(page)).toEqual(['Thường', 'Giáng Sinh']);
  expect(await picked(page)).toBe('Giáng Sinh');
  await langFromStartLine(page, 'en');
  expect(await optionTexts(page)).toEqual(['Normal', 'Christmas']);
  expect(await picked(page)).toBe('Christmas');
});

test('TC-Q01: a reload picks Christmas again; nothing is stored or put in the URL', async ({ page }) => {
  await openApp(page);
  await pickTheme(page, 'normal');
  expect(await picked(page)).toBe('Thường');
  const stored = () => page.evaluate(() => [localStorage.length, sessionStorage.length, location.search + location.hash]);
  expect(await stored()).toEqual([0, 0, '']);
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
  expect(await picked(page)).toBe('Giáng Sinh');
  expect(await stored()).toEqual([0, 0, '']);
});

test('TC-Q02: the pick survives Race again and New race', async ({ page }) => {
  test.setTimeout(240_000);
  await openApp(page);
  await pickTheme(page, 'normal');
  await toReady(page, names(3), 30);
  await raceToPodium(page);
  await page.getByRole('button', { name: 'Đua lại', exact: true }).click();
  await flowIs(page, 'Ready', 5_000);
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'normal');
  await raceToPodium(page);
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  await flowIs(page, 'Results');
  await newRaceToSetup(page);
  expect(await picked(page)).toBe('Thường');
});

test('TC-Q03: the picker is not reachable while racing, and the pick holds after the race', async ({ page }) => {
  test.setTimeout(180_000);
  await openApp(page);
  await pickTheme(page, 'normal');
  await toReady(page, names(3), 30);
  await startButton(page).click();
  await flowIs(page, /Countdown|Racing/, 10_000);
  await expect(themeSelect(page)).toBeHidden();
  await skipWhenOffered(page);
  await flowIs(page, 'Podium', 60_000);
  await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
  await newRaceToSetup(page);
  expect(await picked(page)).toBe('Thường');
});

for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
  test(`TC-Q04: own row after the music row, nothing clipped, VI and EN at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await openApp(page);
    for (const lang of ['vi', 'en'] as const) {
      if (lang === 'en') await langFromStartLine(page, 'en');
      const order = await page.evaluate(() => {
        const m = document.querySelector('#setup-music')!;
        const t = document.querySelector('#setup-theme')!;
        return { after: !!(m.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING), below: t.getBoundingClientRect().top >= m.getBoundingClientRect().bottom };
      });
      expect(order).toEqual({ after: true, below: true });
      const bad = await page.evaluate(() => {
        const out: string[] = [];
        for (const e of document.querySelectorAll<HTMLElement>('[data-screen=setup] *')) {
          if (!e.offsetParent) continue;
          const own = [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');
          if (!own || e instanceof HTMLTextAreaElement || e instanceof HTMLInputElement) continue;
          const cs = getComputedStyle(e);
          if (cs.textOverflow === 'ellipsis') out.push(`ellipsis ${e.className}`);
          if (/(auto|scroll)/.test(cs.overflowX + cs.overflowY)) continue;
          if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) out.push(`overflow ${e.tagName}.${e.className} "${e.textContent?.slice(0, 40)}"`);
        }
        return out;
      });
      expect(bad, lang).toEqual([]);
    }
  });
}

test('TC-Q16: the app has no theme URL parameter', async ({ page }) => {
  await openApp(page, '?theme=normal');
  expect(await picked(page)).toBe('Giáng Sinh');
  await toReady(page, names(3), 30);
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'christmas');
});

test('TC-Q18: Tab from the music select lands on the picker, which has an accessible name', async ({ page }) => {
  // Arrow keys are not asserted: macOS Chrome opens a native select's popup on ArrowDown (see setup.ts's music select).
  await openApp(page);
  await page.locator('#setup-music').focus();
  await page.keyboard.press('Tab');
  await expect(themeSelect(page)).toBeFocused();
  await expect(themeSelect(page)).toHaveAccessibleName(/\S/);
});

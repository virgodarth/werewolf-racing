import { test, expect } from '@playwright/test';
import { openApp, names, fillSetup, toReady, stateIs, app, startButton, dealButton, LONG_NAME } from '../../../../../e2e/app-helpers';
// DRAFT (QA part 1). Hooks marked [assumed] are not in the Brief (Gap G1). Selectors by role/label first.
import { setLang } from '../../../../../e2e/app-helpers';
for (const vp of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
  test(`TC-27, TC-Q10 VI/EN switch, no clipping, no "official" at ${vp.width}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await openApp(page);
    for (const lang of ['en', 'vi'] as const) {
      await setLang(page, lang);
      const clipped = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('button,h1,h2,p,label,li')]
        .filter((e) => !e.closest('[data-testid=name-tag]') && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)).map((e) => e.textContent));
      expect(clipped).toEqual([]);
      const bad = await page.evaluate(() => document.body.innerText.split('\n').filter((l) => /chính thức|official/i.test(l) && !/không chính thức|unofficial/i.test(l)));
      expect(bad).toEqual([]);
    }
  });
}

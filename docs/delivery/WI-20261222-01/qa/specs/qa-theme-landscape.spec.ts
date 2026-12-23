// WI-20261222-01 QA: the landscape in the app (TC-04 app part, TC-05). Stories 10.4 to 10.6, AC-FE-03 f, AC-FE-07, AC-FE-10.
// Captures are of the canvas box with every other element hidden (FAQ Q-09). The Normal hash check (TC-03) is FE's
// e2e/theme-landscape.spec.ts -g normal and is not duplicated here.
import { expect, test } from '@playwright/test';
import { names, openApp, toReady } from './app-helpers';
import { arenaRoot, canvasShot, newRaceToSetup, pickTheme, stripsReady } from './qa-theme-helpers';

test.use({ viewport: { width: 1920, height: 1080 } });

test('TC-04: the app draws Christmas by default and Normal after a pick; the two start lines differ', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' }); // still snow, so the hash compares scenery, not flakes
  await openApp(page, '?seed=7');
  await stripsReady(page, 'christmas');
  await toReady(page, names(40), 60);
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'christmas');
  const christmas = await canvasShot(page);
  await newRaceToSetup(page);
  await pickTheme(page, 'normal');
  await toReady(page, names(40), 60);
  await expect(arenaRoot(page)).toHaveAttribute('data-scene-theme', 'normal');
  const normal = await canvasShot(page);
  expect(christmas.colours).toBeGreaterThanOrEqual(8);
  expect(normal.colours).toBeGreaterThanOrEqual(8);
  expect(christmas.hash).not.toBe(normal.hash);
});

for (const reduced of [false, true]) {
  test(`TC-05: Christmas at the start line, two captures 1 s apart ${reduced ? 'are equal under reduced motion' : 'differ (snow falls)'}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await openApp(page, '?seed=7');
    await stripsReady(page, 'christmas'); // a strip landing between the captures is load, not motion (Part 2 triage)
    await toReady(page, names(40), 60); // flow Ready: every runner on the start line, camera still
    const a = await canvasShot(page);
    await page.waitForTimeout(1_000); // AC-FE-10 names the 1 s interval; wall-clock phase is what is under test
    const b = await canvasShot(page);
    expect(a.colours).toBeGreaterThanOrEqual(8);
    expect(b.colours).toBeGreaterThanOrEqual(8);
    if (reduced) expect(b.hash).toBe(a.hash);
    else expect(b.hash).not.toBe(a.hash);
  });
}

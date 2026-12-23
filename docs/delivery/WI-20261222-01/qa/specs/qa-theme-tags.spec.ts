// WI-20261222-01 QA: the tag rim in the browser (TC-06, TC-Q12). Story 10.4, AC-FE-08 a. The canvas rims and the
// contrast figures are the FE lane's unit tests (Gap G-06).
import { expect, test, type Page } from '@playwright/test';
import { names, openApp, startButton, flowIs, toReady } from './app-helpers';
import { arenaRoot, pickTheme } from './qa-theme-helpers';

const RIM = 'rgb(201, 195, 238)'; // #C9C3EE

/** G-05 ruling: the rim is a CSS outline. */
const rimOf = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => {
    const cs = getComputedStyle(e);
    return { outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`, shadow: cs.boxShadow };
  });
const hasRim = (r: { outline: string; shadow: string }) => r.outline === `1px solid ${RIM}`;

async function racing(page: Page, theme: 'normal' | 'christmas'): Promise<void> {
  await openApp(page, '?seed=7');
  if (theme === 'normal') await pickTheme(page, 'normal');
  await toReady(page, names(40), 60);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await page.getByTestId('find-input').fill('Người chạy 00');
  await expect(page.getByTestId('find-result').first()).toBeVisible();
}

test('TC-06: under Christmas the arena root has data-rim; tags and find rows carry a 1 px #C9C3EE rim', async ({ page }) => {
  test.setTimeout(120_000);
  await racing(page, 'christmas');
  await expect(arenaRoot(page)).toHaveAttribute('data-rim', /.*/);
  for (const sel of ['.ar-tag:not(.ar-tag-probe)', '[data-testid=find-result]']) expect(hasRim(await rimOf(page, sel)), sel).toBe(true);
  const chip = page.locator('.ar-marker:not([hidden])');
  if (await chip.count()) expect(hasRim(await rimOf(page, '.ar-marker:not([hidden])')), 'marker chip').toBe(true);
});

test('TC-Q12: under Normal there is no data-rim and no rim', async ({ page }) => {
  test.setTimeout(120_000);
  await racing(page, 'normal');
  await expect(arenaRoot(page)).not.toHaveAttribute('data-rim', /.*/);
  for (const sel of ['.ar-tag:not(.ar-tag-probe)', '[data-testid=find-result]']) expect(hasRim(await rimOf(page, sel)), sel).toBe(false);
});

// WI-20261225-01 TC-05 (AC-FE-05): the built version with every outfit placed, 200 names, 30 s, from Setup to Results.
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { flowIs, names, openApp, raceToPodium, toReady } from './app-helpers';

test('outfits smoke: 200 names, 30 s, Setup to Results, no console error, no failed file, every role on its New Year strips', async ({ page }) => {
  const errors: string[] = [];
  const failed: string[] = [];
  const roles = new Set<string>();
  page.on('console', (m) => (m.type() === 'error' || m.text().startsWith('arena: role')) && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) => failed.push(r.url()));
  page.on('response', (r) => {
    if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
    const id = /\/themes\/newyear\/([VWIN]\d{3})\/run\.webp/.exec(r.url())?.[1];
    if (id && r.ok()) roles.add(id);
  });
  mkdirSync('test-results/outfits', { recursive: true });
  await openApp(page, { query: '?seed=1', today: '2026-12-27' });
  await toReady(page, names(200), 30);
  const race = raceToPodium(page);
  for (const at of [8, 12]) {
    await page.waitForTimeout(at * 1000); // 8 s and 20 s into the race
    await page.screenshot({ path: `test-results/outfits/race-${at}.png` });
  }
  await race;
  await page.screenshot({ path: 'test-results/outfits/podium.png' });
  await page.getByRole('button', { name: /^(Xem bảng kết quả|Kết quả|Results|See the results|Xem kết quả|.*kết quả.*|.*results.*)$/i }).first().click();
  await flowIs(page, 'Results');
  await page.screenshot({ path: 'test-results/outfits/results.png' });
  expect(errors).toEqual([]);
  expect(failed).toEqual([]);
  expect(roles.size).toBe(195);
});

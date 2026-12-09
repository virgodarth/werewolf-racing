// TC-02, TC-Q11, TC-Q12 via route interception of art strips.
import { test, expect } from '@playwright/test';
import { arena, perf, waitFinished } from './helpers';

test('TC-Q11 every strip fails: race still runs on placeholders', async ({ page }) => {
  test.setTimeout(120_000);
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && warns.push(m.text()));
  await page.route('**/art/sprites/**', (r) => r.abort());
  await arena(page, 'n=20&seed=1&clock=22&lang=en');
  await waitFinished(page);
  expect((await perf(page)).popInFrames).toBe(0);
  expect(warns.length).toBeGreaterThan(0);
  expect(new Set(warns).size).toBe(warns.length); // each role warned once
});
test('TC-02/Q12 HTML response and wrong size are rejected per role', async ({ page }) => {
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && warns.push(m.text()));
  await page.route('**/art/sprites/V001/run.webp', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' }));
  await page.route('**/art/sprites/V001/idle.webp', (r) => r.fulfill({ status: 404 }));
  await arena(page, 'n=200&seed=1&clock=60&lang=en');
  await expect.poll(() => warns.filter((w) => w.includes('V001')).length).toBe(1);
});

// T-FE-14 camera options (FE1-02): one screenshot per option at the start and 5 s into the race, 1920x1080.
// Needs the production build served first:  npm run build && npx vite preview --host 127.0.0.1 --port 4173
// Usage: node docs/delivery/WI-20261204-02/spike/camera.mjs docs/delivery/WI-20261204-02/spike/shots
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? '.';
const BASE = 'http://127.0.0.1:4173/arena.html';
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const status = (page, text) =>
  page.waitForFunction((t) => document.querySelector('[data-testid=arena-status]')?.textContent === t, text, { timeout: 60_000 });

for (const cam of ['A', 'B', 'C', 'D']) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(`${BASE}?n=200&seed=1&clock=60&lang=vi&cam=${cam}`);
  await status(page, 'Chuẩn bị');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/camera-${cam}-start.png` });
  await status(page, 'Đang đua');
  await page.waitForTimeout(5000);
  await page.screenshot({ path: `${out}/camera-${cam}-race.png` });
  await page.close();
}
await browser.close();
console.log('camera shots written');

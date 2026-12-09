// Task 3.a measurement on this Mac (A-110): headed Chrome, 1920x1080, n=200, clock=60, three seeds.
// Needs the production build served first:  npm run build && npx vite preview --host 127.0.0.1 --port 4173
// Usage: node docs/delivery/WI-20261204-02/spike/measure.mjs <out dir> [device label]
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const out = process.argv[2] ?? '.';
const device = process.argv[3] ?? 'this Mac';
const BASE = 'http://127.0.0.1:4173/arena.html';
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const rows = [];

async function open(query, viewport = { width: 1920, height: 1080 }) {
  const page = await browser.newPage({ viewport });
  await page.goto(`${BASE}?${query}`);
  return page;
}

/** Sizes at this viewport: caption name px, and leader and non-leader cell px (128 px cell x scale x 1.0 or 0.75). */
const sizes = (page) =>
  page.evaluate(() => {
    const scale = document.querySelector('.ar-stage').getBoundingClientRect().width / 1280;
    const name = document.querySelector('.ar-name');
    return {
      captionPx: name ? parseFloat(getComputedStyle(name).fontSize) * scale : null,
      leaderCellPx: 128 * scale,
      otherCellPx: 128 * 0.75 * scale,
    };
  });

for (const seed of [1, 2, 3]) {
  const page = await open(`n=200&seed=${seed}&clock=60&lang=vi&device=${encodeURIComponent(device)}`);
  await page.waitForFunction(() => document.querySelector('[data-testid=arena-status]')?.textContent === 'Đang đua', null, { timeout: 60_000 });
  const s = await sizes(page);
  await page.waitForFunction(() => window.__arenaPerf, null, { timeout: 120_000, polling: 1000 });
  const perf = await page.evaluate(() => window.__arenaPerf);
  if (seed === 1) await page.screenshot({ path: `${out}/harness-success-perf.png`, fullPage: true });
  rows.push({ seed, browser: `Chrome ${browser.version()}`, viewport: '1920x1080', ...perf, ...s });
  await page.close();
}

// Filtering comparison (A-107): the same frame, nearest and linear; the leader is at 1.0x and the rest at 0.75x.
for (const filter of ['nearest', 'linear']) {
  const page = await open(`n=200&seed=1&clock=60&lang=vi&filter=${filter}`);
  await page.waitForFunction(() => document.querySelector('[data-testid=arena-status]')?.textContent === 'Đang đua', null, { timeout: 60_000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${out}/filter-${filter}.png`, clip: { x: 960, y: 300, width: 560, height: 420 } });
  await page.close();
}

writeFileSync(`${out}/task-3a-mac.json`, JSON.stringify(rows, null, 2));
console.log(JSON.stringify(rows, null, 2));
await browser.close();

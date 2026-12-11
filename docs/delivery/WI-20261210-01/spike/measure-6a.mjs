// Task 6.a measurement (AC-FE-14, A-200, A-205): headed Chrome at 1920x1080, 200 runners, the 60 s and 300 s presets,
// three seeds each, with the leader followed and with `find=5` (the runner ranked 5th at 2 s after GO, held all race).
// Needs the production build served first:  pnpm build && pnpm exec vite preview --host 127.0.0.1 --port 4180
// Usage: node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <out dir> [port] [clocks, e.g. 60,300]
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const out = process.argv[2] ?? '.';
const port = process.argv[3] ?? '4180';
const clocks = (process.argv[4] ?? '60,300').split(',').map(Number);
const BASE = `http://127.0.0.1:${port}/arena.html`;
// An occluded headed window stops requestAnimationFrame; these flags keep it running (attempt 3 stalled without them).
const browser = await chromium.launch({
  channel: 'chrome',
  headless: false,
  args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'],
});
const rows = [];

for (const clock of clocks) {
  for (const mode of ['leader', 'find5']) {
    for (const seed of [1, 2, 3]) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const query = `n=200&seed=${seed}&clock=${clock}&lang=vi${mode === 'find5' ? '&find=5' : ''}`;
      const t0 = Date.now();
      await page.goto(`${BASE}?${query}`);
      let shot = false;
      let perf = null;
      while (!perf) {
        await page.waitForTimeout(500);
        perf = await page.evaluate(() => window.__arenaPerf ?? null);
        if (!shot && seed === 1 && Date.now() - t0 > 3000 + clock * 500) {
          await page.screenshot({ path: `${out}/task6a-${clock}s-${mode}-racing.png` });
          shot = true;
        }
      }
      const sizes = await page.evaluate(() => {
        const scale = document.querySelector('[data-testid=arena-stage]').getBoundingClientRect().width / 1280;
        const tag = document.querySelector('[data-testid=name-tag]');
        return { tagPx: tag ? parseFloat(getComputedStyle(tag).fontSize) * scale : null, cellPx: 128 * 0.5 * scale, followedCellPx: 128 * scale };
      });
      const row = { clock, mode, seed, query, wallSeconds: (Date.now() - t0) / 1000, ...sizes, ...perf };
      rows.push(row);
      console.log(JSON.stringify(row));
      writeFileSync(`${out}/task-6a-mac.json`, JSON.stringify(rows, null, 2));
      await page.close();
    }
  }
}
await browser.close();

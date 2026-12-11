// Task 6.a measurement (AC-FE-14, A-200, A-205): headed Chrome at 1920x1080, 200 runners, the 60 s and 300 s presets,
// three seeds each, with the leader followed and with `find=5` (the runner ranked 5th at 2 s after GO, held all race).
// Needs the production build served first:  pnpm build && pnpm exec vite preview --host 127.0.0.1 --port 4180
// Usage: node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <out dir> [port] [clocks, e.g. 60,300] [headless 0|1] [modes, e.g. leader,find5] [seeds, e.g. 1,2,3]
// FE3-01: one browser per race, a per-race timeout of clock + 120 s, and a log line every 10 s with the arena's frame
// counters and document.visibilityState, so a stopped rAF can be told from a stuck race. Run it under caffeinate -dimsu.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const out = process.argv[2] ?? '.';
const port = process.argv[3] ?? '4180';
const clocks = (process.argv[4] ?? '60,300').split(',').map(Number);
const headless = process.argv[5] === '1';
const modes = (process.argv[6] ?? 'leader,find5').split(',');
const seeds = (process.argv[7] ?? '1,2,3').split(',').map(Number);
const BASE = `http://127.0.0.1:${port}/arena.html`;
const launch = () =>
  chromium.launch({
    channel: 'chrome',
    headless,
    args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'],
  });
const rows = [];

for (const clock of clocks) {
  for (const mode of modes) {
    for (const seed of seeds) {
      const browser = await launch();
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const query = `n=200&seed=${seed}&clock=${clock}&lang=vi${mode === 'find5' ? '&find=5' : ''}`;
      const t0 = Date.now();
      await page.goto(`${BASE}?${query}`);
      let shot = false;
      let perf = null;
      let lastLog = Date.now();
      let timedOut = false;
      while (!perf) {
        await page.waitForTimeout(500);
        perf = await page.evaluate(() => window.__arenaPerf ?? null);
        if (Date.now() - lastLog >= 10_000) {
          lastLog = Date.now();
          const t = await page.evaluate(() => ({ vis: document.visibilityState, ...(window.__arenaTest?.trace?.() ?? {}) }));
          console.error(JSON.stringify({ at: (Date.now() - t0) / 1000, query, vis: t.vis, ticks: t.ticks, draws: t.draws, finishedAt: t.finishedAt }));
        }
        if (Date.now() - t0 > (clock + 120) * 1000) {
          timedOut = true;
          break;
        }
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
      const row = { clock, mode, seed, query, headless, timedOut, wallSeconds: (Date.now() - t0) / 1000, ...sizes, ...perf };
      rows.push(row);
      console.log(JSON.stringify(row));
      writeFileSync(`${out}/task-6a-mac.json`, JSON.stringify(rows, null, 2));
      await browser.close();
    }
  }
}

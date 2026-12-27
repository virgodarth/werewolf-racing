// Renders ny-board-v2.html (design revision 2) to ../shots/v2-*.png and prints the measured figures:
// tag-band share passing 3:1 on the stand-in (NFR-134), banner size, Deal's bottom. Usage (repo root): node <this file>
import { chromium } from '@playwright/test';
const dir = new URL('../', import.meta.url);
const b = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
const jobs = [];
for (const l of ['en', 'vi']) jobs.push([`v2-race-s1-${l}`, `v=race&scene=s1&lang=${l}`], [`v2-race-finish-dusk-${l}`, `v=race&scene=finish&lang=${l}`], [`v2-ui-states-${l}`, `v=ui&lang=${l}`], [`v2-setup-${l}`, `v=setup&lang=${l}`], [`v2-setup-errors-${l}`, `v=setup&lang=${l}&err=both`]);
jobs.push(['v2-race-finish-still-en', 'v=race&scene=finish&rm=1'], ['v2-layers', 'v=layers'], ['v2-celebrate', 'v=celebrate'], ['v2-setup-scenery-en', 'v=setup&err=2']);
for (const [name, q] of jobs) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(new URL(`ny-board-v2.html?${q}`, dir).href);
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => errs.push('not ready'));
  await p.waitForTimeout(150);
  await p.screenshot({ path: new URL(`shots/${name}.png`, dir).pathname });
  console.log(name, JSON.stringify(await p.evaluate(() => ({ ...document.body.dataset }))), errs.join(' | '));
  await p.close();
}
await b.close();

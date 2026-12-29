// Renders ny-board-v21.html (design revision 2.1, lowered horizon) to ../shots/v21-*.png and prints what it measured:
// tag-band share on the stand-in, the panel, banner and Top 10 boxes, Deal's bottom. Usage (repo root): node <this file>
import { chromium } from '@playwright/test';
const dir = new URL('../', import.meta.url);
const b = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
const jobs = [];
for (const l of ['en', 'vi']) jobs.push([`v21-race-s1-${l}`, `v=race&scene=s1&lang=${l}`], [`v21-race-finish-dusk-${l}`, `v=race&scene=finish&lang=${l}`], [`v21-ui-states-${l}`, `v=ui&lang=${l}`]);
jobs.push(['v21-race-finish-still-en', 'v=race&scene=finish&rm=1']);
for (const [name, q] of jobs) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(new URL(`ny-board-v21.html?${q}`, dir).href);
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => errs.push('not ready'));
  await p.waitForTimeout(150);
  await p.screenshot({ path: new URL(`shots/${name}.png`, dir).pathname });
  console.log(name, JSON.stringify(await p.evaluate(() => ({ ...document.body.dataset }))), errs.join(' | '));
  await p.close();
}
await b.close();

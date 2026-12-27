// Renders ny-board.html to ../shots: per direction the race view (finish, S5), the course placement (S1 to S5), the cast
// silhouettes and Setup (EN, and VI with the CR-02 notice); the chosen direction A also under reduced motion and its notice states.
// Prints where the Deal button ends (must stay inside the 1280 x 720 stage). Usage (repo root): node <this file>
import { chromium } from '@playwright/test';
const dir = new URL('../', import.meta.url);
const b = await chromium.launch({ channel: 'chrome' });
const jobs = [];
for (const d of ['A', 'B', 'C']) {
  jobs.push([`${d}-race-en`, `d=${d}&v=race`], [`${d}-course-en`, `d=${d}&v=course`], [`${d}-cast`, `d=${d}&v=cast`], [`${d}-setup-en`, `d=${d}&v=setup`], [`${d}-setup-error-vi`, `d=${d}&v=setup&lang=vi&err=1`]);
}
jobs.push(['A-race-vi', 'd=A&v=race&lang=vi'], ['A-race-still-en', 'd=A&v=race&rm=1'], ['A-setup-vi', 'd=A&v=setup&lang=vi'], ['A-setup-error-en', 'd=A&v=setup&err=1'], ['A-setup-retrying-en', 'd=A&v=setup&err=retry']);
for (const [name, q] of jobs) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(new URL(`ny-board.html?${q}`, dir).href);
  await p.waitForFunction(() => document.body.dataset.ready === '1');
  await p.waitForTimeout(150);
  await p.screenshot({ path: new URL(`shots/${name}.png`, dir).pathname });
  const deal = await p.evaluate(() => document.body.dataset.dealBottom);
  console.log(name, deal ? `deal bottom ${deal}` : '');
  await p.close();
}
await b.close();

// Renders arena-board.html (finish, banner, still; EN and VI) to ../shots and prints the greeting chip widths.
import { chromium } from '@playwright/test';
const dir = new URL('../', import.meta.url);
const b = await chromium.launch({ channel: 'chrome' });
for (const v of ['finish', 'banner', 'still']) for (const lang of ['en', 'vi']) {
  if (v === 'still' && lang === 'vi') continue;
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(new URL(`arena-board.html?v=${v}&lang=${lang}`, dir).href);
  await p.waitForFunction(() => document.body.dataset.ready === '1');
  await p.waitForTimeout(200);
  await p.screenshot({ path: new URL(`shots/arena-${v}-${lang}.png`, dir).pathname });
  console.log(v, lang, await p.evaluate(() => document.body.dataset.chipW));
  await p.close();
}
await b.close();

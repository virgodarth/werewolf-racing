// Contact sheets: direction-<x>-sheet.png from sheet.html.
import { chromium } from '@playwright/test';
const dir = new URL('../', import.meta.url);
const b = await chromium.launch();
for (const d of ['a', 'b', 'c']) {
  const p = await b.newPage({ viewport: { width: 2104, height: 800 } });
  await p.goto(new URL(`sheet.html?dir=${d}`, dir).href);
  await p.waitForLoadState('load'); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: new URL(`direction-${d}-sheet.png`, dir).pathname, fullPage: true });
  await p.close();
}
await b.close();

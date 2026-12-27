// Renders board-stand.html to PNG. Run from the repo root: node docs/.../tools/render-board.mjs
import { chromium } from '@playwright/test';import { fileURLToPath } from 'node:url';
const T = fileURLToPath(new URL('..', import.meta.url));
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
for (const [q, o] of [['', 'board-stand'], ['?o=1', 'shots/stand-1'], ['?o=2', 'shots/stand-2'], ['?o=3', 'shots/stand-3']]) {
  const p = await b.newPage({ viewport: { width: q ? 2016 : 3328, height: 1000 } });
  await p.goto(`file://${T}board-stand.html${q}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: `${T}${o}.png`, fullPage: true }); await p.close();
}
await b.close();

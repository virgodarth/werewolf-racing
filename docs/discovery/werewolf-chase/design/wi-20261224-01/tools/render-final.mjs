// Renders board-final.html to PNG. Run from the repo root: node docs/.../tools/render-board.mjs
import { chromium } from '@playwright/test';import { fileURLToPath } from 'node:url';
const T = fileURLToPath(new URL('..', import.meta.url));
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
for (const [q, o] of [['', 'board-final']]) {
  const p = await b.newPage({ viewport: { width: 3944, height: 1000 } });
  await p.goto(`file://${T}board-final.html${q}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: `${T}${o}.png`, fullPage: true }); await p.close();
}
await b.close();

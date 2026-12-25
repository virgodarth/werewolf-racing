// Captures the shipped Christmas arena (8f6256a, dev server) as the base the arena-layout boards are drawn over.
import { chromium } from '@playwright/test';
const D = 'docs/discovery/werewolf-chase/design/wi-20261223-01/shots/';
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
await p.goto('http://localhost:5173/arena.html?n=40&seed=7&clock=60&lang=en&hold=1&theme=christmas');
await p.getByTestId('harness-status').filter({ hasText: /^Racing/ }).waitFor({ timeout: 60000 });
for (const [name, c] of [['s1', 0.1], ['banner25', 0.25], ['finish', 0.985]]) {
  await p.evaluate((v) => window.__arenaTest.viewAt(v), c);
  await p.waitForTimeout(400);
  await p.screenshot({ path: D + `base-arena-${name}.png` });
}
await b.close();

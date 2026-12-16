// TC-17 (a). Draft. AC-FE-18. Only with PERF=1, headed Chrome with GPU, 1920x1080, reference Mac.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { toRace } from './_audio-helpers';
import { startButton, flowIs, names } from '../../../../../e2e/app-helpers';

test.skip(!process.env.PERF, 'PERF=1 only: device-dependent');
test.use({ viewport: { width: 1920, height: 1080 }, launchOptions: { headless: false, args: [] } }); // replaces the SwiftShader flags (A-366)
const SEEDS = [11, 22, 33]; // placeholders; FE fixes them
const rows: string[] = [];

for (const seed of SEEDS)
  test(`TC-17: 200 runners, 60 s, sound on, seed ${seed}`, async ({ page }) => {
    await page.addInitScript(() => { const t: number[] = []; (window as any).__frames = t; const f = (n: number) => { t.push(n); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await toRace(page, seed, 200, 60);
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    await page.evaluate(() => ((window as any).__frames.length = 0));
    await flowIs(page, /Verification|Podium/, 90_000);
    const d = await page.evaluate(() => { const t = (window as any).__frames as number[]; return t.slice(1).map((x, i) => x - t[i]); });
    const s = [...d].sort((a, b) => a - b); const med = 1000 / s[Math.floor(s.length / 2)]; const low = 1000 / s[Math.floor(s.length * 0.99)];
    rows.push(`| ${seed} | ${med.toFixed(1)} | ${low.toFixed(1)} |`);
    expect(med).toBeGreaterThanOrEqual(55); expect(low).toBeGreaterThanOrEqual(45);
  });

test.afterAll(() => {
  const pass = rows.length === SEEDS.length && rows.every((r) => { const [, , m, l] = r.split('|').map((x) => parseFloat(x)); return m >= 55 && l >= 45; });
  mkdirSync('docs/delivery/WI-20261204-05/spike', { recursive: true });
  writeFileSync('docs/delivery/WI-20261204-05/spike/frame-rate-sound.md', `# Frame rate with sound\n\n| seed | median fps | 1% low |\n|---|---|---|\n${rows.join('\n')}\n\nNFR-01: ${pass ? 'PASS' : 'FAIL'}\n`);
});

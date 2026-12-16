// TC-09 (budget), TC-Q18, TC-Q19. Draft. AC-FE-06 b, c.
import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const DIST = 'dist';
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
type M = Record<string, { file: string; imports?: string[]; isEntry?: boolean; isDynamicEntry?: boolean }>;

test('TC-Q18: no audio files in dist', () => {
  expect(walk(DIST).filter((f) => /\.(mp3|ogg|wav|m4a|aac|flac|opus|webm)$/i.test(f))).toEqual([]);
});

test('TC-09: audio payload <= 30 KB gzip', () => {
  const m: M = JSON.parse(readFileSync(join(DIST, '.vite/manifest.json'), 'utf8'));
  const reach = (k: string, seen = new Set<string>()): Set<string> => { if (seen.has(k)) return seen; seen.add(k); for (const i of m[k]?.imports ?? []) reach(i, seen); return seen; };
  const entry = Object.keys(m).find((k) => k === 'src/app/audio/index.ts' && m[k].isDynamicEntry)!;
  expect(entry, 'dynamic entry in manifest').toBeTruthy();
  const staticIdx = Object.keys(m).find((k) => k === 'index.html')!;
  const own = reach(entry); const initial = reach(staticIdx);
  const files = [...own].filter((k) => !initial.has(k) || k === entry).map((k) => m[k].file);
  const kb = files.reduce((s, f) => s + gzipSync(readFileSync(join(DIST, f))).length, 0) / 1024;
  test.info().annotations.push({ type: 'audio-gzip-kb', description: kb.toFixed(1) });
  expect(kb).toBeLessThanOrEqual(30);
});

test('TC-Q19: audio chunk is not requested as part of the initial static graph', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.goto('./');
  await expect(page.locator('#app')).toHaveAttribute('data-roster', 'ok');
  expect(await page.evaluate(() => [...document.querySelectorAll('script[src],link[rel=modulepreload]')].map((e) => (e as any).src ?? (e as any).href).filter((u) => /audio/.test(u)))).toEqual([]);
});

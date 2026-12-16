// AC-FE-06 b, c, TC-09, NFR-25, A-308, A-369: no audio files in dist/, and the audio payload (the dynamic entry plus
// every chunk reachable through its imports, less what index.html's own static imports already reach) is ≤ 30 KB gzipped.
// Node-side: reads dist/.vite/manifest.json from the build the web server made, never a guessed file name.
import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

type Chunk = { file: string; isEntry?: boolean; isDynamicEntry?: boolean; imports?: string[]; dynamicImports?: string[] };
const DIST = join(process.cwd(), 'dist');
const AUDIO_ENTRY = 'src/app/audio/index.ts';

const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

/** Every manifest key reachable from `key` through static imports. */
function reach(m: Record<string, Chunk>, key: string, seen = new Set<string>()): Set<string> {
  if (seen.has(key)) return seen;
  seen.add(key);
  for (const k of m[key]?.imports ?? []) reach(m, k, seen);
  return seen;
}

test('TC-09 budget: dist/ holds no audio file', () => {
  const audio = walk(DIST).filter((f) => /\.(mp3|ogg|wav|m4a|aac|flac|opus|webm)$/i.test(f));
  expect(audio).toEqual([]);
});

// WI-20261216-01 AC-FE-08 (NFR-54, DRV-03): 3,645 B at 267ef30 plus 8 KB for the five tunes.
const BUDGET = 11_837;

test('TC-09 budget: the audio payload is a dynamic entry of at most 11,837 B gzipped, with no engine runtime', () => {
  const m = JSON.parse(readFileSync(join(DIST, '.vite', 'manifest.json'), 'utf8')) as Record<string, Chunk>;
  expect(m[AUDIO_ENTRY], 'the audio module is in the manifest').toBeDefined();
  expect(m[AUDIO_ENTRY]!.isDynamicEntry).toBe(true);
  expect(m['index.html']!.dynamicImports ?? []).toContain(AUDIO_ENTRY);
  const app = reach(m, 'index.html');
  // The tunes' chunk is also reached statically by the app (options.ts validates against TRACKS), so it would drop
  // out of the difference; it is the audio module's own, so it is counted (WI-20261216-01).
  const payload = [...reach(m, AUDIO_ENTRY)].filter((k) => !app.has(k) || /^_tunes-/.test(k));
  expect(payload.some((k) => /^_tunes-/.test(k)), 'the tunes chunk is counted').toBe(true);
  const sizes = payload.map((k) => ({ key: k, file: m[k]!.file, gzip: gzipSync(readFileSync(join(DIST, m[k]!.file))).length }));
  const total = sizes.reduce((s, x) => s + x.gzip, 0);
  console.log(`AUDIO PAYLOAD ${total} B gzipped: ${JSON.stringify(sizes)}`);
  test.info().annotations.push({ type: 'audio-payload-gzip-bytes', description: String(total) });
  expect(total).toBeLessThanOrEqual(BUDGET);
  for (const x of sizes) expect(readFileSync(join(DIST, m[x.key]!.file), 'utf8')).not.toMatch(/skipToResults|confirmSetup/); // A-369: engine types only
});

// AC-FE-06 b, c, TC-09, NFR-25, A-308, A-369: the .mp3 files of dist/music/ are the listed tracks, and the audio payload (the dynamic entry plus
// every chunk reachable through its imports, less what index.html's own static imports already reach) is ≤ 30 KB gzipped.
// Node-side: reads dist/.vite/manifest.json from the build the web server made, never a guessed file name.
import { expect, test } from '@playwright/test';
import { accessSync, constants, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { audioLoaded } from './audio-helpers';
import { flowIs, names, openApp, startButton, toReady } from './app-helpers';
import { gzipSync } from 'node:zlib';
import { listMusic, RESERVED } from '../src/build/music-files';

type Chunk = { file: string; isEntry?: boolean; isDynamicEntry?: boolean; imports?: string[]; dynamicImports?: string[] };
const DIST = join(process.cwd(), process.env.BUDGET_DIST ?? 'dist'); // BUDGET_DIST: a run built to its own outDir
const AUDIO_ENTRY = 'src/app/audio/index.ts';

/** Every manifest key reachable from `key` through static imports. */
function reach(m: Record<string, Chunk>, key: string, seen = new Set<string>()): Set<string> {
  if (seen.has(key)) return seen;
  seen.add(key);
  for (const k of m[key]?.imports ?? []) reach(m, k, seen);
  return seen;
}

const AUDIO_FILE = /\.(mp3|ogg|wav|m4a|aac|flac|opus|webm)$/i;

// WI-20261220-01 AC-FE-06 b (FR-141, FR-142, A-490): the .mp3 files directly in dist/music/ are exactly the listed
// tracks' ship names, all ASCII, each at most 4 MiB and readable. Subfolders and other types are copied, not checked (A-477).
test('TC-09 budget: dist/music/ holds exactly the listed tracks\' ship names, ASCII, each ≤ 4 MiB and readable', () => {
  const src = join(process.cwd(), 'public/music');
  const listed = listMusic(readdirSync(src, { withFileTypes: true }).map((d) => ({ name: d.name, isFile: d.isFile(), bytes: d.isFile() ? statSync(join(src, d.name)).size : 0 })), RESERVED);
  expect(listed.errors).toEqual([]);
  const ships = listed.tracks.map((t) => decodeURIComponent(t.file.slice('music/'.length)));
  const shipped = readdirSync(join(DIST, 'music'), { withFileTypes: true }).filter((d) => d.isFile() && /\.mp3$/i.test(d.name)).map((d) => d.name);
  expect(shipped.sort()).toEqual([...ships].sort());
  for (const f of shipped) {
    const st = statSync(join(DIST, 'music', f));
    console.log(`MUSIC FILE ${f} ${st.size} B, mode ${(st.mode & 0o777).toString(8)}`);
    expect(f, f).toMatch(/^[ -~]+$/);
    expect(st.size, f).toBeLessThanOrEqual(4 * 1024 * 1024);
    expect(() => accessSync(join(DIST, 'music', f), constants.R_OK)).not.toThrow(); // Q-17
  }
});

// WI-20261221-01 AC-FE-12 b (NFR-65): the audio payload is no larger than at WI-20261220-01's merge, counted the same way,
// from the one docs/delivery/WI-20261221-01/merge-base-js-*.json (T-FE-01).
const BASE_DIR = join(process.cwd(), 'docs/delivery/WI-20261221-01');

test('TC-09 budget: the audio code is a dynamic entry no larger gzipped than the recorded base, music files excluded, with no engine runtime', () => {
  const recorded = readdirSync(BASE_DIR).filter((f) => /^merge-base-js-.*\.json$/.test(f));
  expect(recorded, `${BASE_DIR}: exactly one recorded base`).toHaveLength(1);
  const { ref, audioPayloadGzipBytes: budget } = JSON.parse(readFileSync(join(BASE_DIR, recorded[0]!), 'utf8')) as { ref: string; audioPayloadGzipBytes: number };
  const m = JSON.parse(readFileSync(join(DIST, '.vite', 'manifest.json'), 'utf8')) as Record<string, Chunk>;
  expect(m[AUDIO_ENTRY], 'the audio module is in the manifest').toBeDefined();
  expect(m[AUDIO_ENTRY]!.isDynamicEntry).toBe(true);
  expect(m['index.html']!.dynamicImports ?? []).toContain(AUDIO_ENTRY);
  const app = reach(m, 'index.html');
  // The tunes' chunk is also reached statically by the app (options.ts validates against TRACKS), so it would drop
  // out of the difference; it is the audio module's own, so it is counted (WI-20261216-01).
  const payload = [...reach(m, AUDIO_ENTRY)].filter((k) => !app.has(k) || /^_tunes-/.test(k));
  expect(payload.some((k) => /^_tunes-/.test(k)), 'the tunes chunk is counted').toBe(true);
  expect(payload.filter((k) => AUDIO_FILE.test(m[k]!.file))).toEqual([]); // .mp3 is never counted as code
  const sizes = payload.map((k) => ({ key: k, file: m[k]!.file, gzip: gzipSync(readFileSync(join(DIST, m[k]!.file))).length }));
  const total = sizes.reduce((s, x) => s + x.gzip, 0);
  console.log(`AUDIO PAYLOAD ${total} B gzipped against ${budget} B at ${ref}: ${JSON.stringify(sizes)}`);
  test.info().annotations.push({ type: 'audio-payload-gzip-bytes', description: String(total) });
  expect(total).toBeLessThanOrEqual(budget);
  for (const x of sizes) expect(readFileSync(join(DIST, m[x.key]!.file), 'utf8')).not.toMatch(/skipToResults|confirmSetup/); // A-369: engine types only
});

// WI-20261221-01 AC-FE-04 c (FR-149, NFR-66): from page load to GO, exactly one request to music/: a plain GET of the
// first track's file, the default, with no query and no body.
test('TC-09 budget music: from page load to GO, exactly one request to music/, a plain GET of the first track\'s file', async ({ page }) => {
  const src = join(process.cwd(), 'public/music');
  const [first] = listMusic(readdirSync(src, { withFileTypes: true }).map((d) => ({ name: d.name, isFile: d.isFile(), bytes: 0 })), RESERVED).tracks;
  const seen: { url: string; method: string; body: string | null }[] = [];
  page.on('request', (r) => /\/music\//.test(r.url()) && seen.push({ url: r.url(), method: r.method(), body: r.postData() }));
  await openApp(page, '?seed=21');
  await audioLoaded(page);
  await toReady(page, names(3), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 10_000);
  expect(seen).toEqual([{ url: new URL(first!.file, page.url()).href, method: 'GET', body: null }]);
});

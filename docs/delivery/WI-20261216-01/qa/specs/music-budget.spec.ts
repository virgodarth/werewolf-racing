// WI-20261216-01 QA draft: TC-08, TC-Q32. Same measure as e2e/audio-budget.spec.ts (FE edits the bound there); this asserts the 11,837 B figure independently.
import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

type Chunk = { file: string; imports?: string[] };
const DIST = join(process.cwd(), 'dist');
const BASELINE = 3_645; // 267ef30, delta §2
const reach = (m: Record<string, Chunk>, k: string, s = new Set<string>()): Set<string> => { if (!s.has(k)) { s.add(k); for (const i of m[k]?.imports ?? []) reach(m, i, s); } return s; };
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

test('music TC-08 audio payload <= 11,837 B gzipped and no audio file in dist/', () => {
  expect(walk(DIST).filter((f) => /\.(mp3|ogg|wav|m4a|aac|flac|opus|webm)$/i.test(f))).toEqual([]);
  const m = JSON.parse(readFileSync(join(DIST, '.vite', 'manifest.json'), 'utf8')) as Record<string, Chunk>;
  const app = reach(m, 'index.html');
  const total = [...reach(m, 'src/app/audio/index.ts')].filter((k) => !app.has(k)).reduce((s, k) => s + gzipSync(readFileSync(join(DIST, m[k]!.file))).length, 0);
  console.log(`AUDIO PAYLOAD ${total} B (baseline ${BASELINE}, growth ${total - BASELINE})`);
  expect(total).toBeLessThanOrEqual(11_837);
  expect(total - BASELINE).toBeLessThanOrEqual(8 * 1024);
});

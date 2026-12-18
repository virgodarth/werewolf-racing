// TC-Q39, TC-15 (build part). AC-FE-15 b. Runs after `pnpm build`.
import { expect, test } from '@playwright/test';
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

test('package files and public/ unchanged against main', () => {
  expect(execSync('git diff --name-only main -- package.json pnpm-lock.yaml public', { encoding: 'utf8' }).trim()).toBe('');
});
test('added gzipped JS <= 40 KB vs recorded merge-base figure', () => {
  const gz = readdirSync('dist/assets').filter((f) => f.endsWith('.js')).reduce((s, f) => s + gzipSync(readFileSync(`dist/assets/${f}`)).length, 0);
  const base = Number(readFileSync('docs/delivery/WI-20261211-01/spike/base-gzip-bytes.txt', 'utf8')); // recorded by FE in the 7.a report (A-388); path assumed
  expect(gz - base).toBeLessThanOrEqual(40 * 1024);
});

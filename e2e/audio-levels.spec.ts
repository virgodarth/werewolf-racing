// WI-20261221-01 AC-FE-11 (NFR-67 render part, NFR-50, NFR-58, FR-140): every file track of public/music/ rendered alone
// in audio.html at its stored gain with prepareFile's 10 ms end fades. Each has a master peak ≤ −1 dBFS and no click at
// the loop seam; its bed RMS is reported, and North Pole GP keeps NFR-50's window of −24 to −18 dBFS. No synthesised cue,
// busiest mix or duck is rendered (FR-148).
import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { evidence } from './app-helpers';

type FileLevels = { gainDb: number; samples: number; rmsDb: number; masterPeakDb: number; seamStep: number; maxStep: number; raw: Record<string, unknown> };
type Levels = { files: Record<string, FileLevels> } & Record<string, unknown>;

test('music files AC-FE-11 (NFR-67): each file alone at −8 dB: master peak ≤ −1 dBFS, no click at the seam, bed RMS reported; North Pole GP −24 to −18 dBFS', async ({ page }) => {
  const t0 = Date.now();
  await page.goto('audio.html');
  await expect(page.getByTestId('audio-status')).toHaveText('Rendered', { timeout: 110_000 });
  const l = (await page.evaluate(() => (window as unknown as { __audioLevels: unknown }).__audioLevels)) as Levels;
  const renderMs = Date.now() - t0;
  expect(Object.keys(l)).toEqual(['files']); // nothing but the file tracks is rendered
  const report = Object.fromEntries(Object.entries(l.files).map(([id, f]) => [id, { gainDb: f.gainDb, rmsDb: f.rmsDb, masterPeakDb: f.masterPeakDb, seamStep: f.seamStep, maxStep: f.maxStep, raw: f.raw }]));
  console.log(`MUSIC FILES ${JSON.stringify(report)} rendered in ${renderMs} ms`);
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/music-files.measure.json', JSON.stringify({ renderMs, files: report }, null, 2));
  expect(Object.keys(l.files).length).toBeGreaterThan(0);
  for (const [id, f] of Object.entries(l.files)) {
    expect(f.gainDb, id).toBe(-8);
    expect(Number.isFinite(f.rmsDb), `${id} bed RMS reported`).toBe(true);
    expect(f.masterPeakDb, `${id} alone`).toBeLessThanOrEqual(-1);
    expect(f.seamStep, `${id} seam`).toBeLessThanOrEqual(f.maxStep);
  }
  const npg = l.files['north-pole-gp'];
  if (npg) {
    expect(npg.rmsDb).toBeGreaterThanOrEqual(-24);
    expect(npg.rmsDb).toBeLessThanOrEqual(-18);
  }
  await evidence(page, 'audio-levels-success');
});

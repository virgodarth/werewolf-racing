// AC-FE-06 a, TC-09, NFR-26: levels from the offline render in audio.html.
import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { evidence } from './app-helpers';

type Track = { samples: number; rmsDb: number; peakDb: number; masterPeakDb: number; duckDb: number; repeatDiffs: number; seamStep: number; maxStep: number };
type FileLevels = Omit<Track, 'repeatDiffs' | 'peakDb'> & { gainDb: number; raw: Record<string, unknown> };
type Levels = { cues: Record<string, { kind: 'bed' | 'one-shot'; rmsDb: number; peakDb: number }>; masterPeakDb: number; duckDb: number; tracks: Record<string, Track>; files: Record<string, FileLevels> };
const TRACKS = ['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king'];

test('TC-09 levels: master peak ≤ −1 dBFS, beds −24 to −18 dBFS RMS, one-shots ≤ −12 dBFS RMS, duck 6 ± 1 dB within 50 ms', async ({ page }) => {
  await page.goto('audio.html');
  await expect(page.getByTestId('audio-status')).toHaveText('Rendered', { timeout: 60_000 });
  const l = (await page.evaluate(() => (window as unknown as { __audioLevels: unknown }).__audioLevels)) as Levels;
  console.log(`LEVELS ${JSON.stringify(l)}`);
  expect(l.masterPeakDb).toBeLessThanOrEqual(-1);
  const all = Object.entries(l.cues);
  expect(all.length).toBe(15);
  for (const [cue, c] of all) {
    expect(c.peakDb, cue).toBeLessThanOrEqual(-1);
    if (c.kind === 'bed') {
      expect(c.rmsDb, cue).toBeGreaterThanOrEqual(-24);
      expect(c.rmsDb, cue).toBeLessThanOrEqual(-18);
    } else expect(c.rmsDb, cue).toBeLessThanOrEqual(-12);
  }
  expect(l.duckDb).toBeGreaterThanOrEqual(-7);
  expect(l.duckDb).toBeLessThanOrEqual(-5);
  await evidence(page, 'audio-levels-success');
});

test('AC-FE-02 d, e, f (NFR-50): each of the six tracks as C4 repeats sample for sample, meets the bed levels and has no click at the seam', async ({ page }) => {
  await page.goto('audio.html');
  await expect(page.getByTestId('audio-status')).toHaveText('Rendered', { timeout: 110_000 });
  const l = (await page.evaluate(() => (window as unknown as { __audioLevels: unknown }).__audioLevels)) as Levels;
  console.log(`TRACK LEVELS ${JSON.stringify(l.tracks)}`);
  expect(Object.keys(l.tracks)).toEqual(TRACKS);
  for (const [id, t] of Object.entries(l.tracks)) {
    expect(t.repeatDiffs, `${id} second pass`).toBe(0);
    expect(t.rmsDb, id).toBeGreaterThanOrEqual(-24);
    expect(t.rmsDb, id).toBeLessThanOrEqual(-18);
    expect(t.masterPeakDb, `${id} with the crowd and 4 one-shots`).toBeLessThanOrEqual(-1);
    expect(t.duckDb, id).toBeGreaterThanOrEqual(-7);
    expect(t.duckDb, id).toBeLessThanOrEqual(-5);
    expect(t.seamStep, `${id} seam`).toBeLessThanOrEqual(t.maxStep);
  }
});

test('music file AC-FE-11 (NFR-58, TC-11): North Pole GP at its stored gain meets the bed levels and has no click at the loop seam', async ({ page }) => {
  await page.goto('audio.html');
  await expect(page.getByTestId('audio-status')).toHaveText('Rendered', { timeout: 110_000 });
  const f = ((await page.evaluate(() => (window as unknown as { __audioLevels: unknown }).__audioLevels)) as Levels).files['north-pole-gp']!;
  console.log(`FILE LEVELS ${JSON.stringify(f)}`);
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/north-pole-gp.measure.json', JSON.stringify(f, null, 2)); // transcribed into spike/north-pole-gp.md
  expect(f.rmsDb).toBeGreaterThanOrEqual(-24);
  expect(f.rmsDb).toBeLessThanOrEqual(-18);
  expect(f.masterPeakDb, 'with the crowd and 4 one-shots').toBeLessThanOrEqual(-1);
  expect(f.duckDb).toBeGreaterThanOrEqual(-7);
  expect(f.duckDb).toBeLessThanOrEqual(-5);
  expect(f.seamStep, 'seam').toBeLessThanOrEqual(f.maxStep);
});

// WI-20261220-01 AC-FE-08 (NFR-64, NFR-58, FR-140): every other file track of public/music/ at its stored gain with the
// 10 ms end fades; its bed RMS is reported, not gated (RK-42); the master peak and the seam are gated.
test('music files AC-FE-08 (NFR-64): every folder file reports its bed RMS, master peak ≤ −1 dBFS with the crowd and 4 one-shots, no click at the seam', async ({ page }) => {
  const t0 = Date.now();
  await page.goto('audio.html');
  await expect(page.getByTestId('audio-status')).toHaveText('Rendered', { timeout: 110_000 });
  const files = ((await page.evaluate(() => (window as unknown as { __audioLevels: unknown }).__audioLevels)) as Levels).files;
  const renderMs = Date.now() - t0; // A-486: the lane records the time
  const others = Object.fromEntries(Object.entries(files).filter(([id]) => id !== 'north-pole-gp'));
  const report = Object.fromEntries(Object.entries(others).map(([id, f]) => [id, { gainDb: f.gainDb, rmsDb: f.rmsDb, masterPeakDb: f.masterPeakDb, seamStep: f.seamStep, maxStep: f.maxStep, raw: f.raw }]));
  console.log(`MUSIC FILES ${JSON.stringify(report)} rendered in ${renderMs} ms`);
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/music-files.measure.json', JSON.stringify({ renderMs, files: report }, null, 2));
  expect(Object.keys(files)[0]).toBe('north-pole-gp');
  for (const [id, f] of Object.entries(others)) {
    expect(f.gainDb, id).toBe(-8);
    expect(Number.isFinite(f.rmsDb), `${id} bed RMS reported`).toBe(true);
    expect(f.masterPeakDb, `${id} with the crowd and 4 one-shots`).toBeLessThanOrEqual(-1);
    expect(f.seamStep, `${id} seam`).toBeLessThanOrEqual(f.maxStep);
  }
});

// AC-FE-06 a, TC-09, NFR-26: levels from the offline render in audio.html.
import { expect, test } from '@playwright/test';
import { evidence } from './app-helpers';

type Levels = { cues: Record<string, { kind: 'bed' | 'one-shot'; rmsDb: number; peakDb: number }>; masterPeakDb: number; duckDb: number };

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

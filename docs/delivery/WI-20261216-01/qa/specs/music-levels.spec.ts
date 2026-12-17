// WI-20261216-01 QA skeleton: TC-02. FE owns e2e/audio-levels.spec.ts and the harness fields; names below are PLACEHOLDERS (Gap G7)
// and are aligned to FE's harness once merged. Until then TC-02 is executed as FE's spec only.
import { expect, test } from '@playwright/test';

const IDS = ['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king'];
test.skip(true, 'skeleton: harness result shape unknown until G2 (Gap G7)');

test('music TC-02 every one of the six tracks is rendered and meets the levels, duck and seam', async ({ page }) => {
  await page.goto('./audio.html');
  const r = await page.evaluate(() => (window as unknown as { __levels?: Record<string, { repeatEqual: boolean; bedRmsDb: number; peakDb: number; duckDb: number; seamStep: number; maxStep: number }> }).__levels);
  expect(Object.keys(r!)).toEqual(expect.arrayContaining(IDS));
  for (const id of IDS) {
    const t = r![id]!;
    expect(t.repeatEqual, id).toBe(true);
    expect(t.bedRmsDb, id).toBeGreaterThanOrEqual(-24);
    expect(t.bedRmsDb, id).toBeLessThanOrEqual(-18);
    expect(t.peakDb, id).toBeLessThanOrEqual(-1);
    expect(Math.abs(t.duckDb - 6), id).toBeLessThanOrEqual(1);
    expect(t.seamStep, id).toBeLessThanOrEqual(t.maxStep);
  }
});

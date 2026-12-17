// WI-20261211-01 scenery (AC-FE-04 a, AC-FE-05, AC-FE-06). The "7a" cases are Task 7.a's: S2, the S2-to-S3 blend, S3,
// the halfway bridge and its chip, and the egret and sampan, drawn by course position. The camera is put on a course
// share with the harness's viewAt hook (TC-05) while the race is held on the start line (hold=1). EVIDENCE=<dir>
// saves one screenshot per state shown.
import { expect, test, type Page } from '@playwright/test';
import { waitFrames } from './helpers';

type Plan = { from: number; to: number; w: number; label: number; landmarks: string[]; still: boolean };
const plan = (page: Page) => page.evaluate(() => (window.__arenaTest!.trace() as { journey: Plan | null }).journey);
const shot = async (page: Page, name: string) => {
  if (process.env.EVIDENCE) await page.screenshot({ path: `${process.env.EVIDENCE}/${name}.png` });
};

async function open(page: Page, lang: 'vi' | 'en' = 'vi', reduced = false): Promise<void> {
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.goto(`arena.html?n=40&seed=7&clock=60&lang=${lang}&hold=1`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}
async function viewAt(page: Page, center: number): Promise<Plan> {
  await page.evaluate((c) => window.__arenaTest!.viewAt(c), center);
  await waitFrames(page, 3);
  return (await plan(page)) as Plan;
}

for (const lang of ['vi', 'en'] as const) {
  test(`7a: S2 at 30%, the S2-to-S3 blend at 40%, S3 at 45% and the bridge at 50%, by course position (${lang})`, async ({ page }) => {
    await open(page, lang);
    const s2 = await viewAt(page, 0.3);
    expect([s2.from, s2.to, s2.w, s2.label]).toEqual([1, 1, 0, 1]);
    await shot(page, `scenery-s2-${lang}`);
    const blend = await viewAt(page, 0.4);
    expect([blend.from, blend.to, blend.label]).toEqual([1, 2, 1]);
    expect(blend.w).toBeCloseTo(0.5, 6);
    await shot(page, `scenery-blend-s2-s3-${lang}`);
    const s3 = await viewAt(page, 0.45);
    expect([s3.from, s3.to, s3.label]).toEqual([2, 2, 2]);
    await shot(page, `scenery-s3-${lang}`);
    const bridge = await viewAt(page, 0.5);
    expect(bridge.landmarks).toEqual(['bridge']);
    const chip = page.getByTestId('landmark-chip');
    await expect(chip).toBeVisible();
    await expect(chip).toHaveText('50%');
    await expect(chip).toHaveAttribute('aria-label', lang === 'vi' ? 'Nửa đường 50%' : 'Halfway 50%');
    // the bridge chip replaces the built 50% chip: one chip reads "50%"
    await expect(page.locator('.ar-marker:not([hidden])', { hasText: /^50%$/ })).toHaveCount(1);
    await shot(page, `scenery-s3-bridge-${lang}`);
    await viewAt(page, 0.3);
    await expect(chip).toHaveCount(0);
  });
}

test('7a: the egret and the sampan move on wall-clock phase, and hold their still poses under reduced motion', async ({ page }) => {
  // the strip layer above the fence, at the 1280x720 stage's 1:1 scale: SKY_END 133.3 to TRACK_TOP 261.3 (design O1, AC-FE-18 b)
  const strip = { x: 0, y: 134, width: 1280, height: 127 };
  for (const [center, name] of [[0.3, 'egret'], [0.45, 'sampan']] as const) {
    await open(page, 'vi', false);
    await viewAt(page, center);
    const a = await page.screenshot({ clip: strip });
    await page.waitForTimeout(700); // wall-clock phase moves; the camera is held, so only the details change
    await waitFrames(page, 2);
    const b = await page.screenshot({ clip: strip });
    expect(a.equals(b), `${name} moves`).toBe(false);

    await open(page, 'vi', true);
    const still = await viewAt(page, center);
    expect(still.still).toBe(true);
    const c = await page.screenshot({ clip: strip });
    await page.waitForTimeout(700);
    await waitFrames(page, 2);
    const d = await page.screenshot({ clip: strip });
    expect(c.equals(d), `${name} is still under reduced motion`).toBe(true);
    await shot(page, `scenery-reduced-${name}`);
  }
});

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
  // WI-20261223-03 Q-16: the view checks run at 180 s, where k = 1 keeps the 4% blends and the version 5 span they
  // encode; at 60 s the blend is 12% wide (k = 3), so S3 at 45% would sit inside it
  await page.goto(`arena.html?n=40&seed=7&clock=180&lang=${lang}&hold=1`);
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

// ---------- T-FE-06 to T-FE-08 (after Virgo's go, 2026-12-17): S1, S4, S5, the arches, their details, confetti ----------

const RUN_SURFACE = ['#C98B5A', '#B87C4D', '#9C6A42', '#E8C39A', '#FFFFFF', '#241B5E'];
/** Pixels of the running surface (track top to track end) that are not the built road, lines, dither or finish cells. */
async function foreignOnTrack(page: Page): Promise<number> {
  await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' });
  await waitFrames(page, 2);
  // TRACK_TOP 261.3 to TRACK_END on the 1280x720 stage (design O1); no runners are drawn on the held start line with n=1 off view
  const png = await page.screenshot({ clip: { x: 0, y: 263, width: 1280, height: 300 } });
  const rgb = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = new OffscreenCanvas(img.width, img.height);
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    return Array.from(g.getImageData(0, 0, img.width, img.height).data);
  }, png.toString('base64'));
  const base = RUN_SURFACE.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const mix = (a: number[], b: number[], w: number) => a.map((v, i) => v * w + (b[i] as number) * (1 - w));
  // the dark strip between the fence and the first lane (Virgo's track, 2ec79931): the plate at 24% over roadDark
  const strip = mix(base[5] as number[], base[1] as number[], 0.24);
  const allowed = [...base, strip, ...[...base.slice(0, 3), strip].map((r) => mix(base[3] as number[], r, 0.7))];
  let bad = 0;
  for (let i = 0; i < rgb.length; i += 4) {
    const p = [rgb[i]!, rgb[i + 1]!, rgb[i + 2]!];
    if (!allowed.some((a) => a.every((v, k) => Math.abs(v - (p[k] as number)) <= 10))) bad++;
  }
  await page.addStyleTag({ content: '.arena-overlay { visibility: visible !important; }' });
  return bad;
}

for (const lang of ['vi', 'en'] as const) {
  test(`s1 arch: S1 on the start line with the starting arch and its chip; the S1-to-S2 blend at 20% (${lang})`, async ({ page }) => {
    await open(page, lang);
    const s1 = await viewAt(page, 0.02);
    expect([s1.from, s1.to, s1.label]).toEqual([0, 0, 0]);
    expect(s1.landmarks).toContain('start');
    const chip = page.getByTestId('arch-chip-start');
    await expect(chip).toBeVisible();
    await expect(chip).toHaveText(lang === 'vi' ? 'XUẤT PHÁT' : 'START');
    await shot(page, `scenery-s1-start-arch-${lang}`);
    const blend = await viewAt(page, 0.2);
    expect([blend.from, blend.to]).toEqual([0, 1]);
    expect(blend.w).toBeCloseTo(0.5, 6);
    await expect(chip).toBeHidden();
    await shot(page, `scenery-blend-s1-s2-${lang}`);
  });

  test(`s4 s5 arch: S4 with its bamboo frame, S5 with lanterns, the S3-S4 and S4-S5 blends, the finish arch chip (${lang})`, async ({ page }) => {
    await open(page, lang);
    for (const [center, from, to] of [[0.6, 2, 3], [0.7, 3, 3], [0.8, 3, 4], [0.9, 4, 4]] as const) {
      const p = await viewAt(page, center);
      expect([p.from, p.to], String(center)).toEqual([from, to]);
      await shot(page, `scenery-${center === 0.7 ? 's4' : center === 0.9 ? 's5' : `blend-${from + 1}-${to + 1}`}-${lang}`);
    }
    const fin = await viewAt(page, 0.99);
    expect(fin.landmarks).toContain('finish');
    const chip = page.getByTestId('arch-chip-finish');
    await expect(chip).toBeVisible();
    await expect(chip).toHaveText(lang === 'vi' ? 'ĐÍCH' : 'FINISH');
    await shot(page, `scenery-s5-finish-arch-${lang}`);
  });
}

test('arch c: nothing new on the running surface: below the fence line only the built road, lines, dither and finish cells', async ({ page }) => {
  await page.goto('arena.html?n=1&seed=7&clock=60&lang=vi&hold=1');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  for (const center of [0.1, 0.3, 0.5, 0.7, 0.9, 0.99]) {
    await viewAt(page, center);
    expect(await foreignOnTrack(page), `at ${center}`).toBe(0);
  }
});

test('arch d: a landmark chip under a panel (the ranked list) is not shown', async ({ page }) => {
  await open(page, 'vi');
  // walk the finish arch across the view: wherever its chip meets the list, the chip hides
  let sawHidden = false;
  for (let c = 0.9; c <= 1.0; c += 0.004) {
    await viewAt(page, c);
    const r = await page.evaluate(() => {
      const chip = document.querySelector<HTMLElement>('[data-testid=arch-chip-finish]')!;
      const board = document.querySelector<HTMLElement>('.ar-board')!.getBoundingClientRect();
      chip.hidden = false; // measure where it would stand
      const b = chip.getBoundingClientRect();
      return { overlaps: b.width > 0 && b.left < board.right && board.left < b.right && b.top < board.bottom && board.top < b.bottom };
    });
    await waitFrames(page, 2);
    const visible = await page.getByTestId('arch-chip-finish').isVisible();
    if (r.overlaps) {
      expect(visible, `at ${c.toFixed(3)}`).toBe(false);
      sawHidden = true;
    }
  }
  expect(sawHidden).toBe(true);
});

test('confetti: plays at the finish arch from the first frame whose winner crossed; none before', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('arena.html?n=12&seed=5&clock=30&lang=vi');
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
  const r = await page.evaluate(
    () =>
      new Promise<{ before: boolean; firstWin: number; firstConfetti: number }>((resolve) => {
        let before = false;
        let frame = 0;
        let firstWin = -1;
        const f = () => {
          frame++;
          const race = window.__arenaTest!.race();
          const tr = window.__arenaTest!.trace() as { confetti: boolean };
          const won = race.crossedAtMs.some((c) => c !== null);
          if (!won && tr.confetti) before = true;
          if (won && firstWin < 0) firstWin = frame;
          if (tr.confetti) return resolve({ before, firstWin, firstConfetti: frame });
          if (frame > 60 * 60) return resolve({ before, firstWin, firstConfetti: -1 });
          requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }),
  );
  expect(r.before).toBe(false);
  expect(r.firstConfetti).toBeGreaterThan(0);
  expect(r.firstConfetti - r.firstWin).toBeLessThanOrEqual(2); // the frame of the winner's snapshot, or the next
  await shot(page, 'scenery-confetti-finish');
  // until Verification
  await page.evaluate(() => {
    window.__arenaTest!.setFlow('Verification');
    window.__arenaTest!.showStill([1]);
  });
  await waitFrames(page, 3);
  expect((await page.evaluate(() => window.__arenaTest!.trace() as { confetti: boolean })).confetti).toBe(false);
});

test('confetti reduced: under reduced motion no confetti, the S4 leaves and the wolf drawn still, S1 villagers and the S5 crowd still', async ({ page }) => {
  test.setTimeout(120_000);
  const strip = { x: 0, y: 48, width: 1280, height: 213 }; // sky and strip, above the track top
  for (const center of [0.1, 0.7, 0.9]) {
    await open(page, 'vi', true);
    const p = await viewAt(page, center);
    expect(p.still).toBe(true);
    const a = await page.screenshot({ clip: strip });
    await page.waitForTimeout(900);
    await waitFrames(page, 2);
    const b = await page.screenshot({ clip: strip });
    expect(a.equals(b), `still at ${center}`).toBe(true);
    if (center === 0.7) await shot(page, 'scenery-reduced-s4');
  }
  // a race to its finish under reduced motion: no confetti frame
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('arena.html?n=12&seed=5&clock=30&lang=vi');
  await expect(page.getByTestId('event-log')).toContainText('finish', { timeout: 60_000 });
  await waitFrames(page, 10);
  expect((await page.evaluate(() => window.__arenaTest!.trace() as { confetti: boolean })).confetti).toBe(false);
});

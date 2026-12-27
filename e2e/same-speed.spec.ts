// WI-20261223-03: the same on-screen speed at every clock, in the browser (harness, 1920x1080).
// tighten (AC-FE-05, TC-02, FR-250): at 30 s the FinalStretch zoom waits for the leader at 85% of the course.
// tags (AC-FE-10, NFR-45, NFR-46): race-layout.spec.ts's tag and follow checks at 30 s and 60 s, seeds 1 to 3.
// overlap (AC-FE-10, NFR-19, reported; OVERLAP=1 only): race-layout.spec.ts's runs at 30 s and 60 s, written to perf/overlap.md beside
//   the merge base's 60 s figures (overlap-60.json).
// harness-rate (AC-FE-12, SPEED=1 only): the scroll rate in the browser at 30 s and 600 s against R(200).
// gate (AC-FE-13; GATE=1 only): the look gate pack in git-ignored art/work/speed-gate/.
import { expect, test, type Page } from '@playwright/test';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { evidence, flowIs, langFromStartLine, names, openApp, presetRadio, screen, startButton, toReady } from './app-helpers';
import { waitFrames } from './helpers';

const D = join(process.cwd(), 'docs/delivery/WI-20261223-03');
type Perf = Record<string, number>;
const perfOf = async (page: Page): Promise<Perf> => {
  await expect.poll(() => page.evaluate(() => (window as unknown as { __arenaPerf?: unknown }).__arenaPerf), { timeout: 150_000 }).toBeTruthy();
  return (await page.evaluate(() => (window as unknown as { __arenaPerf: Perf }).__arenaPerf))!;
};
/** The NFR-19 overlap fields race-layout.spec.ts prints, with the NFR-45 and NFR-46 ones. */
const FIELDS = ['over20Share', 'over50OtherFrames', 'leaderFollowed50Share', 'tagCollisionFrames', 'keyTagMissingFrames', 'followedXShare', 'longestPanMs', 'drawnMean', 'racingFrames'];
const line = (p: Perf) => FIELDS.map((f) => `${f} ${p[f]}`).join(' ');

interface Sample {
  t: number;
  span: number;
  k: number;
  leaderPos: number;
  followed: number | null;
  followedPos: number;
  state: string;
}

/**
 * Samples the arena trace every animation frame until the leader has been at or past `until` for `afterMs`; sets the
 * FinalStretch flow once the leader passes `stretchAt` (FAQ Q-09).
 */
async function sample(page: Page, opts: { stretchAt: number | null; until: number; afterMs: number }): Promise<Sample[]> {
  return page.evaluate(
    ({ stretchAt, until, afterMs }) =>
      new Promise<Sample[]>((done) => {
        const api = window.__arenaTest!;
        const out: Sample[] = [];
        let stretched = false;
        let reachedAt: number | null = null;
        const frame = (t: number) => {
          const tr = api.trace() as { view: { span: number }; k: number; leaderPos: number; followed: number | null };
          const r = api.race();
          out.push({ t, span: tr.view.span, k: tr.k, leaderPos: tr.leaderPos, followed: tr.followed, followedPos: tr.followed === null ? 0 : (r.positions[tr.followed] ?? 0), state: r.state });
          if (stretchAt !== null && !stretched && tr.leaderPos >= stretchAt) {
            api.setFlow('FinalStretch');
            stretched = true;
          }
          if (reachedAt === null && tr.leaderPos >= until) reachedAt = t;
          if ((reachedAt !== null && t - reachedAt >= afterMs) || r.state === 'FINISHED' || out.length > 60 * 120) done(out);
          else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }),
    opts,
  );
}

test.describe('same speed (WI-20261223-03)', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test('tighten: at 30 s the span holds MIN × 6 until the leader reaches 85%, then tightens within 0.2 s (AC-FE-05, TC-02)', async ({ page }) => {
    test.setTimeout(120_000);
    let picked: { seed: number; samples: Sample[]; at85: Sample } | null = null;
    // the found runner must be at least 0.02 of the course behind the leader at that moment, else another seed
    for (const seed of [1, 2, 3, 4, 5]) {
      await page.goto(`arena.html?n=200&seed=${seed}&clock=30&lang=en&find=40`);
      await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
      const samples = await sample(page, { stretchAt: 0.6, until: 0.85, afterMs: 400 });
      const at85 = samples.find((s) => s.leaderPos >= 0.85)!;
      expect(at85, `seed ${seed}: the leader reached 85%`).toBeDefined();
      console.log(`AC-FE-05 tighten seed ${seed}: k ${at85.k} followed ${at85.followed} gap ${(at85.leaderPos - at85.followedPos).toFixed(4)}`);
      if (at85.leaderPos - at85.followedPos >= 0.02) {
        picked = { seed, samples, at85 };
        break;
      }
    }
    expect(picked, 'a seed with the found runner 0.02 behind the leader').not.toBeNull();
    const { seed, samples, at85 } = picked!;
    expect(at85.k).toBe(6);
    const racing = samples.filter((s) => s.state === 'RACING');
    const before = racing.filter((s) => s.leaderPos < 0.85);
    expect(before.length).toBeGreaterThan(60);
    expect(before.some((s) => s.leaderPos >= 0.6), 'FinalStretch was set with the leader at 60%').toBe(true);
    const minBefore = Math.min(...before.map((s) => s.span));
    const tightAt = samples.find((s) => s.t >= at85.t && s.span < 0.2995);
    console.log(`AC-FE-05 tighten seed ${seed}: min span before 85% ${minBefore.toFixed(5)}; below 0.2995 after ${tightAt ? (tightAt.t - at85.t).toFixed(0) : 'never'} ms`);
    expect(minBefore).toBeGreaterThanOrEqual(0.3 - 0.0005);
    expect(tightAt, 'the span tightens after the leader reaches 85%').toBeDefined();
    expect(tightAt!.t - at85.t).toBeLessThanOrEqual(200);
  });
});

test.describe('readability at short clocks (WI-20261223-03 AC-FE-10)', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  for (const clock of [30, 60]) {
    for (const mode of ['', '&find=5']) {
      for (const seed of [1, 2, 3]) {
        test(`tags: NFR-45 and NFR-46 at ${clock} s, 200 runners, seed ${seed}${mode || ' (leader followed)'}`, async ({ page }) => {
          test.setTimeout(180_000);
          await page.goto(`arena.html?n=200&seed=${seed}&clock=${clock}&lang=vi${mode}`);
          await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
          const p = await perfOf(page);
          console.log(`AC-FE-10 tags clock ${clock} seed ${seed}${mode}: ${line(p)} visibleTagsMax ${p.visibleTagsMax}`);
          expect(p.racingFrames).toBeGreaterThan(0);
          // NFR-45: no overlapping visible tags; the leader's and the followed runner's tags in every RACING frame; ≤ 50 tags
          expect(p.tagCollisionFrames).toBe(0);
          expect(p.keyTagMissingFrames).toBe(0);
          expect(p.visibleTagsMax).toBeLessThanOrEqual(50);
          // NFR-46: the followed runner within 5 points of its place (65% for the leader of a spread race, else 40%) in ≥ 95% of frames; a pan within 400 ms
          expect(p.followedXShare).toBeGreaterThanOrEqual(0.95);
          expect(p.longestPanMs).toBeLessThanOrEqual(400);
        });
      }
    }
  }

  test('overlap: NFR-19 at 30 s and 60 s on race-layout.spec.ts\'s runs, reported beside the merge base\'s 60 s figures', async ({ page }) => {
    test.skip(!process.env.OVERLAP, 'OVERLAP=1 only: 12 races that rewrite the tracked perf/overlap.md');
    test.setTimeout(1_800_000);
    const base = JSON.parse(readFileSync(join(D, 'overlap-60.json'), 'utf8')) as { runs: Record<string, Perf> };
    const rows: string[] = [];
    const now: Perf[] = [];
    const was: Perf[] = [];
    for (const clock of [30, 60]) {
      for (const mode of ['', '&find=5']) {
        for (const seed of [101, 202, 303]) {
          await page.goto(`arena.html?n=200&seed=${seed}&clock=${clock}&lang=vi${mode}`);
          await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
          const p = await perfOf(page);
          console.log(`AC-FE-10 overlap clock ${clock} seed ${seed}${mode}: ${line(p)}`);
          const b = base.runs[`seed ${seed}${mode ? ' find=5' : ' leader followed'}`]!;
          now.push(p);
          was.push(b);
          // over50OtherFrames is a frame count: shown as a share of each run's racing frames, so 30 s and 60 s compare
          rows.push(`| ${clock} s | ${seed} | ${mode ? 'find=5' : 'leader'} | ${p.over20Share.toFixed(3)} | ${b.over20Share.toFixed(3)} | ${(p.over50OtherFrames / p.racingFrames).toFixed(3)} | ${(b.over50OtherFrames / b.racingFrames).toFixed(3)} | ${p.leaderFollowed50Share.toFixed(3)} | ${b.leaderFollowed50Share.toFixed(3)} | ${p.drawnMean.toFixed(1)} | ${b.drawnMean.toFixed(1)} | ${p.racingFrames} | ${b.racingFrames} |`);
        }
      }
    }
    const range = (ps: Perf[], f: (p: Perf) => number, d: number) => {
      const xs = ps.map(f);
      return `${Math.min(...xs).toFixed(d)} to ${Math.max(...xs).toFixed(d)}`;
    };
    const over50 = (ps: Perf[]) => {
      const share = (p: Perf) => p.over50OtherFrames! / p.racingFrames!;
      return ps.every((p) => share(p) === 1) ? 'every racing frame of every run' : `${range(ps, (p) => 100 * share(p), 1)}% of racing frames`;
    };
    mkdirSync(join(D, 'perf'), { recursive: true });
    writeFileSync(
      join(D, 'perf/overlap.md'),
      [
        '# NFR-19 figure overlap at 30 s and 60 s (WI-20261223-03 AC-FE-10, NFR-125; reported, not gated)',
        '',
        `Takeaway: the wider view draws ${range(now, (p) => p.drawnMean!, 1)} of the 200 runners on average, against ${range(was, (p) => p.drawnMean!, 1)} before this item. Some pair of figures overlaps by more than half in ${over50(now)}, against ${over50(was)} before. Overlap is reported, not gated; name tags are gated by NFR-45 and NFR-46 (the tags tests).`,
        '',
        `Measured by \`e2e/same-speed.spec.ts\` (overlap) on ${new Date().toISOString().slice(0, 10)} at 1920x1080, on the harness with 200 runners, with the seeds race-layout.spec.ts uses (101, 202, 303), leader followed and find=5 (the runner ranked 5th, 2 s after GO, followed). "base" is overlap-60.json, measured at 60 s on the build of commit 8f6256a, the merge base before this item's code. (The branch was later moved onto 0bb89f6; these base figures were not taken again.)`,
        '',
        '| Column | Meaning |',
        '|---|---|',
        '| over20 | share of racing frames in which some pair of drawn figures overlaps by more than 20% of a figure (any pair except the leader with the followed runner) |',
        '| over50 | the same share for overlap above 50% (the spec prints it as a frame count, over50OtherFrames; here divided by that run\'s racing frames) |',
        '| leader–followed 50 | with another runner followed: share of frames in which the leader\'s and the followed runner\'s figures overlap by more than 50% |',
        '| drawn | mean number of figures drawn per racing frame |',
        '| frames | racing frames in the run (about 60 per second of racing) |',
        '',
        '| Clock | Seed | Follow | over20 | base | over50 | base | leader–followed 50 | base | drawn | base | frames | base frames |',
        '|---|---|---|---|---|---|---|---|---|---|---|---|---|',
        ...rows,
        '',
      ].join('\n'),
    );
  });
});

test.describe('speed in the browser (WI-20261223-03 AC-FE-12)', () => {
  test.skip(!process.env.SPEED, 'SPEED=1 only: a 600 s race in real time');
  test.use({ viewport: { width: 1920, height: 1080 } });
  test('harness-rate: at 30 s and 600 s, 200 runners, seed 1, the scroll rate to the leader at 85% is within 10% of R(200)', async ({ page }) => {
    test.setTimeout(900_000);
    const R = (JSON.parse(readFileSync(join(D, 'speed-base.json'), 'utf8')) as { R: Record<string, { mean: number }> }).R['200']!.mean;
    const rows: string[] = [];
    const rates: number[] = [];
    for (const clock of [30, 600]) {
      await page.goto(`arena.html?n=200&seed=1&clock=${clock}&lang=en`);
      await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
      // every frame: the stage px the view moved, Δcenter ÷ span × 1280 (TrackScroll's sum), until the leader is at 85%
      const r = await page.evaluate(
        () =>
          new Promise<{ px: number; ms: number; frames: number }>((done) => {
            const api = window.__arenaTest!;
            let prev: { c: number; t: number } | null = null;
            let start: number | null = null;
            let px = 0;
            let frames = 0;
            const frame = (t: number) => {
              const tr = api.trace() as { view: { center: number; span: number }; leaderPos: number };
              const racing = api.race().state === 'RACING';
              if (racing && start === null) start = t;
              if (racing && prev) px += ((tr.view.center - prev.c) / tr.view.span) * 1280;
              if (racing) frames++;
              prev = racing ? { c: tr.view.center, t } : null;
              if (start !== null && tr.leaderPos >= 0.85) done({ px, ms: t - start, frames });
              else requestAnimationFrame(frame);
            };
            requestAnimationFrame(frame);
          }),
      );
      const rate = (r.px * 1000) / r.ms;
      rates.push(rate);
      console.log(`AC-FE-12 harness-rate ${clock} s: ${rate.toFixed(1)} px/s over ${r.frames} frames (${(r.ms / 1000).toFixed(1)} s), R(200) ${R}`);
      rows.push(`| ${clock} s | 200 | 1 | ${rate.toFixed(1)} | ${R} | ${(rate / R).toFixed(3)} | ${r.frames} |`);
    }
    appendFileSync(
      join(D, 'perf/speed.md'),
      [
        '',
        `## Browser check (AC-FE-12, SPEED=1, ${new Date().toISOString().slice(0, 10)})`,
        '',
        `Target: within ±10% of R(200). Verdict: ${rates.every((r) => Math.abs(r / R - 1) <= 0.1) ? 'PASS' : 'FAIL'} at both clocks. The harness at 1920x1080, sampled from \`trace.view\` every animation frame: Δcenter ÷ span × 1280 stage px, from the first RACING frame to the leader at 85%.`,
        '',
        '| Clock | N | Seed | to 85% (px/s) | R(200) | ratio | frames |',
        '|---|---|---|---|---|---|---|',
        ...rows,
        '',
      ].join('\n'),
    );
    for (const rate of rates) expect(Math.abs(rate / R - 1)).toBeLessThanOrEqual(0.1);
  });
});

// AC-FE-13 (A-682, A-727, A-730, RK-102, R7-02): 14 screenshots for Virgo's look gate. EVIDENCE_DIR also gets the
// setup and arena states the delivery envelope shows (app-helpers evidence()).
test.describe('look gate (WI-20261223-03 AC-FE-13)', () => {
  test.skip(!process.env.GATE, 'GATE=1 only: stills for a person to look at; one waits minutes into a 600 s race');
  const dir = join(process.cwd(), 'art/work/speed-gate');
  const shot = async (page: Page, name: string) => {
    mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: join(dir, `${name}.png`) });
    await evidence(page, name);
  };

  test('gate: start, a setting blend and the finish at 30 s and 600 s (hold=1, the camera placed by viewAt)', async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const clock of [30, 600]) {
      await page.goto(`arena.html?n=200&seed=1&clock=${clock}&lang=vi&hold=1`);
      await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
      await waitFrames(page, 5);
      await shot(page, `arena-${clock}-start`);
      // the finish at 1.0 sits at 40% of the width at any span (at 600 s the span is 1.5% of the course)
      for (const [name, at] of [['blend-s2-s3', 0.4], ['finish', 1]] as const) {
        await page.evaluate((c) => window.__arenaTest!.viewAt(c), at);
        await waitFrames(page, 5);
        await shot(page, `arena-${clock}-${name}`);
      }
    }
  });

  test('gate: a 10-runner field at 600 s mid-race with a top-10 runner outside the view and on the strip (FR-241)', async ({ page }) => {
    test.setTimeout(720_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    // The view's left edge is 0.006 of the course behind the leader, but the strip's crown covers marks up to 0.012
    // behind. Seed 27 opens a gap of 0.0145 with the leader near 69%, so a mark shows beside the crown.
    await page.goto('arena.html?n=10&seed=27&clock=600&lang=vi');
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const r = window.__arenaTest!.race();
            return r.state === 'RACING' && Math.max(...r.positions) - Math.min(...r.positions) > 0.0145;
          }),
        { timeout: 660_000, intervals: [250] },
      )
      .toBe(true);
    await shot(page, 'arena-600-10-runners-outside-view');
  });

  test('gate: setup with seven presets at 1920x1080 and 375x812, VI and EN', async ({ page }) => {
    test.setTimeout(120_000);
    for (const lang of ['vi', 'en'] as const) {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await openApp(page);
      if (lang === 'en') await langFromStartLine(page, 'en');
      await expect(screen(page, 'setup')).toBeVisible();
      await presetRadio(page, 600).click();
      await expect(presetRadio(page, 600)).toHaveAttribute('aria-checked', 'true');
      await shot(page, `setup-presets-${lang}-1920`);
      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForTimeout(300);
      await shot(page, `setup-presets-${lang}-375`);
    }
  });

  test('gate: from the app shell at 30 s, three stills 1 s apart from the "Nước rút" panel\'s first frame (RK-102)', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await openApp(page, '?seed=1');
    await toReady(page, names(200), 30);
    await startButton(page).click();
    await flowIs(page, 'FinalStretch', 40_000);
    for (const s of [0, 1, 2]) {
      if (s) await page.waitForTimeout(1000);
      await shot(page, `app-30-final-stretch-${s}s`);
    }
  });
});

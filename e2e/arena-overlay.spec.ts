// AC-FE-08, AC-FE-10, AC-FE-12: the HTML overlay at 1280x720 and 1920x1080, in both languages (version 5 hooks).
import { expect, test, type Page } from '@playwright/test';

const EVIDENCE = process.env.EVIDENCE_DIR;

/** Measures every overlay text element in the page; returns the problems found. */
function audit(page: Page) {
  return page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('[data-testid=arena-overlay]')!;
    const scale = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect().width / 1280;
    const lum = (c: string) => {
      const [r, g, b] = c.match(/[\d.]+/g)!.map(Number).map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const opaqueBg = (e: Element | null): string => {
      for (let n = e; n; n = n.parentElement) {
        const c = getComputedStyle(n).backgroundColor;
        const alpha = c.startsWith('rgba') ? Number(c.match(/[\d.]+/g)![3]) : 1;
        if (alpha === 1) return c;
      }
      return 'rgb(255, 255, 255)';
    };
    const problems: string[] = [];
    const sizes: Record<string, number[]> = { tag: [], row: [] };
    for (const e of root.querySelectorAll<HTMLElement>('*')) {
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (!own || e.closest('[hidden]')) continue;
      const cs = getComputedStyle(e);
      if (cs.clipPath === 'inset(50%)') continue; // visually hidden text for screen readers (faction names), not drawn
      const id = `${e.className || e.tagName} "${e.textContent!.slice(0, 20)}"`;
      if (cs.display !== 'inline' && (e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight)) problems.push(`clipped ${id}`);
      if (cs.textOverflow === 'ellipsis') problems.push(`ellipsis ${id}`);
      const a = lum(cs.color);
      const b = lum(opaqueBg(e));
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (ratio < 4.5) problems.push(`contrast ${ratio.toFixed(2)} ${id}`);
      const px = parseFloat(cs.fontSize) * scale;
      if (e.dataset.testid === 'name-tag') sizes.tag!.push(px);
      if (e.dataset.testid === 'leaderboard-name') sizes.row!.push(px); // screen px (stage px x scale)
    }
    const timer = root.querySelector<HTMLElement>('[role=timer]')!;
    const ctx = document.createElement('canvas').getContext('2d')!;
    const tcs = getComputedStyle(timer);
    ctx.font = `${tcs.fontWeight} ${tcs.fontSize} ${tcs.fontFamily}`;
    const m = ctx.measureText('0123456789');
    const digitPx = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * scale;
    return { problems, sizes, digitPx, scale, lang: root.lang, tags: root.querySelectorAll('[data-testid=name-tag]:not([hidden])').length };
  });
}

for (const size of [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
]) {
  for (const lang of ['vi', 'en'] as const) {
    test(`overlay ${size.width}x${size.height} ${lang}: legible, never cut, contrast, lang`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(`arena.html?n=200&seed=1&clock=60&lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const status = page.getByTestId('arena-status');
      await expect(status).toHaveText(lang === 'vi' ? 'Chuẩn bị' : 'Get ready', { timeout: 30_000 });
      await expect(page.getByTestId('controls-slot')).toBeEmpty();
      await expect(page.getByRole('timer')).toHaveText('1:00');
      // Countdown: the start line lists lanes 0 to 9 by name, without ranks (A-190); tags for up to 50 (row 36).
      const start = await audit(page);
      expect(start.lang).toBe(lang);
      expect(start.tags).toBeGreaterThanOrEqual(1);
      expect(start.tags).toBeLessThanOrEqual(50);
      await expect(page.getByTestId('leaderboard-list')).toHaveJSProperty('tagName', 'UL');
      await expect(page.getByTestId('leaderboard-rank')).toHaveCount(0);
      expect(start.problems).toEqual([]);
      if (EVIDENCE && size.width === 1920) await page.screenshot({ path: `${EVIDENCE}/arena-stage-loading-${lang}.png` });

      await expect(status).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 10_000 });
      await expect(page.getByRole('timer')).toHaveText(/^0:5[0-7]$/, { timeout: 10_000 }); // 3 s into the race (QA-01)
      const racing = await audit(page);
      expect(racing.problems).toEqual([]);
      expect(racing.tags).toBeGreaterThanOrEqual(1);
      expect(racing.tags).toBeLessThanOrEqual(50);
      await expect(page.getByTestId('leaderboard-row')).toHaveCount(10);
      await expect(page.getByTestId('leaderboard-list').getByTestId('leaderboard-row')).toHaveCount(10);
      await expect(page.getByTestId('leaderboard-list')).toHaveJSProperty('tagName', 'OL');
      await expect(page.getByTestId('leaderboard-rank')).toHaveText(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
      // AC-FE-10 f: no rank number in a tag.
      for (const t of await page.locator('[data-testid=name-tag]:not([hidden])').allTextContents()) expect(t).not.toMatch(/^\d+$/);
      if (size.height === 1080) {
        expect(racing.digitPx).toBeGreaterThanOrEqual(48); // NFR-09
        for (const px of [...start.sizes.tag!, ...racing.sizes.tag!]) expect(px).toBeGreaterThanOrEqual(12); // NFR-10, row 36
        for (const px of [...start.sizes.row!, ...racing.sizes.row!]) expect(px).toBeGreaterThanOrEqual(12); // AC-FE-26 e: list names at 1080p
        if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/arena-stage-success-${lang}.png` });
      }
    });
  }
}

test('clock: shows the engine time left and changes once a second while racing (NFR-03)', async ({ page }) => {
  await page.goto('arena.html?n=50&seed=1&clock=60&lang=vi');
  await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
  // Sample the timer every animation frame for 2.5 s.
  const samples = await page.evaluate(
    () =>
      new Promise<{ t: number; text: string }[]>((resolve) => {
        const out: { t: number; text: string }[] = [];
        const el = document.querySelector('[role=timer]')!;
        const t0 = performance.now();
        const f = (t: number) => {
          out.push({ t, text: el.textContent! });
          if (t - t0 < 2500) requestAnimationFrame(f);
          else resolve(out);
        };
        requestAnimationFrame(f);
      }),
  );
  const changes = samples.filter((s, i) => i > 0 && s.text !== samples[i - 1]!.text);
  expect(changes.length).toBeGreaterThanOrEqual(2);
  for (let i = 1; i < changes.length; i++) expect(changes[i]!.t - changes[i - 1]!.t).toBeGreaterThan(900);
});

test('status chip reads "Đã về đích" at the finish', async ({ page }) => {
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=vi');
  // Run-on (AC-FE-01): FINISHED comes when the last runner crosses or at T, so allow the whole 60 s clock plus loading.
  await expect(page.getByTestId('arena-status')).toHaveText('Đã về đích', { timeout: 100_000 });
});

test('harness: out-of-range parameters list the allowed ranges and start nothing, at the top of the page', async ({ page }) => {
  for (const q of ['n=0&seed=1&clock=60', 'n=201&seed=1&clock=60', 'n=5&seed=1&clock=21', 'n=5&seed=1&clock=901', 'n=abc&seed=1&clock=60', 'n=5&clock=60']) {
    await page.goto(`arena.html?${q}`);
    await expect(page.getByTestId('harness-status')).toContainText('Not started. Allowed: n: 1 to 200');
    await expect(page.getByTestId('arena-overlay')).toHaveCount(0);
    expect((await page.getByTestId('harness-status').boundingBox())!.y).toBeLessThan(100); // RV-FE-21
  }
  if (EVIDENCE) await page.getByTestId('harness').screenshot({ path: `${EVIDENCE}/harness-empty-out-of-range.png` });
});

test('WebGL unavailable: createArena throws WEBGL_UNAVAILABLE and the harness shows it as text', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...rest: unknown[]) {
      return id === 'webgl' || id === 'webgl2' ? null : (get as (...a: unknown[]) => unknown).call(this, id, ...rest);
    } as typeof get;
  });
  await page.goto('arena.html?n=5&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('harness-status')).toHaveText('Arena error: WEBGL_UNAVAILABLE', { timeout: 30_000 });
  await expect(page.getByTestId('arena-overlay')).toHaveCount(0);
  if (EVIDENCE) await page.getByTestId('harness').screenshot({ path: `${EVIDENCE}/arena-stage-error-webgl-unavailable.png` });
});

test('AC-FE-09 b (RV-FE-05): __arenaPerf appears only at FINISHED, with its fields in order (AC-FE-14 b), and the page shows the same', async ({ page }) => {
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  expect(await page.evaluate(() => window.__arenaPerf)).toBeUndefined();
  await expect(page.getByTestId('arena-status')).toHaveText('Finished', { timeout: 100_000 });
  await expect.poll(() => page.evaluate(() => window.__arenaPerf)).toBeTruthy();
  const perf = (await page.evaluate(() => window.__arenaPerf))!;
  expect(Object.keys(perf)).toEqual([
    'device', 'medianFps', 'low1Fps', 'longFrames', 'uploadLongFrames', 'peakTextureBytes', 'artBytes', 'popInFrames', 'finishPlaceholderFrames', 'heapBytes',
    'drawnMean', 'drawnMin', 'visibleTagsMean', 'tagCollisionFrames', 'keyTagMissingFrames', 'over20Share', 'over50OtherFrames', 'leaderFollowed50Share',
    'followedXShare', 'longestPanMs', 'sceneryTextureBytes', 'racingFrames', 'drawnMax', 'stripCap', 'mostCoveredMaxShare', 'mostCoveredMeanShare',
    'mostCoveredRunners', 'visibleTagsMax', 'leadChanges', 'leadBanners', 'packSpreadMean', 'packSpreadAt90', 'leadWindows', // WI-20261211-01 AC-FE-20 a
  ]);
  expect(typeof perf.heapBytes).toBe('number'); // Chrome has performance.memory
  for (const [k, v] of Object.entries(perf)) {
    await expect(page.getByTestId('perf-panel')).toContainText(`${k}: ${typeof v === 'number' ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.length : v}`);
  }
});

test('AC-FE-06 d (RV-FE-15): a full race with a find on deep-frozen snapshots raises no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('arena.html?seed=1&clock=60&lang=en&freeze=1&names=' + encodeURIComponent('An|Bình|Chi|Dũng|Em'));
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  await page.getByTestId('find-input').fill('Chi');
  await page.getByTestId('find-input').press('Enter'); // A-382 (T-FE-12, T-FE-13): one match shows its row; Enter follows
  await expect(page.getByTestId('follow-status')).toHaveText('Following 3');
  await expect(page.getByTestId('event-log')).toContainText('onFinishShown', { timeout: 100_000 });
  expect(errors).toEqual([]);
});

test('AC-FE-12 d: a lead change shows the banner and the same text in the polite live region, never in the first 2 s', async ({ page }) => {
  await page.goto('arena.html?n=200&seed=1&clock=60&lang=vi');
  await expect(page.getByTestId('arena-status')).toHaveText('Chuẩn bị', { timeout: 30_000 });
  // In the page, frame by frame: the first frame showing RACING, then the first frame showing the banner.
  const gap = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let go: number | null = null;
        const f = (t: number) => {
          if (go === null && document.querySelector('[data-testid=arena-status]')!.textContent === 'Đang diễn ra') go = t;
          if (go !== null && !(document.querySelector('[data-testid=lead-banner]') as HTMLElement).hidden) resolve(t - go);
          else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }),
  );
  expect(gap).toBeGreaterThanOrEqual(2000 - 17); // never in the first 2 s of RACING, within a frame
  const banner = page.getByTestId('lead-banner');
  await expect(banner).toHaveText(/ vươn lên dẫn đầu$/);
  await expect(page.getByTestId('lead-live')).toHaveAttribute('aria-live', 'polite');
  await expect(page.getByTestId('lead-live')).toHaveText((await banner.textContent())!);
  if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/arena-lead-banner-vi.png` });
});

/**
 * Samples every frame for `ms`: whether a name crossfaded, whether any row moved or animated a transform, and whether
 * two rank cells ever overlapped (V-01, row 41).
 */
const rowWatch = (page: Page, ms: number) =>
  page.evaluate(
    (span) =>
      new Promise<{ faded: boolean; moved: boolean; overlap: boolean }>((resolve) => {
        const t0 = performance.now();
        const out = { faded: false, moved: false, overlap: false };
        const tops = new Map<number, number>();
        const f = () => {
          const rows = [...document.querySelectorAll<HTMLElement>('[data-testid=leaderboard-row]')];
          rows.forEach((r, i) => {
            const top = r.getBoundingClientRect().top;
            if (tops.has(i) && Math.abs(tops.get(i)! - top) > 0.5) out.moved = true;
            tops.set(i, top);
            if (r.getAnimations().length > 0) out.moved = true; // no row-level animation at all
            const name = r.querySelector('[data-testid=leaderboard-name]') as HTMLElement;
            if (name.getAnimations().length > 0) out.faded = true;
          });
          const ranks = [...document.querySelectorAll('[data-testid=leaderboard-rank]')].map((e) => e.getBoundingClientRect());
          for (let k = 1; k < ranks.length; k++) if (ranks[k]!.top < ranks[k - 1]!.bottom - 0.5) out.overlap = true;
          if (performance.now() - t0 > span) resolve(out);
          else requestAnimationFrame(f);
        };
        f();
      }),
    ms,
  );

test('AC-FE-12 c (amended, row 41 "Fixed rows, crossfade", V-01): ranks stay in fixed rows and never overlap; a changed name crossfades, at once under reduced motion', async ({ page }) => {
  await page.goto('arena.html?n=200&seed=1&clock=60&lang=vi');
  await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
  expect(await rowWatch(page, 15_000)).toEqual({ faded: true, moved: false, overlap: false });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('arena.html?n=200&seed=1&clock=60&lang=vi');
  await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
  expect(await rowWatch(page, 15_000)).toEqual({ faded: false, moved: false, overlap: false });
});

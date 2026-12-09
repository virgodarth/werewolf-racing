// AC-FE-08: the HTML overlay at 1280x720 and 1920x1080, in both languages.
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
    const sizes: Record<string, number[]> = { plate: [], row: [] };
    for (const e of root.querySelectorAll<HTMLElement>('*')) {
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (!own) continue;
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
      if (e.dataset.testid === 'caption-name') {
        sizes.plate!.push(px);
        const lines = Math.round(e.getBoundingClientRect().height / (parseFloat(cs.lineHeight) * scale));
        if (lines > 2) problems.push(`${lines} lines ${id}`);
      }
      if (e.dataset.testid === 'leaderboard-name') sizes.row!.push(parseFloat(cs.fontSize));
    }
    const timer = root.querySelector<HTMLElement>('[role=timer]')!;
    const ctx = document.createElement('canvas').getContext('2d')!;
    const tcs = getComputedStyle(timer);
    ctx.font = `${tcs.fontWeight} ${tcs.fontSize} ${tcs.fontFamily}`;
    const m = ctx.measureText('0123456789');
    const digitPx = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * scale;
    return { problems, sizes, digitPx, scale, lang: root.lang, plates: root.querySelectorAll('[data-testid=caption-plate]').length };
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
      await expect(page.getByRole('timer')).toHaveText('01:00');
      // Countdown: lanes 0 to 9, which hold four 40-code-point names and V060's role name.
      const start = await audit(page);
      expect(start.lang).toBe(lang);
      expect(start.plates).toBe(10);
      expect(start.problems).toEqual([]);
      if (EVIDENCE && size.width === 1920) await page.screenshot({ path: `${EVIDENCE}/arena-stage-loading-${lang}.png` });

      await expect(status).toHaveText(lang === 'vi' ? 'Đang đua' : 'Racing', { timeout: 10_000 });
      await expect(page.getByRole('timer')).toHaveText(/^00:5[0-7]$/, { timeout: 10_000 }); // 3 s into the race (QA-01)
      const racing = await audit(page);
      expect(racing.problems).toEqual([]);
      expect(racing.plates).toBeGreaterThanOrEqual(1);
      expect(racing.plates).toBeLessThanOrEqual(10);
      await expect(page.getByTestId('leaderboard-row')).toHaveCount(10);
      await expect(page.getByTestId('leaderboard-list').getByTestId('leaderboard-row')).toHaveCount(10);
      await expect(page.getByTestId('leaderboard-list')).toHaveJSProperty('tagName', 'OL');
      await expect(page.getByTestId('leaderboard-rank')).toHaveText(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
      // Caption plates in rank order: their rank chips ascend.
      const chips = (await page.getByTestId('caption-rank').allTextContents()).map(Number);
      expect(chips).toEqual([...chips].sort((a, b) => a - b));
      for (const px of racing.sizes.row!) expect(px).toBeGreaterThanOrEqual(13); // 15 shrinking to 13, then wrap
      if (size.height === 1080) {
        expect(racing.digitPx).toBeGreaterThanOrEqual(48); // NFR-09
        for (const px of [...start.sizes.plate!, ...racing.sizes.plate!]) expect(px).toBeGreaterThanOrEqual(12); // NFR-10
        if (EVIDENCE) await page.screenshot({ path: `${EVIDENCE}/arena-stage-success-${lang}.png` });
      }
    });
  }
}

test('clock: shows the engine time left and changes once a second while racing (NFR-03)', async ({ page }) => {
  await page.goto('arena.html?n=50&seed=1&clock=60&lang=vi');
  await expect(page.getByTestId('arena-status')).toHaveText('Đang đua', { timeout: 30_000 });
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
  await expect(page.getByTestId('arena-status')).toHaveText('Đã về đích', { timeout: 60_000 });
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

test('AC-FE-09 b (RV-FE-05): __arenaPerf appears only at FINISHED, with the ten fields in order, and the page shows the same', async ({ page }) => {
  await page.goto('arena.html?n=20&seed=1&clock=60&lang=en');
  await expect(page.getByTestId('arena-status')).toHaveText('Racing', { timeout: 30_000 });
  expect(await page.evaluate(() => window.__arenaPerf)).toBeUndefined();
  await expect(page.getByTestId('arena-status')).toHaveText('Finished', { timeout: 60_000 });
  await expect.poll(() => page.evaluate(() => window.__arenaPerf)).toBeTruthy();
  const perf = (await page.evaluate(() => window.__arenaPerf))!;
  expect(Object.keys(perf)).toEqual([
    'device', 'medianFps', 'low1Fps', 'longFrames', 'uploadLongFrames', 'peakTextureBytes', 'artBytes', 'popInFrames', 'finishPlaceholderFrames', 'heapBytes',
  ]);
  expect(typeof perf.heapBytes).toBe('number'); // Chrome has performance.memory
  for (const [k, v] of Object.entries(perf)) {
    await expect(page.getByTestId('perf-panel')).toContainText(`${k}: ${typeof v === 'number' ? Math.round(v * 10) / 10 : v}`);
  }
});

test('AC-FE-06 d (RV-FE-15): a full race with a find on deep-frozen snapshots raises no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('arena.html?seed=1&clock=60&lang=en&freeze=1&names=' + encodeURIComponent('An|Bình|Chi|Dũng|Em'));
  await expect(page.getByTestId('arena-status')).toHaveText('Racing', { timeout: 30_000 });
  await page.getByTestId('find-input').fill('Chi');
  await expect(page.getByTestId('strip-pin')).toHaveText('Chi');
  await expect(page.getByTestId('event-log')).toContainText('onFinishShown', { timeout: 60_000 });
  expect(errors).toEqual([]);
});

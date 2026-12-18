// WI-20261211-01 race chrome: the header location label (AC-FE-07) and the progress bar's marks (AC-FE-09).
// Runs on the harness at 1920x1080 with the race held on the start line (hold=1); the camera is put on a course share
// with viewAt (TC-05). EVIDENCE=<dir> saves one screenshot per state shown.
import { expect, test, type Page } from '@playwright/test';
import { waitFrames } from './helpers';

const input = (p: Page) => p.getByTestId('find-input');
const shot = async (page: Page, name: string) => {
  if (process.env.EVIDENCE) await page.screenshot({ path: `${process.env.EVIDENCE}/${name}.png` });
};

async function open(page: Page, lang: 'vi' | 'en', extra = ''): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`arena.html?n=40&seed=7&clock=60&lang=${lang}&hold=1${extra}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}
async function viewAt(page: Page, center: number | null): Promise<void> {
  await page.evaluate((c) => window.__arenaTest!.viewAt(c), center);
  await waitFrames(page, 3);
}
/** Rendered px at the viewport: computed size times the stage's scale (FE3-01: the stage, not offsetHeight). */
const renderedPx = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((e) => {
    const stage = document.querySelector('[data-testid=arena-stage]') as HTMLElement;
    return parseFloat(getComputedStyle(e).fontSize) * (stage.getBoundingClientRect().width / stage.offsetWidth);
  });

const LABELS = {
  vi: ['Quảng trường làng', 'Cánh đồng lúa', 'Bờ sông', 'Rừng tre', 'Lễ hội đèn lồng'],
  en: ['Village square', 'Rice fields', 'Riverside', 'Bamboo grove', 'Lantern festival'],
};

for (const lang of ['vi', 'en'] as const) {
  test(`label: the top bar names the setting by course position, ≥ 18 px, with a hidden prefix and no live region (${lang})`, async ({ page }) => {
    await open(page, lang);
    const label = page.getByTestId('location-label');
    await expect(label).toBeVisible();
    await expect(page.getByTestId('location-name')).toHaveText(LABELS[lang][0]);
    await expect(label.locator('.ar-sr-only')).toHaveText(lang === 'vi' ? 'Vị trí:' : 'Location:');
    await expect(label).not.toHaveAttribute('aria-live', /.*/);
    await expect(label).not.toHaveAttribute('role', /.*/);
    expect(await renderedPx(page, 'location-name')).toBeGreaterThanOrEqual(18);
    // after the status chips in the top bar
    const order = await page.locator('.ar-top > *').evaluateAll((es) => es.map((e) => (e as HTMLElement).dataset.testid ?? e.className));
    expect(order.indexOf('location-label')).toBe(order.indexOf('arena-status') + 1);
    await shot(page, `header-label-s1-${lang}`);
    for (const [center, k] of [[0.3, 1], [0.45, 2], [0.7, 3], [0.9, 4]] as const) {
      await viewAt(page, center);
      await expect(page.getByTestId('location-name')).toHaveText(LABELS[lang][k]);
    }
    await shot(page, `header-label-s5-${lang}`);
    // backwards: S5 to S3 passes back through the labels
    await viewAt(page, 0.5);
    await expect(page.getByTestId('location-name')).toHaveText(LABELS[lang][2]);
  });
}

test('label: absent on Verification and after; back on the next start line', async ({ page }) => {
  await open(page, 'vi');
  const label = page.getByTestId('location-label');
  await expect(label).toBeVisible();
  for (const flow of ['Countdown', 'Racing', 'FinalStretch', 'Finishing'] as const) {
    await page.evaluate((f) => window.__arenaTest!.setFlow(f), flow);
    await waitFrames(page, 2);
    await expect(label, flow).toBeVisible();
  }
  await page.evaluate(() => {
    window.__arenaTest!.setFlow('Verification');
    window.__arenaTest!.showStill([0.5]);
  });
  await waitFrames(page, 2);
  await expect(label).toBeHidden();
  for (const flow of ['Podium', 'Results', 'Cancelled'] as const) {
    await page.evaluate((f) => window.__arenaTest!.setFlow(f), flow);
    await waitFrames(page, 2);
    await expect(label, flow).toBeHidden();
  }
  await page.evaluate(() => {
    window.__arenaTest!.showStill(null);
    window.__arenaTest!.setFlow('Ready');
  });
  await waitFrames(page, 2);
  await expect(label).toBeVisible();
});

test('label: a language switch rewrites it on the next frame', async ({ page }) => {
  await open(page, 'vi');
  await viewAt(page, 0.45);
  await expect(page.getByTestId('location-name')).toHaveText('Bờ sông');
  await page.evaluate(() => window.__arenaTest!.setLang('en'));
  await waitFrames(page, 2);
  await expect(page.getByTestId('location-name')).toHaveText('Riverside');
  await expect(page.getByTestId('location-label').locator('.ar-sr-only')).toHaveText('Location:');
});

const barLabel = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((e) => ({
    text: e.textContent,
    hidden: (e as HTMLElement).hidden,
    icons: [...e.querySelectorAll<SVGElement>('[data-icon]')].filter((i) => getComputedStyle(i).display !== 'none').map((i) => i.dataset.icon),
    box: (({ left, right, top, bottom }) => ({ left, right, top, bottom }))(e.getBoundingClientRect()),
  }));
const overlap = (a: { left: number; right: number; top: number; bottom: number }, b: typeof a) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

for (const lang of ['vi', 'en'] as const) {
  test(`bar a, d: the leader followed: one combined label above, "[crown][triangle] {n} · {p}%", none below; the bar's name (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`arena.html?n=200&seed=3&clock=60&lang=${lang}`);
    await expect(page.getByTestId('leader-pct')).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(1500);
    const lead = await barLabel(page, 'leader-pct');
    expect(lead.icons).toEqual(['crown', 'triangle']);
    expect(lead.text).toMatch(/^\d+ · \d+%$/);
    await expect(page.getByTestId('strip-pin')).toBeHidden();
    const name = await page.getByTestId('progress-bar').getAttribute('aria-label');
    expect(await page.getByTestId('progress-bar').getAttribute('role')).toBe('img');
    expect(name).toContain(lang === 'vi' ? 'Nửa đường 50%' : 'Halfway 50%');
    expect(name).toContain(lang === 'vi' ? 'Đích 100%' : 'Finish 100%');
    expect(name).toMatch(lang === 'vi' ? /^Dẫn đầu: người chạy \d+, \d+%, 200 người tham gia/ : /^Leader: runner \d+, \d+%, 200 participants/);
    await shot(page, `bar-leader-followed-${lang}`);
  });

  test(`bar a, b, c: a found runner: crown label above, "[triangle] {n}" below, neither over the other or the count (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`arena.html?n=200&seed=3&clock=60&lang=${lang}&find=40`);
    await expect(page.getByTestId('strip-pin')).toBeVisible({ timeout: 60_000 });
    for (let i = 0; i < 5; i++) {
      const lead = await barLabel(page, 'leader-pct');
      const pin = await barLabel(page, 'strip-pin');
      expect(lead.icons).toEqual(['crown']);
      expect(pin.icons).toEqual(['triangle']);
      expect(pin.text).toMatch(/^\d+$/);
      const count = await page.locator('.ar-course').evaluate((e) => (({ left, right, top, bottom }) => ({ left, right, top, bottom }))(e.getBoundingClientRect()));
      expect(overlap(lead.box, pin.box)).toBe(false);
      expect(overlap(lead.box, count) || overlap(pin.box, count)).toBe(false);
      await page.waitForTimeout(700);
    }
    const name = await page.getByTestId('progress-bar').getAttribute('aria-label');
    expect(name).toMatch(lang === 'vi' ? /Đang theo dõi \d+/ : /Following \d+/);
    await shot(page, `bar-found-followed-${lang}`);
  });
}

// ---------- fit (AC-FE-14 b, c; AC-FE-17 f; T-FE-16) ----------

/** This item's new text: clipped (overflowing its box or the stage) and the rendered px of each kind, at the viewport. */
const fitCheck = (page: Page) =>
  page.evaluate(() => {
    const stage = document.querySelector('[data-testid=arena-stage]') as HTMLElement;
    const k = stage.getBoundingClientRect().width / stage.offsetWidth;
    const sr = stage.getBoundingClientRect();
    const vis = (e: Element | null): e is HTMLElement => !!e && !(e as HTMLElement).closest('[hidden]') && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
    const sel = '[data-testid=location-name], [data-testid=leader-pct], [data-testid=strip-pin], [data-testid=follow-status], [data-testid=arch-chip-start], [data-testid=arch-chip-finish], [data-testid=landmark-chip], .ar-tag-num, .ar-tag-name, .ar-tag-role';
    const clipped: string[] = [];
    const px: Record<string, number[]> = { loc: [], num: [], bar: [], role: [], status: [] };
    for (const e of document.querySelectorAll(sel)) {
      if (!vis(e)) continue;
      const r = e.getBoundingClientRect();
      if (r.width === 0) continue;
      const own = e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline';
      // a tag may run past the race area's edge only as the built clamp allows: the stage edge is the hard limit
      if (own || r.left < sr.left - 0.5 || r.right > sr.right + 0.5 || r.top < sr.top - 0.5 || r.bottom > sr.bottom + 0.5) clipped.push(`${(e as HTMLElement).dataset.testid ?? e.className} "${e.textContent}"`);
      const size = parseFloat(getComputedStyle(e).fontSize) * k;
      const t = (e as HTMLElement).dataset.testid ?? e.className;
      if (t === 'location-name') px.loc!.push(size);
      else if (t === 'ar-tag-num') px.num!.push(size);
      else if (t === 'leader-pct' || t === 'strip-pin') px.bar!.push(size);
      else if (t === 'ar-tag-role') px.role!.push(size);
      else if (t === 'follow-status') px.status!.push(size);
    }
    return { clipped, px };
  });

for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
  for (const lang of ['vi', 'en'] as const) {
    test(`fit b: ${size.width}x${size.height} ${lang}: 0 clipped new text from the start line to Finishing; numbers, bar labels and role lines ≥ 12 px, the header label ≥ 18 px`, async ({ page }) => {
      test.setTimeout(150_000);
      await page.setViewportSize(size);
      const check = async (label: string) => {
        const f = await fitCheck(page);
        expect(f.clipped, label).toEqual([]);
        // px at the 1080p layout: 1280x720 is the same layout scaled (R-018 note); scale the floor with the viewport
        const s = size.width / 1920;
        for (const v of [...f.px.num!, ...f.px.bar!, ...f.px.role!]) expect(v / s, label).toBeGreaterThanOrEqual(12 - 0.01);
        for (const v of f.px.loc!) expect(v / s, label).toBeGreaterThanOrEqual(18 - 0.01);
        for (const v of f.px.status!) expect(v / s, label).toBeGreaterThanOrEqual(20 - 0.01); // decision 38
      };
      await page.goto(`arena.html?n=200&seed=3&clock=60&lang=${lang}&hold=1`);
      await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
      await waitFrames(page, 5);
      await check('start line');
      await page.evaluate(() => window.__arenaTest!.start!());
      await expect(page.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Chuẩn bị' : 'Get ready', { timeout: 5_000 });
      await check('countdown');
      await expect(page.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 10_000 });
      await input(page).fill('150');
      await input(page).press('Enter');
      await page.waitForTimeout(1500);
      await check('racing, a found runner');
      await page.evaluate(() => window.__arenaTest!.setFlow('FinalStretch'));
      await expect(page.getByTestId('event-log')).toContainText('winner', { timeout: 90_000 });
      await waitFrames(page, 5);
      await check('finishing');
      await shot(page, `fit-finishing-${size.width}-${lang}`);
    });
  }
}

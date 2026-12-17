// WI-20261211-01 persistent follow (AC-FE-11) and the followed runner's finish (AC-FE-12). Harness races; a runner is
// selected through the product's find field (type, then Enter). EVIDENCE=<dir> saves one screenshot per state shown.
// A-382 (T-FE-13): replaces arena-find.spec.ts's 3 s cut cases.
import { expect, test, type Page } from '@playwright/test';
import { waitFrames } from './helpers';

const shot = async (page: Page, name: string) => {
  if (process.env.EVIDENCE) await page.screenshot({ path: `${process.env.EVIDENCE}/${name}.png` });
};
const input = (p: Page) => p.getByTestId('find-input');
const status = (p: Page) => p.getByTestId('follow-status');
const followBtn = (p: Page) => p.getByTestId('follow-leader');

async function open(page: Page, query: string): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`arena.html?${query}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}
async function select(page: Page, query: string): Promise<void> {
  await input(page).fill(query);
  await expect(page.getByTestId('find-result')).not.toHaveCount(0);
  await input(page).press('Enter');
}
const followedTagLane = (page: Page) =>
  page.evaluate(() => Number(document.querySelector<HTMLElement>('[data-testid=name-tag].followed:not([hidden]), [data-testid=name-tag].both:not([hidden])')?.dataset.lane ?? -1));

for (const lang of ['vi', 'en'] as const) {
  test(`follow a: selecting closes the list and moves the marks and the status in the next frame; the pan ends ≤ 400 ms after it starts, at 35-45% (${lang})`, async ({ page }) => {
    await open(page, `n=200&seed=3&clock=300&lang=${lang}`);
    await expect(page.getByTestId('arena-status')).toHaveText(lang === 'vi' ? 'Đang diễn ra' : 'In progress', { timeout: 30_000 });
    await page.waitForTimeout(2500);
    await input(page).fill('150');
    await expect(page.getByTestId('find-result')).toHaveCount(1);
    // in the page: press Enter, then read every frame until the camera has settled on lane 149
    const r = await page.evaluate(
      () =>
        new Promise<{ marksFrame: number; statusFrame: number; panStart: number; panEnd: number; listOpen: boolean }>((resolve) => {
          const el = document.querySelector('[data-testid=find-input]') as HTMLInputElement;
          const t0 = performance.now();
          el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
          const listOpen = !(document.querySelector('.ar-find-list') as HTMLElement).hidden;
          let frame = 0;
          let marksFrame = -1;
          let statusFrame = -1;
          let panStart = -1;
          let inside = 0;
          const f = (t: number) => {
            frame++;
            const tag = document.querySelector<HTMLElement>('[data-testid=name-tag].followed:not([hidden]), [data-testid=name-tag].both:not([hidden])');
            if (marksFrame < 0 && tag?.dataset.lane === '149') marksFrame = frame;
            const st = document.querySelector<HTMLElement>('[data-testid=follow-status]')!;
            if (statusFrame < 0 && !st.hidden && /150$/.test(st.textContent ?? '')) statusFrame = frame;
            const tr = window.__arenaTest!.trace() as { followed: number; shown: { lane: number; x: number }[] };
            if (panStart < 0 && tr.followed === 149) panStart = t - t0;
            const x = tr.shown.find((s) => s.lane === 149)?.x;
            if (panStart >= 0 && x !== undefined && x / 1280 >= 0.35 && x / 1280 <= 0.45) inside++;
            else inside = 0;
            if (inside >= 3) return resolve({ marksFrame, statusFrame, panStart, panEnd: t - t0, listOpen });
            if (t - t0 > 3000) return resolve({ marksFrame, statusFrame, panStart, panEnd: -1, listOpen });
            requestAnimationFrame(f);
          };
          requestAnimationFrame(f);
        }),
    );
    expect(r.listOpen).toBe(false);
    expect(r.marksFrame).toBe(1);
    expect(r.statusFrame).toBe(1);
    expect(r.panStart).toBeGreaterThanOrEqual(0);
    expect(r.panStart).toBeLessThanOrEqual(250 + 34);
    expect(r.panEnd).toBeGreaterThan(0);
    expect(r.panEnd - r.panStart).toBeLessThanOrEqual(400 + 3 * 17); // ≤ 400 ms, plus the 3 frames read to call it settled
    await expect(status(page)).toHaveText(lang === 'vi' ? 'Đang theo dõi 150' : 'Following 150');
    await expect(status(page)).toHaveAttribute('aria-live', 'polite');
    await expect(followBtn(page)).toHaveAttribute('aria-pressed', 'false');
    await shot(page, `follow-found-${lang}`);
  });
}

test('follow b, c: the runner stays followed 30 s later; Follow leader then follows whoever is first, pressed', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page, 'n=200&seed=3&clock=300&lang=vi');
  await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
  await select(page, 'Người chạy 77');
  await expect(status(page)).toHaveText('Đang theo dõi 77');
  await page.waitForTimeout(31_000);
  await expect(status(page)).toHaveText('Đang theo dõi 77');
  expect(await followedTagLane(page)).toBe(76);
  expect((await page.evaluate(() => window.__arenaTest!.trace() as { followed: number })).followed).toBe(76);
  await expect(followBtn(page)).toHaveAttribute('aria-pressed', 'false');
  // an emptied field keeps the follow
  await input(page).fill('');
  await waitFrames(page, 3);
  await expect(status(page)).toHaveText('Đang theo dõi 77');
  await followBtn(page).click();
  await expect(followBtn(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(status(page)).toBeHidden();
  // the crown moves with the lead in the same frame: over 240 frames the crowned tag is always rank 1 of the list
  const mismatches = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let n = 0;
        let left = 240;
        const f = () => {
          const crowned = document.querySelector<HTMLElement>('[data-testid=name-tag].leader:not([hidden]), [data-testid=name-tag].both:not([hidden])')?.dataset.lane;
          const first = document.querySelector<HTMLElement>('ol [data-testid=leaderboard-row]')?.dataset.lane;
          if (crowned !== undefined && crowned !== first) n++;
          if (--left <= 0) resolve(n);
          else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }),
  );
  expect(mismatches).toBe(0);
  await shot(page, 'follow-leader-vi');
});

test('follow d: the follow is kept through FINISHED until Verification; a new race clears it', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page, `n=12&seed=5&clock=30&lang=en`);
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  await select(page, 'Runner 4');
  await expect(status(page)).toContainText('Following 4');
  await expect(page.getByTestId('arena-status')).toHaveText('Finished', { timeout: 60_000 });
  await expect(status(page)).toContainText('Following 4');
  expect(await followedTagLane(page)).toBe(3);
  await page.evaluate(() => {
    window.__arenaTest!.setFlow('Verification');
    window.__arenaTest!.showStill([0.5]);
  });
  await waitFrames(page, 2);
  await expect(status(page)).toBeHidden();
  await expect(page.getByTestId('event-log')).toContainText('onFinishShown', { timeout: 30_000 });
  await page.evaluate(() => {
    window.__arenaTest!.showStill(null);
    window.__arenaTest!.setFlow('Racing');
    window.__arenaTest!.raceAgain(); // Race again: a new race clears the follow (AC-FE-11 d)
  });
  await expect(page.getByTestId('arena-status')).toHaveText('In progress', { timeout: 30_000 });
  await expect(followBtn(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(status(page)).toBeHidden();
});

test('follow e: selecting sends no engine command; a run with selections gives the same calls, places and crossing times', async ({ browser }) => {
  test.setTimeout(300_000);
  type Log = { calls: string[]; hashes: string[] };
  const run = async (picks: boolean): Promise<Log> => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('arena.html?n=200&seed=1&clock=30&lang=vi&freeze=1&log=1');
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    for (let t = 0; t < 40_000; t += 2000) {
      await page.clock.runFor(2000);
      if (picks && t === 6000) await select(page, '7');
      if (picks && t === 12_000) await select(page, 'Người chạy 120');
      if (picks && t === 18_000) await followBtn(page).click();
      if (picks && t === 22_000) await select(page, '33');
      if (await page.evaluate(() => !!window.__arenaPerf)) break;
    }
    const log = await page.evaluate(() => window.__arenaTest!.log());
    await ctx.close();
    return log;
  };
  const plain = await run(false);
  const picked = await run(true);
  expect(plain.calls.every((c) => c === 'snapshot' || /^advance \d+(\.\d+)?$/.test(c) || /^harness startRace /.test(c))).toBe(true);
  expect(picked.calls).toEqual(plain.calls);
  expect(picked.hashes).toEqual(plain.hashes); // positions, crossing times, top 10, finishers, winner and places
});

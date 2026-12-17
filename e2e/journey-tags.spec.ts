// WI-20261211-01 track tags: the runner number, the leader's and the followed runner's marks (AC-FE-08) and the role
// line (AC-FE-16, AC-FE-17). Harness races at 1920x1080; find=<rank> follows the runner at that rank from 2 s after GO.
// EVIDENCE=<dir> saves one screenshot per state shown.
import { expect, test, type Page } from '@playwright/test';
import { waitFrames } from './helpers';

const shot = async (page: Page, name: string) => {
  if (process.env.EVIDENCE) await page.screenshot({ path: `${process.env.EVIDENCE}/${name}.png` });
};

async function open(page: Page, query: string): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`arena.html?${query}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}

type Tag = { lane: number; cls: string; num: string; name: string; sr: string; crown: boolean; tri: boolean; role: string | null; roleLang: string | null; nameLang: string | null };
const shownTags = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-testid=name-tag]:not([hidden])')].map((t) => {
      const vis = (s: string) => {
        const e = t.querySelector<SVGElement>(`[data-icon=${s}]`);
        return !!e && getComputedStyle(e).display !== 'none';
      };
      const role = t.querySelector<HTMLElement>('.ar-tag-role');
      return {
        lane: Number(t.dataset.lane),
        cls: t.className,
        num: t.querySelector('.ar-tag-num')?.textContent ?? '',
        name: t.querySelector('.ar-tag-name')?.textContent ?? '',
        sr: t.querySelector('.ar-sr-only')?.textContent ?? '',
        crown: vis('crown'),
        tri: vis('triangle'),
        role: role && !role.hidden ? role.textContent : null,
        roleLang: role?.lang ?? null,
        nameLang: t.querySelector<HTMLElement>('.ar-tag-name')?.lang ?? null,
      };
    }),
  ) as Promise<Tag[]>;
const leaderLane = (page: Page) => page.locator('ol [data-testid=leaderboard-row]').first().getAttribute('data-lane').then(Number);

test('marks: on the start line there is no crown and no triangle; tags are name-only', async ({ page }) => {
  await open(page, 'n=40&seed=7&clock=60&lang=vi&hold=1');
  await waitFrames(page, 5);
  const tags = await shownTags(page);
  expect(tags.length).toBeGreaterThan(0);
  for (const t of tags) expect([t.crown, t.tri, t.num, t.cls.includes('ptr-')]).toEqual([false, false, '', false]);
});

for (const lang of ['vi', 'en'] as const) {
  test(`marks: the leader followed carries one combined tag: crown, triangle, number lane + 1, name, pointer (${lang})`, async ({ page }) => {
    await open(page, `n=200&seed=3&clock=60&lang=${lang}`);
    await expect(page.locator('[data-testid=name-tag].both:not([hidden])')).toHaveCount(1, { timeout: 20_000 });
    await page.waitForTimeout(1500); // into the race
    const lead = await leaderLane(page);
    const tags = await shownTags(page);
    const both = tags.filter((t) => t.cls.includes('both'));
    expect(both).toHaveLength(1);
    expect(tags.filter((t) => t.lane === lead)).toHaveLength(1); // no second tag for the leader (AC-FE-08 d)
    const b = both[0]!;
    // the combined tag may trail the list's leader by a frame; its own number is its lane + 1 either way
    expect(b.num).toBe(String(b.lane + 1));
    expect([b.crown, b.tri]).toEqual([true, true]);
    expect(b.cls).toMatch(/ptr-(right|down)/);
    expect(b.sr).toMatch(lang === 'vi' ? new RegExp(`^Dẫn đầu: người chạy ${b.lane + 1}, \\d+%\\. Đang theo dõi ${b.lane + 1}$`) : new RegExp(`^Leader: runner ${b.lane + 1}, \\d+%\\. Following ${b.lane + 1}$`));
    expect(b.nameLang).toBe('vi');
    // plain tags: name only, no icon, no number, no pointer (numbers only on key tags, Q-44)
    for (const t of tags.filter((x) => x.cls.includes('plain'))) expect([t.crown, t.tri, t.num, /ptr-/.test(t.cls)]).toEqual([false, false, '', false]);
    expect(tags.length).toBeLessThanOrEqual(50);
    await shot(page, `tags-leader-followed-${lang}`);
  });

  test(`marks: a found runner followed: its tag has the triangle and its number; the leader's the crown, plate on gold (${lang})`, async ({ page }) => {
    await open(page, `n=200&seed=3&clock=60&lang=${lang}&find=40`);
    await expect(page.locator('[data-testid=name-tag].followed:not([hidden])')).toHaveCount(1, { timeout: 20_000 });
    await waitFrames(page, 3);
    const tags = await shownTags(page);
    const f = tags.find((t) => t.cls.split(' ').includes('followed'))!;
    const l = tags.find((t) => t.cls.split(' ').includes('leader'))!;
    expect([f.crown, f.tri, f.num]).toEqual([false, true, String(f.lane + 1)]);
    expect(f.sr).toBe(lang === 'vi' ? `Đang theo dõi ${f.lane + 1}` : `Following ${f.lane + 1}`);
    expect(f.cls).toMatch(/ptr-(right|down)/);
    expect([l.crown, l.tri, l.num]).toEqual([true, false, String(l.lane + 1)]);
    expect(l.sr).toMatch(lang === 'vi' ? /^Dẫn đầu: người chạy \d+, \d+%$/ : /^Leader: runner \d+, \d+%$/);
    const colours = await page.locator('[data-testid=name-tag].leader:not([hidden])').evaluate((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).color]);
    expect(colours).toEqual(['rgb(255, 210, 63)', 'rgb(36, 27, 94)']); // A-355: plate ink on the signal fill
    // the followed runner keeps its ring and pointer: three cues that are not colour (NFR-44)
    const outline = await page.locator('[data-testid=name-tag].followed:not([hidden])').evaluate((e) => getComputedStyle(e).boxShadow);
    expect(outline).toContain('rgb(255, 255, 255)');
    await shot(page, `tags-found-followed-${lang}`);
  });
}

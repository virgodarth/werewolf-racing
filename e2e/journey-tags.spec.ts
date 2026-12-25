// WI-20261211-01 track tags: the runner number, the leader's and the followed runner's marks (AC-FE-08) and the role
// line (AC-FE-16, AC-FE-17). Harness races at 1920x1080; find=<rank> follows the runner at that rank from 2 s after GO.
// EVIDENCE=<dir> saves one screenshot per state shown.
import { expect, test, type Page } from '@playwright/test';
import { flowIs, names, openApp, toLineButton, toReveal } from './app-helpers';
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

// ---------- role line (AC-FE-16, AC-FE-17; T-FE-19) ----------

type RoleRow = { id: string; name_vi: string; name_en: string };
const registry = (page: Page) => page.evaluate(() => window.__arenaTest!.roles() as RoleRow[]);
const participants = (page: Page) => page.evaluate(() => window.__arenaTest!.participants());
const cap = (s: string) => {
  const cps = Array.from(s.normalize('NFC'));
  return cps.length <= 22 ? cps.join('') : `${cps.slice(0, 22).join('').trimEnd()}…`; // ROLE_MAX 22 (Virgo, 2026-12-18)
};
const expectedRole = async (page: Page, lane: number, lang: 'vi' | 'en') => {
  const [roles, ps] = await Promise.all([registry(page), participants(page)]);
  const r = roles.find((x) => x.id === ps[lane]!.roleId)!;
  return cap(lang === 'vi' ? r.name_vi : r.name_en);
};

for (const lang of ['vi', 'en'] as const) {
  test(`role: on the start line the first 10 names listed carry their registry role in the UI language (${lang})`, async ({ page }) => {
    await open(page, `n=40&seed=7&clock=60&lang=${lang}&hold=1`);
    await waitFrames(page, 5);
    const tags = await shownTags(page);
    const withRole = tags.filter((t) => t.role !== null);
    expect(withRole.length).toBeGreaterThan(0);
    for (const t of withRole) {
      expect(t.lane).toBeLessThan(10);
      expect(t.role).toBe(await expectedRole(page, t.lane, lang));
      expect([t.roleLang, t.nameLang]).toEqual([lang, 'vi']);
      expect(t.role).not.toMatch(/official|chính thức/i);
    }
    for (const t of tags.filter((x) => x.lane >= 10)) expect(t.role).toBeNull();
    // the accessible text is "{name}, {role}"
    const a11y = await page.locator('[data-testid=name-tag]:not([hidden])', { has: page.locator('.ar-tag-role:not([hidden])') }).first().evaluate((e) => e.textContent);
    expect(a11y).toMatch(/^.+, .+$/);
    await shot(page, `tags-role-start-${lang}`);
  });

  test(`role: while racing the key tags always and ranks 1 to 10 carry the role; others are name-only (${lang})`, async ({ page }) => {
    await open(page, `n=200&seed=3&clock=60&lang=${lang}&find=40`);
    await expect(page.locator('[data-testid=name-tag].followed:not([hidden])')).toHaveCount(1, { timeout: 20_000 });
    await page.waitForTimeout(2500); // past the 2 s hold of the first rank changes
    const top10 = await page.locator('ol [data-testid=leaderboard-row]').evaluateAll((es) => es.map((e) => Number((e as HTMLElement).dataset.lane)));
    const tags = await shownTags(page);
    for (const t of tags.filter((x) => !x.cls.includes('plain'))) {
      expect(t.role, `key tag ${t.lane}`).toBe(await expectedRole(page, t.lane, lang));
      expect(t.roleLang).toBe(lang);
    }
    // a plain tag with a role line is a top-10 lane, or one whose 2 s hold has not run out (A-426)
    const plainRoles = tags.filter((t) => t.cls.includes('plain') && t.role !== null);
    const outside = plainRoles.filter((t) => !top10.includes(t.lane));
    expect(outside.length).toBeLessThanOrEqual(2);
    for (const t of plainRoles) expect(t.role).toBe(await expectedRole(page, t.lane, lang));
    // small tags never carry the role line
    for (const t of tags.filter((x) => x.cls.split(' ').includes('small'))) expect(t.role).toBeNull();
    // neither the find list nor the ranked list shows a role (FR-119)
    const boardText = await page.locator('.ar-board').textContent();
    for (const t of plainRoles) expect(boardText).not.toContain(t.role!);
    await shot(page, `tags-role-racing-${lang}`);
  });
}

test('role c: a language switch while racing rewrites every role line from the second frame; names stay', async ({ page }) => {
  await open(page, 'n=200&seed=3&clock=60&lang=vi');
  await expect(page.locator('[data-testid=name-tag].both:not([hidden])')).toHaveCount(1, { timeout: 20_000 });
  await page.waitForTimeout(1000);
  const switched = await page.evaluate(
    () =>
      new Promise<{ frames: number; roles: { lane: number; role: string; lang: string; name: string }[] }>((resolve) => {
        window.__arenaTest!.setLang('en');
        let frames = 0;
        const read = () =>
          [...document.querySelectorAll<HTMLElement>('[data-testid=name-tag]:not([hidden])')]
            .map((t) => ({ t, r: t.querySelector<HTMLElement>('.ar-tag-role') }))
            .filter(({ r }) => r && !r.hidden)
            .map(({ t, r }) => ({ lane: Number(t.dataset.lane), role: r!.textContent ?? '', lang: r!.lang, name: t.querySelector('.ar-tag-name')?.textContent ?? '' }));
        const f = () => {
          frames++;
          if (frames === 2) resolve({ frames, roles: read() });
          else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }),
  );
  expect(switched.roles.length).toBeGreaterThan(0);
  const [roles, ps] = await Promise.all([registry(page), participants(page)]);
  for (const r of switched.roles) {
    const role = roles.find((x) => x.id === ps[r.lane]!.roleId)!;
    expect([r.lang, r.role]).toEqual(['en', cap(role.name_en)]);
    expect(r.name).toBe(ps[r.lane]!.name.length > 18 ? r.name : ps[r.lane]!.name); // names unchanged (cut at 18 as built)
  }
});

test('role: rolelines=0 renders name-only tags (harness, AC-FE-03 d)', async ({ page }) => {
  await open(page, 'n=40&seed=7&clock=60&lang=vi&hold=1&rolelines=0');
  await waitFrames(page, 5);
  const tags = await shownTags(page);
  expect(tags.length).toBeGreaterThan(0);
  expect(tags.every((t) => t.role === null)).toBe(true);
});

test('role g (BR-22): on the start line each role line equals the role the Reveal card showed for that runner', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openApp(page);
  await toReveal(page, names(12));
  const reveal = await page.locator('.card[data-lane]').evaluateAll((cs) =>
    Object.fromEntries(cs.map((c) => [(c as HTMLElement).dataset.lane, c.querySelector('.role-name')?.textContent ?? ''])),
  );
  await toLineButton(page).click();
  await flowIs(page, 'Ready', 10_000);
  await waitFrames(page, 5);
  const tags = (await shownTags(page)).filter((t) => t.role !== null);
  expect(tags.length).toBeGreaterThan(0);
  for (const t of tags) expect(t.role, `lane ${t.lane}`).toBe(cap(reveal[String(t.lane)] as string));
});

// AC-FE-17 d: 0 overlaps is asserted. The "≥ 48 of 50 shown" target is REPORTED: it missed at cap 22 (21 shown) and at
// A-421's cap 18 (21 shown), and name-only tags show 24, so the miss is the dense pack, not the role line. Virgo,
// 2026-12-18: "Restore cap 22"; the 48 target stays unmet and is on his G4 list.
test('role dense d: the S2 pack at 30%, seed 20261210, 60 s, 1920x1080, longest role names: 0 overlapping tags; tags shown reported', async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  // rolesort=longest: every role line shows the registry's longest name, the worst case of "longest names dealt first"
  await page.goto('arena.html?n=200&seed=20261210&clock=60&lang=vi&rolesort=longest');
  await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
  const f = await page.evaluate(
    () =>
      new Promise<{ center: number; drawn: number; shown: number; withRole: number; small: number; overlaps: number }>((resolve) => {
        const step = () => {
          const tr = window.__arenaTest!.trace() as { view: { center: number }; shown: unknown[] };
          if (tr.view.center < 0.3) return requestAnimationFrame(step);
          const tags = [...document.querySelectorAll<HTMLElement>('[data-testid=name-tag]:not([hidden])')];
          const boxes = tags.map((t) => t.getBoundingClientRect());
          let overlaps = 0;
          for (let i = 0; i < boxes.length; i++)
            for (let j = i + 1; j < boxes.length; j++) {
              const a = boxes[i]!;
              const b = boxes[j]!;
              if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlaps++;
            }
          resolve({
            center: tr.view.center,
            drawn: tr.shown.length,
            shown: tags.length,
            withRole: tags.filter((t) => !(t.querySelector('.ar-tag-role') as HTMLElement).hidden).length,
            small: tags.filter((t) => t.classList.contains('small')).length,
            overlaps,
          });
        };
        requestAnimationFrame(step);
      }),
  );
  info.annotations.push({ type: 'AC-FE-17 d (NEEDS-DECISION)', description: `${f.shown} of 50 tags shown (target 48), drawn ${f.drawn}` });
  console.log(`AC-FE-17 d dense frame (cap 22): center ${f.center.toFixed(3)} drawn ${f.drawn} shown ${f.shown} with role ${f.withRole} small ${f.small} overlaps ${f.overlaps}`);
  await shot(page, 'tags-role-dense-vi');
  expect(f.overlaps).toBe(0);
});

// ---------- seeded races (AC-FE-13, T-FE-15; AC-FE-17 e and NFR-52, T-FE-20) ----------

// WI-20261223-03, NFR-52's baseline: main's visible tag means in these same six 180 s races, measured at 0bb89f6a, before
// this item (docs/delivery/WI-20261223-03/evidence/nfr-52-main-180s.md). Virgo's ruling of 2026-12-25 ("New 180 s
// baseline"); the 85% floor is unchanged. It replaces Task 6.a's means, which came from 60 s races.
const MAIN_180_MEAN: Record<string, number> = {
  'leader 1': 18.94121134275269,
  'leader 2': 18.490331491712706,
  'leader 3': 19.111617312072894,
  'found 1': 19.682343641932615,
  'found 2': 18.81945540647198,
  'found 3': 19.316034465682876,
};

// Virgo's ruling of 2026-12-24 ("Check it at 180 s"): the seeded races run at the 180 s preset, where the course factor is 1.
// At 60 s the view is now 3x wider by design; NFR-45 and NFR-46 stay gated at 30 s and 60 s in same-speed.spec.ts (tags).
test.describe('seeded: 3 races of 200 runners at 180 s, 1920x1080, the leader followed and a found runner followed through search', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  for (const mode of ['leader', 'found'] as const) {
    for (const seed of [1, 2, 3]) {
      test(`seeded ${mode} seed ${seed}: no tag overlap, key tags always shown, at most 50, the followed runner at 35-45%, pans ≤ 400 ms`, async ({ page }) => {
        test.setTimeout(330_000);
        await page.goto(`arena.html?n=200&seed=${seed}&clock=180&lang=vi`);
        await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
        if (mode === 'found') {
          // 2 s after GO, through the product's search: the runner ranked 5th then (as Task 6.a's find=5)
          await page.waitForTimeout(2000);
          const lane = Number(await page.locator('ol [data-testid=leaderboard-row]').nth(4).getAttribute('data-lane'));
          await page.getByTestId('find-input').fill(String(lane + 1));
          await page.getByTestId('find-input').press('Enter');
          await expect(page.getByTestId('follow-status')).toHaveText(`Đang theo dõi ${lane + 1}`);
          await page.getByTestId('find-input').blur();
        }
        // at most 50 tags, and the share of shown tags with a role line (NFR-52), sampled every frame in the page
        const sampled = page.evaluate(
          () =>
            new Promise<{ max: number; roleShare: number }>((resolve) => {
              let m = 0;
              let shown = 0;
              let roles = 0;
              const f = () => {
                const tags = document.querySelectorAll<HTMLElement>('[data-testid=name-tag]:not([hidden])');
                m = Math.max(m, tags.length);
                shown += tags.length;
                for (const t of tags) if (!(t.querySelector('.ar-tag-role') as HTMLElement).hidden) roles++;
                if ((window as unknown as { __arenaPerf?: unknown }).__arenaPerf) resolve({ max: m, roleShare: shown ? roles / shown : 0 });
                else requestAnimationFrame(f);
              };
              requestAnimationFrame(f);
            }),
        );
        await expect.poll(() => page.evaluate(() => (window as unknown as { __arenaPerf?: unknown }).__arenaPerf), { timeout: 300_000 }).toBeTruthy();
        const p = (await page.evaluate(() => (window as unknown as { __arenaPerf: Record<string, number> }).__arenaPerf))!;
        const { max, roleShare } = await sampled;
        const base = MAIN_180_MEAN[`${mode} ${seed}`] as number;
        console.log(
          `AC-FE-13/17 seed ${seed} ${mode}: tagCollisionFrames ${p.tagCollisionFrames} keyTagMissingFrames ${p.keyTagMissingFrames} visibleTagsMean ${p.visibleTagsMean} (main at 180 s ${base.toFixed(2)}, ${((p.visibleTagsMean! / base) * 100).toFixed(1)}%) visibleTagsMax ${max} roleLineShare ${roleShare.toFixed(3)} followedXShare ${p.followedXShare} longestPanMs ${p.longestPanMs} racingFrames ${p.racingFrames}`,
        );
        expect(p.racingFrames).toBeGreaterThan(0);
        expect(p.tagCollisionFrames).toBe(0); // (a), icons and pointer inside each box
        expect(p.keyTagMissingFrames).toBe(0); // (b)
        expect(max).toBeLessThanOrEqual(50); // (c)
        expect(p.followedXShare).toBeGreaterThanOrEqual(0.95); // (d)
        expect(p.longestPanMs).toBeLessThanOrEqual(400); // (e)
        expect(p.visibleTagsMean).toBeGreaterThanOrEqual(0.85 * base); // NFR-52 (AC-FE-17 e)
      });
    }
  }
});

// WI-20261222-01 AC-FE-08 a (FR-188, G-05): under a theme with tagRim, tags, chips and find-list rows carry a 1 px
// #C9C3EE outline at offset 0; under Normal none does.
test('rim: Christmas puts a 1 px muted outline on tags, chips and find rows; Normal none', async ({ page }) => {
  const outlines = () =>
    page.evaluate(() => {
      const sel = '[data-testid=name-tag]:not([hidden]), .ar-marker:not([hidden]), .ar-arch-chip:not([hidden]), .ar-find-option';
      return [...document.querySelectorAll<HTMLElement>(sel)].map((e) => {
        const c = getComputedStyle(e);
        return `${e.className.split(' ')[0]} ${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor} ${c.outlineOffset}`;
      });
    });
  for (const theme of ['christmas', 'normal']) {
    await open(page, `n=40&seed=7&clock=60&lang=vi&hold=1&theme=${theme}`);
    await page.getByTestId('find-input').fill('Người chạy 00');
    await expect(page.locator('.ar-find-option').first()).toBeVisible();
    const root = page.getByTestId('arena-root');
    const got: string[] = [];
    for (const c of [0.02, 0.1]) {
      await page.evaluate((v) => window.__arenaTest!.viewAt(v), c);
      await waitFrames(page, 3);
      got.push(...(await outlines()));
    }
    expect(got.some((x) => x.startsWith('ar-tag'))).toBe(true);
    expect(got.some((x) => x.startsWith('ar-marker'))).toBe(true);
    expect(got.some((x) => x.startsWith('ar-arch-chip'))).toBe(true);
    expect(got.some((x) => x.startsWith('ar-find-option'))).toBe(true);
    if (theme === 'christmas') {
      await expect(root).toHaveAttribute('data-rim', '');
      for (const x of got) expect(x).toMatch(/ solid 1px rgb\(201, 195, 238\) 0px$/);
      await shot(page, 'tags-rim-christmas');
    } else {
      await expect(root).not.toHaveAttribute('data-rim');
      for (const x of got) expect(x).not.toMatch(/rgb\(201, 195, 238\)/);
    }
  }
});

// Rules card and Setup (WI-20261210-01 AC-FE-18; WI-03 TC-01 to TC-05, TC-19, TC-23).
import { expect, test } from '@playwright/test';
import { app, continueRules, dealButton, evidence, fillSetup, flowIs, langFromStartLine, LONG_NAME, names, openApp, presetRadio, raceToPodium, screen, setLang, startButton, stateIs, toLineButton, toReady, toReveal, buttonNamed } from './app-helpers';
import type { Page } from '@playwright/test';
import { readdirSync, statSync } from 'node:fs';
import { listMusic, RESERVED } from '../src/build/music-files';

const ROSTER = '**/role-roster-195-*.json';
const dealReason = (page: import('@playwright/test').Page) => page.locator('#setup-deal-reason');

test('TC-01: the roster loads at start and Setup is usable', async ({ page }) => {
  const roster = page.waitForResponse((r) => /role-roster-195-.*\.json$/.test(r.url()));
  await page.goto('./');
  const res = await roster;
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('json');
  await expect(app(page)).toHaveAttribute('data-roster', 'ok');
  await continueRules(page);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await evidence(page, 'setup-empty-vi');
  await fillSetup(page, ['An', 'Bình', 'Chi']);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
  await evidence(page, 'setup-success-vi');
  await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only: set there, kept for Setup (A-441)
  await fillSetup(page, ['An', 'Bình', 'Chi']);
  await evidence(page, 'setup-success-en');
  await fillSetup(page, []);
  await evidence(page, 'setup-empty-en');
});

test('Setup loading: usable at once while the roster check runs', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  await page.route(ROSTER, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('./');
  await expect(screen(page, 'rules')).toBeVisible(); // AC-FE-18 a: static, usable before the roster loads
  await continueRules(page);
  await expect(screen(page, 'setup')).toBeVisible();
  await fillSetup(page, ['An']);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(dealReason(page)).toHaveText('Đang tải dữ liệu vai…');
  await evidence(page, 'setup-loading-vi');
  // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only: before the first race the page is in Vietnamese, so the English loading line is not reachable
  release();
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
});

const broken: [string, Parameters<import('@playwright/test').Route['fulfill']>[0], RegExp][] = [
  ['status 404', { status: 404, body: 'gone' }, /Không tải được dữ liệu vai/],
  ['200 with text/html', { status: 200, contentType: 'text/html', body: '<!doctype html><p>hi' }, /Không tải được dữ liệu vai/],
  ['JSON without a roles array', { status: 200, contentType: 'application/json', body: '{"note":"x"}' }, /Không tải được dữ liệu vai/],
];
for (const [label, answer, panel] of broken) {
  test(`TC-02: ${label} shows role data is unavailable and keeps Deal the roles disabled`, async ({ page }) => {
    await page.route(ROSTER, (route) => route.fulfill(answer));
    await openApp(page, '', 'unavailable');
    await expect(page.getByRole('alert')).toHaveText(panel);
    await fillSetup(page, ['An', 'Bình']);
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
    await dealButton(page).focus(); // Playwright will not click an aria-disabled button; Enter still activates it
    await page.keyboard.press('Enter');
    await expect(app(page)).not.toHaveAttribute('data-state', /./);
    if (label === 'status 404') {
      await evidence(page, 'setup-error-unavailable-vi');
      // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only: no race can start without the roster, so English is not reachable here
    }
  });
}

test('TC-02: a role with faction "village" stops the game with REGISTRY_FACTION_INVALID and its id', async ({ page }) => {
  await page.route(ROSTER, async (route) => {
    const res = await route.fetch();
    const json = await res.json();
    json.roles[0].faction = 'village';
    await route.fulfill({ response: res, json });
  });
  await openApp(page, '', 'invalid');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Không thể bắt đầu: dữ liệu vai có 1 lỗi');
  await expect(alert).toContainText('REGISTRY_FACTION_INVALID: V001');
  await fillSetup(page, ['An']);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
  await evidence(page, 'setup-error-invalid-vi');
  // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only: no race can start with an invalid roster, so English is not reachable here
});

test.describe('TC-03: Setup blocks an invalid list or clock', () => {
  test.beforeEach(async ({ page }) => openApp(page));

  test('201 names show "201 / 200"', async ({ page }) => {
    await fillSetup(page, names(201));
    await expect(page.getByText('201 / 200', { exact: true })).toBeVisible();
    await expect(page.getByText('201 tên, tối đa 200. Xoá bớt 1 tên.')).toBeVisible();
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(dealReason(page)).toHaveText('Sửa 1 lỗi ở trên để chia vai.');
  });

  test('"An" on line 2 and " an " on line 9 are both marked as duplicates', async ({ page }) => {
    const list = ['Bình', 'An', 'Chi', 'Dũng', 'Em', 'Giang', 'Hà', 'Khoa', ' an '];
    await fillSetup(page, list);
    await expect(page.getByRole('button', { name: 'Dòng 2 và 9 trùng tên: An' })).toBeVisible();
    await expect(page.locator('.chip.marked')).toHaveCount(2);
    await expect(page.locator('.chip.marked .chip-no')).toHaveText(['2', '9']);
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
    // The issue moves focus and selection to the line.
    await page.getByRole('button', { name: 'Dòng 2 và 9 trùng tên: An' }).click();
    const sel = await page.locator('#setup-names').evaluate((t: HTMLTextAreaElement) => t.value.slice(t.selectionStart, t.selectionEnd));
    expect(sel).toBe('An');
  });

  test('a 41-code-point name on line 4 is marked too long; more than 5 issues collapse', async ({ page }) => {
    await fillSetup(page, ['A', 'B', 'C', `${LONG_NAME}x`, 'E']);
    await expect(page.getByRole('button', { name: 'Dòng 4 dài 41 ký tự, tối đa 40' })).toBeVisible();
    await expect(page.locator('.chip.marked .chip-tag')).toHaveText('⚠ Quá dài');
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
    await fillSetup(page, ['x', 'x', 'y', 'y', 'z', 'z', 'w', 'w', 'v', 'v', 'u', 'u', 't', 't']);
    await expect(page.locator('.issues li')).toHaveCount(6);
    await expect(page.getByText('Và 2 lỗi khác. Sửa các lỗi trên để xem tiếp.')).toBeVisible();
    await evidence(page, 'setup-error-issues-vi');
    await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only
    await fillSetup(page, ['x', 'x', 'y', 'y', 'z', 'z', 'w', 'w', 'v', 'v', 'u', 'u', 't', 't']);
    await expect(page.getByText('And 2 more issues. Fix the ones above to see them.')).toBeVisible();
    await evidence(page, 'setup-error-issues-en');
  });

  test('an empty list says so; activating the disabled button announces the reason and does nothing', async ({ page }) => {
    await expect(page.getByText('0 / 200', { exact: true })).toBeVisible();
    await expect(dealReason(page)).toHaveText('Chưa có tên nào. Dán danh sách vào ô trên.');
    await dealButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.screen-setup [aria-live=polite].sr-only')).toHaveText('Chưa có tên nào. Dán danh sách vào ô trên.');
    await expect(app(page)).toHaveAttribute('data-state', 'SETUP');
  });
});

test('TC-04: the credit names the roster as original and unofficial; no visible string calls a role official', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('.screen-setup .credit')).toHaveText(
    'Bộ vai: Ma Sói: The Grand Grimoire, bộ vai gốc không chính thức, lấy cảm hứng từ Ultimate Deluxe.',
  );
  await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only
  await expect(page.locator('.screen-setup .credit')).toHaveText('Roles: Ma Sói: The Grand Grimoire, an original unofficial roster inspired by Ultimate Deluxe.');
  // What the page shows; the string tables themselves are checked in src/app/seam.test.ts.
  const texts = await page.evaluate(() => document.body.innerText);
  expect(texts.replace(/unofficial/gi, '')).not.toMatch(/official/i);
  expect(texts.replace(/không chính thức/gi, '')).not.toMatch(/chính thức/i);
});

test('TC-05: a reload forgets the session', async ({ page }) => {
  await openApp(page);
  await toReady(page, names(50), 60);
  await page.getByRole('button', { name: 'Bắt đầu đua' }).click();
  await stateIs(page, 'RACING', 10_000);
  await page.reload();
  await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
  await expect(page.locator('#setup-names')).toHaveValue('');
  await expect(screen(page, 'rules')).toBeVisible(); // FR-42: a load shows the Rules card, options at their defaults
  await continueRules(page);
  await expect(presetRadio(page, 60)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
});

test('TC-19: a name that looks like markup stays text, and no name leaves the page', async ({ page }) => {
  const evil = '<img src=x onerror=alert(1)>';
  const dialogs: string[] = [];
  page.on('dialog', (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  const requests: string[] = [];
  page.on('request', (r) => requests.push(`${r.url()} ${r.postData() ?? ''}`));
  await openApp(page, '?seed=7');
  const start = page.url();
  await toReveal(page, [evil, 'An'], 30);
  await expect(page.locator('.card-name', { hasText: evil })).toHaveText(evil);
  await toLineButton(page).click();
  await raceToPodium(page);
  await expect(page.locator('.podium-name', { hasText: evil })).toHaveText(evil);
  await expect(page.locator('img[src=x]')).toHaveCount(0);
  expect(dialogs).toEqual([]);
  expect(page.url()).toBe(start);
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).toBe('{}{}');
  // Match the raw, percent-decoded and plus-decoded forms of each request, case-insensitively (RV-QA-04).
  const forms = (r: string) => {
    let d = r;
    try { d = decodeURIComponent(r.replace(/\+/g, ' ')); } catch { /* keep raw */ }
    return `${r}\n${d}`.toLowerCase();
  };
  expect(requests.filter((r) => /onerror|<img/.test(forms(r)))).toEqual([]);
  expect(requests.filter((r) => /\?/.test(r.split(' ')[0]!) && !/\?seed=7$/.test(r.split(' ')[0]!))).toEqual([]); // no query on any request but the debug seed
});

test('TC-23: no fullscreen in this browser; the sound toggle only flips its state', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false }));
  await openApp(page);
  await toReady(page, ['An'], 30); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only (AC-FE-19 d): the toggles are reached on the start line
  const fs = page.getByRole('button', { name: 'Toàn màn hình' });
  await expect(fs).toHaveAttribute('aria-disabled', 'true');
  await expect(fs).toHaveAccessibleDescription('Trình duyệt này không hỗ trợ toàn màn hình.');
  await fs.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
  const sound = page.getByRole('button', { name: 'Âm thanh' });
  const before = await page.getByTestId('leaderboard-list').innerText();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect(sound).toBeFocused();
  await expect.poll(() => page.getByTestId('leaderboard-list').innerText()).toBe(before);
  await expect(app(page)).toHaveAttribute('data-flow', 'Ready');
  await evidence(page, 'toggles-error-fullscreen-vi');
  await setLang(page, 'en');
  await expect(page.getByRole('button', { name: 'Fullscreen' })).toHaveAccessibleDescription('Fullscreen is not available in this browser.');
  await evidence(page, 'toggles-error-fullscreen-en');
});

test.describe('AC-FE-18: Rules card and clock presets', () => {
  test('(a) a load shows the Rules card: three statements, Tiếp tục focused, the credit line', async ({ page }) => {
    await openApp(page, '', 'ok', 'keep');
    const card = screen(page, 'rules');
    await expect(card).toBeVisible();
    await flowIs(page, 'Rules');
    await expect(card.locator('.rules-list li')).toHaveCount(3);
    await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeFocused();
    await expect(card.getByText(/bộ vai gốc không chính thức/)).toBeVisible();
    await evidence(page, 'rules-success-vi');
    // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only: set on the start line, the language stays for the Rules card New race shows
    await continueRules(page);
    await toReady(page, names(2), 30);
    await setLang(page, 'en');
    await buttonNamed(page, 'new_race').click();
    await flowIs(page, 'Rules');
    await expect(card.getByText('How the race works')).toBeVisible();
    await evidence(page, 'rules-success-en');
    await continueRules(page);
    await expect(screen(page, 'setup')).toBeVisible();
    await expect(screen(page, 'setup').getByText(/original unofficial roster/)).toBeVisible();
  });

  test('(b, c) seven presets, 60 s selected with a check; the window reads 51 to 57, then 153 to 171 at 180 s, then the Marathon 510 to 570', async ({ page }) => {
    await openApp(page);
    const group = page.getByRole('radiogroup', { name: 'Đồng hồ cuộc đua' });
    await expect(group.getByRole('radio')).toHaveCount(7);
    await expect(presetRadio(page, 60)).toHaveAttribute('aria-checked', 'true');
    await expect(presetRadio(page, 60).locator('.preset-tick')).toBeVisible();
    const win = page.getByTestId('preset-window');
    await expect(win).toHaveAttribute('aria-live', 'polite');
    await expect(win).toHaveText('Người về đích đầu tiên dự kiến sau 51 đến 57 giây');
    await evidence(page, 'setup-empty-presets-vi');
    await presetRadio(page, 180).click();
    await expect(win).toHaveText('Người về đích đầu tiên dự kiến sau 153 đến 171 giây');
    await page.keyboard.press('ArrowRight');
    await expect(presetRadio(page, 300)).toHaveAttribute('aria-checked', 'true');
    await expect(presetRadio(page, 300)).toBeFocused();
    // WI-20261223-03 AC-FE-06 (FR-243, FR-244, FR-248): the seventh preset is the Marathon, last in the group
    await page.keyboard.press('ArrowRight');
    const marathon = presetRadio(page, 600);
    await expect(marathon).toHaveAttribute('aria-checked', 'true');
    await expect(marathon).toBeFocused();
    await expect(marathon).toHaveText(/Marathon · 10:00/);
    await expect(win).toHaveText('Người về đích đầu tiên dự kiến sau 510 đến 570 giây');
  });

  test('(e) no control for pacing or prize places; the fixed-rules line says so', async ({ page }) => {
    await openApp(page);
    await expect(page.getByText('Ba giải: nhất, nhì, ba. Tốc độ được canh theo đồng hồ, như nhau cho mọi người.')).toBeVisible();
    await expect(screen(page, 'setup').locator('input:not([type=checkbox]), select:not(#setup-music):not(#setup-theme)')).toHaveCount(0); // WI-20261216-01, WI-20261222-01: the race-music and theme selects are the only selects
    await expect(screen(page, 'setup').getByRole('checkbox')).toHaveCount(1);
  });

  test('(a, f) options kept across New race, Rules card off shows Setup directly; reset on reload', async ({ page }) => {
    await openApp(page);
    await page.getByLabel('Hiện thẻ luật chơi khi bắt đầu').uncheck();
    await toReady(page, names(3), 90);
    await buttonNamed(page, 'new_race').click();
    await flowIs(page, 'Assembly');
    await expect(screen(page, 'setup')).toBeVisible();
    await expect(presetRadio(page, 90)).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByLabel('Hiện thẻ luật chơi khi bắt đầu')).not.toBeChecked();
    await expect(page.locator('#setup-names')).toHaveValue(names(3).join('\n'));
    await page.reload();
    await expect(screen(page, 'rules')).toBeVisible();
    await continueRules(page);
    await expect(presetRadio(page, 60)).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByLabel('Hiện thẻ luật chơi khi bắt đầu')).toBeChecked();
  });
});

// WI-20261216-01 AC-FE-05 (FR-120, FR-121, FR-126, NFR-56, A-407, A-414): the race-music dropdown.
// WI-20261221-01 AC-FE-03 (FR-145, FR-146): only the folder files, in the plugin's order, labels the same in both
// languages, the first selected. A-482: the tracks come from listMusic over the real folder, so adding a file needs no
// test edit (the arrow-key and pick cases need at least three files, as today's folder has).
const MUSIC_DIR = 'public/music';
const FOLDER_TRACKS = listMusic(
  readdirSync(MUSIC_DIR, { withFileTypes: true }).map((d) => ({ name: d.name, isFile: d.isFile(), bytes: d.isFile() ? statSync(`${MUSIC_DIR}/${d.name}`).size : 0 })),
  RESERVED,
).tracks;
const TRACK_IDS = FOLDER_TRACKS.map((t) => t.id);
const TRACK_LABELS = FOLDER_TRACKS.map((t) => t.label);
const [FIRST, SECOND, THIRD] = TRACK_IDS as [string, string, string];
const fileOf = (id: string) => `**/${FOLDER_TRACKS.find((t) => t.id === id)!.file}`;
const music = (page: Page) => page.locator('#setup-music');
/** WCAG relative-luminance contrast of two computed `rgb()` colours. */
const contrast = (a: string, b: string) => {
  const lum = (c: string) => {
    const [r, g, bl] = c.match(/[\d.]+/g)!.slice(0, 3).map((x) => Number(x) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};
const sky = (page: Page) => page.locator('.screen-setup .app-stage').evaluate((e) => getComputedStyle(e).backgroundColor);

test.describe('AC-FE-05: race music', () => {
  test('(a, g) music: one labelled select, the folder files in the plugin\'s order with the first selected, between the presets and the names in tab order, in the tokens', async ({ page }) => {
    expect(TRACK_IDS.length).toBeGreaterThanOrEqual(3);
    await openApp(page);
    await expect(screen(page, 'setup').locator('select')).toHaveCount(2); // the music and (WI-20261222-01) the theme
    await expect(page.getByLabel('Nhạc cuộc đua')).toHaveAttribute('id', 'setup-music');
    await expect(page.locator('label[for=setup-music]')).toHaveText('Nhạc cuộc đua');
    await expect(music(page).locator('option')).toHaveText(TRACK_LABELS);
    expect(await music(page).locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))).toEqual(TRACK_IDS);
    await expect(music(page)).toHaveValue(FIRST);
    await presetRadio(page, 60).focus();
    const order: string[] = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement?.id ?? ''));
    }
    expect(order).toEqual(['setup-music', 'setup-theme', 'setup-show-rules', 'setup-names']);
    const st = await music(page).evaluate((e) => {
      const c = getComputedStyle(e);
      const p = getComputedStyle(document.querySelector('.preset')!);
      return { font: c.fontFamily, radius: c.borderTopLeftRadius, presetRadius: p.borderTopLeftRadius, border: c.borderTopColor, presetBorder: p.borderTopColor, colors: [c.color, c.backgroundColor, c.borderTopColor, c.outlineColor] };
    });
    expect(st.font).toContain('Be Vietnam Pro');
    expect(st.radius).toBe(st.presetRadius);
    expect(st.border).toBe(st.presetBorder);
    expect(st.colors).not.toContain('rgb(255, 210, 63)'); // R-019: no yellow accent on the setup's light ground
  });

  test('(c) music: Tab reaches it with a visible focus ring of at least 3:1; ArrowDown and ArrowUp change the pick', async ({ page }) => {
    await openApp(page);
    await presetRadio(page, 60).focus();
    await page.keyboard.press('Tab');
    await expect(music(page)).toBeFocused();
    const ring = await music(page).evaluate((e) => {
      const c = getComputedStyle(e);
      return { style: c.outlineStyle, width: parseFloat(c.outlineWidth), color: c.outlineColor };
    });
    expect(ring.style).toBe('solid');
    expect(ring.width).toBeGreaterThanOrEqual(2);
    expect(contrast(ring.color, await sky(page))).toBeGreaterThanOrEqual(3);
    await page.keyboard.press('ArrowDown');
    await expect(music(page)).toHaveValue(SECOND);
    await page.keyboard.press('ArrowDown');
    await expect(music(page)).toHaveValue(THIRD);
    await page.keyboard.press('ArrowUp');
    await expect(music(page)).toHaveValue(SECOND);
    await evidence(page, 'setup-music-focus-vi');
  });

  test('(d) music: changing the language changes the label, keeps the names (the same in both languages) and keeps the pick', async ({ page }) => {
    await openApp(page);
    await music(page).selectOption(SECOND);
    await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only; the pick survives New race (e)
    await expect(page.locator('label[for=setup-music]')).toHaveText('Race music');
    await expect(music(page).locator('option')).toHaveText(TRACK_LABELS);
    await expect(music(page)).toHaveValue(SECOND);
    await evidence(page, 'setup-music-success-en');
    await langFromStartLine(page, 'vi');
    await expect(music(page)).toHaveValue(SECOND);
    await expect(music(page).locator('option:checked')).toHaveText(TRACK_LABELS[1]!);
    await evidence(page, 'setup-music-success-vi');
  });

  test('(e) music: the pick survives Race again and New race; a reload selects the first track; nothing is stored', async ({ page }) => {
    await openApp(page);
    await music(page).selectOption(THIRD);
    await toReady(page, names(3), 30);
    await raceToPodium(page);
    await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
    await buttonNamed(page, 'race_again').click();
    await flowIs(page, 'Ready');
    await buttonNamed(page, 'new_race').click();
    await continueRules(page);
    await expect(screen(page, 'setup')).toBeVisible();
    await expect(music(page)).toHaveValue(THIRD);
    expect(page.url()).not.toContain(encodeURIComponent(THIRD));
    expect(page.url()).not.toMatch(/tune|music/);
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
    await page.reload();
    await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
    await continueRules(page);
    await expect(music(page)).toHaveValue(FIRST);
  });

  test('(loading) music: shown with the session pick and usable like the presets while the roster loads', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    await page.route(ROSTER, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('./');
    await continueRules(page);
    await expect(app(page)).not.toHaveAttribute('data-roster', 'ok');
    await expect(music(page)).toBeVisible();
    await expect(music(page)).toHaveValue(FIRST);
    expect(await music(page).isEnabled()).toBe(await presetRadio(page, 60).isEnabled());
    await music(page).selectOption(THIRD);
    await expect(music(page)).toHaveValue(THIRD);
    await evidence(page, 'setup-music-loading-vi');
    release();
    await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
    await expect(music(page)).toHaveValue(THIRD);
  });

  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
    test(`(b, f) music: no clip, no overlap and text contrast ≥ 4.5:1 in both languages at ${size.width}×${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await openApp(page);
      for (const lang of ['vi', 'en'] as const) {
        if (lang === 'en') await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only
        const m = await page.evaluate(() => {
          const sel = document.querySelector<HTMLSelectElement>('#setup-music')!;
          const label = document.querySelector<HTMLElement>('label[for=setup-music]')!;
          const form = document.querySelector<HTMLElement>('.setup-form')!;
          // size the closed select to its longest option, the worst case (AC-FE-05 f)
          const keep = sel.value;
          let worst = { clip: 0, text: '' };
          for (const o of sel.options) {
            sel.value = o.value;
            const clip = sel.scrollWidth - sel.clientWidth;
            if (clip >= worst.clip) worst = { clip, text: o.text };
          }
          sel.value = keep;
          const box = (e: Element) => e.getBoundingClientRect();
          const overlaps = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          const others = [...document.querySelectorAll('.screen-setup .preset, #setup-show-rules, .screen-setup .check-label, #setup-names, .screen-setup .window')];
          const c = getComputedStyle(sel);
          return {
            worst,
            labelClip: label.scrollWidth - label.clientWidth,
            inForm: box(sel).right <= box(form).right && box(label).right <= box(form).right,
            overlap: others.filter((o) => overlaps(box(o), box(sel)) || overlaps(box(o), box(label))).map((o) => o.className || o.id),
            text: [c.color, c.backgroundColor],
            label: getComputedStyle(label).color,
          };
        });
        expect(m.worst.clip, `${lang} ${m.worst.text}`).toBeLessThanOrEqual(0);
        expect(m.labelClip, lang).toBeLessThanOrEqual(0);
        expect(m.inForm, lang).toBe(true);
        expect(m.overlap, lang).toEqual([]);
        expect(contrast(m.text[0]!, m.text[1]!), lang).toBeGreaterThanOrEqual(4.5);
        expect(contrast(m.label, await sky(page)), lang).toBeGreaterThanOrEqual(4.5);
        if (size.width === 1280) {
          // The native popup is drawn outside the page, so the whole list is shown in-page for the screenshot.
          await music(page).evaluate((e, n) => ((e as HTMLSelectElement).size = n), TRACK_IDS.length);
          await evidence(page, `setup-music-open-${lang}`);
          await music(page).evaluate((e) => ((e as HTMLSelectElement).size = 0));
        }
      }
    });
  }
});

// WI-20261216-01 v2 AC-FE-12 a, b, c (FR-128 to FR-131, NFR-60): the file track's status line by the dropdown.
const musicStatus = (page: Page) => page.locator('#setup-music-status');
const LOADING = { vi: 'Đang tải nhạc…', en: 'Loading music…' };
// WI-20261221-01 FR-151, word for word
const FAILED = { vi: 'Không tải được nhạc, cuộc đua sẽ không có nhạc. Chọn bài khác hoặc tải lại trang để thử lại.', en: "Couldn't load the music; the race will have no music. Pick another track or reload the page to retry." };

test.describe('AC-FE-12: race music file status', () => {
  test('WI-20261221-01 AC-FE-04 (b) music status at load: Loading music shows while the default downloads and clears when the download ends, before any tap', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    await page.route(fileOf(FIRST), async (route) => {
      await held;
      await route.continue();
    });
    await openApp(page, '', 'ok', 'keep'); // no tap: the Rules card stays, so the context is never unlocked
    await expect(musicStatus(page)).toHaveText(LOADING.vi, { timeout: 15_000 });
    await expect(musicStatus(page)).toHaveAttribute('role', 'status');
    release();
    await expect(musicStatus(page)).toHaveText('', { timeout: 30_000 }); // fetched: no line, though decoding waits for the tap (A-508)
    await expect(musicStatus(page)).toHaveAttribute('data-status', 'fetched'); // RV-fe-1-01: the state stays readable
    expect(await page.evaluate(() => (window as unknown as { __audioState: { context_state: string } }).__audioState.context_state)).toBe('none');
    await continueRules(page);
    await expect(music(page)).toHaveValue(FIRST);
    await expect(musicStatus(page)).toHaveText('');
    await expect(musicStatus(page)).toHaveAttribute('data-status', 'ready', { timeout: 30_000 }); // decoded after the tap
  });

  test('WI-20261221-01 AC-FE-04 (b) music status at load: a tap during the default\'s download keeps the line until the file is ready', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    await page.route(fileOf(FIRST), async (route) => {
      await held;
      await route.continue();
    });
    await openApp(page); // the Continue tap unlocks while the download is held
    await expect(musicStatus(page)).toHaveText(LOADING.vi, { timeout: 15_000 });
    await evidence(page, 'setup-music-default-loading-vi');
    await expect(musicStatus(page)).toHaveAttribute('data-status', 'loading');
    release();
    await expect(musicStatus(page)).toHaveText('', { timeout: 30_000 });
    await expect(musicStatus(page)).toHaveAttribute('data-status', 'ready');
    await expect(music(page)).toHaveValue(FIRST);
    await evidence(page, 'setup-music-default-success-vi');
  });

  test('(a, b) music status: a pick shows Loading music at once, a polite status, cleared when ready', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    await page.route(fileOf(SECOND), async (route) => {
      await held;
      await route.continue();
    });
    await openApp(page);
    await expect(musicStatus(page)).toHaveAttribute('role', 'status');
    await expect(musicStatus(page)).toHaveText('', { timeout: 30_000 }); // the default, fetched at load, is decoded after the tap
    const t0 = Date.now();
    await music(page).selectOption(SECOND);
    await expect(musicStatus(page)).toHaveText(LOADING.vi, { timeout: 100 });
    console.log(`music status shown in ${Date.now() - t0} ms (includes the round trip)`);
    await evidence(page, 'setup-music-file-loading-vi');
    release();
    await expect(musicStatus(page)).toHaveText('', { timeout: 30_000 });
    await evidence(page, 'setup-music-file-success-vi');
  });

  test('(c) music status: an aborted request shows the failure text in both languages, unclipped; Deal the roles stays usable', async ({ page }) => {
    await page.route(fileOf(SECOND), (route) => route.abort());
    await openApp(page);
    await music(page).selectOption(SECOND);
    await expect(musicStatus(page)).toHaveText(FAILED.vi, { timeout: 15_000 });
    await fillSetup(page, ['An', 'Bình']);
    await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
    for (const lang of ['vi', 'en'] as const) {
      if (lang === 'en') {
        await langFromStartLine(page, 'en'); // A-382 (T-FE-22, AC-FE-19): VI/EN sits on the race screen only; New race keeps the pick, so pick again to fail again
        await music(page).selectOption(FIRST);
        await music(page).selectOption(SECOND);
        await fillSetup(page, ['An', 'Bình']);
      }
      await expect(musicStatus(page)).toHaveText(FAILED[lang], { timeout: 15_000 });
      const clip = await musicStatus(page).evaluate((e) => {
        const form = document.querySelector('.setup-form')!.getBoundingClientRect();
        const r = e.getBoundingClientRect();
        return { x: e.scrollWidth - e.clientWidth, inside: r.right <= form.right };
      });
      expect(clip.x, lang).toBeLessThanOrEqual(0);
      expect(clip.inside, lang).toBe(true);
      await evidence(page, `setup-music-file-error-${lang}`);
    }
    await music(page).selectOption(FIRST);
    await expect(musicStatus(page)).toHaveText('', { timeout: 30_000 });
  });

  // RV-fe-2-01, Q-10, A-510: with no AudioContext the failure text must show from the page load and stay, through a
  // pick, Deal and a late audio chunk, and no file may ever be requested (it could never be decoded).
  const noAudioContext = (page: Page) =>
    page.addInitScript(() => {
      delete (window as { AudioContext?: unknown }).AudioContext;
    });
  const musicRequests = (page: Page) => {
    const seen: string[] = [];
    page.on('request', (r) => /\/music\//.test(r.url()) && seen.push(r.url()));
    return seen;
  };
  const audioModuleLoaded = (page: Page) => expect.poll(() => page.evaluate(() => '__audioState' in window), { timeout: 15_000 }).toBe(true);

  test('(b) music status RV-fe-2-01: no AudioContext, chunk loaded: the failure text shows at load and stays through a pick and Deal; no request', async ({ page }) => {
    await noAudioContext(page);
    const seen = musicRequests(page);
    await openApp(page);
    await audioModuleLoaded(page);
    await expect(musicStatus(page)).toHaveText(FAILED.vi, { timeout: 5_000 });
    await music(page).selectOption(SECOND);
    await expect(musicStatus(page)).toHaveText(FAILED.vi, { timeout: 5_000 });
    await fillSetup(page, ['An', 'Bình']);
    await dealButton(page).click();
    await stateIs(page, 'READY', 10_000);
    await page.waitForTimeout(3_000); // the reviewer saw "Loading music…" 2 s and 7 s after Deal
    await expect(screen(page, 'setup')).toBeHidden();
    expect(await musicStatus(page).textContent()).toBe(FAILED.vi);
    expect(seen).toEqual([]);
  });

  test('(b) music status RV-fe-2-01: no AudioContext, the pick before the audio chunk loads: the failure text stays once it loads; no request', async ({ page }) => {
    await noAudioContext(page);
    const seen = musicRequests(page);
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    await page.route('**/assets/audio-*.js', async (route) => {
      await held;
      await route.continue();
    });
    await openApp(page);
    await music(page).selectOption(SECOND);
    await expect(musicStatus(page)).toHaveText(FAILED.vi, { timeout: 5_000 });
    release();
    await audioModuleLoaded(page);
    await page.waitForTimeout(3_000);
    await expect(musicStatus(page)).toHaveText(FAILED.vi);
    expect(seen).toEqual([]);
  });

  test('(b) music status: the failure text too when the audio module cannot load', async ({ page }) => {
    await page.route('**/assets/audio-*.js', (route) => route.abort()); // the app's dynamic audio chunk
    await openApp(page);
    await expect(musicStatus(page)).toHaveText(FAILED.vi, { timeout: 15_000 });
    await music(page).selectOption(SECOND);
    await expect(musicStatus(page)).toHaveText(FAILED.vi, { timeout: 15_000 });
  });
});

// WI-20261222-01 AC-FE-02 (FR-170, FR-171, A-541, A-542): the theme picker, a native select on its own row after the music.
const themeSel = (page: Page) => page.locator('#setup-theme');
const THEME_LABELS = { vi: ['Thường', 'Giáng Sinh', 'Chúc Mừng Năm Mới'], en: ['Normal', 'Christmas', 'Happy New Year'] };

test.describe('AC-FE-02: theme', () => {
  test('theme (a): labelled, after the music row, Christmas picked on a fresh load and after a reload; labels in the interface language', async ({ page }) => {
    await openApp(page, { today: '2026-12-20' }); // WI-20261223-02 Q-08: the default case sets its own day
    await expect(page.locator('label[for=setup-theme]')).toHaveText('Chủ đề');
    await expect(themeSel(page).locator('option')).toHaveText(THEME_LABELS.vi);
    await expect(themeSel(page)).toHaveValue('christmas');
    const below = await page.evaluate(() => document.querySelector('#setup-theme')!.getBoundingClientRect().top >= document.querySelector('#setup-music')!.getBoundingClientRect().bottom);
    expect(below).toBe(true);
    await evidence(page, 'setup-theme-success-vi');
    await themeSel(page).selectOption('normal');
    await page.reload();
    await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
    await continueRules(page);
    await expect(themeSel(page)).toHaveValue('christmas');
    expect(page.url()).not.toMatch(/theme|christmas|normal/);
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
  });

  test('theme (e): the pick survives Race again and New race; English labels after the language switch', async ({ page }) => {
    await openApp(page);
    await themeSel(page).selectOption('normal');
    await toReady(page, names(3), 30);
    await raceToPodium(page);
    await page.getByRole('button', { name: 'Kết quả chung cuộc' }).click();
    await buttonNamed(page, 'race_again').click();
    await flowIs(page, 'Ready');
    await setLang(page, 'en');
    await buttonNamed(page, 'new_race').click();
    await continueRules(page);
    await expect(screen(page, 'setup')).toBeVisible();
    await expect(themeSel(page)).toHaveValue('normal');
    await expect(page.locator('label[for=setup-theme]')).toHaveText('Theme');
    await expect(themeSel(page).locator('option')).toHaveText(THEME_LABELS.en);
    await evidence(page, 'setup-theme-success-en');
  });

  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
    test(`theme (f): no clip and no overlap in both languages at ${size.width}×${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await openApp(page);
      for (const lang of ['vi', 'en'] as const) {
        if (lang === 'en') await langFromStartLine(page, 'en');
        const m = await page.evaluate(() => {
          const sel = document.querySelector<HTMLSelectElement>('#setup-theme')!;
          const label = document.querySelector<HTMLElement>('label[for=setup-theme]')!;
          const form = document.querySelector<HTMLElement>('.setup-form')!;
          const keep = sel.value;
          let clip = 0;
          for (const o of sel.options) {
            sel.value = o.value;
            clip = Math.max(clip, sel.scrollWidth - sel.clientWidth);
          }
          sel.value = keep;
          const box = (e: Element) => e.getBoundingClientRect();
          const overlaps = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          const others = [...document.querySelectorAll('.screen-setup .preset, #setup-music, #setup-show-rules, .screen-setup .check-label, #setup-names, .screen-setup .window, .screen-setup .help')];
          return {
            clip,
            labelClip: label.scrollWidth - label.clientWidth,
            inForm: box(sel).right <= box(form).right && box(sel).bottom <= box(form).bottom + 1,
            overlap: others.filter((o) => overlaps(box(o), box(sel)) || overlaps(box(o), box(label))).map((o) => o.className || o.id),
          };
        });
        expect(m.clip, lang).toBeLessThanOrEqual(0);
        expect(m.labelClip, lang).toBeLessThanOrEqual(0);
        expect(m.inForm, lang).toBe(true);
        expect(m.overlap, lang).toEqual([]);
      }
    });
  }
});

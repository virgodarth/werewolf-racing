// Setup (AC-FE-01, AC-FE-02, AC-FE-09 f g, AC-FE-13): TC-01 to TC-05, TC-19, TC-23.
import { expect, test } from '@playwright/test';
import { app, dealButton, evidence, fillSetup, LONG_NAME, names, openApp, raceToWinner, screen, setLang, stateIs, toReady } from './app-helpers';

const ROSTER = '**/role-roster-195-*.json';
const dealReason = (page: import('@playwright/test').Page) => page.locator('#setup-deal-reason');

test('TC-01: the roster loads at start and Setup is usable', async ({ page }) => {
  const roster = page.waitForResponse((r) => /role-roster-195-.*\.json$/.test(r.url()));
  await page.goto('./');
  const res = await roster;
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('json');
  await expect(app(page)).toHaveAttribute('data-roster', 'ok');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await evidence(page, 'setup-empty-vi');
  await fillSetup(page, ['An', 'Bình', 'Chi']);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'false');
  await evidence(page, 'setup-success-vi');
  await setLang(page, 'en');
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
  await expect(screen(page, 'setup')).toBeVisible();
  await fillSetup(page, ['An']);
  await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(dealReason(page)).toHaveText('Đang tải dữ liệu vai…');
  await evidence(page, 'setup-loading-vi');
  await setLang(page, 'en');
  await expect(dealReason(page)).toHaveText('Loading the role data…');
  await evidence(page, 'setup-loading-en');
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
      await setLang(page, 'en');
      await evidence(page, 'setup-error-unavailable-en');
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
  await setLang(page, 'en');
  await expect(alert).toContainText('Cannot start: the role data has 1 errors');
  await evidence(page, 'setup-error-invalid-en');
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
    await setLang(page, 'en');
    await expect(page.getByText('And 2 more issues. Fix the ones above to see them.')).toBeVisible();
    await evidence(page, 'setup-error-issues-en');
  });

  for (const clock of ['21', '901', '60.0', '+60']) {
    test(`clock "${clock}" shows the range 22 to 900`, async ({ page }) => {
      await fillSetup(page, ['An', 'Bình']);
      await page.getByLabel('Đồng hồ cuộc đua, tính bằng giây').fill(clock);
      await expect(page.getByText('Nhập số giây từ 22 đến 900, chỉ gồm chữ số.')).toBeVisible();
      await expect(dealButton(page)).toHaveAttribute('aria-disabled', 'true');
      await expect(dealReason(page)).toHaveText('Sửa 1 lỗi ở trên để chia vai.');
    });
  }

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
  await expect(page.locator('.credit')).toHaveText(
    'Bộ vai: Ma Sói: The Grand Grimoire, bộ vai gốc không chính thức, lấy cảm hứng từ Ultimate Deluxe.',
  );
  await setLang(page, 'en');
  await expect(page.locator('.credit')).toHaveText('Roles: Ma Sói: The Grand Grimoire, an original unofficial roster inspired by Ultimate Deluxe.');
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
  await expect(page.locator('#setup-clock')).toHaveValue('60');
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
  await toReady(page, [evil, 'An'], 22);
  await expect(page.locator('.card-name', { hasText: evil })).toHaveText(evil);
  await raceToWinner(page);
  await expect(page.locator('.rank-name', { hasText: evil })).toHaveText(evil);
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
  const fs = page.getByRole('button', { name: 'Toàn màn hình' });
  await expect(fs).toHaveAttribute('aria-disabled', 'true');
  await expect(fs).toHaveAccessibleDescription('Trình duyệt này không hỗ trợ toàn màn hình.');
  await fs.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
  await fillSetup(page, ['An']);
  const sound = page.getByRole('button', { name: 'Âm thanh' });
  const before = await page.locator('.screen-setup .app-stage').innerText();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect(sound).toBeFocused();
  await expect.poll(() => page.locator('.screen-setup .app-stage').innerText()).toBe(before);
  await expect(page.locator('#setup-names')).toHaveValue('An');
  await evidence(page, 'toggles-error-fullscreen-vi');
  await setLang(page, 'en');
  await expect(page.getByRole('button', { name: 'Fullscreen' })).toHaveAccessibleDescription('Fullscreen is not available in this browser.');
  await evidence(page, 'toggles-error-fullscreen-en');
});

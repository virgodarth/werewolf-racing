// Draft helpers for the WI-03 specs. No test IDs exist in Brief section 8 (Gap G-01), so every
// locator is a role or label whose name comes from the design spec string table.
import { expect, type Page } from '@playwright/test';

export const S = {
  deal: { vi: 'Chia vai', en: 'Deal the roles' },
  start: { vi: 'Bắt đầu đua', en: 'Start the race' },
  stop: { vi: 'Dừng cuộc đua', en: 'Stop race' },
  stopCancel: { vi: 'Tiếp tục đua', en: 'Keep racing' },
  stopConfirm: { vi: 'Dừng, không có người thắng', en: 'Stop, no winner' },
  newRace: { vi: 'Cuộc đua mới', en: 'New race' },
  raceAgain: { vi: 'Đua lại', en: 'Race again' }, // key not in the string table excerpt: Gap G-03
  clock: { vi: 'Đồng hồ cuộc đua, tính bằng giây', en: 'Race clock, in seconds' },
  names: { vi: 'Người chạy, mỗi dòng một tên', en: 'Runners, one name per line' },
  find: { vi: 'Tìm tên', en: 'Find a name' },
  badge: { vi: 'Hình tạm', en: 'Placeholder art' },
  stopped: { vi: 'Cuộc đua trước đã dừng', en: 'The last race was stopped' },
  unavailable: { vi: 'Không tải được dữ liệu vai', en: 'Role data could not be loaded' },
  cannotStart: { vi: 'Không thể bắt đầu', en: 'Cannot start' },
  lang: { vi: 'Tiếng Việt', en: 'English' },
  sound: { vi: 'Âm thanh', en: 'Sound' },
  fullscreen: { vi: 'Toàn màn hình', en: 'Fullscreen' },
} as const;
export type Lang = 'vi' | 'en';
export const rx = (s: string) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

export const names = (n: number, prefix = 'Runner') => Array.from({ length: n }, (_, i) => `${prefix} ${i + 1}`);

export const open = async (page: Page, query = '') => {
  await page.goto(`./${query}`);
  await expect(page.getByLabel(rx(S.names.vi))).toBeVisible();
};
export const btn = (page: Page, key: keyof typeof S, lang: Lang = 'vi') =>
  page.getByRole('button', { name: rx(S[key][lang]) });

export const fill = async (page: Page, list: string[], clock = '60', lang: Lang = 'vi') => {
  await page.getByLabel(rx(S.names[lang])).fill(list.join('\n'));
  await page.getByLabel(rx(S.clock[lang])).fill(clock);
};
/** Deal, wait for the flip to finish (Start enabled), return. */
export const deal = async (page: Page, lang: Lang = 'vi') => {
  await expect(btn(page, 'deal', lang)).not.toHaveAttribute('aria-disabled', 'true');
  await btn(page, 'deal', lang).click();
  await expect(btn(page, 'start', lang)).toBeEnabled({ timeout: 5_000 });
};
export const start = (page: Page, lang: Lang = 'vi') => btn(page, 'start', lang).click();

/** Race to the celebration: a finish is certain at clocks of 22 s or more (WI-02 FE5-02). */
export const untilWinner = (page: Page, lang: Lang = 'vi') =>
  expect(btn(page, 'raceAgain', lang)).toBeVisible({ timeout: 75_000 });

/** Heap in MB. Needs launch args --enable-precise-memory-info and --js-flags=--expose-gc. */
export const heapMb = async (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { gc?: () => void }).gc?.();
    return (performance as unknown as { memory: { usedJSHeapSize: number } }).memory.usedJSHeapSize / 1048576;
  });
export const heapFlags = { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] };

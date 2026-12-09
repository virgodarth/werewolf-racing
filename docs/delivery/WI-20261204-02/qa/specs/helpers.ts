import { expect, type Page } from '@playwright/test';

// PROVISIONAL selector contract (qa/test-cases.md, gap G-01).
export const arena = (p: Page, q = 'n=200&seed=1&clock=60&lang=vi') => p.goto(`/arena.html?${q}`);
export const overlay = (p: Page) => p.getByTestId('arena-overlay');
export const clock = (p: Page) => p.getByRole('timer');
export const status = (p: Page) => p.getByTestId('arena-status');
export const plates = (p: Page) => p.getByTestId('caption-plate');
export const rows = (p: Page) => p.getByTestId('leaderboard-row');
export const perf = (p: Page) => p.evaluate(() => (window as any).__arenaPerf);
export const waitRacing = (p: Page) => expect(status(p)).toHaveText(/Đang đua|Racing/, { timeout: 15_000 });
export const waitFinished = (p: Page, ms = 90_000) =>
  expect.poll(() => perf(p), { timeout: ms }).toBeTruthy();

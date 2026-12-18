// Draft helpers for WI-20261211-01 specs. Assumed hooks (see test-cases.md Gaps G-1 to G-3): window.__arenaTest.log(), trace().followed/view.
import type { Page } from '@playwright/test';
export const names = (n = 200) => Array.from({ length: n }, (_, i) => `Người chơi ${i + 1}`);
export const url = (o: { seed?: number; clock?: number; lang?: 'vi' | 'en'; n?: number; extra?: string } = {}) =>
  `arena.html?seed=${o.seed ?? 1}&clock=${o.clock ?? 60}&lang=${o.lang ?? 'vi'}&names=${encodeURIComponent(names(o.n ?? 200).join('|'))}${o.extra ? '&' + o.extra : ''}`;
export const tid = (p: Page, id: string) => p.getByTestId(id);
export const sizes = [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }] as const;
export const langs = ['vi', 'en'] as const;
export const trace = (p: Page) => p.evaluate(() => window.__arenaTest!.trace() as { followed: number | null; view: { center: number; span: number } });

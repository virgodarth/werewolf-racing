// Shared e2e helpers. Waits are on page state or on animation frames, never fixed sleeps (QA-01, QA-02).
import type { Page } from '@playwright/test';

/** Resolves after `n` animation frames in the page: a "nothing changes" window measured in frames. */
export const waitFrames = (page: Page, n: number) =>
  page.evaluate(
    (count) =>
      new Promise<void>((resolve) => {
        let left = count;
        const f = () => (--left <= 0 ? resolve() : requestAnimationFrame(f));
        requestAnimationFrame(f);
      }),
    n,
  );

/** Counts WebGL draw calls from page load, in window.__glDraws (RV-FE-01: the canvas must not render twice). */
export const countGlDraws = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __glDraws: number };
    w.__glDraws = 0;
    for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'] as const) {
        const orig = (proto as unknown as Record<string, (...a: unknown[]) => unknown>)[name];
        if (!orig) continue;
        (proto as unknown as Record<string, unknown>)[name] = function (this: unknown, ...a: unknown[]) {
          w.__glDraws++;
          return orig.apply(this, a);
        };
      }
    }
  });

export const glDraws = (page: Page) => page.evaluate(() => (window as unknown as { __glDraws: number }).__glDraws);

export type Trace = {
  /** performance.now() of the first frame whose snapshot state is FINISHED (A-204). */
  finishedAt: number | null;
  finishShownAt: number[];
  shown: { lane: number; anim: string; frame: number; scale: number; x: number; row: number; bob: number; runMs: number }[];
  followed: number | null;
  view: { center: number; span: number };
  at: number;
  ticks: number;
  draws: number;
  wantedWhileInactive: number;
  phaserLoopRunning: boolean;
  spritesCreated: number;
  phaserHidden: number;
  phaserVisible: number;
  phaserBlur: number;
  phaserFocus: number;
};
export const trace = (page: Page) => page.evaluate(() => window.__arenaTest!.trace() as Trace);

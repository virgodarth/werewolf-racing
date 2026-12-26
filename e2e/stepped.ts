// WI-20261224-01: the page's time in the test's hands. Between hold() and release() performance.now, the animation
// frames and the CSS animations move only when the test steps them, so a 30 s race takes seconds, every frame can be
// read, and one seed gives one set of pictures. Not page.clock: that one costs a round trip a frame, leaves CSS
// animations running and replaces `performance` (see app-helpers.ts). Timers and loading stay on real time.
import type { Page } from '@playwright/test';

declare global {
  interface Window {
    __steps: {
      /** Stops the time, at `at` ms when given (later than now), so two loads give the arena one and the same clock. */
      hold(at?: number): void;
      release(): void;
      /** One frame, `ms` after the last. */
      step(ms: number): void;
      /** Lets loading, decoding and layout go on: one turn of the page's task queue. */
      turn(): Promise<void>;
      /** Two real frames: a screen just shown has been fitted to the window by its ResizeObserver. */
      painted(): Promise<void>;
      /** Steps until `done` says so; the held time it took in ms, or an error after `maxMs` of it. */
      until(done: () => unknown, ms: number, maxMs: number): Promise<number>;
    };
  }
}

/** Call before the page loads. Time runs as usual until hold(). */
export const installSteps = (page: Page) =>
  page.addInitScript(() => {
    const real = performance.now.bind(performance);
    const raf = window.requestAnimationFrame.bind(window);
    let skew = 0; // real time less page time
    let held: number | null = null;
    let queue = new Map<number, FrameRequestCallback>();
    let id = 0;
    let pumping = false;
    const now = () => held ?? real() - skew;
    const frame = (t: number) => {
      const due = queue;
      queue = new Map();
      for (const f of due.values()) f(t);
    };
    const pump = () => {
      if (pumping || held !== null || queue.size === 0) return;
      pumping = true;
      raf((t) => {
        pumping = false;
        if (held === null) frame(t - skew), pump();
      });
    };
    performance.now = now;
    window.requestAnimationFrame = (f) => (queue.set(++id, f), pump(), id);
    window.cancelAnimationFrame = (n) => void queue.delete(n);
    const channel = new MessageChannel();
    const waiting: (() => void)[] = [];
    channel.port1.onmessage = () => waiting.shift()?.();
    window.__steps = {
      hold(at) {
        held = at ?? now();
      },
      release() {
        if (held === null) return;
        skew = real() - held;
        held = null;
        for (const a of document.getAnimations()) if (a.playState === 'paused') a.play();
        pump();
      },
      step(ms) {
        if (held === null) throw new Error('step: hold the time first');
        held += ms;
        frame(held);
        for (const a of document.getAnimations()) {
          const at = Number(a.currentTime ?? 0);
          if (a.playState !== 'paused') a.pause();
          a.currentTime = at + ms;
        }
      },
      turn: () => new Promise((r) => (waiting.push(r), channel.port2.postMessage(0))),
      painted: () => new Promise((r) => raf(() => raf(() => r()))),
      async until(done, ms, maxMs) {
        let t = 0;
        for (; !done(); t += ms) {
          if (t >= maxMs) throw new Error(`until: not reached in ${maxMs} ms of page time: ${done}`);
          this.step(ms);
          await this.turn();
        }
        return t;
      },
    };
  });

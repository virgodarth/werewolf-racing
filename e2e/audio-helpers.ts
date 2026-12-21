// Helpers for the audio specs (WI-20261204-05): the cue log and state the audio module publishes read-only (Brief §6).
import { expect, type Page } from '@playwright/test';

export type CueLogEntry = { seq: number; cue: string; action: 'start' | 'stop' | 'cut' | 'drop'; event_at: number; offset_ms: number; start_at: number | null; ramp_end_at: number | null; reason: string | null; tune?: string };
export type AudioState = { context_state: 'none' | 'suspended' | 'running'; muted: boolean; bed: string | null; output_latency_ms: number | null };

/** FAQ Q-24: a per-file launchOptions replaces the config's args, so the SwiftShader flags are listed again. */
export const AUTOPLAY_LAUNCH = { launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] } };

export const audioLog = (page: Page) => page.evaluate(() => (window as unknown as { __audioLog?: CueLogEntry[] }).__audioLog ?? []);
export const audioState = (page: Page) => page.evaluate(() => (window as unknown as { __audioState?: AudioState }).__audioState ?? null);
export const starts = (log: CueLogEntry[]) => log.filter((e) => e.action === 'start').map((e) => e.cue);
export const soundButton = (page: Page) => page.getByRole('button', { name: /^(Âm thanh|Sound)$/ });

/** The audio module has loaded (it publishes its state). */
export const audioLoaded = (page: Page) => expect.poll(() => audioState(page), { timeout: 15_000 }).not.toBeNull();

/** NFR-27: C4 only (FR-148); a start at GO within 100 ms of its event (a `late` or `catch-up` start is exempt, FR-150);
 * a cut reaches −60 dB within 200 ms; never a stop (FR-147). */
export function expectLatency(log: CueLogEntry[]): void {
  for (const e of log) {
    expect(e.cue, `#${e.seq}`).toBe('C4');
    expect(e.action, `#${e.seq}`).not.toBe('stop');
    if (e.action === 'start' && e.reason === null) expect(e.start_at! - e.event_at, `C4 #${e.seq}`).toBeLessThanOrEqual(100);
    if (e.action === 'cut') expect(e.ramp_end_at! - e.event_at, `C4 #${e.seq}`).toBeLessThanOrEqual(200);
  }
}

/** A-511: the picked track is decoded: the context runs and the status line is empty (no loading, no failure). */
export async function musicReady(page: Page): Promise<void> {
  await expect.poll(async () => (await audioState(page))?.context_state, { timeout: 15_000 }).toBe('running');
  await expect(page.locator('#setup-music-status')).toHaveText('', { timeout: 30_000 });
}

/** A-302: outputLatency goes to the run report, never asserted. */
export async function reportOutputLatency(page: Page, info: { annotations: { type: string; description?: string }[] }): Promise<void> {
  const s = await audioState(page);
  info.annotations.push({ type: 'outputLatency', description: `${s?.output_latency_ms ?? 'n/a'} ms` });
  console.log(`outputLatency: ${s?.output_latency_ms ?? 'n/a'} ms`);
}

/** Emulates the tab hiding or showing: a headless tab never really hides (Assumption in the FE envelope). */
export const setVisibility = (page: Page, state: 'hidden' | 'visible') =>
  page.evaluate((s) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);

// Draft helpers for the audio specs. Needs window.__audioLog and window.__audioState (Brief §6).
import { expect, type Page } from '@playwright/test';
import { app, flowIs, names, openApp, toReady, startButton } from '../../../../../e2e/app-helpers';

export const SEED_S1 = 0; // placeholder: FE fixes it by Node search (Q-25); 8 runners, 30 s
export const SEED_S2 = 0; // placeholder: Skip offered with places decided
export type Entry = { seq: number; cue: string; action: string; event_at: number; offset_ms: number; start_at: number | null; ramp_end_at: number | null; reason?: string };
export const log = (page: Page) => page.evaluate(() => (window as any).__audioLog as Entry[]);
export const audioState = (page: Page) => page.evaluate(() => (window as any).__audioState as { context_state: string; muted: boolean; bed: string | null; voices: number; output_latency_ms: number });
export const soundToggle = (page: Page) => page.getByRole('button', { name: /^(Âm thanh|Sound)$/ });
export const starts = async (page: Page) => (await log(page)).filter((e) => e.action === 'start').map((e) => e.cue);
export async function toRace(page: Page, seed: number, n = 8, clock = 30) {
  await openApp(page, `?seed=${seed}`);
  await toReady(page, names(n), clock);
}
export { app, flowIs, startButton, expect };

// Rule options for the session (A-152, A-207): the clock preset and whether the Rules card shows. Only the clock
// reaches the engine, through confirmSetup. Kept in memory only, so a reload starts from the defaults (FR-42, R-016).
// WI-20261216-01: the race-music track (FR-121, FR-122); it reaches only the audio module, never the engine (BR-20).
import { isTrack, TRACKS, type TrackId } from './audio/tunes';
import { pickDefault, THEMES, themeById } from '../styles/themes';
import type { Lang } from './strings';

export const PRESETS = [30, 60, 90, 120, 180, 300] as const;
export const DEFAULT_CLOCK = 60;

export interface RuleOptions {
  clockSeconds: number;
  showRules: boolean;
  tune: TrackId;
  /** WI-20261222-01 FR-170, FR-171: a theme id from THEMES; the list default on load, never stored. */
  theme: string;
  /** WI-20261223-02 FR-212: the season row id the date gave at load (null in a New Year window with no row); never set. */
  season: string | null;
}

/** The picker's entries, built from THEMES alone (AC-FE-01 b). */
export const themeOptions = (lang: Lang) => THEMES.map((t) => ({ id: t.id, label: t.label[lang] }));

export function createOptions() {
  // WI-20261223-02 FR-211, NFR-110: the one place src/ reads the clock's date, once, as the browser's local calendar day
  // (Q-07); a page open across midnight keeps its default (Q-06). Only the theme and the season come from it.
  const now = new Date();
  const picked = pickDefault({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });
  let value: RuleOptions = { clockSeconds: DEFAULT_CLOCK, showRules: true, tune: TRACKS[0]!, theme: picked.theme.id, season: picked.season?.id ?? null }; // FR-146: the first track
  let locked = false;
  return {
    get: (): RuleOptions => ({ ...value }),
    /** Ignored while locked (from Start the race until the result or the standings); a non-preset clock a track not in TRACKS or a theme not in THEMES is refused. */
    set(patch: Partial<RuleOptions>): void {
      if (locked) return;
      if (patch.clockSeconds !== undefined && !(PRESETS as readonly number[]).includes(patch.clockSeconds)) return;
      if ('tune' in patch && !isTrack(patch.tune)) return;
      if ('theme' in patch && (typeof patch.theme !== 'string' || !themeById(patch.theme))) return;
      if ('season' in patch) return; // the date's output only (BR-40)
      value = { ...value, ...patch };
    },
    lock(): void {
      locked = true;
    },
    unlock(): void {
      locked = false;
    },
    get locked(): boolean {
      return locked;
    },
  };
}

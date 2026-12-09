// What the shell hands each screen. Type-only: the shell owns the values.
import type { RegistryError, Role, Snapshot } from '../engine';
import type { AppStrings, Lang } from './strings';

export type RosterStatus = 'loading' | 'ok' | 'unavailable' | 'invalid' | 'webgl';

export interface Screen {
  show(snap: Snapshot): void;
  update(snap: Snapshot): void;
  hide(): void;
  setLang(strings: AppStrings, lang: Lang): void;
}

export interface AppContext {
  roles: ReadonlyMap<string, Role>;
  rosterSize: number;
  lang: Lang;
  strings: AppStrings;
  roster: { status: RosterStatus; errors: RegistryError[] };
  /** preloadArt's progress; `failed` lists roles drawn with the placeholder. */
  art: { loaded: number; total: number; running: boolean; failed: ReadonlySet<string> };
  /** The stopped notice was dismissed since the last stop. */
  noticeDismissed: boolean;
  /** performance.now() passed to startRace (A-128). */
  startedAt: number | null;
  reducedMotion(): boolean;
  /** Moves the one toggles element into `host`, after `after` when given (Q-15). */
  placeToggles(host: HTMLElement): void;
  act: {
    deal(names: string[], clockSeconds: number): void;
    revealDone(): void;
    start(): void;
    stop(): void;
    raceAgain(): void;
    newRace(): void;
  };
}

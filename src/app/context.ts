// What the shell hands each screen. Type-only: the shell owns the values.
import type { RegistryError, Role, Snapshot } from '../engine';
import type { Theme } from '../styles/themes';
import type { Flow } from './flow';
import type { createOptions } from './options';
import type { Look } from './scene';
import type { AppStrings, Lang } from './strings';

export type RosterStatus = 'loading' | 'ok' | 'unavailable' | 'invalid' | 'webgl';

export interface Screen {
  show(snap: Snapshot): void;
  update(snap: Snapshot): void;
  hide(): void;
  setLang(strings: AppStrings, lang: Lang): void;
  /** WI-20261223-01 (setup, podium, results only): adds or removes the theme's greeting line and décor. */
  setTheme?(theme: Theme): void;
}

export interface AppContext {
  roles: ReadonlyMap<string, Role>;
  rosterSize: number;
  lang: Lang;
  strings: AppStrings;
  roster: { status: RosterStatus; errors: RegistryError[] };
  /** preloadArt's progress; `failed` lists roles drawn with the placeholder. */
  art: { loaded: number; total: number; running: boolean; failed: ReadonlySet<string> };
  /** WI-20261224-01: the picked theme less any `?parts=-<key>`, as the arena gets it. */
  theme: Theme;
  /** WI-20261224-01 FR-412, FR-413: this race's background and victory stand; the shell alone sets it. */
  look: Look;
  /** FR-293, FR-316: Cảnh tĩnh, one state for the race and the screens; session only. */
  still: boolean;
  /** The session's rule options (A-207): clock preset and the Rules card. */
  options: ReturnType<typeof createOptions>;
  /**
   * WI-20261216-01 v2 (AC-FE-12 b): the picked file track's state for the setup screen's status line. The setup screen
   * sets `loading` on the pick; the shell then sets it from the audio module, or `failed` when there is no audio.
   */
  musicStatus: 'idle' | 'loading' | 'fetched' | 'ready' | 'failed'; // no line for fetched (A-508)
  /**
   * WI-20261223-02 FR-232, FR-284: the Setup notices. `theme`: the CR-02 notice after the role index failed its retry
   * (`busy` while Try again runs); `scenery`: a layer, anchor list or animation sheet failed its retry.
   */
  notices: { theme: 'none' | 'shown' | 'busy'; scenery: boolean };
  /** The snapshot kept at a confirmed stop, for the standings (AC-FE-23 c); null otherwise. */
  standings: Snapshot | null;
  /** The flow state of the last sync, set before the screens are shown or updated. */
  flow: Flow | null;
  /** performance.now() passed to startRace (A-128). */
  startedAt: number | null;
  reducedMotion(): boolean;
  /** Moves the one toggles element to the end of `host` (Q-15). */
  placeToggles(host: HTMLElement): void;
  act: {
    /** Tiếp tục on the Rules card. */
    continue(): void;
    deal(names: string[], clockSeconds: number): void;
    revealDone(): void;
    /** Ra vạch xuất phát. */
    toLine(): void;
    start(): void;
    /** Đếm lại (A-211). */
    restartCountdown(): void;
    stop(): void;
    /** Xem kết quả (FR-70). */
    skip(): void;
    /** Kết quả chung cuộc on the Podium. */
    showResults(): void;
    raceAgain(): void;
    newRace(): void;
    /** WI-20261216-01 v2: hands the picked track to the audio module at once (a file track starts its fetch). */
    pickMusic(): void;
    /** WI-20261222-01 FR-173: the picked theme's strips load behind Setup and the arena draws it. */
    pickTheme(): void;
    /** WI-20261224-01 FR-311: hands the Đua đêm option to the arena. */
    pickNight(): void;
    /** WI-20261223-02 FR-232, ruling G-04: the CR-02 notice's Try again, one attempt per press. */
    retryTheme(): void;
  };
}

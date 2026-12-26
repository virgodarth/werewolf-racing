// WI-20261224-01 the moving scene behind Rules, Podium, Results and Cancelled (FR-315, FR-316, FR-412, FR-415): one
// canvas and one clock a screen. T-FE-11 fills this in; until then it draws nothing and has no still switch.
import type { AppContext } from '../context';
import type { AppStrings, Lang } from '../strings';

export type BackdropKind = 'rules' | 'podium' | 'results' | 'cancelled';
export interface Backdrop {
  /** Reduced motion or Cảnh tĩnh: every figure, piece and part on this screen holds still. */
  readonly still: boolean;
  /** Draws for `ctx.theme` and `ctx.look` and starts the one loop; a second call starts no second loop. */
  show(): void;
  hide(): void;
  /** The theme changed; nothing of the last one stays. */
  setTheme(): void;
  setLang(strings: AppStrings, lang: Lang): void;
}

/** `root`: the screen's section, `stage`: its 1,280 x 720 stage. `onStill` runs on each change of `still`. */
export function createBackdrop(_kind: BackdropKind, _root: HTMLElement, _stage: HTMLElement, ctx: AppContext, _onStill?: (still: boolean) => void): Backdrop {
  return {
    get still() {
      return ctx.reducedMotion();
    },
    show() {},
    hide() {},
    setTheme() {},
    setLang() {},
  };
}

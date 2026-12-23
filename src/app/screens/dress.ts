// WI-20261223-01 (FR-198 to FR-200, FR-202, A-600, A-602): a theme's greeting line and screen décor on setup, podium
// and results. Both exist in the DOM only while their part is on; each call first removes what the last one added.
// The greeting is theme text set by textContent, never a participant name (R-016). No time or randomness (NFR-88).
import type { Theme } from '../../styles/themes';
import { el } from '../dom';
import type { Lang } from '../strings';

export type DressKind = 'setup' | 'podium' | 'results';

/** Rewrites `host`'s greeting line (after its h1, read once: a plain `<p lang>`) for `theme` in `lang`. */
export function dress(host: HTMLElement, kind: DressKind, theme: Theme, lang: Lang): void {
  host.querySelectorAll('[data-testid=greeting-line], [data-testid=screen-decor]').forEach((e) => e.remove());
  if (!theme.parts.greeting || !theme.greeting) return;
  const line = el('p', `greeting-line greeting-${kind}`, theme.greeting[lang]);
  line.dataset.testid = 'greeting-line';
  line.lang = lang;
  if (theme.decorColors) line.style.color = theme.decorColors.moon;
  host.querySelector('h1')?.after(line);
}

// Verification (FR-58, A-148, A-179, A-212, design v3 "Verification"): for 2.5 s over the arena's still of the
// deciding step, the referee panel lists places 1 to P with times, or the random-pick words. It sends no engine command.
import type { Snapshot } from '../../engine';
import type { AppContext, Screen } from '../context';
import { el, nameEl, Texts } from '../dom';
import { placeRows, verificationVariant } from '../results-text';
import type { AppStrings, Lang } from '../strings';

export function createVerificationScreen(arena: { host: HTMLElement; layer: HTMLElement }, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const root = el('div', 'verify');
  root.hidden = true;
  root.dataset.screen = 'verification';
  const scrim = el('div', 'verify-scrim');
  const panel = el('section', 'verify-panel');
  panel.setAttribute('role', 'status');
  panel.tabIndex = -1; // takes focus when the race actions it hides held it (RV-UX-SB-02, RV-FE-S5-04)
  const kicker = texts.bind(el('p', 'verify-kicker'), 'ref');
  const title = el('h2', 'verify-title');
  const list = el('ol', 'verify-list');
  const note = texts.bind(el('p', 'verify-note'), 'ref_note');
  const bar = el('div', 'verify-bar');
  // Under reduced motion the bar does not fill: its length shows as text instead (RV-UX-SB-12).
  const barTime = texts.bind(el('span', 'verify-bar-time'), 'secs', () => ({ t: ctx.lang === 'vi' ? '2,5' : '2.5' }));
  panel.append(kicker, title, list, note, bar, barTime);
  root.append(scrim, panel);
  arena.layer.append(root);
  let snap: Snapshot | null = null;

  function render(): void {
    if (!snap) return;
    const rows = placeRows(snap, ctx.lang);
    const variant = verificationVariant(rows);
    const allRandom = variant === 'timeout';
    root.dataset.variant = variant; // no finish line or times when nobody crossed
    title.textContent = allRandom ? ctx.strings.picked : ctx.strings.ref_title;
    list.replaceChildren(
      ...rows.map((r) => {
        const li = el('li', r.random ? 'verify-row random' : 'verify-row');
        li.dataset.testid = 'verify-row';
        li.append(el('span', 'verify-place', String(r.place)), nameEl('span', 'verify-name', r.name), el('span', 'verify-detail', r.detail));
        return li;
      }),
    );
  }

  return {
    show(s) {
      snap = s;
      render();
      // Over the arena's still: the race screen's chrome (winner card, top-bar actions) is hidden by data-flow.
      arena.host.hidden = false;
      arena.host.dataset.flow = 'Verification';
      root.hidden = false;
      panel.focus(); // the race actions that held focus are hidden by data-flow, or focus had already moved on to a toggle
      bar.classList.remove('run');
      void bar.offsetWidth;
      bar.classList.add('run');
    },
    update(s) {
      snap = s;
    },
    hide() {
      root.hidden = true;
      arena.host.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      render();
    },
  };
}

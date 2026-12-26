// Cancelled and the standings at stop (FR-40, A-142, A-184, NFR-16): "Đã dừng đua, không có người thắng" as an alert
// for 2 s, then "Vị trí lúc dừng", marked "Không phải kết quả", from the snapshot kept at the stop. No rank numbers.
import { CANCELLED_MS } from '../flow';
import type { AppContext, Screen } from '../context';
import { createBackdrop, glass } from './backdrop';
import { button, el, fitStage, nameEl, Texts } from '../dom';
import { standingRows } from '../results-text';
import type { AppStrings, Lang } from '../strings';

export function createCancelledScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const root = el('section', 'app-screen screen-cancelled');
  root.hidden = true;
  root.dataset.screen = 'cancelled';
  const stage = el('div', 'app-stage on-dark');
  root.append(stage);
  const controls = el('div', 'app-controls rules-controls');
  const notice = el('div', 'cancel-notice');
  notice.setAttribute('role', 'alert');
  notice.dataset.testid = 'cancel-notice';
  notice.tabIndex = -1; // holds focus for the 2 s notice, so it never falls to the body (RV-UX-SB-02, RV-FE-S5-04)
  notice.append(texts.bind(el('p', 'cancel-title'), 'cancelled'));
  const board = el('section', 'standings');
  board.dataset.testid = 'standings';
  const head = el('div', 'standings-head');
  const title = texts.bind(el('h1', 'standings-title'), 'standings');
  title.id = 'standings-title';
  head.append(title, texts.bind(el('span', 'not-result'), 'not_result'));
  const list = el('ul', 'standings-list');
  list.setAttribute('aria-labelledby', title.id);
  list.tabIndex = 0;
  const again = texts.bind(button('btn-primary', () => ctx.act.newRace()), 'new_race');
  board.append(head, list, again);
  stage.append(controls, notice, board);
  glass(notice);
  glass(board);
  parent.append(root);
  fitStage(root, stage);
  const backdrop = createBackdrop('cancelled', root, stage, ctx);
  let shownAt = 0;
  let phase: 'notice' | 'standings' = 'notice';

  const setPhase = (p: typeof phase) => {
    if (p === phase) return;
    phase = p;
    notice.hidden = p !== 'notice';
    board.hidden = p !== 'standings';
    if (p === 'standings') again.focus();
  };

  return {
    show() {
      const kept = ctx.standings;
      list.replaceChildren(
        ...(kept ? standingRows(kept) : []).map((r) => {
          const li = el('li', 'standings-row');
          li.dataset.lane = String(r.lane);
          li.append(nameEl('span', 'standings-name', r.name), el('span', 'standings-pct', r.pct));
          return li;
        }),
      );
      shownAt = performance.now();
      phase = 'standings';
      setPhase('notice');
      root.hidden = false;
      backdrop.show();
      notice.focus(); // the stop dialog that held focus is gone with the race screen
    },
    update() {
      if (performance.now() - shownAt >= CANCELLED_MS) setPhase('standings');
    },
    hide() {
      backdrop.hide();
      root.hidden = true;
    },
    setTheme: () => backdrop.setTheme(),
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      backdrop.setLang(s, lang);
    },
  };
}

// Final results (FR-60, A-163, A-183, design v3 "Final results"): titled "Kết quả chung cuộc"; places, then finishers
// by time, then DNF by distance with "Chưa về đích" and no time. At 200 runners the list scrolls with the top 3 pinned.
import type { Snapshot } from '../../engine';
import type { Theme } from '../../styles/themes';
import type { AppContext, Screen } from '../context';
import { createBackdrop, glass } from './backdrop';
import { dress } from './dress';
import { button, el, fitStage, nameEl, Texts } from '../dom';
import { resultRows, type ResultRow } from '../results-text';
import type { AppStrings, Lang } from '../strings';

export function createResultsScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const root = el('section', 'app-screen screen-results');
  root.hidden = true;
  root.dataset.screen = 'results';
  const stage = el('div', 'app-stage on-dark');
  root.append(stage);
  const controls = el('div', 'app-controls winner-controls');
  const title = texts.bind(el('h1', 'results-title'), 'final');
  title.id = 'results-title';
  const top = el('ol', 'results-top');
  top.dataset.testid = 'results-top';
  top.setAttribute('aria-labelledby', title.id);
  const rest = el('ol', 'results-rest');
  rest.dataset.testid = 'results-rest';
  rest.setAttribute('aria-labelledby', title.id);
  rest.start = 4;
  rest.tabIndex = 0; // the host scrolls it by keyboard too
  const again = texts.bind(button('btn-signal', () => ctx.act.raceAgain()), 'race_again');
  const newRace = texts.bind(button('btn-outline', () => ctx.act.newRace()), 'new_race');
  const actions = el('div', 'podium-actions');
  actions.append(again, newRace);
  const body = el('div', 'results-body');
  body.append(top, rest);
  glass(body);
  stage.append(controls, title, body, actions);
  parent.append(root);
  fitStage(root, stage);
  const backdrop = createBackdrop('results', root, stage, ctx);
  let snap: Snapshot | null = null;
  let dressed: Theme | null = null;

  const row = (r: ResultRow) => {
    const li = el('li', `results-row ${r.kind}`);
    li.dataset.testid = 'results-row';
    li.dataset.lane = String(r.lane);
    li.dataset.rank = String(r.rank);
    const role = ctx.roles.get(r.roleId);
    const roleName = el('span', 'results-role', role ? (ctx.lang === 'vi' ? role.name_vi : role.name_en) : '');
    roleName.lang = ctx.lang;
    const detail = el('span', 'results-detail', r.detail);
    detail.dataset.testid = 'results-detail';
    li.append(el('span', 'rank-pos', String(r.rank)), nameEl('span', 'results-name', r.name), roleName, detail);
    return li;
  };

  function render(): void {
    if (!snap) return;
    const rows = resultRows(snap, ctx.lang);
    top.replaceChildren(...rows.slice(0, 3).map(row));
    rest.replaceChildren(...rows.slice(3).map(row));
    rest.style.setProperty('--rows', String(Math.ceil((rows.length - 3) / 2)));
    rest.hidden = rows.length <= 3;
  }

  return {
    show(next) {
      snap = next;
      render();
      if (dressed) dress(stage, 'results', dressed, ctx.lang, ctx.look.scene); // the scene is this race's
      root.hidden = false;
      backdrop.show();
      rest.scrollTop = 0;
      again.focus();
    },
    update(next) {
      snap = next;
    },
    hide() {
      backdrop.hide();
      root.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      if (dressed) dress(stage, 'results', dressed, lang, ctx.look.scene);
      backdrop.setLang(s, lang);
      render();
    },
    setTheme(t: Theme) {
      dressed = t;
      dress(stage, 'results', t, ctx.lang, ctx.look.scene);
      backdrop.setTheme();
    },
  };
}

// Rules card (FR-53, A-138, A-185, design v3 "Rules"): three statements, Tiếp tục focused, the FR-38 credit line.
// Static: usable before the roster loads, which is checked behind it.
import type { AppContext, Screen } from '../context';
import { createBackdrop, glass } from './backdrop';
import { button, el, fitStage, Texts } from '../dom';
import type { AppStrings, Lang } from '../strings';

// One icon set (FR-63, RV-UX-SB-06): 24 px grid, 2 px stroke, round caps and joins, in currentColor.
const EYE = ['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'];
const CHECK = ['M4 12.5l5 5L20 6.5'];
const DICE = ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M8 8h.01', 'M16 8h.01', 'M12 12h.01', 'M8 16h.01', 'M16 16h.01'];

function ruleIcon(paths: readonly string[]): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  const attrs = { viewBox: '0 0 24 24', width: '24', height: '24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'rules-icon' };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  for (const d of paths) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

export function createRulesScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const root = el('section', 'app-screen screen-rules');
  root.hidden = true;
  root.dataset.screen = 'rules';
  const stage = el('div', 'app-stage on-dark');
  root.append(stage);
  const controls = el('div', 'app-controls rules-controls');
  const brand = texts.bind(el('div', 'brand rules-brand'), 'brand'); // RV-UX-SB-07
  const card = el('div', 'rules-card');
  const title = texts.bind(el('h1', 'rules-title'), 'rules_title');
  const list = el('ul', 'rules-list');
  for (const [icon, key] of [[EYE, 'rule_looks'], [CHECK, 'rule_first'], [DICE, 'rule_random']] as const) {
    const li = el('li');
    li.append(ruleIcon(icon), texts.bind(el('span'), key));
    list.append(li);
  }
  const go = texts.bind(button('btn-primary', () => ctx.act.continue()), 'continue');
  const credit = texts.bind(el('p', 'credit rules-credit'), 'credit');
  card.append(title, list, go, credit);
  glass(card);
  stage.append(brand, controls, card);
  parent.append(root);
  fitStage(root, stage);
  const backdrop = createBackdrop('rules', root, stage, ctx);
  return {
    show() {
      root.hidden = false;
      backdrop.show();
      go.focus();
    },
    update() {},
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

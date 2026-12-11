// Rules card (FR-53, A-138, A-185, design v3 "Rules"): three statements, Tiếp tục focused, the FR-38 credit line.
// Static: usable before the roster loads, which is checked behind it.
import type { AppContext, Screen } from '../context';
import { button, el, fitStage, Texts } from '../dom';
import type { AppStrings, Lang } from '../strings';

export function createRulesScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const root = el('section', 'app-screen screen-rules');
  root.hidden = true;
  root.dataset.screen = 'rules';
  const stage = el('div', 'app-stage on-dark');
  root.append(stage);
  const controls = el('div', 'app-controls rules-controls');
  const card = el('div', 'rules-card');
  const title = texts.bind(el('h1', 'rules-title'), 'rules_title');
  const list = el('ul', 'rules-list');
  for (const [icon, key] of [['👁', 'rule_looks'], ['✓', 'rule_first'], ['⚄', 'rule_random']] as const) {
    const li = el('li');
    const i = el('span', 'rules-icon', icon);
    i.setAttribute('aria-hidden', 'true');
    li.append(i, texts.bind(el('span'), key));
    list.append(li);
  }
  const go = texts.bind(button('btn-primary', () => ctx.act.continue()), 'continue');
  const credit = texts.bind(el('p', 'credit rules-credit'), 'credit');
  card.append(title, list, go, credit);
  stage.append(controls, card);
  parent.append(root);
  fitStage(root, stage);
  return {
    show() {
      ctx.placeToggles(controls);
      root.hidden = false;
      go.focus();
    },
    update() {},
    hide() {
      root.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
    },
  };
}

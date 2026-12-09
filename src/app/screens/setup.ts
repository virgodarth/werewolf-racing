// 1 Setup (Story 2.1, FR-01 to FR-07, FR-38, FR-40, FR-42 to FR-44, design spec "1 Setup").
import type { Snapshot } from '../../engine';
import type { AppContext, Screen } from '../context';
import { button, el, fitStage, nameEl, Texts } from '../dom';
import { checkClock, CLOCK_DEFAULT, MAX_NAMES, parseNames, type ParsedNames } from '../setup-parse';
import { fill, joinLines, type AppStrings, type Lang } from '../strings';

const SHOWN_ISSUES = 5;

export function createSetupScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  let dyn = new Texts(ctx.strings, ctx.lang); // issue list, preview tags and panel: rebuilt on each input
  const root = el('section', 'app-screen screen-setup');
  root.hidden = true;
  root.dataset.screen = 'setup';
  const stage = el('div', 'app-stage on-light');
  root.append(stage);

  const top = el('header', 'app-top');
  const brand = texts.bind(el('div', 'brand'), 'brand');
  const title = texts.bind(el('h1', 'app-title'), 'setup_title');
  const controls = el('div', 'app-controls');
  top.append(brand, title, controls);

  const form = el('div', 'setup-form');
  const notice = el('div', 'notice');
  notice.setAttribute('role', 'status');
  const noticeText = texts.bind(el('p'), 'stopped');
  const dismiss = texts.bind(
    button('btn-secondary small', () => {
      ctx.noticeDismissed = true;
      render();
      clock.focus();
    }),
    'dismiss',
  );
  notice.append(noticeText, dismiss);
  const panel = el('div', 'panel-error');
  panel.setAttribute('role', 'alert');

  const clockLabel = texts.bind(el('label', 'field-label'), 'clock_label');
  const clock = el('input', 'clock-input');
  clock.id = 'setup-clock';
  clockLabel.htmlFor = clock.id;
  clock.type = 'text';
  clock.inputMode = 'numeric';
  clock.autocomplete = 'off';
  clock.value = String(CLOCK_DEFAULT);
  const clockHelp = el('p', 'help');
  clockHelp.id = 'setup-clock-help';
  clock.setAttribute('aria-describedby', clockHelp.id);
  const clockRow = el('div', 'clock-row');
  clockRow.append(clock, clockHelp);

  const namesHead = el('div', 'names-head');
  const namesLabel = texts.bind(el('label', 'field-label'), 'names_label');
  const count = el('span', 'count');
  count.setAttribute('aria-live', 'polite');
  namesHead.append(namesLabel, count);
  const names = el('textarea', 'names-input');
  names.id = 'setup-names';
  namesLabel.htmlFor = names.id;
  names.spellcheck = false;
  names.autocomplete = 'off';
  const namesHelp = texts.bind(el('p', 'help'), 'names_help');

  const issues = el('div', 'issues');
  const dealRow = el('div', 'deal-row');
  const deal = texts.bind(button('btn-primary', () => onDeal()), 'deal');
  const reason = el('p', 'deal-reason');
  reason.id = 'setup-deal-reason';
  dealRow.append(deal, reason);
  const live = el('div', 'sr-only');
  live.setAttribute('aria-live', 'polite');
  form.append(notice, panel, clockLabel, clockRow, namesHead, names, namesHelp, issues, dealRow, live);

  const preview = el('aside', 'preview');
  const previewTitle = texts.bind(el('h2'), 'preview_title');
  const previewHint = texts.bind(el('p', 'help'), 'preview_hint');
  const chips = el('ol', 'chips');
  preview.append(previewTitle, previewHint, chips);

  const credit = texts.bind(el('footer', 'credit'), 'credit');
  stage.append(top, form, preview, credit);
  parent.append(root);
  const ro = fitStage(root, stage);
  void ro;

  let parsed: ParsedNames = parseNames('');
  let clockOk: number | null = CLOCK_DEFAULT;
  let lastSnap: Snapshot | null = null;

  /** The reason Deal the roles is off, or null when it is on. */
  const blocked = (s: AppStrings): string | null => {
    const st = ctx.roster.status;
    if (st === 'loading') return s.roster_loading;
    if (st === 'unavailable') return s.registry_unavailable;
    if (st === 'invalid') return fill(s.registry_error, { k: ctx.roster.errors.length });
    if (st === 'webgl') return s.webgl_unavailable;
    if (parsed.count === 0) return s.issue_none;
    const k = parsed.issues.length + (parsed.count > MAX_NAMES ? 1 : 0) + (clockOk === null ? 1 : 0);
    return k > 0 ? fill(s.deal_reason, { k }) : null;
  };

  const selectLine = (line: number) => {
    const lines = names.value.split('\n');
    const start = lines.slice(0, line - 1).reduce((a, l) => a + l.length + 1, 0);
    names.focus();
    names.setSelectionRange(start, start + (lines[line - 1]?.length ?? 0));
  };

  function render(): void {
    const s = ctx.strings;
    dyn = new Texts(s, ctx.lang);
    notice.hidden = !(lastSnap?.lastRaceStopped && !ctx.noticeDismissed) || ctx.roster.status !== 'ok';

    // Blocking panel: FR-43, FR-44, WEBGL_UNAVAILABLE (A-130)
    const st = ctx.roster.status;
    panel.replaceChildren();
    panel.hidden = st === 'ok' || st === 'loading';
    if (st === 'unavailable') panel.append(dyn.bind(el('p'), 'registry_unavailable'));
    if (st === 'webgl') panel.append(dyn.bind(el('p'), 'webgl_unavailable'));
    if (st === 'invalid') {
      panel.append(dyn.bind(el('p'), 'registry_error', () => ({ k: ctx.roster.errors.length })));
      const list = el('ul', 'registry-errors');
      for (const e of ctx.roster.errors) list.append(el('li', undefined, e.ids.length ? `${e.code}: ${e.ids.join(', ')}` : e.code));
      panel.append(list);
    }

    clockHelp.textContent = clockOk === null ? s.clock_error : s.clock_help;
    clockHelp.classList.toggle('error', clockOk === null);
    clock.setAttribute('aria-invalid', String(clockOk === null));
    count.textContent = fill(s.count, { n: parsed.count });
    count.classList.toggle('error', parsed.count > MAX_NAMES);

    // Issue list: over 200 first, then the first 5 line issues, then "and k more" (design spec, 1 Setup)
    issues.replaceChildren();
    const items: HTMLElement[] = [];
    if (parsed.count > MAX_NAMES) items.push(el('li', undefined, fill(s.issue_over, { n: parsed.count, k: parsed.count - MAX_NAMES })));
    for (const issue of parsed.issues.slice(0, SHOWN_ISSUES)) {
      const li = el('li');
      const b = button('issue-link', () => selectLine(issue.lines[0] as number));
      const words =
        issue.kind === 'duplicate'
          ? fill(s.issue_dup, { list: joinLines(issue.lines, s), name: '\u0000' })
          : fill(s.issue_long, { a: issue.lines[0] as number, n: [...issue.name.normalize('NFC')].length });
      // The name goes in as its own text node (AC-FE-13); \u0000 marks where.
      const [before, after = ''] = words.split('\u0000');
      b.append(before as string);
      if (issue.kind === 'duplicate') b.append(nameEl('span', 'issue-name', issue.name), after);
      li.append(b);
      items.push(li);
    }
    const more = parsed.issues.length - SHOWN_ISSUES;
    if (more > 0) items.push(el('li', 'more', fill(s.issue_more, { k: more })));
    if (parsed.count === 0) items.push(el('li', 'none', s.issue_none));
    issues.hidden = items.length === 0;
    if (items.length) {
      const h = el('h2', undefined, parsed.count === 0 ? '' : s.issues_title);
      h.hidden = parsed.count === 0;
      const ul = el('ul');
      ul.append(...items);
      issues.append(h, ul);
      issues.classList.toggle('empty', parsed.count === 0);
    }

    // Preview chips, 2 columns, number = start position; marked lines carry a text tag (FR-05, FR-06)
    const tagByName = new Map<number, 'dup_tag' | 'long_tag'>();
    let index = 0;
    const lineToIndex = new Map<number, number>();
    names.value.split(/\r?\n/).forEach((l, i) => {
      if (l.trim() !== '') lineToIndex.set(i + 1, index++);
    });
    for (const issue of parsed.issues)
      for (const line of issue.lines) {
        const at = lineToIndex.get(line);
        if (at !== undefined) tagByName.set(at, issue.kind === 'duplicate' ? 'dup_tag' : 'long_tag');
      }
    chips.replaceChildren(
      ...parsed.names.slice(0, MAX_NAMES).map((n, i) => {
        const li = el('li', 'chip');
        li.append(el('span', 'chip-no', String(i + 1)), nameEl('span', 'chip-name', n));
        const tag = tagByName.get(i);
        if (tag) {
          li.classList.add('marked');
          li.append(el('span', 'chip-tag', `⚠ ${s[tag]}`));
        }
        return li;
      }),
    );

    const why = blocked(s);
    deal.setAttribute('aria-disabled', String(why !== null));
    reason.textContent = why ?? '';
    if (why) deal.setAttribute('aria-describedby', reason.id);
    else deal.removeAttribute('aria-describedby');
  }

  const onInput = () => {
    parsed = parseNames(names.value);
    clockOk = checkClock(clock.value);
    render();
  };
  names.addEventListener('input', onInput);
  clock.addEventListener('input', onInput);

  function onDeal(): void {
    const why = blocked(ctx.strings);
    if (why !== null) {
      live.textContent = '';
      live.textContent = why; // DA-18: activation announces the reason
      return;
    }
    ctx.act.deal(parsed.names, clockOk as number);
  }

  return {
    show(snap) {
      lastSnap = snap;
      // Prefill after a stop or New race (FR-24, FR-40); a fresh page starts empty with 60 s (FR-42).
      if (snap.lastSetup) {
        names.value = snap.lastSetup.names.join('\n');
        clock.value = String(snap.lastSetup.clockSeconds);
      }
      ctx.placeToggles(controls);
      root.hidden = false;
      onInput();
      if (deal.getAttribute('aria-disabled') === 'false') deal.focus();
      else names.focus();
    },
    update(snap) {
      lastSnap = snap;
      render();
    },
    hide() {
      root.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      render();
    },
  };
}

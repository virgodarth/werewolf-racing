// Setup (Story 2.1, FR-01 to FR-07, FR-38, FR-42 to FR-44, FR-54, FR-66, design v3 "Setup").
import type { Snapshot } from '../../engine';
import { suiteOn, themeById, type Theme } from '../../styles/themes';
import type { AppContext, Screen } from '../context';
import { dress } from './dress';
import { button, el, fitStage, nameEl, Texts } from '../dom';
import { FILES, TRACKS, type TrackId } from '../audio/tunes';
import { DEFAULT_CLOCK, PRESETS, themeOptions } from '../options';
import { checkPreset, MAX_NAMES, parseNames, presetWindow, type ParsedNames } from '../setup-parse';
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
  const panel = el('div', 'panel-error');
  panel.setAttribute('role', 'alert');

  // FR-01, FR-54: the clock is a radiogroup of the seven presets; the selected one has a check icon, not colour alone.
  const clockLabel = texts.bind(el('p', 'field-label'), 'clock_label');
  clockLabel.id = 'setup-clock-label';
  const clock = el('div', 'presets');
  clock.id = 'setup-clock';
  clock.setAttribute('role', 'radiogroup');
  clock.setAttribute('aria-labelledby', clockLabel.id);
  const presets = PRESETS.map((v) => {
    const b = button('preset', () => choose(v, true));
    b.setAttribute('role', 'radio');
    b.dataset.value = String(v);
    const tick = el('span', 'preset-tick', '✓');
    tick.setAttribute('aria-hidden', 'true');
    // WI-20261223-03 FR-244: the 600 s button reads "Marathon · 10:00" and is spoken "Marathon, 10 minutes"
    if (v === 600) {
      b.append(tick, texts.bind(el('span'), 'preset_marathon'));
      texts.bind(b, 'preset_marathon_name', undefined, 'aria-label');
    } else b.append(tick, texts.bind(el('span'), 'preset', () => ({ t: v })));
    return b;
  });
  clock.append(...presets);
  clock.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = PRESETS.indexOf((clockOk ?? DEFAULT_CLOCK) as (typeof PRESETS)[number]);
    choose(PRESETS[(i + step + PRESETS.length) % PRESETS.length] as number, true);
  });
  const windowText = el('p', 'help window');
  windowText.setAttribute('aria-live', 'polite'); // AC-FE-18 c
  windowText.dataset.testid = 'preset-window';
  const fixedRules = texts.bind(el('p', 'help'), 'fixed_rules');
  const showRules = el('input', 'show-rules');
  showRules.type = 'checkbox';
  showRules.id = 'setup-show-rules';
  showRules.addEventListener('change', () => ctx.options.set({ showRules: showRules.checked }));
  const showRulesLabel = texts.bind(el('label', 'check-label'), 'show_rules');
  showRulesLabel.htmlFor = showRules.id;
  const showRulesRow = el('div', 'check-row');
  showRulesRow.append(showRules, showRulesLabel);
  const clockRow = el('div', 'clock-row');
  clockRow.append(clock, windowText);

  // FR-120, A-407, A-414: the race music, one native select on its own line under the presets (with the window text
  // the clock row has no room for it in Vietnamese). Option values are track IDs; names are set by textContent (R-016).
  const musicRow = el('div', 'music-row');
  const musicLabel = texts.bind(el('label', 'field-label'), 'music_label');
  const music = el('select', 'music-select');
  music.id = 'setup-music';
  musicLabel.htmlFor = music.id;
  music.append(
    // every track is a folder file; its label is the same in both languages (FR-136, FR-145)
    ...TRACKS.map((id) => {
      const o = el('option', undefined, FILES[id]!.label);
      o.value = id;
      return o;
    }),
  );
  music.addEventListener('change', () => {
    ctx.options.set({ tune: music.value as TrackId }); // options.set refuses an unknown ID
    // AC-FE-12 b: the status shows on the pick itself, before the audio module answers or even loads
    ctx.musicStatus = 'loading';
    ctx.act.pickMusic();
    render();
  });
  // AC-FE-05 c: ArrowDown and ArrowUp change the pick on every platform, as on the presets; macOS Chrome would open the
  // popup instead. Alt+Arrow still opens the list.
  music.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step || e.altKey) return;
    e.preventDefault();
    const i = music.selectedIndex + step;
    if (i < 0 || i >= music.options.length) return;
    music.selectedIndex = i;
    music.dispatchEvent(new Event('change'));
  });
  musicRow.append(musicLabel, music);
  // WI-20261222-01 FR-170, A-541: the theme, a native select on its own row after the music row; labels from the list.
  const themeRow = el('div', 'music-row theme-row');
  const themeLabel = texts.bind(el('label', 'field-label'), 'theme_label');
  const theme = el('select', 'music-select');
  theme.id = 'setup-theme';
  themeLabel.htmlFor = theme.id;
  const themeTexts = (lang: Lang) => theme.replaceChildren(...themeOptions(lang).map(({ id, label }) => Object.assign(el('option', undefined, label), { value: id })));
  themeTexts(ctx.lang);
  theme.addEventListener('change', () => {
    ctx.options.set({ theme: theme.value }); // options.set refuses an unknown id
    ctx.act.pickTheme();
  });
  // WI-20261224-01 FR-311: Đua đêm, only under a theme that has it; options.set refuses a change while a race runs
  const night = button('night-toggle', () => {
    ctx.options.set({ nightRace: !ctx.options.get().nightRace });
    showNight();
    ctx.act.pickNight();
  });
  night.dataset.testid = 'night-toggle';
  night.setAttribute('role', 'switch');
  night.hidden = true;
  night.append(texts.bind(el('span'), 'night_race'), el('i'));
  const showNight = () => {
    night.setAttribute('aria-checked', String(ctx.options.get().nightRace));
    night.setAttribute('aria-disabled', String(ctx.options.locked));
  };
  themeRow.append(themeLabel, theme, night);
  // WI-20261223-02 FR-232, FR-284: the CR-02 notice (with Try again) and the scenery notice, under the Theme row
  const notices = el('div', 'theme-notices');
  let shownNotices = '';
  // v2 FR-130, NFR-60: the file track's loading or failure line, a polite live region by the dropdown.
  const musicStatus = el('p', 'help music-status');
  musicStatus.id = 'setup-music-status';
  musicStatus.setAttribute('role', 'status');

  const namesHead = el('div', 'names-head');
  const namesLabel = texts.bind(el('label', 'field-label'), 'names_label');
  const count = el('span', 'count');
  count.dataset.testid = 'names-count';
  count.setAttribute('aria-live', 'polite');
  namesHead.append(namesLabel, count);
  const names = el('textarea', 'names-input');
  names.id = 'setup-names';
  names.dataset.testid = 'setup-names';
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
  form.append(panel, clockLabel, clockRow, musicRow, musicStatus, themeRow, notices, fixedRules, showRulesRow, namesHead, names, namesHelp, issues, dealRow, live);

  const preview = el('aside', 'preview');
  const previewTitle = texts.bind(el('h2'), 'preview_title');
  const previewHint = texts.bind(el('p', 'help'), 'preview_hint');
  const chips = el('ol', 'chips');
  preview.append(previewTitle, previewHint, chips);

  const credit = texts.bind(el('footer', 'credit'), 'credit');
  stage.append(top, form, preview, credit);
  parent.append(root);
  fitStage(root, stage);

  let dressed: Theme | null = null;
  let parsed: ParsedNames = parseNames('');
  let clockOk: number | null = DEFAULT_CLOCK;

  /**
   * The two notices as ctx.notices says, rebuilt only when their state or language changes: a re-inserted role=alert
   * node is announced again (ruling G-03), so a failed Try again re-announces. Focus moves to the theme select when the
   * notice goes while its button had it (Try again succeeded).
   */
  function renderNotices(): void {
    const n = ctx.notices;
    const key = `${n.theme}|${n.scenery}|${ctx.lang}`;
    if (key === shownNotices) return;
    const hadFocus = notices.contains(document.activeElement);
    shownNotices = key;
    const s = ctx.strings;
    notices.replaceChildren();
    if (n.theme !== 'none') {
      const box = el('div', 'notice theme-notice');
      box.dataset.testid = 'theme-notice';
      box.setAttribute('role', 'alert');
      const icon = el('span', 'notice-icon', '⚠');
      icon.setAttribute('aria-hidden', 'true');
      const busy = n.theme === 'busy';
      const retry = button('btn-secondary notice-retry', () => {
        if (ctx.notices.theme === 'shown') ctx.act.retryTheme();
      });
      retry.textContent = busy ? s.theme_retrying : s.theme_retry;
      retry.dataset.testid = 'theme-notice-retry';
      retry.setAttribute('aria-disabled', String(busy));
      box.append(icon, el('span', 'notice-text', s.theme_notice), retry);
      notices.append(box);
      if (hadFocus) retry.focus();
    } else if (hadFocus) theme.focus();
    const scenery = n.scenery && themeById(ctx.options.get().theme)?.sceneryNotice?.[ctx.lang];
    if (scenery) {
      const line = el('p', 'notice scenery-notice', scenery);
      line.dataset.testid = 'scenery-notice';
      line.setAttribute('role', 'alert');
      notices.append(line);
    }
    form.dataset.notices = n.theme !== 'none' && scenery ? 'both' : n.theme !== 'none' ? 'theme' : scenery ? 'scenery' : '';
  }

  /** A preset chosen by the host (kept in the session options, A-207) or set on show; null shows none selected (A-210). */
  function choose(v: number | null, byHost = false): void {
    clockOk = v === null ? null : checkPreset(v);
    if (byHost && clockOk !== null) ctx.options.set({ clockSeconds: clockOk });
    for (const b of presets) {
      const on = Number(b.dataset.value) === clockOk;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on || (clockOk === null && b === presets[0]) ? 0 : -1;
      if (on && byHost) b.focus();
    }
    render();
  }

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

    // A-508: no line for fetched, so a default fetched before the first tap clears when its download ends
    const ms = ctx.musicStatus === 'loading' ? s.music_loading : ctx.musicStatus === 'failed' ? s.music_failed : '';
    if (musicStatus.textContent !== ms) musicStatus.textContent = ms;
    musicStatus.dataset.status = ctx.musicStatus; // RV-fe-1-01: fetched and ready both show no line; tests tell them apart here
    renderNotices();

    const w = clockOk === null ? null : presetWindow(clockOk);
    const wt = w ? fill(s.window, { a: w.from, b: w.to }) : '';
    if (windowText.textContent !== wt) windowText.textContent = wt;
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
    // An empty list: the reason shows once, beside the disabled Chia vai (RV-UX-SB-11).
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
        li.dataset.testid = 'name-chip';
        li.append(el('span', 'chip-no', String(i + 1)), nameEl('span', 'chip-name', n));
        const tag = tagByName.get(i);
        if (tag) {
          li.classList.add('marked');
          li.dataset.marked = tag;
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
    render();
  };
  names.addEventListener('input', onInput);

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
      // Prefill after a stop or New race (FR-24, FR-40); a fresh page starts empty with 60 s (FR-42).
      if (snap.lastSetup) names.value = snap.lastSetup.names.join('\n');
      // Options are kept across New race (AC-FE-18 f); a non-preset clock after a stop shows none selected (A-210).
      const kept = snap.lastSetup?.clockSeconds;
      showRules.checked = ctx.options.get().showRules;
      music.value = ctx.options.get().tune; // FR-146: the session's pick, the first track on a fresh load
      theme.value = ctx.options.get().theme;
      showNight();
      choose(kept !== undefined && checkPreset(kept) === null ? null : ctx.options.get().clockSeconds);
      root.hidden = false;
      onInput();
      if (deal.getAttribute('aria-disabled') === 'false') deal.focus();
      else names.focus();
    },
    update(snap) {
      render();
    },
    hide() {
      root.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      themeTexts(lang);
      theme.value = ctx.options.get().theme;
      if (dressed) dress(stage, 'setup', dressed, lang);
      render();
    },
    setTheme(t: Theme) {
      dressed = t;
      dress(stage, 'setup', t, ctx.lang);
      night.hidden = !suiteOn(t, 'nightRace');
    },
  };
}

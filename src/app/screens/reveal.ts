// 2 Reveal (Story 2.2, FR-12, FR-26, FR-35 to FR-37, FR-47, FR-48, DA-07, DA-08, design spec "2 Reveal").
import { findRunners, foldName } from '../../arena';
import type { Faction, Participant, Role, Snapshot } from '../../engine';
import type { AppContext, Screen } from '../context';
import { button, el, factionChip, fitStage, nameEl, placeholderPortrait, Texts } from '../dom';
import { portraits } from '../portraits';
import { fill, type AppStrings, type Lang } from '../strings';

const FACTIONS: Faction[] = ['VILLAGE', 'WEREWOLF', 'INDEPENDENT', 'SPECIAL'];
const FLIP_SPREAD_MS = 2000; // the last card starts its 400 ms flip here: all face-up within 3 s (DA-08)
const FLIP_MS = 400;
const HIGHLIGHT_MS = 3000;

export function createRevealScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  let dyn = new Texts(ctx.strings, ctx.lang);
  const root = el('section', 'app-screen screen-reveal');
  root.hidden = true;
  root.dataset.screen = 'reveal';
  const stage = el('div', 'app-stage on-light');
  root.append(stage);

  const top = el('header', 'app-top');
  const head = el('div', 'reveal-head');
  const title = texts.bind(el('h1', 'app-title'), 'reveal_title');
  const summary = el('p', 'reveal-summary');
  const badge = el('span', 'badge');
  badge.append(el('span', 'badge-icon', '▨'), texts.bind(el('span'), 'badge'));
  badge.firstElementChild!.setAttribute('aria-hidden', 'true');
  const progress = el('p', 'art-progress');
  progress.setAttribute('role', 'status');
  head.append(title, summary);
  const controls = el('div', 'app-controls');
  top.append(texts.bind(el('div', 'brand'), 'brand'), head, badge, progress, controls);

  const find = el('div', 'reveal-find');
  const findLabel = texts.bind(el('label', 'field-label'), 'find_label');
  const findInput = el('input', 'find-input');
  findInput.id = 'reveal-find';
  findInput.type = 'search';
  findInput.autocomplete = 'off';
  findInput.maxLength = 40;
  findLabel.htmlFor = findInput.id;
  const findLive = el('div', 'find-live');
  findLive.setAttribute('aria-live', 'polite');
  const findList = el('ul', 'find-list');
  findList.hidden = true;
  find.append(findLabel, findInput, findLive, findList);

  const bands = el('div', 'bands');
  bands.dataset.testid = 'bands';
  const foot = el('footer', 'reveal-foot');
  const newRace = texts.bind(button('btn-secondary', () => ctx.act.newRace()), 'new_race');
  const fairness = texts.bind(el('p', 'fairness'), 'fairness');
  const start = texts.bind(button('btn-primary', () => {
    if (start.getAttribute('aria-disabled') !== 'true') ctx.act.toLine();
  }), 'to_line');
  foot.append(newRace, fairness, start);
  stage.append(top, find, bands, foot);
  parent.append(root);
  fitStage(root, stage);

  let snap: Snapshot | null = null;
  let cards = new Map<number, HTMLElement>();
  let timers: number[] = [];
  let flipping = false;
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  let highlightTimer = 0; // one at a time: a new find restarts the 3 s
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
    clearTimeout(highlightTimer);
  };

  const dealtRoles = () => new Set((snap?.participants ?? []).map((p) => p.roleId));

  function renderHead(): void {
    const s = ctx.strings;
    if (!snap) return;
    const n = snap.participants.length;
    const r = dealtRoles();
    const twice = n - ctx.rosterSize; // the deck reshuffles only when the runners outnumber the roster (FR-48)
    summary.textContent = flipping
      ? s.dealing
      : `${fill(s.reveal_summary, { n, r: r.size })}${twice > 0 ? ` · ${fill(s.reshuffle, { k: twice })}` : ''}`;
    // FR-37: while any dealt role shows a placeholder portrait or has a failed sprite set (A-125)
    badge.hidden = ![...r].some((id) => !portraits.has(id) || ctx.art.failed.has(id));
    progress.hidden = !ctx.art.running;
    progress.textContent = ctx.art.running ? fill(s.art_loading, { a: ctx.art.loaded, b: ctx.art.total }) : '';
    const ready = snap.state === 'READY';
    start.setAttribute('aria-disabled', String(!ready));
    newRace.hidden = !ready;
  }

  function card(p: Participant, role: Role, density: string): HTMLElement {
    const c = el('li', 'card');
    c.dataset.lane = String(p.lane);
    const face = el('div', 'card-face');
    const url = portraits.get(role.id);
    let portrait: HTMLElement;
    if (url) {
      portrait = el('div', 'portrait-card');
      const img = el('img');
      img.src = url;
      img.alt = '';
      portrait.append(img, dyn.role(el('span', 'role-name'), role));
    } else portrait = placeholderPortrait(dyn, role, density === 'large' ? 36 : 24);
    const cardName = nameEl('span', 'card-name', p.name);
    cardName.dataset.testid = 'card-name';
    face.append(cardName, portrait);
    const back = el('div', 'card-back');
    back.setAttribute('aria-hidden', 'true');
    c.append(face, back);
    return c;
  }

  function build(): void {
    const s = snap as Snapshot;
    dyn = new Texts(ctx.strings, ctx.lang);
    const n = s.participants.length;
    const density = n <= 12 ? 'large' : n <= 60 ? 'medium' : 'dense';
    bands.className = `bands ${density}`;
    cards = new Map();
    const byFaction = new Map<Faction, { p: Participant; role: Role; key: string }[]>();
    for (const p of s.participants) {
      const role = ctx.roles.get(p.roleId);
      if (!role) continue;
      const list = byFaction.get(role.faction) ?? [];
      list.push({ p, role, key: foldName(p.name) });
      byFaction.set(role.faction, list);
    }
    const sections: HTMLElement[] = [];
    for (const f of FACTIONS) {
      const list = byFaction.get(f);
      if (!list) continue; // an empty band is omitted (DA-07)
      list.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.p.lane - b.p.lane)); // A-66 fold, Q-12
      const section = el('section', 'band');
      section.dataset.testid = 'band';
      const h = el('h2', 'band-head');
      const bandCount = dyn.bind(el('span', 'band-count'), 'band_count', () => ({ n: list.length }));
      bandCount.dataset.testid = 'band-count';
      h.append(factionChip(dyn, f), bandCount);
      const grid = el('ol', 'grid');
      for (const { p, role } of list) {
        const c = card(p, role, density);
        cards.set(p.lane, c);
        grid.append(c);
      }
      section.append(h, grid);
      sections.push(section);
    }
    bands.replaceChildren(...sections);
    bands.scrollTop = 0;
  }

  function flip(): void {
    for (const c of cards.values()) c.classList.add('down');
    if (ctx.reducedMotion()) {
      // Cards appear without flipping (design spec, Accessibility, Motion).
      for (const c of cards.values()) c.classList.remove('down');
      later(done, 0);
      return;
    }
    const n = Math.max(1, snap!.participants.length);
    // Deal order is lane order.
    for (const [lane, c] of cards) later(() => c.classList.remove('down'), (lane / n) * FLIP_SPREAD_MS);
    later(done, FLIP_SPREAD_MS + FLIP_MS);
  }

  function done(): void {
    flipping = false;
    ctx.act.revealDone();
  }

  // ---------- Find a name (FR-26, AC-FE-04) ----------
  const highlight = (lane: number) => {
    const c = cards.get(lane);
    if (!c) return;
    for (const other of bands.querySelectorAll('.card.found')) other.classList.remove('found');
    c.classList.add('found');
    c.scrollIntoView({ block: 'center' });
    clearTimeout(highlightTimer);
    highlightTimer = window.setTimeout(() => c.classList.remove('found'), HIGHLIGHT_MS);
  };
  const say = (key: 'find_one_reveal' | 'find_many' | 'find_none', vars: Record<string, string | number>) => {
    findLive.textContent = fill(ctx.strings[key], vars);
  };
  const pick = (lane: number) => {
    const p = snap?.participants[lane];
    if (!p) return;
    findList.hidden = true;
    say('find_one_reveal', { name: p.name });
    highlight(lane);
    findInput.focus(); // the picked option is gone with the list
  };
  let lastFind: (() => void) | null = null;
  function runFind(): void {
    const q = findInput.value;
    findList.replaceChildren();
    findList.hidden = true;
    lastFind = null;
    if (!snap || q.trim() === '') {
      findLive.textContent = '';
      return;
    }
    const r = findRunners(q, snap.participants);
    if (r.kind === 'none') {
      lastFind = () => say('find_none', { q });
    } else if (r.kind === 'one') {
      lastFind = () => say('find_one_reveal', { name: snap!.participants[r.lane]!.name });
      highlight(r.lane);
    } else {
      lastFind = () => say('find_many', { k: r.lanes.length });
      for (const lane of r.lanes) {
        const li = el('li');
        const b = button('find-option', () => pick(lane));
        b.dataset.testid = 'find-option';
        b.append(nameEl('span', '', snap.participants[lane]!.name));
        li.append(b);
        findList.append(li);
      }
      findList.hidden = false;
    }
    lastFind();
  }
  findInput.addEventListener('input', runFind);
  findInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      findInput.value = '';
      runFind();
    } else if (e.key === 'Enter') runFind();
  });

  return {
    show(next) {
      snap = next;
      clearTimers();
      findInput.value = '';
      runFind();
      build();
      ctx.placeToggles(controls);
      root.hidden = false;
      // After Deal the roles: face-down, then flip and revealDone. After Race again: face-up in READY (Q-13).
      flipping = next.state === 'CHARACTER_REVEAL';
      renderHead();
      if (flipping) flip();
      else start.focus();
    },
    update(next) {
      const wasReady = snap?.state === 'READY';
      snap = next;
      renderHead();
      if (next.state === 'READY' && !wasReady) start.focus();
    },
    hide() {
      clearTimers();
      root.hidden = true;
      bands.replaceChildren(); // 200 cards go with the round (DRV-02)
      cards = new Map();
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      dyn.setLang(s, lang);
      renderHead();
      lastFind?.();
    },
  };
}

// The race screen, the shell's part (A-128, A-139, Q-14, Q-15, design v3 "State notes (B)"): the arena's container
// and, over it, the start-line actions, the 3-2-1 with Đếm lại, Dừng đua and its dialog, the FinalStretch panel,
// and the Finishing chrome (winner card, finished count, Xem kết quả). The arena itself draws everything else.
import type { ArenaHandle } from '../../arena';
import type { Snapshot } from '../../engine';
import { clockText } from '../clock-text';
import type { AppContext, Screen } from '../context';
import { Countdown } from '../countdown';
import { button, el, focusLost, typing, fitStage, Texts } from '../dom';
import { timeText } from '../results-text';
import { fill, type AppStrings, type Lang } from '../strings';
import { themeById } from '../../styles/themes';
import { createStopDialog, type StopDialog } from './stop-dialog';

export interface ArenaScreen extends Screen {
  /** The element the arena mounts in. */
  readonly host: HTMLElement;
  /** The stage over the arena; Verification puts its panel here. */
  readonly layer: HTMLElement;
  attach(handle: ArenaHandle): void;
  /** Closes the dialog: a winner beat the stop (FR-41). */
  closeDialog(): void;
}

/** Dừng đua: in the countdown and while RACING until a winner is recorded (A-60, A-71, A-198). */
const stoppable = (s: Snapshot) => s.state === 'START_COUNTDOWN' || (s.state === 'RACING' && !s.winner);
/**
 * AC-FE-21 a, d, A-203: the winner card and the finished count show only once a runner has crossed. At T with nobody
 * across the engine still records a timeout winner, so the key is a finish, not any winner (RV-FE-S4-01).
 */
export const finishingChrome = (s: Pick<Snapshot, 'winner'>): { card: boolean; count: boolean } => {
  const crossed = s.winner?.method === 'finish';
  return { card: crossed, count: crossed };
};

/** FR-70, A-206: offered once P places are decided by crossings and some runner is still running. */
export const skippable = (s: Pick<Snapshot, 'state' | 'finishedCount' | 'participants'>): boolean => {
  const n = s.participants.length;
  return s.state === 'RACING' && s.finishedCount >= Math.min(3, n) && s.finishedCount < n;
};

export function createArenaScreen(parent: HTMLElement, ctx: AppContext): ArenaScreen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const host = el('section', 'arena-host');
  host.hidden = true;
  host.dataset.screen = 'arena';
  const layer = el('div', 'app-stage arena-layer');
  const countdown = new Countdown();
  const start = texts.bind(button('btn-signal bar-btn', () => ctx.act.start()), 'start');
  const newRace = texts.bind(button('btn-outline bar-btn', () => ctx.act.newRace()), 'new_race');
  // FR-14: the second click of a double click on Bắt đầu đua lands where Đếm lại or Dừng đua now sit; a click that is
  // part of a multi-click is ignored there. Focus is not moved onto them at GO either, so a second Enter does nothing.
  const restart = texts.bind(button('btn-outline bar-btn', (e) => e.detail < 2 && ctx.act.restartCountdown()), 'restart');
  const stop = texts.bind(button('btn-outline stop-btn', (e) => e.detail < 2 && dialog.open()), 'stop');
  const skip = texts.bind(button('btn-signal bar-btn', () => ctx.act.skip()), 'skip');
  const count = el('div', 'finished-chip');
  count.setAttribute('role', 'status'); // polite: rises with each crossing (AC-FE-21 a)
  count.dataset.testid = 'finished-count';
  const actions = el('div', 'race-actions');
  actions.append(start, newRace, restart, stop, skip, count);
  // In the countdown a withdrawn Bắt đầu đua hands focus to this group, not onto Đếm lại, so a second Enter does
  // nothing (FR-14); Tab reaches Đếm lại and Dừng đua from here (RV-UX-SA-03).
  actions.tabIndex = -1;
  actions.setAttribute('role', 'group');
  texts.bind(actions, 'st_countdown', undefined, 'aria-label');
  const dialog: StopDialog = createStopDialog(texts, stop, () => ctx.act.stop());

  // FinalStretch (FR-57): the top-bar clock hides and this panel holds "Nước rút" and the clock at 120 px (1080p).
  const stretch = el('div', 'stretch-panel');
  stretch.dataset.testid = 'final-stretch';
  const stretchLabel = texts.bind(el('div', 'stretch-label'), 'st_final');
  const stretchClock = el('div', 'stretch-clock');
  stretchClock.setAttribute('role', 'timer');
  stretch.append(stretchLabel, stretchClock);

  // Finishing (FR-65, A-188): the winner only, under the leaderboard.
  const card = el('section', 'winner-card');
  card.dataset.testid = 'winner-card';
  const cardHead = el('p', 'winner-card-head');
  const cardName = el('p', 'winner-card-name');
  cardName.dataset.testid = 'winner-name';
  cardName.lang = 'vi';
  const cardRole = el('p', 'winner-card-role');
  cardRole.dataset.testid = 'winner-role';
  card.append(cardHead, cardName, cardRole);

  // WI-20261223-02 FR-293, AC-FE-47 (WCAG 2.2.2; design spec 2.1): "Cảnh tĩnh" / "Still scenery", a switch in the top bar
  // between Stop race and VI/EN, only under a theme with ornaments (New Year); on, every scenery animation stands still
  // while the race runs on. Session only. Under reduced motion it shows on and disabled, with the device note (V2-N04).
  let stillOn = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = texts.bind(
    button('btn-outline bar-btn still-btn', () => {
      if (reduced.matches) return; // aria-disabled: activation does nothing
      stillOn = !stillOn;
      renderStill();
    }),
    'still_scenery',
  );
  still.setAttribute('role', 'switch');
  still.dataset.testid = 'still-toggle';
  const stillNote = el('span', 'sr-only');
  stillNote.id = 'still-reduced-note';
  const renderStill = () => {
    still.setAttribute('aria-checked', String(stillOn || reduced.matches));
    if (reduced.matches) {
      still.setAttribute('aria-disabled', 'true');
      still.title = stillNote.textContent = ctx.strings.still_reduced;
      still.setAttribute('aria-describedby', stillNote.id);
    } else {
      for (const a of ['aria-disabled', 'title', 'aria-describedby']) still.removeAttribute(a);
      stillNote.textContent = '';
    }
    const t = themeById(ctx.options.get().theme);
    still.hidden = stillNote.hidden = !t?.ornament;
    handle?.setStill(stillOn);
    // FR-281, A-796: the panel's ornaments under an attribute and colours from the entry (never a theme name); FR-278
    // animate-in while uiIn is on and FR-283 step 11 is not applied; data-still holds it at rest under the switch
    const o = t?.ornament ?? null;
    host.toggleAttribute('data-ui-ornament', !!o);
    host.toggleAttribute('data-ui-in', !!o && t!.parts.uiIn && t!.cutStep < 11);
    host.toggleAttribute('data-still', stillOn);
    for (const [k, v] of [['--orn-gold', o?.gold], ['--orn-gold-dark', o?.goldDark], ['--orn-peach', o?.peach]] as const) {
      if (v) host.style.setProperty(k, v);
      else host.style.removeProperty(k);
    }
  };
  reduced.addEventListener('change', renderStill);

  layer.append(stretch, card, countdown.root, dialog.root);
  parent.append(host);
  let handle: ArenaHandle | null = null;
  let snap: Snapshot | null = null;

  function renderCard(s: Snapshot): void {
    const w = s.winner;
    card.hidden = !finishingChrome(s).card;
    if (!w || card.hidden) return;
    const p = s.participants[w.lane];
    const role = p ? ctx.roles.get(p.roleId) : undefined;
    const head = `${ctx.strings.winner} · ${fill(ctx.strings.crossed, { t: timeText(w.atMs, ctx.lang) })}`;
    if (cardHead.textContent !== head) cardHead.textContent = head;
    if (cardName.textContent !== (p?.name ?? '')) cardName.textContent = p?.name ?? '';
    const roleName = role ? (ctx.lang === 'vi' ? role.name_vi : role.name_en) : '';
    if (cardRole.textContent !== roleName) {
      cardRole.textContent = roleName;
      cardRole.lang = ctx.lang;
    }
  }

  const place = (s: Snapshot) => {
    snap = s;
    const flow = ctx.flow;
    host.dataset.flow = flow ?? '';
    // Read before any control is withdrawn: hiding the focused one moves focus to the body at once.
    const owned = actions.contains(document.activeElement) || dialog.root.contains(document.activeElement);
    const ready = s.state === 'READY';
    start.hidden = !ready;
    newRace.hidden = !ready;
    restart.hidden = s.state !== 'START_COUNTDOWN';
    stop.hidden = !stoppable(s);
    if (stop.hidden) dialog.close();
    const canSkip = skippable(s);
    const skipNew = canSkip && skip.hidden;
    skip.hidden = !canSkip;
    // AC-FE-21 c: the focused primary once P places are decided, unless the host is typing (RV-FE-S4-02, Virgo 2026-12-11).
    if (skipNew && !typing()) skip.focus();
    // A withdrawn control or a closed dialog hands focus to the next control: AC-FE-19 d (Đếm lại at GO to Dừng đua),
    // Dừng đua at the winner to Xem kết quả or the toggles (RV-FE-S4-04), Bắt đầu đua to the countdown group.
    else if (owned && (focusLost() || (document.activeElement === actions && s.state !== 'START_COUNTDOWN'))) {
      const next = s.state === 'START_COUNTDOWN' ? actions : [skip, stop].find((b) => !b.hidden);
      const fallback = handle?.controlsSlot.querySelector<HTMLElement>('button:not([hidden]):not([aria-disabled="true"])');
      (next ?? fallback)?.focus();
    }
    count.hidden = !finishingChrome(s).count; // nobody crossed at T: no count (A-203)
    const n = fill(ctx.strings.finished, { n: s.finishedCount, N: s.participants.length });
    if (count.textContent !== n) count.textContent = n;
    stretch.hidden = flow !== 'FinalStretch';
    if (!stretch.hidden) {
      const c = clockText(s.remainingMs);
      if (stretchClock.textContent !== c) stretchClock.textContent = c;
    }
    renderCard(s);
    if (s.state !== 'START_COUNTDOWN') countdown.stop();
  };

  return {
    host,
    layer,
    attach(h) {
      handle = h;
      host.append(layer); // over the arena's own root
      fitStage(host, layer);
    },
    closeDialog: () => dialog.close(),
    show(s) {
      host.hidden = false;
      // The race actions sit before the toggles in the arena's controls slot (Q-15).
      if (handle) {
        handle.controlsSlot.append(actions, still, stillNote); // between Stop race and VI/EN (design spec 2.1)
        ctx.placeToggles(handle.controlsSlot);
      }
      renderStill();
      place(s);
      if (s.state === 'START_COUNTDOWN' && ctx.startedAt !== null) countdown.start(ctx.startedAt);
      if (s.state === 'READY') start.focus(); // AC-FE-19 a
    },
    update(s) {
      const was = snap?.state;
      place(s);
      if (s.state === 'START_COUNTDOWN' && was !== 'START_COUNTDOWN' && ctx.startedAt !== null) {
        countdown.start(ctx.startedAt);
      }
      if (s.state === 'READY' && was !== 'READY') start.focus(); // back from Đếm lại
    },
    hide() {
      countdown.stop();
      dialog.close();
      host.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      renderStill(); // the reason's language
      if (snap) place(snap);
    },
  };
}

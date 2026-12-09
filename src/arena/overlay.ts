// HTML overlay (A-108): top bar, caption rail, leaderboard and the course band's text. DOM writes happen only
// when a shown value changes.
import type { Role, Snapshot } from '../engine';
import { CUT_MS, findRunners } from './find';
import { FACTION_SYMBOL } from './placeholder';
import { fill, type ArenaStrings, type Lang } from './strings';

/** What the find controls show this frame; arena.ts owns the FindCut state. */
export interface FindView {
  /** Find and Follow leader take input only while racing (BR-07). */
  enabled: boolean;
  following: boolean;
  pin: { lane: number; at: number; labelSide: 'left' | 'right' } | null;
  cut: { lane: number; startedAt: number } | null;
  now: number;
}

export interface FindHandlers {
  onPick(lane: number): void;
  onClear(): void;
  onFollow(): void;
}

type Message = { key: 'find_one' | 'find_many' | 'find_none'; vars: Record<string, string | number> } | null;

const NAME_MAX_PX = 15; // FR-47, DA-16: list names shrink from 15 to 13 px, then wrap
const NAME_MIN_PX = 13;
/** The course strip's box in stage px; arena.ts draws the strip in the same box. */
export const STRIP_X = 40;
export const STRIP_W = 1200;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, testId?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (testId) e.dataset.testid = testId;
  return e;
};

/** Whole seconds left, rounded up, as mm:ss (design spec E-14: "Còn lại 00:42"). */
export const clockText = (ms: number): string => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export class Overlay {
  readonly root = el('div', 'arena-overlay', 'arena-overlay');
  readonly controlsSlot = el('div', 'ar-controls', 'controls-slot');
  private readonly brand = el('div', 'ar-brand');
  private readonly clockLabel = el('span', 'ar-clock-label');
  private readonly clock = el('span', 'ar-clock-digits');
  private readonly status = el('span', 'ar-status', 'arena-status');
  private readonly boardTitle = el('h2');
  private readonly board = el('ol', undefined, 'leaderboard-list');
  private readonly rail = el('section', 'ar-rail');
  private boardBox: HTMLElement | null = null;
  private readonly course = el('div', 'ar-course');
  private readonly legend = el('div', 'ar-legend');
  private readonly ends = el('div', 'ar-ends');
  private readonly findLabel = el('label', 'ar-find-label');
  private readonly findInput = el('input', 'ar-find-input', 'find-input');
  private readonly findList = el('ul', 'ar-find-list');
  private readonly findLive = el('div', 'ar-find-live', 'find-live');
  private readonly follow = el('button', 'ar-follow', 'follow-leader');
  private readonly cutNotice = el('div', 'ar-cut', 'cut-notice');
  private readonly pinLabel = el('div', 'ar-pin', 'strip-pin');
  private shown = { clock: '', status: '', board: '', rail: '', runners: -1, cut: '', pin: '', enabled: '', following: '' };
  private last: { snap: Snapshot; drawn: readonly number[]; ranked: readonly number[]; focus: number; find: FindView } | null = null;
  private message: Message = null;
  private options: number[] = [];
  private active = 0;
  private enabled = false;

  constructor(
    parent: HTMLElement,
    private readonly roles: ReadonlyMap<string, Role>,
    private strings: ArenaStrings,
    private lang: Lang,
    private readonly handlers: FindHandlers,
  ) {
    this.clock.setAttribute('role', 'timer');
    const clockBox = el('div', 'ar-clock');
    clockBox.append(this.clockLabel, this.clock);
    const top = el('header', 'ar-top');
    top.append(this.brand, clockBox, this.status, this.controlsSlot);
    this.status.setAttribute('role', 'status'); // the chip's three changes are announced (RV-UX-09)
    const boardBox = el('aside', 'ar-board');
    this.boardBox = boardBox;
    boardBox.append(this.boardTitle, this.board);

    this.findInput.type = 'search';
    this.findInput.id = 'ar-find-input';
    this.findInput.autocomplete = 'off';
    this.findInput.maxLength = 40; // a valid name is at most 40 code points (RV-UX-10)
    this.findInput.setAttribute('aria-autocomplete', 'list');
    this.findInput.setAttribute('role', 'combobox');
    this.findInput.setAttribute('aria-expanded', 'false');
    this.findInput.setAttribute('aria-controls', 'ar-find-list');
    this.findLabel.htmlFor = 'ar-find-input';
    this.findList.id = 'ar-find-list';
    this.findList.setAttribute('role', 'listbox');
    this.findList.setAttribute('aria-labelledby', 'ar-find-label');
    this.findLabel.id = 'ar-find-label';
    this.findList.hidden = true;
    this.findLive.setAttribute('aria-live', 'polite');
    this.follow.type = 'button';
    this.follow.setAttribute('aria-pressed', 'true');
    this.cutNotice.hidden = true;
    this.pinLabel.hidden = true;
    const findBox = el('div', 'ar-find');
    findBox.append(this.findLabel, this.findInput, this.follow, this.findList);
    this.findInput.addEventListener('input', () => this.onInput());
    this.findInput.addEventListener('keydown', (e) => this.onKey(e));
    this.follow.addEventListener('click', () => {
      if (this.enabled && this.follow.getAttribute('aria-pressed') === 'false') this.handlers.onFollow();
    });

    this.root.append(top, boardBox, this.cutNotice, this.rail, this.course, findBox, this.ends, this.pinLabel, this.findLive, this.legend);
    parent.append(this.root);
    this.applyStatic();
    // Names are fitted against the loaded webfont, not the fallback measured before the swap (RV-UX-07).
    void document.fonts?.ready.then(() => {
      this.shown.board = '';
    });
  }

  // ---------- find (FR-26, FR-27, A-66, A-67, BR-07) ----------

  private onInput(): void {
    if (!this.enabled || !this.last) return;
    const q = this.findInput.value;
    const { snap, ranked } = this.last;
    const r = findRunners(q, snap.participants, ranked);
    this.showOptions([]);
    if (q.trim() === '') {
      this.say(null);
      this.handlers.onClear();
    } else if (r.kind === 'none') {
      this.say({ key: 'find_none', vars: { q: q.trim() } });
      this.handlers.onClear();
    } else if (r.kind === 'one') {
      this.pick(r.lane);
    } else {
      this.showOptions(r.lanes);
      this.say({ key: 'find_many', vars: { k: r.lanes.length } });
    }
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.enabled) return; // AC-FE-11 e: no activation while disabled, Escape included (RV-FE-12)
    if (e.key === 'Escape') {
      this.findInput.value = '';
      this.showOptions([]);
      this.say(null);
      this.handlers.onClear();
      return;
    }
    if (this.options.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = this.options.length;
      this.active = (this.active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      this.markActive();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const lane = this.options[this.active];
      this.showOptions([]);
      if (lane !== undefined) this.pick(lane);
    }
  }

  private pick(lane: number): void {
    if (!this.last) return;
    const rank = this.last.ranked.indexOf(lane) + 1;
    this.say({ key: 'find_one', vars: { name: this.last.snap.participants[lane]?.name ?? '', r: rank } });
    this.handlers.onPick(lane);
  }

  private showOptions(lanes: number[]): void {
    this.options = lanes;
    this.active = 0;
    const snap = this.last?.snap;
    this.findList.replaceChildren(
      ...lanes.map((lane, i) => {
        const li = el('li', 'ar-find-option', 'find-result');
        li.id = `ar-find-opt-${i}`;
        li.setAttribute('role', 'option');
        li.dataset.rank = String((this.last?.ranked.indexOf(lane) ?? -1) + 1); // rank when listed (QA-05)
        li.lang = 'vi';
        li.textContent = snap?.participants[lane]?.name ?? '';
        li.addEventListener('mousedown', (e) => {
          e.preventDefault();
          this.showOptions([]);
          this.pick(lane);
        });
        return li;
      }),
    );
    this.findList.hidden = lanes.length === 0;
    this.findInput.setAttribute('aria-expanded', String(lanes.length > 0));
    this.markActive();
  }

  private markActive(): void {
    this.findList.querySelectorAll('li').forEach((li, i) => li.setAttribute('aria-selected', String(i === this.active)));
    if (this.options.length) this.findInput.setAttribute('aria-activedescendant', `ar-find-opt-${this.active}`);
    else this.findInput.removeAttribute('aria-activedescendant');
  }

  private say(m: Message): void {
    this.message = m;
    this.findLive.textContent = m ? fill(this.strings[m.key], m.vars) : '';
  }

  private renderFind(snap: Snapshot, f: FindView): void {
    const s = this.strings;
    const enabled = String(f.enabled);
    if (enabled !== this.shown.enabled) {
      this.shown.enabled = enabled;
      this.enabled = f.enabled;
      this.findInput.setAttribute('aria-disabled', String(!f.enabled));
      this.findInput.readOnly = !f.enabled;
      this.follow.setAttribute('aria-disabled', String(!f.enabled));
      if (!f.enabled) this.showOptions([]);
    }
    const following = String(f.following);
    if (following !== this.shown.following) this.follow.setAttribute('aria-pressed', (this.shown.following = following));

    let cut = '';
    if (f.cut) {
      const left = Math.max(0, Math.ceil((CUT_MS - (f.now - f.cut.startedAt)) / 1000));
      cut = fill(s.cut, { name: snap.participants[f.cut.lane]?.name ?? '', s: left });
    }
    if (cut !== this.shown.cut) {
      this.shown.cut = cut;
      this.cutNotice.textContent = cut;
      this.cutNotice.hidden = cut === '';
    }

    const pinKey = f.pin ? `${f.pin.lane}:${f.pin.at.toFixed(3)}:${f.pin.labelSide}` : '';
    if (pinKey !== this.shown.pin) {
      this.shown.pin = pinKey;
      this.pinLabel.hidden = !f.pin;
      if (f.pin) {
        this.pinLabel.textContent = snap.participants[f.pin.lane]?.name ?? '';
        this.pinLabel.lang = 'vi';
        const x = STRIP_X + f.pin.at * STRIP_W;
        this.pinLabel.style.left = f.pin.labelSide === 'right' ? `${x}px` : '';
        this.pinLabel.style.right = f.pin.labelSide === 'left' ? `${1280 - x}px` : '';
      }
    }
  }

  private applyStatic(): void {
    const s = this.strings;
    this.root.lang = this.lang;
    this.brand.textContent = s.brand;
    this.clockLabel.textContent = s.time_left;
    this.boardTitle.textContent = s.top10;
    this.boardBox?.setAttribute('aria-label', s.top10);
    this.rail.setAttribute('aria-label', s.camera);
    this.legend.replaceChildren(
      ...([
        ['lg-camera', s.camera],
        ['lg-found', s.legend_found],
        ['lg-density', s.legend_density],
      ] as const).map(([c, t]) => Object.assign(el('span', c), { textContent: t })),
    );
    this.ends.replaceChildren(
      Object.assign(el('span'), { textContent: s.start_line }),
      Object.assign(el('span'), { textContent: s.finish_line }),
    );
    this.findLabel.textContent = s.find_label;
    this.follow.textContent = s.follow;
  }

  /** FR-45: every string replaced in place; the find field, list and focus stay as they are. */
  setStrings(strings: ArenaStrings, lang: Lang): void {
    this.strings = strings;
    this.lang = lang;
    this.shown = { ...this.shown, clock: '', status: '', board: '', rail: '', runners: -1, cut: '' };
    this.applyStatic();
    this.say(this.message);
    if (this.last) this.update(this.last.snap, this.last.drawn, this.last.ranked, this.last.focus, this.last.find);
  }

  /** Clears the find field and its result (a new race). */
  resetFind(): void {
    this.findInput.value = '';
    this.showOptions([]);
    this.say(null);
  }

  /** `drawn` in rank order; `ranked` is every lane by rank. */
  update(snap: Snapshot, drawn: readonly number[], ranked: readonly number[], focus: number, find: FindView): void {
    this.last = { snap, drawn, ranked, focus, find };
    this.renderFind(snap, find);
    const s = this.strings;
    const clock = clockText(snap.remainingMs);
    if (clock !== this.shown.clock) this.clock.textContent = this.shown.clock = clock;

    const status =
      snap.state === 'RACING' ? s.st_racing : snap.state === 'FINISHED' || snap.state === 'WINNER_CELEBRATION' ? s.st_finished : s.st_countdown;
    if (status !== this.shown.status) this.status.textContent = this.shown.status = status;

    const n = snap.participants.length;
    if (n !== this.shown.runners) {
      this.shown.runners = n;
      this.course.textContent = fill(s.course, { n });
    }

    // Leaderboard: the final ranking once a winner is recorded, else the engine's top 10.
    const top = snap.rankings ? snap.rankings.slice(0, 10).map((r) => r.lane) : snap.top10;
    // Names are part of the key: a new race can have the same lane order with other runners (RV-FE-02).
    const boardKey = top.map((l) => `${l}:${snap.participants[l]?.name}`).join('\n');
    if (boardKey !== this.shown.board) {
      this.shown.board = boardKey;
      this.board.replaceChildren(
        ...top.map((lane, i) => {
          const li = el('li', 'ar-row', 'leaderboard-row');
          const rank = Object.assign(el('span', 'ar-row-rank', 'leaderboard-rank'), { textContent: String(i + 1) });
          const name = Object.assign(el('span', 'ar-row-name', 'leaderboard-name'), { textContent: snap.participants[lane]?.name ?? '' });
          name.lang = 'vi'; // participant names are never translated (DA-15)
          li.append(rank, name);
          return li;
        }),
      );
      // Not laid out yet (hidden arena): measure again on the next frame.
      for (const name of this.board.querySelectorAll<HTMLElement>('.ar-row-name')) if (!fitListName(name)) this.shown.board = '';
    }

    const rankOf = new Map(ranked.map((l, i) => [l, i + 1]));
    const railKey =
      drawn.map((l) => `${l}:${rankOf.get(l)}:${snap.participants[l]?.roleId}:${snap.participants[l]?.name}`).join('\n') + `|${focus}`;
    if (railKey !== this.shown.rail) {
      this.shown.rail = railKey;
      this.rail.replaceChildren(
        ...drawn.map((lane) => {
          const p = snap.participants[lane];
          const role = p ? this.roles.get(p.roleId) : undefined;
          const plate = el('div', lane === focus ? 'ar-plate focus' : 'ar-plate', 'caption-plate');
          if (lane === focus) plate.setAttribute('aria-current', 'true'); // the character the camera is on
          const rank = Object.assign(el('span', 'ar-rank', 'caption-rank'), { textContent: String(rankOf.get(lane) ?? '') });
          const fac = el('span', 'ar-fac');
          if (role) {
            fac.dataset.faction = role.faction;
            fac.innerHTML = FACTION_SYMBOL[role.faction]; // our own constant SVG, no user text
            const factionName = el('span', 'ar-sr-only');
            factionName.textContent = s[`f_${role.faction}`]; // text for screen readers (RV-FE-14, WCAG 1.1.1)
            fac.append(factionName);
          }
          const name = Object.assign(el('span', 'ar-name', 'caption-name'), { textContent: p?.name ?? '' });
          name.lang = 'vi';
          plate.append(rank, fac, name);
          return plate;
        }),
      );
    }
  }

  destroy(): void {
    this.root.remove();
  }
}

/** FR-47: shrink 15 to 13 px on one line, then wrap; never cut, never an ellipsis. */
function fitListName(e: HTMLElement): boolean {
  if (e.clientWidth === 0) return false;
  for (let px = NAME_MAX_PX; px >= NAME_MIN_PX; px--) {
    e.style.fontSize = `${px}px`;
    if (e.scrollWidth <= e.clientWidth) return true;
  }
  e.classList.add('wrap');
  return true;
}

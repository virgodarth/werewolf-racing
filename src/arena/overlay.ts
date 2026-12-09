// HTML overlay (A-108): top bar, caption rail, leaderboard and the course band's text. DOM writes happen only
// when a shown value changes.
import type { Role, Snapshot } from '../engine';
import { FACTION_SYMBOL } from './placeholder';
import { fill, type ArenaStrings, type Lang } from './strings';

const NAME_MAX_PX = 15; // FR-47, DA-16: list names shrink from 15 to 13 px, then wrap
const NAME_MIN_PX = 13;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, testId?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (testId) e.dataset.testid = testId;
  return e;
};

/** Whole seconds left, rounded up, as m:ss. */
export const clockText = (ms: number): string => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export class Overlay {
  readonly root = el('div', 'arena-overlay', 'arena-overlay');
  readonly controlsSlot = el('div', 'ar-controls', 'controls-slot');
  private readonly brand = el('div', 'ar-brand');
  private readonly clockLabel = el('span', 'ar-clock-label');
  private readonly clock = el('span', 'ar-clock-digits');
  private readonly status = el('span', 'ar-status', 'arena-status');
  private readonly boardTitle = el('h2');
  private readonly board = el('ol');
  private readonly rail = el('section', 'ar-rail');
  private readonly course = el('div', 'ar-course');
  private readonly legend = el('div', 'ar-legend');
  private readonly ends = el('div', 'ar-ends');
  private shown = { clock: '', status: '', board: '', rail: '', runners: -1 };
  private last: { snap: Snapshot; drawn: readonly number[]; ranked: readonly number[]; focus: number } | null = null;

  constructor(
    parent: HTMLElement,
    private readonly roles: ReadonlyMap<string, Role>,
    private strings: ArenaStrings,
    private lang: Lang,
  ) {
    this.clock.setAttribute('role', 'timer');
    const clockBox = el('div', 'ar-clock');
    clockBox.append(this.clockLabel, this.clock);
    const top = el('header', 'ar-top');
    top.append(this.brand, clockBox, this.status, this.controlsSlot);
    const boardBox = el('aside', 'ar-board');
    boardBox.append(this.boardTitle, this.board);
    this.root.append(top, boardBox, this.rail, this.course, this.legend, this.ends);
    parent.append(this.root);
    this.applyStatic();
  }

  private applyStatic(): void {
    const s = this.strings;
    this.root.lang = this.lang;
    this.brand.textContent = s.brand;
    this.clockLabel.textContent = s.time_left;
    this.boardTitle.textContent = s.top10;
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
  }

  setStrings(strings: ArenaStrings, lang: Lang): void {
    this.strings = strings;
    this.lang = lang;
    this.shown = { clock: '', status: '', board: '', rail: '', runners: -1 };
    this.applyStatic();
    if (this.last) this.update(this.last.snap, this.last.drawn, this.last.ranked, this.last.focus);
  }

  /** `drawn` in rank order; `ranked` is every lane by rank. */
  update(snap: Snapshot, drawn: readonly number[], ranked: readonly number[], focus: number): void {
    this.last = { snap, drawn, ranked, focus };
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
    const boardKey = top.join(',');
    if (boardKey !== this.shown.board) {
      this.shown.board = boardKey;
      this.board.replaceChildren(
        ...top.map((lane, i) => {
          const li = el('li', 'ar-row', 'leaderboard-row');
          const rank = Object.assign(el('span', 'ar-row-rank'), { textContent: String(i + 1) });
          const name = Object.assign(el('span', 'ar-row-name'), { textContent: snap.participants[lane]?.name ?? '' });
          name.lang = 'vi'; // participant names are never translated (DA-15)
          li.append(rank, name);
          return li;
        }),
      );
      // Not laid out yet (hidden arena): measure again on the next frame.
      for (const name of this.board.querySelectorAll<HTMLElement>('.ar-row-name')) if (!fitListName(name)) this.shown.board = '';
    }

    const rankOf = new Map(ranked.map((l, i) => [l, i + 1]));
    const railKey = drawn.map((l) => `${l}:${rankOf.get(l)}`).join(',') + `|${focus}`;
    if (railKey !== this.shown.rail) {
      this.shown.rail = railKey;
      this.rail.replaceChildren(
        ...drawn.map((lane) => {
          const p = snap.participants[lane];
          const role = p ? this.roles.get(p.roleId) : undefined;
          const plate = el('div', lane === focus ? 'ar-plate focus' : 'ar-plate', 'caption-plate');
          const rank = Object.assign(el('span', 'ar-rank'), { textContent: String(rankOf.get(lane) ?? '') });
          const fac = el('span', 'ar-fac');
          if (role) {
            fac.dataset.faction = role.faction;
            fac.innerHTML = FACTION_SYMBOL[role.faction]; // our own constant SVG, no user text
            fac.title = s[`f_${role.faction}`];
          }
          const name = Object.assign(el('span', 'ar-name'), { textContent: p?.name ?? '' });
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

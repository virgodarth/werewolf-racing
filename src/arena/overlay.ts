// HTML overlay (A-108): top bar, name tags, the one ranked list, marker labels and the progress bar's text. DOM writes happen only
// when a shown value changes.
import type { Role, Snapshot } from '../engine';
import { changedSlots, FADE_FROM, SlotFades, type BoardRows } from './board';
import { findRunners } from './find';
import { followParts } from './follow-status';
import { barLabelLefts, barName, type ProgressPlan } from './progress';
import type { Setting } from './journey';
import { failedRoles, isStill, placeholderUrl, spriteUrl } from './assets';
import { LOW_DROP, MARKERS_TOP, type StageBox } from './scenery-draw';
import { nyMark } from './layers';
import { ROAD_BAR } from './road-scene';
import { isLoweredTrack } from './draw';
import { roleCoverage, RoleLineHold, roleText, TAG_CAP, TagRule, tagText, type PlacedTag, type TagKind } from './tags';
import { fill, type ArenaStrings, type Lang } from './strings';

/** What the find controls show this frame; arena.ts owns the FollowState. */
export interface FindView {
  /** Find and Follow leader take input only while racing (BR-07). */
  enabled: boolean;
  following: boolean;
  /** The followed runner for the follow status (`leader`: in follow-leader mode), or null from Verification on (AC-FE-12 b). */
  status: { lane: number; leader: boolean } | null;
  now: number;
}

export interface FindHandlers {
  onPick(lane: number): void;
  onClear(): void;
  onFollow(): void;
}

type Message = { key: 'find_one' | 'find_many' | 'find_none'; vars: Record<string, string | number> } | null;

// FR-47: list names shrink from 15 to 13 px at 1080p (10 to 8.67 stage px), then wrap.
const NAME_MAX_PX = 10;
const NAME_MIN_PX = 9;
/** The progress bar's line in stage px (bottom band, y 656 to 720); arena.ts draws it in the same box. */
export const BAR_X = 470;
export const BAR_W = 770;
export const BAR_Y = 684;
const MAX_TAGS = TAG_CAP; // row 36: the pool of 50 tag elements, made once
const MAX_MARKERS = 12;
/** Tag height in stage px: 15 px text at 1080p with 4 px padding (10 px and 2.67 px on the stage). */
export const TAG_H = 18;
/** Row 36: the small tag, 12 px text at 1080p (NFR-15's floor). */
export const TAG_H_SMALL = 14.67;
/** FR-118, A-424: the two-line tag, 41 px at 1080p (4 + 19 + 14 + 4). */
export const TAG_H_TWO = 41 / 1.5;

/** What the overlay shows this frame besides the snapshot; arena.ts plans it. */
export interface OverlayFrame {
  board: BoardRows;
  tags: readonly PlacedTag[];
  markers: readonly { pct: number; x: number; y?: number }[];
  /** FR-94: the arches' banner boards in view, where their chips hang. */
  arches: readonly { kind: 'start' | 'finish'; x: number; y: number }[];
  /** WI-20261223-01 FR-193: the track banners in view, where their greeting chips hang. */
  banners: readonly { pct: 25 | 75; x: number; y: number }[];
  /** FR-193 hide rule: runner figure boxes (found runners at their enlarged size) and marks, in stage px. */
  obstacles: readonly StageBox[];
  progress: ProgressPlan;
  /** Every lane by rank (find ordering). */
  ranked: readonly number[];
  find: FindView;
  /** AC-FE-12 d: a lane that just took the lead (LeadAnnouncer), or null. */
  lead: number | null;
  /** FR-98: the setting the header names, held by `shownLabel`; null from Verification on (AC-FE-07 b). */
  location: Setting | null;
  now: number;
}

/** WI-20261223-01 AC-FE-07, NFR-96: one greeting chip this frame, for the harness trace. */
export interface GreetingTrace {
  which: 'b25' | 'b75' | 'finish';
  box: StageBox;
  /** The chip's board is fully on the stage. */
  boardOnScreen: boolean;
  /** The chip's box meets no HTML panel. */
  clearOfPanels: boolean;
  hidden: boolean;
}

const meets = (a: StageBox, b: StageBox) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
/**
 * FR-193, FR-194, A-607: a greeting chip is hidden in any frame where its box meets a runner figure box (found runners at
 * their enlarged size), a tag, a chip, a mark or a panel. Pure: boxes in stage px; a shared edge is clear.
 */
export const greetingHidden = (box: StageBox, obstacles: readonly StageBox[]): boolean => obstacles.some((o) => meets(box, o));
/** Design spec A-587: the finish greeting on the arch post at y 128 to 146, below FINISH, its lanterns and wreath. */
const FINISH_GREETING_TOP = 128;
/**
 * WI-20261223-02 design spec 2.1 (FR-224): over the lowered horizon, directly below the FINISH chip (18 px tall) with a
 * 2 px gap. The spec's y 86.7 assumes the FINISH chip at 66.7; it sits at ARCH_TOP 74.7, so the chip is at 94.7 to 112.7.
 */
const BELOW_FINISH_CHIP = 18 + 2;
/** Half the banner board with its rim (A-590) and half the finish arch board with its rim (scenery-draw.ts). */
const BOARD_HALF = { b25: 64 + 3, b75: 64 + 3, finish: (120 * 720) / 1080 / 2 + 3 };

/** What one tag shows (AC-FE-08): number for key tags only, the name, and the hidden text of a key tag. */
interface TagContent {
  kind: TagKind;
  small: boolean;
  num: string;
  name: string;
  sr: string;
  /** FR-113: the role's registry name in the UI language, cut at the cap; '' for a name-only tag. */
  role: string;
}

/** A tag's parts, made once per pooled element; only changed text is written (R-016: textContent only). */
interface TagParts {
  sr: HTMLElement;
  crown: SVGSVGElement;
  tri: SVGSVGElement;
  num: HTMLElement;
  name: HTMLElement;
  comma: HTMLElement;
  role: HTMLElement;
  key: string;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, testId?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (testId) e.dataset.testid = testId;
  return e;
};

const SVG = 'http://www.w3.org/2000/svg';
/** 24 px icon-set shapes (A-357): the header pin, the leader's crown and the followed runner's triangle. */
const ICONS = {
  pin: 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',
  crown: 'M2 7l5 4 5-7 5 7 5-4-2 12H4z',
  triangle: 'M12 4l9 16H3z',
} as const;
export type IconKind = keyof typeof ICONS;

/** An inline SVG icon, aria-hidden: its meaning is carried by hidden text (A-377). */
export function icon(kind: IconKind, cls: string): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', `ar-icon ${cls}`);
  svg.dataset.icon = kind;
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', ICONS[kind]);
  svg.append(path);
  return svg;
}

/** Whole seconds left, rounded up, as m:ss (FR-51, A-177: "1:00"). src/app/clock-text.ts writes the same for the FinalStretch panel. */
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
  private readonly loc = el('div', 'ar-loc', 'location-label');
  private readonly locPrefix = el('span', 'ar-sr-only');
  private readonly locName = el('span', 'ar-loc-name', 'location-name');
  private readonly boardTitle = el('h2');
  private board: HTMLOListElement | HTMLUListElement = el('ol', undefined, 'leaderboard-list');
  private boardBox: HTMLElement | null = null;
  private readonly slotFades = new SlotFades();
  private readonly labelWidths = new Map<string, number>();
  private boardRectCache: { x0: number; y0: number; x1: number; y1: number } | null = null;
  private readonly tagLayer = el('div', 'ar-tags');
  private readonly banner = el('div', 'ar-banner', 'lead-banner');
  private readonly leadLive = el('div', 'ar-sr-only', 'lead-live');
  private bannerUntil = 0;
  private boardMode = '';
  private boardLanes: readonly number[] = [];
  private readonly tagEls: HTMLElement[] = [];
  private readonly tagParts = new Map<HTMLElement, TagParts>();
  private readonly tagProbe = el('div', 'ar-tag ar-tag-probe');
  /** A-426: the 2 s hold of rank-driven role lines, presentation state only. */
  private readonly roleHold = new RoleLineHold();
  /** WI-20261223-02 FR-301: the nudge, hide and hold tag rule's holds, reset with the role lines. */
  private readonly rule = new TagRule();
  private readonly tagWidth = new Map<string, number>();
  private readonly markerLayer = el('div', 'ar-markers');
  private readonly markerEls: HTMLElement[] = [];
  /** FR-94: "XUẤT PHÁT" / "START" and "ĐÍCH" / "FINISH" on the arches' boards. */
  private readonly archEls = { start: el('div', 'ar-arch-chip', 'arch-chip-start'), finish: el('div', 'ar-arch-chip', 'arch-chip-finish') };
  /** WI-20261223-01 FR-193, FR-194: the greeting chips on the two track banners and the finish arch (A-573: HTML). */
  private readonly greetEls = { b25: el('div', 'ar-arch-chip', 'greeting-chip'), b75: el('div', 'ar-arch-chip', 'greeting-chip'), finish: el('div', 'ar-arch-chip', 'greeting-chip') };
  private greeting: { en: string; vi: string } | null = null;
  /** The last frame's greeting chips (harness trace). */
  greetings: GreetingTrace[] = [];
  private readonly progress = el('div', 'ar-progress', 'progress-bar');
  private readonly course = el('div', 'ar-course');
  private readonly leaderPct = el('div', 'ar-leader-pct', 'leader-pct');
  private readonly cameraWindow = el('div', 'ar-window');
  private readonly ends = el('div', 'ar-ends');
  private readonly findLabel = el('label', 'ar-find-label');
  private readonly findInput = el('input', 'ar-find-input', 'find-input');
  private readonly findList = el('ul', 'ar-find-list');
  private readonly findLive = el('div', 'ar-find-live', 'find-live');
  private readonly follow = el('button', 'ar-follow', 'follow-leader');
  /** FR-108, Q-53: the follow status under the find field, a polite live region announced once per change. */
  private readonly followStatus = el('div', 'ar-follow-status', 'follow-status');
  private readonly followStatusIcon = icon('triangle', 'ar-bar-icon');
  /**
   * RV-FE2-01: the running leader's "[triangle] {n}" (decision 39), visible in the status's place but not live, so each
   * lead change is not spoken on top of the throttled lead banner. Its outcome goes to the live status.
   */
  private readonly followLead = el('div', 'ar-follow-status', 'follow-lead');
  private readonly followLeadSr = el('span', 'ar-sr-only');
  private readonly followLeadText = el('span');
  /** RV-UX-Sc-10: "Dẫn đầu:" before the bare number in follow-leader mode, for screen readers only. */
  private readonly followStatusSr = el('span', 'ar-sr-only');
  private readonly followStatusText = el('span');
  /** Decision 38: the outcome part in the signal colour. */
  private readonly followStatusOut = el('span', 'ar-follow-out');
  /** RV-UX-Sc-11: why find and Theo dõi dẫn đầu are off, for screen readers. */
  private readonly findOff = el('span', 'ar-sr-only');
  /** FR-102: the followed runner's label under the bar, "[triangle] {n}" (it replaces the built pin; test id kept). */
  private readonly pinLabel = el('div', 'ar-pin', 'strip-pin');
  private readonly pinText = el('span');
  private readonly leaderText = el('span');
  private readonly leaderTri = icon('triangle', 'ar-bar-icon');
  private shown = { bar: '', loc: '', clock: '', status: '', board: '', runners: -1, cut: '', pin: '', enabled: '', following: '', pct: '', win: '', labels: '' };
  private last: { snap: Snapshot; frame: OverlayFrame } | null = null;
  private message: Message = null;
  private options: number[] = [];
  private active = 0;
  private enabled = false;
  private road = false;

  constructor(
    parent: HTMLElement,
    private readonly roles: ReadonlyMap<string, Role>,
    private strings: ArenaStrings,
    private lang: Lang,
    private readonly handlers: FindHandlers,
  ) {
    this.clock.setAttribute('role', 'timer');
    const clockBox = el('div', 'ar-clock', 'race-clock');
    this.clockLabel.dataset.testid = 'race-clock-label';
    clockBox.append(this.clockLabel, this.clock);
    const top = el('header', 'ar-top');
    // FR-98, A-341: the location label after the status chips; a hidden prefix, and no live region
    this.loc.append(icon('pin', 'ar-loc-icon'), this.locPrefix, this.locName);
    this.loc.hidden = true;
    top.append(this.brand, clockBox, this.status, this.loc, this.controlsSlot);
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
    this.findLive.setAttribute('role', 'status'); // AC-FE-10 c: the 0-match line; role status is polite (RV-UX-Sc-10)
    this.findLabel.htmlFor = 'ar-find-input';
    this.findList.id = 'ar-find-list';
    this.findList.setAttribute('role', 'listbox');
    this.findList.setAttribute('aria-labelledby', 'ar-find-label');
    this.findLabel.id = 'ar-find-label';
    this.findList.hidden = true;
    this.follow.type = 'button';
    this.follow.setAttribute('aria-pressed', 'true');
    this.followStatus.setAttribute('aria-live', 'polite');
    this.followStatus.setAttribute('aria-atomic', 'true'); // an outcome is read with the runner's number (RV-FE2-01)
    this.followLead.append(icon('triangle', 'ar-bar-icon'), this.followLeadSr, this.followLeadText);
    this.followLead.hidden = true;
    this.followStatus.append(this.followStatusIcon, this.followStatusSr, this.followStatusText, this.followStatusOut);
    this.followStatus.classList.add('empty'); // never `hidden`: the live region is in the tree before its text (RV-UX-Sc-02)
    this.findOff.id = 'ar-find-off';
    this.pinLabel.hidden = true;
    this.pinLabel.setAttribute('aria-hidden', 'true'); // the bar's name already says it (RV-UX-Sc-09)
    this.pinLabel.append(icon('triangle', 'ar-bar-icon'), this.pinText);
    this.leaderPct.append(icon('crown', 'ar-bar-icon'), this.leaderTri, this.leaderText);
    this.leaderPct.hidden = true; // until a leader exists (no crown before GO)
    this.progress.setAttribute('role', 'img'); // AC-FE-09 d: named by barName
    const findBox = el('div', 'ar-find');
    // the find line sits right above the field, the list above it (RV-UX-Sc-03)
    findBox.append(this.findLabel, this.findInput, this.follow, this.findLive, this.findList, this.findOff);
    this.findInput.addEventListener('input', () => this.onInput());
    // RV-UX-Sc-07: leaving the find box closes the list, so it neither covers the track nor goes stale
    findBox.addEventListener('focusout', (e) => {
      if (!findBox.contains(e.relatedTarget as Node | null)) this.showOptions([]);
    });
    this.findInput.addEventListener('keydown', (e) => this.onKey(e));
    this.follow.addEventListener('click', () => {
      if (this.enabled && this.follow.getAttribute('aria-disabled') !== 'true' && this.follow.getAttribute('aria-pressed') === 'false') this.handlers.onFollow();
    });

    for (let i = 0; i < MAX_TAGS; i++) {
      const t = el('div', 'ar-tag', 'name-tag');
      this.buildTag(t);
      t.hidden = true;
      this.tagEls.push(t);
    }
    this.buildTag(this.tagProbe);
    this.tagProbe.setAttribute('aria-hidden', 'true');
    this.tagLayer.append(...this.tagEls, this.tagProbe);
    for (let i = 0; i < MAX_MARKERS; i++) {
      const m = el('div', 'ar-marker');
      m.hidden = true;
      this.markerEls.push(m);
    }
    this.markerLayer.append(...this.markerEls);
    this.archEls.start.hidden = this.archEls.finish.hidden = true;
    for (const g of Object.values(this.greetEls)) g.hidden = true;
    this.cameraWindow.setAttribute('aria-hidden', 'true'); // inside the bar's own img: presentational (RV-UX-Sc-09)
    this.progress.append(this.ends, this.leaderPct, this.course, this.cameraWindow);
    this.banner.hidden = true;
    this.leadLive.setAttribute('aria-live', 'polite');
    this.root.append(this.archEls.start, this.archEls.finish, this.markerLayer, this.tagLayer, this.banner, this.leadLive, top, boardBox, this.followStatus, this.followLead, this.progress, findBox, this.pinLabel);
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
    const { snap } = this.last;
    const { ranked } = this.last.frame;
    const r = findRunners(q, snap.participants, ranked);
    this.showOptions([]);
    if (q.trim() === '') {
      this.say(null);
      this.handlers.onClear();
    } else if (r.kind === 'none') {
      this.say({ key: 'find_none', vars: { q: q.trim() } });
      this.handlers.onClear();
    } else if (r.kind === 'one') {
      // §8: one match shows its row alone, selected; Enter or a click follows it
      this.showOptions([r.lane]);
      this.say({ key: 'find_one', vars: { name: snap.participants[r.lane]?.name ?? '' } });
    } else {
      this.showOptions(r.lanes);
      this.say({ key: 'find_many', vars: { k: r.lanes.length } });
    }
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.enabled) return; // AC-FE-11 e: no activation while disabled, Escape included (RV-FE-12)
    if (e.key === 'Escape') {
      // the combobox pattern: the first Escape closes an open list, the next clears the field (RV-UX-Sc-08)
      if (this.options.length > 0) {
        this.showOptions([]);
        return;
      }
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
    // RV-UX-R3-01: emptied now and rewritten on the next frame, so picking the runner already followed is spoken too
    this.followStatusText.textContent = '';
    this.followStatusOut.textContent = '';
    this.shown.cut = '';
    // RV-UX-Sc-01: the follow status, which stays in the tree, announces "Đang theo dõi {n}" once; the find line goes
    // quiet so the selection is not spoken twice, nor as the "Đã tìm thấy" already heard while typing.
    this.say(null);
    this.handlers.onPick(lane);
  }

  private showOptions(lanes: number[]): void {
    this.options = lanes;
    this.active = 0;
    const snap = this.last?.snap;
    const s = this.strings;
    // FR-104, A-340: no rank on the start line or in the countdown
    const ranked = snap && snap.state !== 'READY' && snap.state !== 'START_COUNTDOWN';
    this.findList.replaceChildren(
      ...lanes.map((lane, i) => {
        const li = el('li', 'ar-find-option', 'find-result');
        li.id = `ar-find-opt-${i}`;
        li.setAttribute('role', 'option');
        const rank = (this.last?.frame.ranked.indexOf(lane) ?? -1) + 1;
        li.dataset.rank = String(rank); // rank when listed (QA-05)
        li.dataset.lane = String(lane);
        // FR-106: idle frame 0 of the sprite at 48 px (1080p), or the placeholder for a role whose art failed
        const roleId = snap?.participants[lane]?.roleId ?? '';
        const sprite = el('span', 'ar-find-sprite');
        sprite.style.backgroundImage = `url("${failedRoles.has(roleId) || !roleId ? placeholderUrl('idle') : spriteUrl(roleId, 'idle')}")`;
        sprite.classList.toggle('still', !!roleId && isStill(roleId));
        sprite.setAttribute('aria-hidden', 'true');
        const name = el('span', 'ar-find-name', 'find-result-name');
        name.lang = 'vi';
        name.textContent = snap?.participants[lane]?.name ?? ''; // R-016: textContent only
        const sub = el('span', 'ar-find-sub', 'find-result-sub');
        sub.textContent = ranked ? `${fill(s.find_runner, { n: lane + 1 })} · ${fill(s.find_rank, { r: rank })}` : fill(s.find_runner, { n: lane + 1 });
        const text = el('span', 'ar-find-text');
        text.append(name, sub);
        li.append(sprite, text);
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
    this.findLive.classList.toggle('quiet', m?.key === 'find_one');
  }

  private renderFind(snap: Snapshot, f: FindView): void {
    const s = this.strings;
    const enabled = `${f.enabled}|${snap.state === 'RACING'}`;
    if (enabled !== this.shown.enabled) {
      this.shown.enabled = enabled;
      this.enabled = f.enabled;
      this.findInput.setAttribute('aria-disabled', String(!f.enabled));
      this.findInput.readOnly = !f.enabled;
      const followOff = !f.enabled || snap.state !== 'RACING';
      this.follow.setAttribute('aria-disabled', String(followOff)); // racing only (RV-UX-SA-07)
      // RV-UX-Sc-11: a disabled control says why
      for (const [c, off] of [[this.findInput, !f.enabled], [this.follow, followOff]] as const) {
        if (off) c.setAttribute('aria-describedby', 'ar-find-off');
        else c.removeAttribute('aria-describedby');
      }
      if (!f.enabled) {
        this.showOptions([]);
        // RV-UX-SA-01: a visible find line does not outlive find; a single match's line is for screen readers only
        // and is kept (RV-FE-12).
        if (this.message?.key !== 'find_one') this.say(null);
      }
    }
    const following = String(f.following);
    if (following !== this.shown.following) this.follow.setAttribute('aria-pressed', (this.shown.following = following));

    // FR-108, FR-110: "Đang theo dõi {n}" for a selected runner, then its finish, DNF or random-pick place; in
    // follow-leader mode "[triangle] {n}" while it runs (decision 39), then " · (the outcome)" (A-390). The outcome is
    // in the signal colour (decision 38).
    const st = f.status;
    const parts = st ? followParts(snap, st.lane, st.leader, this.lang) : null;
    const key = `${parts?.head ?? ''}|${parts?.out ?? ''}|${st?.leader ?? ''}`;
    if (key !== this.shown.cut) {
      this.shown.cut = key;
      const leadRunning = !!st?.leader && parts !== null && parts.out === null;
      const live = leadRunning ? null : parts;
      this.followStatusSr.textContent = live && st?.leader ? `${this.strings.leader}: ` : '';
      this.followStatusText.textContent = live?.head ?? '';
      this.followStatusOut.textContent = live?.out ? ` · ${live.out}` : '';
      this.followStatusIcon.style.display = st?.leader ? '' : 'none';
      this.followStatus.classList.toggle('empty', !live);
      if (st) this.followStatus.dataset.lane = String(st.lane);
      this.followLead.hidden = !leadRunning;
      this.followLeadText.textContent = leadRunning ? (parts?.head ?? '') : '';
      this.followLeadSr.textContent = leadRunning ? `${this.strings.leader}: ` : '';
    }
  }

  /** FR-102: the followed runner's "[triangle] {n}" under the bar, when it is not the leader. */
  private renderPin(pin: ProgressPlan['followed']): void {
    const pinKey = pin ? `${pin.lane}:${pin.at.toFixed(3)}` : '';
    if (pinKey === this.shown.pin) return;
    this.shown.pin = pinKey;
    this.pinLabel.hidden = !pin;
    if (pin) this.pinText.textContent = fill(this.strings.followed_label, { n: pin.lane + 1 });
    this.shown.labels = ''; // re-place both bar labels (V-03)
  }

  /** A bar label's width, read from layout once per text and language, not every frame (RV-FE2-05). */
  private labelWidth(e: HTMLElement): number {
    const key = `${e.className}|${this.lang}|${e.textContent ?? ''}`;
    let w = this.labelWidths.get(key);
    if (w === undefined) {
      w = e.offsetWidth;
      if (w > 0) this.labelWidths.set(key, w);
    }
    return w;
  }

  /** V-03: the leader's and the pin's labels beside their own markers; apart when they would read as one. */
  private placeBarLabels(p: ProgressPlan): void {
    const key = `${this.shown.pct}|${this.shown.pin}`;
    if (key === this.shown.labels) return;
    this.shown.labels = key;
    if (this.road) return this.placeRoadLabels(p);
    const lead = p.leader && p.leaderPct !== null && !this.leaderPct.hidden ? BAR_X + p.leader.at * BAR_W : null;
    const pin = p.followed && !this.pinLabel.hidden ? BAR_X + p.followed.at * BAR_W : null;
    const at = barLabelLefts({ x0: BAR_X, x1: BAR_X + BAR_W, leaderX: lead, leaderW: lead === null ? 0 : this.labelWidth(this.leaderPct), pinX: pin, pinW: pin === null ? 0 : this.labelWidth(this.pinLabel) });
    if (at.leader !== null) this.leaderPct.style.left = `${at.leader}px`;
    if (at.pin !== null) this.pinLabel.style.left = `${at.pin}px`;
  }

  /** FR-370: the percent over the skull and the followed runner's triangle under the bar, each centred on its place; an end's name gives way to a triangle within 80 px. */
  private placeRoadLabels(p: ProgressPlan): void {
    const { x: x0, w } = ROAD_BAR;
    const pin = p.followed ? x0 + p.followed.at * w : null;
    for (const [e, at] of [[this.leaderPct, p.leader ? x0 + p.leader.at * w : null], [this.pinLabel, pin]] as const) if (at !== null) e.style.left = `${at - this.labelWidth(e) / 2}px`;
    [x0, x0 + w].forEach((end, i) => ((this.ends.children[i] as HTMLElement).style.visibility = pin !== null && Math.abs(pin - end) <= 80 ? 'hidden' : ''));
  }

  private applyStatic(): void {
    const s = this.strings;
    this.root.lang = this.lang;
    this.brand.textContent = s.brand;
    this.clockLabel.textContent = s.time_left;
    this.findOff.textContent = s.find_off;
    this.ends.replaceChildren(
      Object.assign(el('span'), { textContent: s.start_line }),
      Object.assign(el('span'), { textContent: s.finish_line }),
    );
    this.locPrefix.textContent = s.loc_prefix;
    this.archEls.start.textContent = s.arch_start;
    this.archEls.finish.textContent = s.arch_finish;
    for (const g of Object.values(this.greetEls)) g.textContent = this.greeting?.[this.lang] ?? '';
    this.findLabel.textContent = s.find_label;
    this.findInput.placeholder = this.road ? s.find_label : '';
    this.follow.textContent = s.follow;
  }

  /** WI-20261223-01 FR-193: the theme's greeting (null: none, so no chip exists) and its chip plate colour. */
  setGreeting(greeting: { en: string; vi: string } | null, plate: string | null): void {
    this.greeting = greeting;
    const els = Object.values(this.greetEls);
    for (const g of els) {
      g.style.background = plate ?? '';
      g.hidden = true;
    }
    // A-602: the chips are in the DOM only while the theme has a greeting
    if (greeting) this.archEls.finish.after(...els);
    else for (const g of els) g.remove();
    this.greetings = [];
    this.applyStatic();
  }

  /** FR-45: every string replaced in place; the find field, list and focus stay as they are. */
  setStrings(strings: ArenaStrings, lang: Lang): void {
    this.strings = strings;
    this.lang = lang;
    this.tagWidth.clear(); // the hidden prefixes change language
    this.shown = { ...this.shown, bar: '', pin: '', loc: '', clock: '', status: '', board: '', runners: -1, cut: '', pct: '', labels: '' };
    this.applyStatic();
    this.say(this.message);
    if (this.last) this.update(this.last.snap, this.last.frame);
  }

  /** Clears the find field and its result (a new race). */
  resetFind(): void {
    this.findInput.value = '';
    this.showOptions([]);
    this.say(null);
  }

  update(snap: Snapshot, frame: OverlayFrame): void {
    this.last = { snap, frame };
    this.renderFind(snap, frame.find);
    this.renderPin(frame.progress.followed);
    const s = this.strings;
    const clock = clockText(snap.remainingMs);
    if (clock !== this.shown.clock) this.clock.textContent = this.shown.clock = clock;

    const status =
      snap.state === 'READY'
        ? s.st_ready
        : snap.state === 'RACING'
          ? snap.winner
            ? s.st_finishing
            : s.st_racing
          : snap.state === 'FINISHED' || snap.state === 'WINNER_CELEBRATION'
            ? s.st_finished
            : s.st_countdown;
    if (status !== this.shown.status) this.status.textContent = this.shown.status = status;
    const loc = frame.location === null ? '' : this.strings[`loc_s${frame.location + 1}` as `loc_s${1 | 2 | 3 | 4 | 5}`];
    if (loc !== this.shown.loc) {
      this.shown.loc = loc;
      this.locName.textContent = loc;
      this.loc.hidden = loc === '';
    }

    const n = snap.participants.length;
    if (n !== this.shown.runners) {
      this.shown.runners = n;
      this.course.textContent = fill(s.participants, { n });
    }
    this.renderBoard(snap, frame.board);
    this.renderLead(snap, frame);
    this.renderTags(snap, frame.tags);
    this.renderMarkers(frame.markers);
    this.renderArches(frame.arches);
    this.renderGreetings(frame);
    this.renderProgress(frame.progress);
  }

  /** FR-61, A-157: the banner holds 3 s; the same text goes to a polite live region. No slide, so nothing to reduce. */
  private renderLead(snap: Snapshot, frame: OverlayFrame): void {
    if (frame.lead !== null) {
      const text = fill(this.strings.lead_change, { name: snap.participants[frame.lead]?.name ?? '' });
      this.banner.textContent = text;
      this.banner.lang = this.lang;
      this.leadLive.textContent = text;
      this.banner.hidden = false;
      if (this.road) fitBox(this.banner);
      nyMark('banner'); // FE-code-3-05: laid against long tasks by the perf spec
      this.bannerUntil = frame.now + 3000;
    } else if (!this.banner.hidden && (frame.now >= this.bannerUntil || snap.state !== 'RACING' || snap.winner)) {
      this.banner.hidden = true;
    }
  }

  /** FR-17, A-190: one list; before GO the start line's names without ranks, from GO the ranked top 10. */
  private renderBoard(snap: Snapshot, rows: BoardRows): void {
    const s = this.strings;
    // Names are part of the key: a new race can have the same lane order with other runners (RV-FE-02).
    const key = `${rows.mode}|${rows.lanes.map((l) => `${l}:${snap.participants[l]?.name}`).join('\n')}|${s.top10}`;
    if (key === this.shown.board) return;
    this.shown.board = key;
    this.boardRectCache = null; // re-measured on the next read
    const title = rows.mode === 'start' ? s.start_title : s.top10;
    this.boardTitle.textContent = title;
    this.boardBox?.setAttribute('aria-label', title);
    const prev = this.boardMode === rows.mode ? this.boardLanes : [];
    const sameRows = this.boardMode === rows.mode && this.board.children.length === rows.lanes.length;
    this.boardMode = rows.mode;
    this.boardLanes = rows.lanes;
    const nameOf = (lane: number) => snap.participants[lane]?.name ?? '';
    if (!sameRows) {
      this.slotFades.reset();
      // A new mode or row count: one list, built afresh and swapped in place.
      const list = el(rows.mode === 'start' ? 'ul' : 'ol', rows.mode === 'start' ? 'start' : undefined, 'leaderboard-list');
      list.append(
        ...rows.lanes.map((lane, i) => {
          const li = el('li', 'ar-row', 'leaderboard-row');
          li.dataset.lane = String(lane);
          if (rows.mode === 'top10') li.append(Object.assign(el('span', 'ar-row-rank', 'leaderboard-rank'), { textContent: String(i + 1) }));
          const name = Object.assign(el('span', 'ar-row-name', 'leaderboard-name'), { textContent: nameOf(lane) });
          name.lang = 'vi'; // participant names are never translated (DA-15)
          li.append(name);
          return li;
        }),
      );
      this.board.replaceWith(list);
      this.board = list;
    } else {
      // Row 41 (V-01): fixed rows, the rank column never moves; a changed name crossfades in its row from half opacity,
      // at once under reduced motion or when the slot changed within the last 500 ms (RV-FE2-03).
      const fade = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      const now = performance.now();
      const moved = new Set(changedSlots(prev, rows.lanes));
      rows.lanes.forEach((lane, i) => {
        const li = this.board.children[i] as HTMLElement;
        const name = li.querySelector('.ar-row-name') as HTMLElement;
        // the same lane can carry another name in a new race (RV-FE-02)
        if (!moved.has(i) && name.textContent === nameOf(lane)) return;
        li.dataset.lane = String(lane);
        name.textContent = nameOf(lane);
        name.classList.remove('wrap');
        name.style.fontSize = '';
        if (this.slotFades.change(i, now) && fade) name.animate([{ opacity: FADE_FROM }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      });
    }
    const list = this.board;
    // Not laid out yet (hidden arena): measure again on the next frame.
    for (const name of list.querySelectorAll<HTMLElement>('.ar-row-name')) if (!fitListName(name)) this.shown.board = '';
  }

  /** The ranked list's box in stage px, read from layout only after the list changes (RV-FE-S3-01). */
  boardRect(): { x0: number; y0: number; x1: number; y1: number } | null {
    const b = this.boardBox;
    if (!b || b.offsetWidth === 0) return null;
    this.boardRectCache ??= { x0: b.offsetLeft, y0: b.offsetTop, x1: b.offsetLeft + b.offsetWidth, y1: b.offsetTop + b.offsetHeight };
    return this.boardRectCache;
  }

  /** The tag's parts: hidden prefix, crown and triangle icons, number, name (`lang="vi"`, never translated). */
  private buildTag(t: HTMLElement): void {
    const parts: TagParts = {
      sr: el('span', 'ar-sr-only'),
      crown: icon('crown', 'ar-tag-icon'),
      tri: icon('triangle', 'ar-tag-icon'),
      num: el('span', 'ar-tag-num'),
      name: el('span', 'ar-tag-name'),
      comma: el('span', 'ar-sr-only'),
      role: el('span', 'ar-tag-role'),
      key: '',
    };
    parts.num.setAttribute('aria-hidden', 'true'); // the hidden prefix says the number
    parts.name.lang = 'vi';
    parts.comma.textContent = ', '; // the accessible text reads "{name}, {role}" (FR-119)
    parts.comma.hidden = true;
    parts.role.hidden = true;
    t.append(parts.sr, parts.crown, parts.tri, parts.num, parts.name, parts.comma, parts.role);
    this.tagParts.set(t, parts);
  }

  /** WI-20261225-03 FR-370 to FR-372: the slanted road's HUD: no runner number on a tag or over the bar (screen readers still hear it). */
  setRoad(on: boolean): void {
    this.road = on;
    this.tagWidth.clear();
    // the two labels the design leaves out stay for screen readers; the find field shows its own while empty
    for (const e of [this.clockLabel, this.findLabel]) e.classList.toggle('ar-sr-only', on);
    if (!on) this.banner.style.fontSize = '';
    this.labelWidths.clear();
    this.setStrings(this.strings, this.lang);
  }

  /** What a tag shows: the runner number (lane + 1, display only, FR-101) and the icons on key tags only. */
  tagContent(snap: Snapshot, lane: number, kind: TagKind, small: boolean, withRole = false): TagContent {
    const s = this.strings;
    const n = lane + 1;
    const pct = Math.min(100, Math.floor((snap.positions[lane] ?? 0) * 100));
    const lead = fill(s.leader_sr, { n, p: pct });
    const sr = kind === 'leader' ? lead : kind === 'followed' ? fill(s.following, { n }) : kind === 'both' ? `${lead}. ${fill(s.following, { n })}` : '';
    // FR-114, A-420: the registry role the arena already holds, by the snapshot's roleId, in the UI language
    const r = withRole && !small ? this.roles.get(snap.participants[lane]?.roleId ?? '') : undefined;
    const role = r ? roleText(this.lang === 'vi' ? r.name_vi : r.name_en) : '';
    return { kind, small, num: kind === 'plain' || this.road ? '' : String(n), name: tagText(snap.participants[lane]?.name ?? ''), sr, role };
  }

  private fillTag(t: HTMLElement, c: TagContent): void {
    const p = this.tagParts.get(t) as TagParts;
    const key = `${c.kind}|${c.small}|${c.num}|${c.name}|${c.sr}|${c.role}|${this.lang}`;
    if (p.key === key) return;
    p.key = key;
    if (p.sr.textContent !== c.sr) p.sr.textContent = c.sr;
    p.crown.style.display = c.kind === 'leader' || c.kind === 'both' ? '' : 'none';
    p.tri.style.display = c.kind === 'followed' || c.kind === 'both' ? '' : 'none';
    if (p.num.textContent !== c.num) p.num.textContent = c.num;
    p.num.hidden = c.num === '';
    if (p.name.textContent !== c.name) p.name.textContent = c.name;
    if (p.role.textContent !== c.role) p.role.textContent = c.role;
    p.role.lang = this.lang; // the role follows the UI language; the name keeps lang="vi" (AC-FE-16 d)
    p.role.hidden = p.comma.hidden = c.role === '';
  }

  /** FR-117, A-426, A-427: the lanes whose rank gives them a role line this frame, after the 2 s hold. */
  roleLanes(atStart: boolean, top10: readonly number[], runners: number, now: number): ReadonlySet<number> {
    return this.roleHold.frame(roleCoverage(atStart, top10, runners), now);
  }

  /** WI-20261223-02 FR-301: the nudge, hide and hold tag rule at this frame's time. */
  tagRule(now: number): TagRule {
    return this.rule.frame(now);
  }

  /** A new race: no role line holds over (Q-01). */
  resetTags(): void {
    this.roleHold.reset();
    this.rule.reset();
  }

  /** A tag's size in stage px, the icons and number included (AC-FE-08 e); layout is read once per new content. */
  tagSize(c: TagContent): { w: number; h: number } {
    const key = `${c.kind}|${c.small}|${c.num}|${c.name}|${c.role}`;
    let w = this.tagWidth.get(key);
    if (w === undefined) {
      this.tagProbe.className = `ar-tag ar-tag-probe ${c.kind}${c.small ? ' small' : ''}${c.role ? ' two' : ''}`;
      this.fillTag(this.tagProbe, c);
      w = this.tagProbe.offsetWidth;
      if (w > 0) this.tagWidth.set(key, w);
    }
    return { w: w || Math.max(c.name.length, c.role.length) * 6 + 10, h: c.small ? TAG_H_SMALL : c.role ? TAG_H_TWO : TAG_H };
  }

  /** FR-52, R-016: HTML tags over the canvas, names through textContent only, no rank (A-187). */
  private renderTags(snap: Snapshot, tags: readonly PlacedTag[]): void {
    this.tagEls.forEach((t, i) => {
      const tag = tags[i];
      if (!tag || tag.hidden) {
        if (!t.hidden) t.hidden = true;
        return;
      }
      this.fillTag(t, this.tagContent(snap, tag.lane, tag.kind, tag.small, tag.role));
      const cls = `ar-tag ${tag.kind}${tag.small ? ' small' : ''}${tag.role ? ' two' : ''}${tag.pointer ? ` ptr-${tag.pointer}` : ''}`;
      if (t.className !== cls) t.className = cls;
      t.style.transform = `translate(${Math.round(tag.x)}px, ${Math.round(tag.y)}px)`;
      t.dataset.lane = String(tag.lane);
      // WI-20261223-02 ruling V3-2: QA reads which tag is the leader's and which the followed runner's
      t.toggleAttribute('data-leader', tag.kind === 'leader' || tag.kind === 'both');
      t.toggleAttribute('data-followed', tag.kind === 'followed' || tag.kind === 'both');
      t.hidden = false;
    });
  }

  /**
   * FR-94 chips on the arches' boards. Panels win over chips (AC-FE-05 d): a chip under the ranked list, the lead banner,
   * the "Nước rút" panel or the winner card is not shown; the drawing stays.
   */
  private renderArches(arches: OverlayFrame['arches']): void {
    for (const kind of ['start', 'finish'] as const) {
      const chip = this.archEls[kind];
      const a = arches.find((x) => x.kind === kind);
      if (!a) {
        if (!chip.hidden) chip.hidden = true;
        continue;
      }
      chip.hidden = false;
      // centred on the board, kept inside the stage so the text is never cut at the edge (AC-FE-14 b)
      const w = this.labelWidth(chip);
      const left = Math.min(1280 - w - 2, Math.max(2, a.x - w / 2));
      chip.style.transform = `translate(${Math.round(left)}px, ${Math.round(a.y)}px)`;
      const r = chip.getBoundingClientRect();
      const panels = [this.boardBox, this.banner, ...document.querySelectorAll<HTMLElement>('[data-testid=final-stretch], [data-testid=winner-card]')];
      const under = panels.some((p) => {
        if (!p || p.hidden || p.offsetParent === null) return false;
        const b = p.getBoundingClientRect();
        return b.width > 0 && r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom;
      });
      if (under) chip.hidden = true;
    }
  }

  /** A shown element's box in stage px (the overlay root spans the 1280 x 720 stage). */
  private stageBox(e: Element, r: DOMRect, k: number): StageBox {
    const b = e.getBoundingClientRect();
    return { x: (b.left - r.left) * k, y: (b.top - r.top) * k, width: b.width * k, height: b.height * k };
  }

  /**
   * FR-193, FR-194, NFR-96: the greeting chips on the banners' boards (the arch chips' row) and on the finish arch's post
   * below FINISH, centred and kept inside the stage like the arch chips; each hidden by greetingHidden. The drawing stays.
   */
  private renderGreetings(frame: OverlayFrame): void {
    const els = this.greetEls;
    const at = new Map<keyof typeof els, { x: number; y: number }>();
    if (this.greeting) {
      for (const b of frame.banners) at.set(b.pct === 25 ? 'b25' : 'b75', b);
      const fin = frame.arches.find((a) => a.kind === 'finish');
      if (fin) at.set('finish', { x: fin.x, y: isLoweredTrack() ? fin.y + BELOW_FINISH_CHIP : FINISH_GREETING_TOP });
    }
    this.greetings = [];
    // a chip not placed this frame is hidden and loses its place, so no stale position reads as one (RV-fe-1-02)
    for (const k of Object.keys(els) as (keyof typeof els)[]) {
      if (at.has(k) || (els[k].hidden && !els[k].style.transform)) continue;
      els[k].hidden = true;
      els[k].style.transform = '';
    }
    if (at.size === 0) return;
    const r = this.root.getBoundingClientRect();
    const k = r.width > 0 ? 1280 / r.width : 1;
    const shown = (e: Element | null): e is HTMLElement => !!e && !(e as HTMLElement).hidden && (e as HTMLElement).offsetParent !== null;
    const panels = [this.boardBox, this.banner, ...document.querySelectorAll<HTMLElement>('[data-testid=final-stretch], [data-testid=winner-card]')].filter(shown).map((p) => this.stageBox(p, r, k)).filter((b) => b.width > 0);
    const chips = [...this.markerEls, this.archEls.start, this.archEls.finish].filter(shown).map((c) => this.stageBox(c, r, k));
    const tags = frame.tags.filter((t) => !t.hidden).map((t) => ({ x: t.x, y: t.y, width: t.w, height: t.h }));
    const placed: StageBox[] = [];
    for (const [which, a] of at) {
      const chip = els[which];
      chip.hidden = false;
      const w = this.labelWidth(chip);
      const left = Math.min(1280 - w - 2, Math.max(2, a.x - w / 2));
      chip.style.transform = `translate(${Math.round(left)}px, ${Math.round(a.y)}px)`;
      const box = { x: Math.round(left), y: Math.round(a.y), width: w, height: 18 };
      const clearOfPanels = !greetingHidden(box, panels);
      const hidden = !clearOfPanels || greetingHidden(box, [...frame.obstacles, ...tags, ...chips, ...placed]);
      chip.hidden = hidden;
      if (!hidden) placed.push(box);
      const half = BOARD_HALF[which];
      this.greetings.push({ which, box, boardOnScreen: a.x - half >= 0 && a.x + half <= 1280, clearOfPanels, hidden });
    }
  }

  /** Distance labels for the markers every 10% (A-182). */
  private renderMarkers(markers: OverlayFrame['markers']): void {
    const top = `${this.road ? 0 : MARKERS_TOP + (isLoweredTrack() ? LOW_DROP : 0)}px`;
    if (this.markerLayer.style.top !== top) this.markerLayer.style.top = top;
    this.markerEls.forEach((m, i) => {
      const k = markers[i];
      m.hidden = !k;
      if (!k) return;
      const text = `${k.pct}%`;
      if (m.textContent !== text) m.textContent = text;
      // FR-94: at 50% the bridge's banner chip, hung from its crossbar, replaces the built chip
      const bridge = k.pct === 50;
      if (m.classList.contains('bridge') !== bridge) m.classList.toggle('bridge', bridge);
      const label = bridge ? `${this.strings.halfway} 50%` : null;
      if (m.getAttribute('aria-label') !== label) {
        if (label) m.setAttribute('aria-label', label);
        else m.removeAttribute('aria-label');
      }
      if (bridge) m.dataset.testid = 'landmark-chip';
      else delete m.dataset.testid;
      if (k.y !== undefined) m.style.transform = `translate(${Math.round(k.x)}px, ${Math.round(k.y)}px) translateX(-50%)`;
      else m.style.transform = bridge ? `translate(${Math.round(k.x)}px, 0) translateX(-50%)` : `translate(${Math.round(k.x + 4)}px, 0)`;
    });
  }

  /** FR-25: the bar's text: leader percentage, count and the camera window's name (drawn by arena.ts). */
  private renderProgress(p: ProgressPlan): void {
    const pct = p.leaderPct === null || !p.leader ? '' : `${p.leader.lane}|${p.combined}|${p.leaderPct}|${p.leader.at.toFixed(3)}`;
    if (pct !== this.shown.pct) {
      this.shown.pct = pct;
      this.leaderPct.hidden = pct === '';
      if (p.leader && p.leaderPct !== null) {
        // "[crown] {n} · {p}%", or "[crown][triangle] {n} · {p}%" for the combined runner (FR-102); the class keys the width cache
        this.leaderText.textContent = this.road ? `${p.leaderPct}%` : fill(this.strings.leader_label, { n: p.leader.lane + 1, p: p.leaderPct });
        this.leaderTri.style.display = p.combined ? '' : 'none';
        this.leaderPct.classList.toggle('both', p.combined);
      }
    }
    const name = barName(p, this.strings);
    if (name !== this.shown.bar) this.progress.setAttribute('aria-label', (this.shown.bar = name));
    this.placeBarLabels(p);
    const win = `${p.window.start.toFixed(4)}:${p.window.end.toFixed(4)}`;
    if (win !== this.shown.win) {
      this.shown.win = win;
      this.cameraWindow.style.left = `${BAR_X + p.window.start * BAR_W}px`;
      this.cameraWindow.style.width = `${Math.max(2, (p.window.end - p.window.start) * BAR_W)}px`;
    }
  }

  destroy(): void {
    this.root.remove();
  }
}

/** WI-20261225-03: 16 px on one line or 15 px on two, smaller only for a name of 40 wide letters; the whole text always shows. */
function fitBox(e: HTMLElement): void {
  for (let px = 16; px >= 9; px--) {
    e.style.fontSize = `${px}px`;
    if (e.scrollHeight <= e.clientHeight) return;
  }
}

/** FR-47: shrink 15 to 13 px on one line, then wrap; never cut, never an ellipsis. */
function fitListName(e: HTMLElement): boolean {
  if (e.clientWidth === 0) return false;
  e.classList.remove('wrap'); // measure on one line: a wrap left from an earlier pass would let the larger size "fit"
  for (let px = NAME_MAX_PX; px >= NAME_MIN_PX; px--) {
    e.style.fontSize = `${px}px`;
    if (e.scrollWidth <= e.clientWidth) return true;
  }
  e.classList.add('wrap');
  return true;
}

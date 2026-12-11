// Small DOM helpers for the screens. Text goes in through textContent only (AC-FE-13).
import type { Faction, Role } from '../engine';
import { fill, type AppStrings, type Lang } from './strings';

export const STAGE_W = 1280;
export const STAGE_H = 720;

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function button(cls: string, onClick: (e: MouseEvent) => void): HTMLButtonElement {
  const b = el('button', cls);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

/** A participant name: always text, always marked Vietnamese (DA-15). */
export function nameEl<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, name: string): HTMLElementTagNameMap[K] {
  const e = el(tag, cls, name);
  e.lang = 'vi';
  return e;
}

/**
 * Interface text bound to a string key, so a language switch rewrites it in place (FR-45).
 * `vars` may be a function, read again on every apply.
 */
export class Texts {
  private readonly bound: { e: HTMLElement; key: keyof AppStrings; vars?: () => Record<string, string | number>; attr?: string }[] = [];
  private readonly roleNames: { e: HTMLElement; role: Role }[] = [];

  constructor(private s: AppStrings, private lang: Lang) {}

  /** Sets the text (or the attribute) now and on every language switch. */
  bind<E extends HTMLElement>(e: E, key: keyof AppStrings, vars?: () => Record<string, string | number>, attr?: string): E {
    this.bound.push({ e, key, vars, attr });
    this.write(this.bound[this.bound.length - 1]!);
    return e;
  }

  /** A role name in the active language, carrying its `lang` (FR-35, DA-15). */
  role<E extends HTMLElement>(e: E, role: Role): E {
    this.roleNames.push({ e, role });
    this.writeRole(e, role);
    return e;
  }

  setLang(s: AppStrings, lang: Lang): void {
    this.s = s;
    this.lang = lang;
    for (const b of this.bound) this.write(b);
    for (const r of this.roleNames) this.writeRole(r.e, r.role);
  }

  private write(b: { e: HTMLElement; key: keyof AppStrings; vars?: () => Record<string, string | number>; attr?: string }): void {
    const t = fill(this.s[b.key], b.vars ? b.vars() : {});
    if (b.attr) b.e.setAttribute(b.attr, t);
    else b.e.textContent = t;
  }

  private writeRole(e: HTMLElement, role: Role): void {
    e.textContent = this.lang === 'vi' ? role.name_vi : role.name_en;
    e.lang = this.lang;
  }
}

/** The 1280x720 stage scaled by min(w / 1280, h / 720) and centred, with plate bars (DA-01, Q-14). */
export function fitStage(root: HTMLElement, stage: HTMLElement): ResizeObserver {
  const fit = () => {
    const s = Math.min(root.clientWidth / STAGE_W, root.clientHeight / STAGE_H) || 1;
    stage.style.transform = `scale(${s})`;
    stage.style.left = `${(root.clientWidth - STAGE_W * s) / 2}px`;
    stage.style.top = `${(root.clientHeight - STAGE_H * s) / 2}px`;
  };
  const ro = new ResizeObserver(fit);
  ro.observe(root);
  fit();
  return ro;
}

const SVG = 'http://www.w3.org/2000/svg';
type Shape = [string, Record<string, string>];
/** Design spec DA-13: house, paw, four-point star, half-filled circle (the arena draws the same shapes). */
const SYMBOLS: Record<Faction, Shape[]> = {
  VILLAGE: [['path', { d: 'M8 1.5 15 7.5h-2.2V14.5H9.6v-4H6.4v4H3.2V7.5H1z' }]],
  WEREWOLF: [
    ['ellipse', { cx: '8', cy: '11', rx: '3.6', ry: '3' }],
    ['circle', { cx: '3.2', cy: '6.8', r: '1.6' }],
    ['circle', { cx: '6', cy: '3.6', r: '1.6' }],
    ['circle', { cx: '10', cy: '3.6', r: '1.6' }],
    ['circle', { cx: '12.8', cy: '6.8', r: '1.6' }],
  ],
  INDEPENDENT: [['path', { d: 'M8 .8 9.9 6.1 15.2 8 9.9 9.9 8 15.2 6.1 9.9.8 8 6.1 6.1z' }]],
  SPECIAL: [
    ['circle', { cx: '8', cy: '8', r: '6.2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6' }],
    ['path', { d: 'M8 1.8a6.2 6.2 0 0 1 0 12.4z' }],
  ],
};

export function factionSymbol(f: Faction, size: number): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 16 16', width: String(size), height: String(size), fill: 'currentColor', 'aria-hidden': 'true' }))
    svg.setAttribute(k, v);
  for (const [tag, attrs] of SYMBOLS[f]) {
    const s = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
    svg.append(s);
  }
  return svg;
}

/** Faction chip: symbol plus name in the faction colour and ink (not colour alone, SC 1.4.1). */
export function factionChip(texts: Texts, f: Faction, cls = 'fchip'): HTMLElement {
  const chip = el('span', `${cls} f-${f.toLowerCase()}`);
  chip.append(factionSymbol(f, 16), texts.bind(el('span'), `f_${f}`));
  return chip;
}

/** The FR-36 placeholder portrait: a faction block with the symbol, the role name and the faction name (DA-12). */
export function placeholderPortrait(texts: Texts, role: Role, symbolSize: number): HTMLElement {
  const p = el('div', `portrait f-${role.faction.toLowerCase()}`);
  const words = el('div', 'portrait-words');
  words.append(texts.role(el('span', 'role-name'), role), texts.bind(el('span', 'faction-name'), `f_${role.faction}`));
  p.append(factionSymbol(role.faction, symbolSize), words);
  return p;
}

/** Visually hidden text for screen readers. */
export const srOnly = (text = ''): HTMLElement => el('span', 'sr-only', text);

/** A text field holds focus: typing there must never be redirected (RV-FE-S4-02). */
export const typing = (): boolean => {
  const a = document.activeElement;
  return a instanceof HTMLTextAreaElement || (a instanceof HTMLInputElement && !['button', 'checkbox', 'radio', 'submit'].includes(a.type));
};

/**
 * Focus is lost: on the body, or on an element that was withdrawn (hidden, removed or not rendered). A withdrawn control
 * hands focus on with this check, so it never falls to the body (WCAG 2.4.3; RV-UX-SA-03, RV-UX-SB-02, RV-FE-S4-04).
 */
export const focusLost = (): boolean => {
  const a = document.activeElement as HTMLElement | null;
  if (!a || a === document.body || !a.isConnected || a.closest('[hidden]')) return true;
  return typeof a.checkVisibility === 'function' && !a.checkVisibility();
};

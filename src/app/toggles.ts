// The VI/EN pair, sound and fullscreen (FR-28, FR-45, A-132): one element, which the race screen alone places in the
// arena's controlsSlot (WI-20261211-01 AC-FE-19, A-444), so focus and pressed state survive a language switch.
import { button, el, srOnly, Texts } from './dom';
import { strings, type Lang } from './strings';

export interface Toggles {
  readonly root: HTMLElement;
  setLang(lang: Lang): void;
}

const SVG = 'http://www.w3.org/2000/svg';
/** Design spec v2, Sound row (A-365): a speaker with waves when on, with a cross when off; a shape change, not colour alone. */
function speaker(on: boolean): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('class', 'glyph speaker');
  svg.setAttribute('aria-hidden', 'true');
  svg.dataset.sound = on ? 'on' : 'off';
  const part = (tag: string, attrs: Record<string, string>) => {
    const e = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    svg.append(e);
  };
  part('path', { d: 'M3 9h4l5-4v14l-5-4H3z', fill: 'currentColor' });
  const stroke = { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' };
  if (on) {
    part('path', { d: 'M15.5 9a4 4 0 0 1 0 6', ...stroke });
    part('path', { d: 'M18 6.5a7.5 7.5 0 0 1 0 11', ...stroke });
  } else {
    part('path', { d: 'M16 9l5 6M21 9l-5 6', ...stroke });
  }
  return svg;
}

export function createToggles(lang: Lang, onLang: (lang: Lang) => void, onSound?: (on: boolean) => void): Toggles {
  const texts = new Texts(strings[lang], lang);
  const root = el('div', 'toggles');
  const group = el('div', 'seg');
  group.setAttribute('role', 'group');
  texts.bind(group, 'lang_group', undefined, 'aria-label');
  const langBtn = (l: Lang) => {
    const b = button('', () => onLang(l));
    b.textContent = l.toUpperCase();
    b.lang = l; // its name is the visible VI or EN (WCAG 2.5.3); the group names the pair
    return b;
  };
  const vi = langBtn('vi');
  const en = langBtn('en');
  group.append(vi, en);

  // FR-74: on at every load, pressed state in memory only; the shell passes each press to the audio module.
  const sound = button('ibtn', () => {
    const on = sound.getAttribute('aria-pressed') !== 'true';
    sound.setAttribute('aria-pressed', String(on));
    sound.replaceChildren(speaker(on));
    onSound?.(on);
  });
  sound.setAttribute('aria-pressed', 'true');
  sound.append(speaker(true));
  texts.bind(sound, 'sound', undefined, 'aria-label');

  const fs = button('ibtn', () => {
    if (!document.fullscreenEnabled) return; // aria-disabled: activation does nothing
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => {});
  });
  fs.append(el('span', 'glyph', '⛶'));
  fs.firstElementChild!.setAttribute('aria-hidden', 'true');
  texts.bind(fs, 'fullscreen', undefined, 'aria-label');
  fs.setAttribute('aria-pressed', 'false');
  if (!document.fullscreenEnabled) {
    const reason = srOnly();
    reason.id = 'fullscreen-reason';
    texts.bind(reason, 'fullscreen_unavailable');
    texts.bind(fs, 'fullscreen_unavailable', undefined, 'title');
    fs.setAttribute('aria-disabled', 'true');
    fs.setAttribute('aria-describedby', reason.id);
    root.append(reason);
  }
  document.addEventListener('fullscreenchange', () => fs.setAttribute('aria-pressed', String(!!document.fullscreenElement)));
  root.append(group, sound, fs);

  const setLang = (l: Lang) => {
    texts.setLang(strings[l], l);
    vi.setAttribute('aria-pressed', String(l === 'vi'));
    en.setAttribute('aria-pressed', String(l === 'en'));
  };
  setLang(lang);
  return { root, setLang };
}

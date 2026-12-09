// The VI/EN pair, sound and fullscreen (FR-28, FR-45, A-132): one element, moved by the shell into each screen's
// header and into the arena's controlsSlot, so focus and pressed state survive every screen change.
import { button, el, srOnly, Texts } from './dom';
import { strings, type Lang } from './strings';

export interface Toggles {
  readonly root: HTMLElement;
  setLang(lang: Lang): void;
}

export function createToggles(lang: Lang, onLang: (lang: Lang) => void): Toggles {
  const texts = new Texts(strings[lang], lang);
  const root = el('div', 'toggles');
  const group = el('div', 'seg');
  group.setAttribute('role', 'group');
  texts.bind(group, 'lang_group', undefined, 'aria-label');
  const langBtn = (l: Lang) => {
    const b = button('', () => onLang(l));
    b.textContent = l.toUpperCase();
    b.lang = l;
    texts.bind(b, l === 'vi' ? 'lang_vi' : 'lang_en', undefined, 'aria-label');
    return b;
  };
  const vi = langBtn('vi');
  const en = langBtn('en');
  group.append(vi, en);

  // Mute keeps its pressed state only; nothing plays until WI-05's sound (A-132).
  const sound = button('ibtn', () => sound.setAttribute('aria-pressed', String(sound.getAttribute('aria-pressed') !== 'true')));
  sound.setAttribute('aria-pressed', 'true');
  sound.append(el('span', 'glyph', '♪'));
  sound.firstElementChild!.setAttribute('aria-hidden', 'true');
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

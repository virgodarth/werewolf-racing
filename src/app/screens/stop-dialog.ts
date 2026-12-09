// Stop race guard (Story 2.4, FR-39 to FR-41, A-60, design spec "3 Arena"): an alertdialog over the stage while
// the race keeps running; "Keep racing" takes focus, Escape cancels, focus is trapped and returns to Stop race.
import { button, el, Texts } from '../dom';
import type { AppStrings, Lang } from '../strings';

export interface StopDialog {
  readonly root: HTMLElement;
  open(): void;
  close(): void;
  readonly isOpen: boolean;
  setLang(s: AppStrings, lang: Lang): void;
}

export function createStopDialog(texts: Texts, trigger: HTMLElement, onConfirm: () => void): StopDialog {
  const root = el('div', 'scrim');
  root.hidden = true;
  const box = el('div', 'dialog');
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-modal', 'true');
  const title = texts.bind(el('h2'), 'stop_title');
  title.id = 'stop-title';
  const body = texts.bind(el('p'), 'stop_body');
  body.id = 'stop-body';
  box.setAttribute('aria-labelledby', title.id);
  box.setAttribute('aria-describedby', body.id);
  const cancel = texts.bind(button('btn-secondary', () => close()), 'stop_cancel');
  const confirm = texts.bind(button('btn-danger', () => onConfirm()), 'stop_confirm');
  const row = el('div', 'dialog-actions');
  row.append(cancel, confirm);
  box.append(title, body, row);
  root.append(box);

  function close(returnFocus = true): void {
    if (root.hidden) return;
    root.hidden = true;
    document.removeEventListener('keydown', onKey);
    if (returnFocus && trigger.isConnected && !trigger.hidden) trigger.focus();
  }

  // On the document while open: the top bar's language toggles stay usable above the scrim (TC-15), and Escape and
  // Tab still belong to the dialog wherever focus is.
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      e.preventDefault(); // two buttons: Tab and Shift+Tab move between them
      (document.activeElement === cancel ? confirm : cancel).focus();
    }
  };

  return {
    root,
    open() {
      root.hidden = false;
      document.addEventListener('keydown', onKey);
      cancel.focus();
    },
    close: () => close(false),
    get isOpen() {
      return !root.hidden;
    },
    setLang(s, lang) {
      texts.setLang(s, lang);
    },
  };
}

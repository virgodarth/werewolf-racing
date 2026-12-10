// 3 Arena, the shell's part (A-128, Q-14, Q-15): the arena's container, the 3-2-1 overlay, Stop race and its dialog.
// The arena itself (WI-02) draws everything else.
import type { ArenaHandle } from '../../arena';
import type { Snapshot } from '../../engine';
import type { AppContext, Screen } from '../context';
import { Countdown } from '../countdown';
import { button, el, fitStage, Texts } from '../dom';
import { createStopDialog, type StopDialog } from './stop-dialog';
import type { AppStrings, Lang } from '../strings';

export interface ArenaScreen extends Screen {
  /** The element the arena mounts in. */
  readonly host: HTMLElement;
  attach(handle: ArenaHandle): void;
  /** Closes the dialog: a winner beat the stop (FR-41). */
  closeDialog(): void;
}

const stoppable = (s: Snapshot) => s.state === 'START_COUNTDOWN' || s.state === 'RACING';

export function createArenaScreen(parent: HTMLElement, ctx: AppContext): ArenaScreen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const host = el('section', 'arena-host');
  host.hidden = true;
  host.dataset.screen = 'arena';
  const layer = el('div', 'app-stage arena-layer');
  const countdown = new Countdown();
  const stop = texts.bind(button('btn-outline stop-btn', () => dialog.open()), 'stop');
  const dialog: StopDialog = createStopDialog(texts, stop, () => ctx.act.stop());
  layer.append(countdown.root, dialog.root);
  parent.append(host);
  let handle: ArenaHandle | null = null;

  const place = (snap: Snapshot) => {
    stop.hidden = !stoppable(snap);
    if (!stoppable(snap)) dialog.close();
    if (snap.state !== 'START_COUNTDOWN') countdown.stop();
  };

  return {
    host,
    attach(h) {
      handle = h;
      host.append(layer); // over the arena's own root
      fitStage(host, layer);
    },
    closeDialog: () => dialog.close(),
    show(snap) {
      host.hidden = false;
      // Stop race sits before the toggles in the arena's controls slot (Q-15).
      if (handle) {
        handle.controlsSlot.append(stop);
        ctx.placeToggles(handle.controlsSlot);
      }
      place(snap);
      if (snap.state === 'START_COUNTDOWN' && ctx.startedAt !== null) countdown.start(ctx.startedAt);
    },
    update(snap) {
      place(snap);
    },
    hide() {
      countdown.stop();
      dialog.close();
      host.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
    },
  };
}

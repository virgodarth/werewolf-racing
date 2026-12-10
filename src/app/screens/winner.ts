// 4 Winner (Story 2.3, FR-22, FR-31, FR-35, A-14, A-133, Q-16, design spec "4 Winner").
import { placeholderUrl, spriteUrl } from '../../arena';
import type { Role, Snapshot } from '../../engine';
import type { AppContext, Screen } from '../context';
import { button, el, factionChip, fitStage, nameEl, Texts } from '../dom';
import { fill, type AppStrings, type Lang } from '../strings';
import { winnerText } from '../winner-text';

const CELL = 128;
const FRAMES = 8;
const FRAME_MS = 120; // the arena's victory timing
const SIZE = 256; // 2.0x (design spec E-03)
const CONFETTI = 36;
const NAME_MAX_PX = 136;
const NAME_MIN_PX = 64;
/** Below the spec's 64 px only for a name wider than any real one (40 wide capitals), so it still keeps to 2 lines. */
const NAME_FLOOR_PX = 40;

const loadImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(url));
    img.src = url;
  });

/** The placeholder strip tinted with the role colour: multiply, then clipped to the strip's alpha (Q-16). */
function tinted(strip: HTMLImageElement, color: string): HTMLCanvasElement {
  const c = el('canvas');
  c.width = strip.naturalWidth;
  c.height = strip.naturalHeight;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.drawImage(strip, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(strip, 0, 0);
  return c;
}

export function createWinnerScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  let dyn = new Texts(ctx.strings, ctx.lang);
  const root = el('section', 'app-screen screen-winner');
  root.hidden = true;
  root.dataset.screen = 'winner';
  const stage = el('div', 'app-stage on-dark');
  root.append(stage);

  const confetti = el('div', 'confetti');
  confetti.setAttribute('aria-hidden', 'true');
  const controls = el('div', 'app-controls winner-controls');

  const disc = el('div', 'victory-disc');
  const canvas = el('canvas', 'victory');
  canvas.width = SIZE;
  canvas.height = SIZE;
  canvas.setAttribute('aria-hidden', 'true');
  disc.append(canvas);

  const centre = el('div', 'winner-centre');
  const label = texts.bind(el('p', 'winner-label'), 'winner');
  const name = el('h1', 'winner-name');
  name.lang = 'vi';
  const roleLine = el('p', 'winner-role');
  const method = el('p', 'winner-method');
  const again = texts.bind(button('btn-signal', () => ctx.act.raceAgain()), 'race_again');
  const newRace = texts.bind(button('btn-outline', () => ctx.act.newRace()), 'new_race');
  const actions = el('div', 'winner-actions');
  actions.append(again, newRace);
  const help = texts.bind(el('p', 'winner-help'), 'again_help');
  centre.append(label, name, roleLine, method, actions, help);
  // Focus lands on Race again: a screen reader hears who won and how (RV-UX-Sb-02).
  name.id = 'winner-name';
  roleLine.id = 'winner-role';
  method.id = 'winner-method';
  again.setAttribute('aria-describedby', 'winner-name winner-role winner-method');

  const card = el('section', 'rankings');
  const finalTitle = texts.bind(el('h2'), 'final');
  finalTitle.id = 'final-title';
  const list = el('ol', 'rank-list');
  list.setAttribute('aria-labelledby', finalTitle.id);
  list.tabIndex = 0; // the host scrolls it by keyboard too
  const note = el('p', 'rank-note');
  card.append(finalTitle, list, note);

  stage.append(confetti, controls, disc, centre, card);
  parent.append(root);
  fitStage(root, stage);

  let snap: Snapshot | null = null;
  let raf = 0;
  let token = 0;

  function renderText(): void {
    if (!snap) return;
    const t = winnerText(snap, ctx.lang);
    method.textContent = t.method;
    note.textContent = fill(ctx.strings.final_note, { n: snap.participants.length });
    list.replaceChildren(
      ...t.rows.map((r) => {
        const li = el('li', r.picked ? 'row picked' : 'row');
        li.append(el('span', 'rank-pos', String(r.rank)), nameEl('span', 'rank-name', r.name));
        if (r.picked) li.append(el('span', 'rank-tag', ctx.strings.picked));
        else if (r.time) li.append(el('span', 'rank-time', r.time));
        return li;
      }),
    );
  }

  /** Fit-text from 136 px down to 64 px (NAME_FLOOR_PX past that), at most 2 lines at 1.15 (design spec, Name and text rules). */
  function fitName(): void {
    for (let px = NAME_MAX_PX; px >= NAME_FLOOR_PX; px -= px > NAME_MIN_PX ? 4 : 2) {
      name.style.fontSize = `${px}px`;
      if (name.scrollHeight <= Math.ceil(px * (1.15 * 2 + 0.1)) + 1 && name.scrollWidth <= name.clientWidth) return; // 2 lines plus the padding
    }
  }

  /** The victory strip at 256 px, 8 frames; the tinted placeholder until (or instead of) the role's own strip. */
  function animate(role: Role): void {
    const mine = ++token;
    const g = canvas.getContext('2d') as CanvasRenderingContext2D;
    g.imageSmoothingEnabled = false;
    let source: CanvasImageSource | null = null;
    const started = performance.now();
    const reduced = ctx.reducedMotion();
    canvas.dataset.source = 'none';
    canvas.dataset.frame = '0';
    const frame = () => {
      if (mine !== token) return;
      const f = reduced ? 0 : Math.floor((performance.now() - started) / FRAME_MS) % FRAMES;
      if (source) {
        g.clearRect(0, 0, SIZE, SIZE);
        g.drawImage(source, f * CELL, 0, CELL, CELL, 0, 0, SIZE, SIZE);
        canvas.dataset.frame = String(f);
      }
      if (!reduced || !source) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    void loadImage(placeholderUrl('victory')).then((img) => {
      if (mine === token && canvas.dataset.source === 'none') {
        source = tinted(img, role.color);
        canvas.dataset.source = 'placeholder';
      }
    }, () => {});
    if (!ctx.art.failed.has(role.id))
      void loadImage(spriteUrl(role.id, 'victory')).then((img) => {
        if (mine !== token) return;
        source = img;
        canvas.dataset.source = 'role';
        if (reduced) raf = requestAnimationFrame(frame);
      }, () => {});
  }

  function burst(): void {
    // One burst of fixed pieces (no randomness needed); static under reduced motion (app.css).
    const colours = ['var(--color-signal)', 'var(--faction-village)', 'var(--faction-werewolf)', 'var(--faction-independent)', 'var(--faction-special)', '#fff'];
    confetti.replaceChildren(
      ...Array.from({ length: CONFETTI }, (_, i) => {
        const p = el('span', 'piece');
        p.style.left = `${((i * 37) % 100) + 0.5}%`;
        p.style.top = `${(i * 53) % 90}px`;
        p.style.background = colours[i % colours.length] as string;
        p.style.animationDelay = `${(i % 9) * 60}ms`;
        p.style.rotate = `${(i * 47) % 180}deg`;
        return p;
      }),
    );
  }

  return {
    show(next) {
      snap = next;
      dyn = new Texts(ctx.strings, ctx.lang);
      const w = next.winner;
      const p = w ? next.participants[w.lane] : undefined;
      const role = p ? ctx.roles.get(p.roleId) : undefined;
      name.textContent = p?.name ?? '';
      roleLine.replaceChildren();
      if (role) roleLine.append(factionChip(dyn, role.faction), dyn.role(el('span', 'role-name'), role));
      renderText();
      ctx.placeToggles(controls);
      root.hidden = false;
      fitName();
      if (role) animate(role);
      burst();
      again.focus();
      list.scrollTop = 0;
    },
    update(next) {
      snap = next;
    },
    hide() {
      token++;
      cancelAnimationFrame(raf);
      confetti.replaceChildren();
      root.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      dyn.setLang(s, lang);
      renderText();
    },
  };
}

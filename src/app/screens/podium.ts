// Podium (FR-59, A-180, design v3 "Podium"): places 2, 1 and 3 with names, role names, the time or "Chọn ngẫu nhiên";
// the winner's victory pose at 2.0x on a signal block and confetti (static under reduced motion). Kết quả chung cuộc focused.
import { placeholderUrl, spriteUrl } from '../../arena';
import type { Role, Snapshot } from '../../engine';
import type { AppContext, Screen } from '../context';
import { button, el, fitStage, nameEl, Texts } from '../dom';
import { placeRows } from '../results-text';
import type { AppStrings, Lang } from '../strings';

const CELL = 128;
const FRAMES = 8;
const FRAME_MS = 120; // the arena's victory timing
const SIZE = 256; // 2.0x of the stage cell
const CONFETTI = 36;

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

export function createPodiumScreen(parent: HTMLElement, ctx: AppContext): Screen {
  const texts = new Texts(ctx.strings, ctx.lang);
  const root = el('section', 'app-screen screen-podium');
  root.hidden = true;
  root.dataset.screen = 'podium';
  const stage = el('div', 'app-stage on-dark');
  root.append(stage);
  const confetti = el('div', 'confetti');
  confetti.setAttribute('aria-hidden', 'true');
  const controls = el('div', 'app-controls winner-controls');
  const title = texts.bind(el('h1', 'podium-title'), 'podium');
  const steps = el('ol', 'podium-steps');
  const canvas = el('canvas', 'victory');
  canvas.width = SIZE;
  canvas.height = SIZE;
  canvas.setAttribute('aria-hidden', 'true');
  const results = texts.bind(button('btn-signal', () => ctx.act.showResults()), 'final');
  const again = texts.bind(button('btn-outline', () => ctx.act.raceAgain()), 'race_again');
  const newRace = texts.bind(button('btn-outline', () => ctx.act.newRace()), 'new_race');
  const actions = el('div', 'podium-actions');
  actions.append(results, again, newRace);
  stage.append(confetti, controls, title, steps, actions);
  parent.append(root);
  fitStage(root, stage);

  let snap: Snapshot | null = null;
  let raf = 0;
  let token = 0;

  /** Places 2, 1, 3 from left to right (fewer runners: as many places, FR-59). */
  function render(): void {
    if (!snap) return;
    const rows = placeRows(snap, ctx.lang, false);
    const order = [rows[1], rows[0], rows[2]].filter((r) => r !== undefined);
    steps.replaceChildren(
      ...order.map((r) => {
        const li = el('li', `podium-step p${r.place}`);
        li.dataset.testid = 'podium-place';
        li.dataset.place = String(r.place);
        const role = ctx.roles.get(r.roleId);
        const block = el('div', 'podium-block');
        if (r.place === 1) block.append(canvas);
        block.append(el('span', 'podium-no', String(r.place)));
        const roleName = el('p', 'podium-role', role ? (ctx.lang === 'vi' ? role.name_vi : role.name_en) : '');
        roleName.lang = ctx.lang;
        li.append(block, nameEl('p', 'podium-name', r.name), roleName, el('p', r.random ? 'podium-detail random' : 'podium-detail', r.detail));
        return li;
      }),
    );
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
    // One burst of fixed pieces (no randomness needed); static under reduced motion (app.css). No signal: it is reserved (FR-63).
    const colours = ['var(--faction-village)', 'var(--faction-werewolf)', 'var(--faction-independent)', 'var(--faction-special)', '#fff'];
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
      render();
      ctx.placeToggles(controls);
      root.hidden = false;
      const first = next.places?.[0];
      const role = first ? ctx.roles.get(next.participants[first.lane]?.roleId ?? '') : undefined;
      if (role) animate(role);
      burst();
      results.focus();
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
      render();
    },
  };
}

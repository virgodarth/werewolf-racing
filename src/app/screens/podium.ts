// Podium (FR-59, A-180, design v3 "Podium"): places 2, 1 and 3 with names, role names, the time or "Chọn ngẫu nhiên";
// the winner's victory pose at 2.0x on a signal block and confetti (static under reduced motion). Kết quả chung cuộc focused.
import { celebrateListed, celebrateUrl, isStill, placeholderUrl, pose, spriteUrl, STILL } from '../../arena';
import type { Role, Snapshot } from '../../engine';
import type { Theme } from '../../styles/themes';
import type { AppContext, Screen } from '../context';
import { dress } from './dress';
import { button, el, fitStage, nameEl, Texts } from '../dom';
import { placeRows } from '../results-text';
import type { AppStrings, Lang } from '../strings';

const CELL = 128;
const FRAMES = 8;
const FRAME_MS = 120; // the arena's victory timing
const IDLE_FRAME_MS = 150; // the arena's idle timing
const SIZE = 256; // 2.0x of the stage cell
const CONFETTI = 36;
/** WI-20261225-03: a still is drawn at this share of the canvas, so the highest jump stays inside it. */
const STILL_FIT = 0.86;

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
  canvas.dataset.testid = 'victory-pose';
  canvas.width = SIZE;
  canvas.height = SIZE;
  canvas.setAttribute('aria-hidden', 'true');
  // Places 2 and 3: the idle strip at 1.0x of the stage cell (design v3 "Podium").
  const idle = [2, 3].map(() => {
    const c = el('canvas', 'idle');
    c.width = CELL;
    c.height = CELL;
    c.setAttribute('aria-hidden', 'true');
    return c;
  });
  const results = texts.bind(button('btn-signal', () => ctx.act.showResults()), 'final');
  const again = texts.bind(button('btn-outline', () => ctx.act.raceAgain()), 'race_again');
  const newRace = texts.bind(button('btn-outline', () => ctx.act.newRace()), 'new_race');
  const actions = el('div', 'podium-actions');
  actions.append(results, again, newRace);
  stage.append(confetti, controls, title, steps, actions);
  parent.append(root);
  fitStage(root, stage);

  let snap: Snapshot | null = null;
  let dressed: Theme | null = null;
  const rafs = new Set<number>();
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
        else block.append(idle[r.place - 2] as HTMLCanvasElement);
        block.append(el('span', 'podium-no', String(r.place)));
        const roleName = el('p', 'podium-role', role ? (ctx.lang === 'vi' ? role.name_vi : role.name_en) : '');
        roleName.lang = ctx.lang;
        const detail = el('p', r.random ? 'podium-detail random' : 'podium-detail', r.detail);
        detail.dataset.testid = 'podium-detail';
        li.append(block, nameEl('p', 'podium-name', r.name), roleName, detail);
        return li;
      }),
    );
  }

  /** A strip of 8 frames drawn at `size`; the tinted placeholder until (or instead of) the role's own strip. */
  function animate(c: HTMLCanvasElement, role: Role, anim: 'victory' | 'idle', size: number, frameMs: number): void {
    const mine = token;
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, size, size);
    let source: CanvasImageSource | null = null;
    let still = false;
    let started = performance.now();
    const reduced = ctx.reducedMotion();
    c.dataset.source = 'none';
    c.dataset.frame = '0';
    c.dataset.clip = anim; // ruling V2-N02: the clip the podium sprite plays
    let raf = 0;
    let running = false;
    const next = () => {
      rafs.delete(raf);
      raf = requestAnimationFrame(frame);
      rafs.add(raf);
    };
    const frame = () => {
      if (mine !== token || !source) return;
      const beat = (performance.now() - started) / frameMs;
      const f = reduced ? 0 : Math.floor(beat) % FRAMES;
      g.clearRect(0, 0, size, size);
      if (still) {
        const k = (size / STILL.px) * STILL_FIT;
        const p = pose(anim, (beat / FRAMES) % 1, reduced);
        const tall = p.stretch - p.squash;
        g.save();
        g.translate(size / 2, (size * STILL.feet) / STILL.px - p.lift * STILL.adult * k);
        g.rotate((p.lean * Math.PI) / 180);
        g.scale(k * (1 - tall / 2), k * (1 + tall));
        g.drawImage(source, 0, 0, STILL.px, STILL.px, -STILL.px / 2, -STILL.feet, STILL.px, STILL.px); // the first cell: a stand-in, or a package's SE view
        g.restore();
      } else g.drawImage(source, f * CELL, 0, CELL, CELL, 0, 0, size, size);
      c.dataset.frame = String(f);
      if (!reduced) next();
    };
    // No frame loop until a strip arrives, and none under reduced motion: one draw per strip (RV-FE-S5-03).
    const use = (img: CanvasImageSource) => {
      source = img;
      if (reduced) frame();
      else if (!running) {
        running = true;
        next();
      }
    };
    void loadImage(placeholderUrl(anim)).then((img) => {
      if (mine === token && c.dataset.source === 'none') {
        c.dataset.source = 'placeholder';
        use(tinted(img, role.color));
      }
    }, () => {});
    if (!ctx.art.failed.has(role.id))
      void loadImage(spriteUrl(role.id, anim)).then((img) => {
        if (mine !== token || c.dataset.clip === 'celebrate') return;
        c.dataset.source = 'role';
        still = g.imageSmoothingEnabled = isStill(role.id);
        c.style.imageRendering = still ? 'auto' : '';
        use(img);
      }, () => {});
    // WI-20261223-02 FR-286, AC-FE-49 (A-783): a listed role celebrates where it would play victory, from frame 0 once
    // its strip is ready; victory plays until then and stays if the strip fails
    if (anim === 'victory')
      void celebrateListed().then((ids) => {
        if (mine !== token || !ids.has(role.id)) return;
        void loadImage(celebrateUrl(role.id)).then((img) => {
          if (mine !== token) return;
          c.dataset.clip = 'celebrate';
          c.dataset.source = 'role';
          started = performance.now();
          use(img);
        }, () => {});
      });
  }

  function burst(): void {
    // One burst of fixed pieces (no randomness needed); static under reduced motion (app.css). No signal: it is reserved (FR-63).
    const colours = ['var(--faction-village)', 'var(--faction-werewolf)', 'var(--faction-independent)', 'var(--faction-special)', '#fff'];
    confetti.replaceChildren(
      ...Array.from({ length: CONFETTI }, (_, i) => {
        const p = el('span', 'piece');
        p.dataset.testid = 'confetti-piece';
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
      root.hidden = false;
      token++;
      for (const p of next.places ?? []) {
        const role = ctx.roles.get(next.participants[p.lane]?.roleId ?? '');
        if (!role || p.place > 3) continue;
        if (p.place === 1) animate(canvas, role, 'victory', SIZE, FRAME_MS);
        else animate(idle[p.place - 2] as HTMLCanvasElement, role, 'idle', CELL, IDLE_FRAME_MS);
      }
      burst();
      results.focus();
    },
    update(next) {
      snap = next;
    },
    hide() {
      token++;
      for (const r of rafs) cancelAnimationFrame(r);
      rafs.clear();
      confetti.replaceChildren();
      root.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      if (dressed) dress(stage, 'podium', dressed, lang);
      render();
    },
    setTheme(t: Theme) {
      dressed = t;
      dress(stage, 'podium', t, ctx.lang);
    },
  };
}

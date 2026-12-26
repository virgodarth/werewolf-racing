// Podium (FR-59, A-180, design v3 "Podium"): places 2, 1 and 3 with names, role names, the time or "Chọn ngẫu nhiên";
// the winner's victory pose at 2.0x on a signal block and confetti (static under reduced motion). Kết quả chung cuộc focused.
// WI-20261224-01 FR-413: on the theme's drawn stand (stand.ts) all three celebrate; the blocks are the fallback.
import { celebrateListed, celebrateUrl, placeholderUrl, spriteUrl } from '../../arena';
import type { Role, Snapshot } from '../../engine';
import type { Theme } from '../../styles/themes';
import type { AppContext, Screen } from '../context';
import { createBackdrop } from './backdrop';
import { dress } from './dress';
import { clipFrame, createStand, piece, PIECES } from './stand';
import { button, el, fitStage, nameEl, Texts } from '../dom';
import { placeRows } from '../results-text';
import type { AppStrings, Lang } from '../strings';

const CELL = 128;
const FRAME_MS = 120; // the arena's victory timing
const IDLE_FRAME_MS = 150; // the arena's idle timing
const SIZE = 256; // 2.0x of the stage cell
const CHEER_MS = 5000; // A-967: second and third, where no still switch can stop them
const LAG = 3; // frames each starts after the place before it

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
  const idle = [2, 3].map((place) => {
    const c = el('canvas', 'idle');
    c.dataset.testid = `idle-pose-${place}`;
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
  const stand = createStand(stage, ctx);
  stage.append(confetti, controls, title, steps, actions);
  parent.append(root);
  fitStage(root, stage);
  /** The shown figures: `cheer` plays the one clip of second and third, `kick` redraws after a change of the still switch. */
  let figures: { place: number; cheer(): void; kick(): void }[] = [];
  const backdrop = createBackdrop('podium', root, stage, ctx, (still) => {
    confetti.toggleAttribute('data-still', still);
    for (const f of figures) f.kick();
  });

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
        const runner = r.place === 1 ? canvas : (idle[r.place - 2] as HTMLCanvasElement);
        block.append(runner, el('span', 'podium-no', String(r.place)));
        stand.place(li, runner, r.place);
        if (stand.on && r.place === 1) block.append(el('span', undefined, ctx.strings.winner));
        li.classList.toggle('long', [...r.name].length > 22);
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
  function animate(c: HTMLCanvasElement, role: Role, anim: 'victory' | 'idle', size: number, frameMs: number) {
    const mine = token;
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, size, size);
    let own: CanvasImageSource | null = null; // `anim`'s strip, or its placeholder
    let source: CanvasImageSource | null = null;
    let started = performance.now();
    let ms = frameMs;
    let ends = Infinity;
    c.dataset.source = 'none';
    c.dataset.frame = '0';
    c.dataset.clip = anim; // ruling V2-N02: the clip the podium sprite plays
    let raf = 0;
    // No frame loop until a strip arrives, and none while still: one draw per strip (RV-FE-S5-03).
    const frame = () => {
      rafs.delete(raf);
      if (mine !== token || !source) return;
      const now = performance.now();
      const over = now >= ends;
      if (over) {
        source = own ?? source;
        c.dataset.clip = anim;
      }
      const f = over || backdrop.still ? 0 : clipFrame(now - started, ms);
      g.clearRect(0, 0, size, size);
      g.drawImage(source, f * CELL, 0, CELL, CELL, 0, 0, size, size);
      c.dataset.frame = String(f);
      if (!over && !backdrop.still) rafs.add((raf = requestAnimationFrame(frame)));
    };
    const kick = () => {
      cancelAnimationFrame(raf);
      frame();
    };
    const use = (img: CanvasImageSource, kind: 'placeholder' | 'role') => {
      own = img;
      if (c.dataset.clip !== anim) return; // a celebration already plays
      c.dataset.source = kind;
      source = img;
      kick();
    };
    /** Another clip in place of `anim`, from its frame 0 after `lag` ms. */
    const play = (img: CanvasImageSource, clip: string, lag = 0) => {
      if (mine !== token || performance.now() >= ends) return;
      c.dataset.clip = clip;
      c.dataset.source = 'role';
      ms = FRAME_MS;
      started = performance.now() + lag;
      source = img;
      kick();
    };
    void loadImage(placeholderUrl(anim)).then((img) => {
      if (mine === token && !own) use(tinted(img, role.color), 'placeholder');
    }, () => {});
    if (!ctx.art.failed.has(role.id))
      void loadImage(spriteUrl(role.id, anim)).then((img) => {
        if (mine === token) use(img, 'role');
      }, () => {});
    // WI-20261223-02 FR-286, AC-FE-49 (A-783): a listed role celebrates where it would play victory, from frame 0 once
    // its strip is ready; victory plays until then and stays if the strip fails
    if (anim === 'victory')
      void celebrateListed().then((ids) => {
        if (mine === token && ids.has(role.id)) void loadImage(celebrateUrl(role.id)).then((img) => play(img, 'celebrate'), () => {});
      });
    return {
      kick,
      /** FR-413: one clip, `celebrate` for a listed role, else `victory`; a late or failed one leaves the figure as it is. */
      cheer(lag: number): void {
        if (!ctx.theme.ornament && !backdrop.still) ends = performance.now() + CHEER_MS;
        void celebrateListed().then((ids) => {
          const listed = ids.has(role.id);
          if (mine !== token || (!listed && ctx.art.failed.has(role.id))) return;
          void loadImage(listed ? celebrateUrl(role.id) : spriteUrl(role.id, 'victory')).then((img) => play(img, listed ? 'celebrate' : 'victory', lag), () => {});
        });
      },
    };
  }

  function burst(): void {
    // One burst of fixed pieces (no randomness needed); static under reduced motion (app.css). No signal: it is reserved (FR-63).
    const colours = ['var(--faction-village)', 'var(--faction-werewolf)', 'var(--faction-independent)', 'var(--faction-special)', '#fff'];
    confetti.toggleAttribute('data-still', backdrop.still);
    confetti.replaceChildren(
      ...Array.from({ length: PIECES }, (_, i) => {
        const p = el('span', 'piece');
        p.dataset.testid = 'confetti-piece';
        p.style.left = `${((i * 37) % 100) + 0.5}%`;
        p.style.top = `${(i * 53) % 90}px`;
        p.style.background = colours[i % colours.length] as string;
        p.style.animationDelay = `${(i % 9) * 60}ms`;
        p.style.rotate = `${(i * 47) % 180}deg`;
        if (stand.on) {
          const at = piece(i);
          p.style.left = `${at.x - 5}px`;
          p.style.top = `${at.y - 8}px`;
          for (const [k, v] of Object.entries({ fall: `${at.fall}px`, ms: `${at.ms}ms`, rest: at.rest, turn: p.style.rotate })) p.style.setProperty(`--${k}`, String(v));
        }
        return p;
      }),
    );
  }

  return {
    show(next) {
      snap = next;
      stand.hide();
      root.removeAttribute('data-on-stand');
      render();
      root.hidden = false;
      token++;
      figures = [];
      dress(stage, 'podium', ctx.theme, ctx.lang, ctx.look.scene);
      backdrop.show();
      for (const p of next.places ?? []) {
        const role = ctx.roles.get(next.participants[p.lane]?.roleId ?? '');
        if (!role || p.place > 3) continue;
        const a = p.place === 1 ? animate(canvas, role, 'victory', SIZE, FRAME_MS) : animate(idle[p.place - 2] as HTMLCanvasElement, role, 'idle', CELL, IDLE_FRAME_MS);
        figures.push({ place: p.place, kick: a.kick, cheer: () => a.cheer((p.place - 1) * LAG * FRAME_MS) });
      }
      burst();
      stand.show(figures.length, () => {
        root.toggleAttribute('data-on-stand', true);
        render();
        burst();
        for (const f of figures) if (f.place > 1) f.cheer();
      });
      results.focus();
    },
    update(next) {
      snap = next;
    },
    hide() {
      token++;
      for (const r of rafs) cancelAnimationFrame(r);
      rafs.clear();
      figures = [];
      stand.hide();
      backdrop.hide();
      confetti.replaceChildren();
      root.hidden = true;
    },
    setLang(s: AppStrings, lang: Lang) {
      texts.setLang(s, lang);
      if (dressed) dress(stage, 'podium', dressed, lang, ctx.look.scene);
      backdrop.setLang(s, lang);
      render();
    },
    setTheme(t: Theme) {
      dressed = t;
      dress(stage, 'podium', t, ctx.lang, ctx.look.scene);
      backdrop.setTheme();
      void stand.load(); // FR-413: this theme's stand, fetched at the pick
    },
  };
}

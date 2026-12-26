// WI-20261224-01 the moving scene behind Rules, Podium, Results and Cancelled (FR-315, FR-316, FR-412, FR-415): one
// canvas and one clock a screen. The movement is that of the design's preview.html, a pure function of the seconds since
// the screen opened. The still picture is drawn once into an offscreen canvas and copied each frame.
import { BURST_LIFE, burstDots, burstStage, OPEN } from '../../arena/burst';
import { suiteOn, type ScreenBurst } from '../../styles/themes';
import type { AppContext } from '../context';
import { button, el, STAGE_H, STAGE_W, Texts } from '../dom';
import { picture, sceneUrl, shapeOf, sheetUrl } from '../scene';
import type { AppStrings, Lang } from '../strings';

export type BackdropKind = 'rules' | 'podium' | 'results' | 'cancelled';
export interface Backdrop {
  /** Reduced motion or Cảnh tĩnh: every figure, piece and part on this screen holds still. */
  readonly still: boolean;
  /** Draws for `ctx.theme` and `ctx.look` and starts the one loop; a second call starts no second loop. */
  show(): void;
  hide(): void;
  /** The theme changed; nothing of the last one stays. */
  setTheme(): void;
  setLang(strings: AppStrings, lang: Lang): void;
}

/**
 * FR-293, FR-316: the "Cảnh tĩnh" switch of the race and of these screens; they share `ctx.still`. Under reduced motion
 * it shows on and disabled, with the device note. The owner sets `hidden`; `changed` runs after each change.
 */
export function stillSwitch(texts: Texts, ctx: AppContext, noteId: string, changed: () => void) {
  const btn = texts.bind(
    button('btn-outline bar-btn still-btn', () => {
      if (ctx.reducedMotion()) return; // aria-disabled: activation does nothing
      ctx.still = !ctx.still;
      changed();
    }),
    'still_scenery',
  );
  btn.setAttribute('role', 'switch');
  btn.dataset.testid = 'still-toggle';
  const note = el('span', 'sr-only');
  note.id = noteId;
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', changed);
  return {
    btn,
    note,
    render(hidden: boolean) {
      const reduced = ctx.reducedMotion();
      btn.hidden = note.hidden = hidden;
      btn.setAttribute('aria-checked', String(ctx.still || reduced));
      note.textContent = reduced ? ctx.strings.still_reduced : '';
      if (reduced) {
        btn.setAttribute('aria-disabled', 'true');
        btn.title = note.textContent;
        btn.setAttribute('aria-describedby', noteId);
      } else for (const a of ['aria-disabled', 'title', 'aria-describedby']) btn.removeAttribute(a);
    },
  };
}

export const LOOP = 2.4;
/** Where a looping burst is after `t` seconds: burstStage, or null while it is dark. */
export const loopStage = (b: ScreenBurst, t: number) => {
  const s = (((t - b.at) % LOOP) + LOOP) % LOOP;
  return s < BURST_LIFE ? burstStage(s) : null;
};

// The moving parts by scene id, in units of 2 stage px (design spec "Backgrounds").
/** Hanging lanterns: the hook's x and y and the radius. */
const HUNG: Record<string, readonly (readonly [x: number, y: number, r: number])[]> = {
  street: [[15, 41, 6], [60, 45, 6], [105, 42, 6], [535, 42, 6], [580, 45, 6], [625, 41, 6]],
  porch: [[27, 41, 7], [104, 41, 6], [206, 41, 7], [434, 41, 7], [536, 41, 6], [613, 41, 7]],
};
/** Floating lanterns: the centre and the cell of parts.webp. */
const AFLOAT: Record<string, readonly (readonly [x: number, y: number, cell: number])[]> = {
  river: [[20, 266, 4], [190, 274, 5], [224, 288, 7], [258, 272, 3], [292, 288, 6], [326, 274, 5], [360, 288, 7], [392, 272, 3], [424, 264, 2], [590, 264, 3], [622, 266, 4]],
};
/** How many petals, from x to x, and which: 0 mai, 1 đào. */
const PETALS: Record<string, readonly [n: number, x0: number, x1: number, kinds: readonly number[]]> = {
  street: [26, 4, 600, [1, 1, 0]],
  porch: [34, 16, 624, [1, 0]],
};
/** Clouds behind the houses, stage px: width, y, speed a second; then the five strips of one: indent, less width. */
const CLOUDS = [[190, 74, 3], [150, 112, 4], [230, 136, 5]] as const;
const STRIPS = [[24, 70], [10, 30], [0, 0], [14, 40], [40, 96]] as const;
const U = 2;
const CELL = 60;
/** The wide picture's strip on each side of the stage, in units. */
const SIDE = 80;

/** A fixed place for each part, no random source. Mixed twice: the preview's plain product tied x to y, so parts lay on a diagonal. */
const hash = (a: number, b: number) => {
  let h = Math.imul(a + 1, 2654435761) ^ Math.imul(b + 7, 40503);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
};

type G = CanvasRenderingContext2D;
function sheet(w: number, h: number): G {
  const c = el('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  return g;
}

/** Puts the glass of glass.css behind `panel`'s content; without a scene it does not show. */
export function glass(panel: HTMLElement): void {
  panel.classList.add('on-glass');
  panel.prepend(
    ...['glass', 'glass-edge'].map((cls) => {
      const e = el('div', cls);
      e.setAttribute('aria-hidden', 'true');
      return e;
    }),
  );
}

/** `root`: the screen's section, `stage`: its 1,280 x 720 stage. `onStill` runs on each change of `still`. */
export function createBackdrop(kind: BackdropKind, root: HTMLElement, stage: HTMLElement, ctx: AppContext, onStill?: (still: boolean) => void): Backdrop {
  const texts = new Texts(ctx.strings, ctx.lang);
  const g = sheet(0, 0);
  const canvas = g.canvas;
  canvas.className = 'backdrop';
  canvas.dataset.testid = 'backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  const still = () => (ctx.still && !!ctx.theme.suite) || ctx.reducedMotion(); // only that theme has the switch to undo it
  const sw = stillSwitch(texts, ctx, `still-note-${kind}`, () => {
    renderSwitch();
    onStill?.(still());
    if (shown) refresh();
  });

  let shown = false;
  /** One a show, so a picture that arrives after the screen, race or theme changed is dropped. */
  let token = 0;
  let raf = 0;
  let start: number | null = null;
  let t = 0;
  let img: HTMLImageElement | null = null;
  let shape: 'wide' | 'tall' = 'wide';
  /** The shape last asked for; `shape` follows once its file is ready (Q-07). */
  let asked: 'wide' | 'tall' = 'wide';
  /** The scene's file arrived or failed: only then do the fireworks know their places. */
  let settled = false;
  /** The stage's corner on the canvas. */
  let ox = 0;
  let oy = 0;
  let back: HTMLCanvasElement | null = null;
  /** Only where the picture has two layers: the houses that clouds and fireworks pass behind. */
  let front: HTMLCanvasElement | null = null;
  let parts: HTMLImageElement | null = null;
  let stalls: HTMLImageElement | null = null;
  let mov: G | null = null;
  let fires: readonly ScreenBurst[] = [];
  const drawn = new Map<string, HTMLCanvasElement>();

  const moves = () => suiteOn(ctx.theme, 'sceneMotion') && ctx.theme.screenCut < 2;

  function renderSwitch(): void {
    const on = (['screenFireworks', 'podiumDecor', 'resultsDecor'] as const).some((k) => suiteOn(ctx.theme, k)) || moves();
    const wanted = kind === 'podium' ? on || suiteOn(ctx.theme, 'victoryStand') : kind === 'results' ? on : moves() && !!back;
    sw.render(!ctx.theme.suite || !wanted);
  }

  /** The canvas covers the whole screen in stage px; true when its size changed. */
  function fit(): boolean {
    const w = root.clientWidth;
    const h = root.clientHeight;
    const s = Math.min(w / STAGE_W, h / STAGE_H) || 1;
    ox = Math.max(0, Math.ceil((w / s - STAGE_W) / 2 - 0.01));
    oy = Math.max(0, Math.ceil((h / s - STAGE_H) / 2 - 0.01));
    const [cw, ch] = [STAGE_W + 2 * ox, STAGE_H + 2 * oy];
    if (canvas.width === cw && canvas.height === ch) return false;
    canvas.width = cw;
    canvas.height = ch;
    canvas.style.left = `${-ox}px`;
    canvas.style.top = `${-oy}px`;
    g.imageSmoothingEnabled = false;
    return true;
  }

  /** The still picture over its edge colours, once for each size. */
  function compose(): void {
    const scene = ctx.look.scene;
    if (!img || !scene) return;
    const [w, h, x, y] = shape === 'wide' ? [800, 360, SIDE, 0] : [640, 1386, 0, 513];
    const layer = (row: number) => {
      const c = sheet(canvas.width, canvas.height);
      if (!row)
        scene.edge.forEach((colour, i) => {
          c.fillStyle = colour;
          c.fillRect(0, (i * canvas.height) / 2, canvas.width, canvas.height / 2);
        });
      c.drawImage(img!, 0, row * h, w, h, ox - x * U, oy - y * U, w * U, h * U);
      return c.canvas;
    };
    back = layer(0);
    front = img.naturalHeight > h ? layer(1) : null;
  }

  /** `make` drawn once under `key`. */
  const cached = (key: string, w: number, make: (c: G) => void) => {
    let c = drawn.get(key);
    if (!c) {
      const s = sheet(w, w);
      make(s);
      drawn.set(key, (c = s.canvas));
    }
    return c;
  };
  const glow = (r: number) => {
    const m = Math.ceil(r * 4.2);
    return cached(`glow${r}`, 2 * m + 1, (c) => {
      c.fillStyle = ctx.theme.suite!.lanternGlow;
      for (const [k, a] of [[4.2, 0.1], [3, 0.12], [1.9, 0.16]] as const) {
        c.globalAlpha = a;
        for (let j = -Math.floor(r * k); j <= r * k; j++) {
          const w = Math.floor(Math.sqrt((r * k) ** 2 - j * j) + 0.3);
          c.fillRect(m - w, m + j, 2 * w + 1, 1);
        }
      }
    });
  };

  function paintFires(still: boolean): void {
    const { bursts, burstCore } = ctx.theme.suite!;
    fires.forEach((b, i) => {
      const s = still ? OPEN : loopStage(b, t);
      if (!s) return;
      const m = b.r + 2;
      const c = cached(`${b.r}/${i % bursts.length}/${s.scale}`, 2 * m, (c) => {
        for (const d of burstDots(Math.round(b.r * s.scale), bursts[i % bursts.length]!, burstCore)) {
          c.fillStyle = d.colour;
          c.fillRect(m + d.x, m + d.y, d.size, d.size);
        }
      });
      g.globalAlpha = s.alpha;
      g.drawImage(c, b.x - m, Math.round(b.y - m + s.fall));
    });
    g.globalAlpha = 1;
  }

  /** Lanterns and petals, or ripples and floating lanterns, on the picture's own grid. */
  function paintParts(id: string, t: number): void {
    if (!mov) (mov = sheet(SIDE * 2 + STAGE_W / U, STAGE_H / U)).translate(SIDE, 0);
    const m = mov;
    const cut = ctx.theme.screenCut; // §4a: at 1 the uncounted parts are halved
    m.clearRect(-SIDE, 0, STAGE_W, STAGE_H);
    const cell = (n: number, x: number, y: number) => parts && m.drawImage(parts, n * CELL, 0, CELL, CELL, x, y, CELL, CELL);
    if (AFLOAT[id])
      for (let i = 0; i < 60 >> cut; i++) {
        const y = 176 + hash(i, 5) * 180;
        if (y > 206 && y < 218) continue; // the pier
        m.fillStyle = i % 3 ? '#22305E' : '#2C3C72';
        m.fillRect(Math.round(((hash(i, 7) * 700 + t * (1.5 + hash(i, 8) * 2.5)) % 700) - 30), Math.round(y), Math.round(5 + hash(i, 6) * (6 + (y - 172) * 0.09)), 1);
      }
    AFLOAT[id]?.forEach(([x, y, n], i) => cell(n, Math.round(x + Math.sin(t * 0.35 + i * 1.7) * 5) - 30, y + Math.round(Math.sin(t * 1.2 + i)) - 24));
    if (parts)
      HUNG[id]?.forEach(([x, y, r], i) => {
        const swing = t && Math.sin(t * (1.3 + (i % 3) * 0.25) + i * 1.3) * 0.09;
        const halo = glow(r);
        m.globalAlpha = t ? 0.9 + 0.1 * Math.sin(t * 1.1 + i * 2) : 1; // 5.7 s from dim to bright and back
        m.drawImage(halo, Math.round(x - Math.sin(swing) * (r + 3)) - (halo.width - 1) / 2, y + r + 3 - (halo.width - 1) / 2);
        m.globalAlpha = 1;
        m.save();
        m.translate(x, y);
        m.rotate(swing);
        cell(r - 6, -30, -4);
        m.restore();
      });
    if (PETALS[id]) {
      const [n, x0, x1, kinds] = PETALS[id];
      const { mai, dao } = ctx.theme.suite!;
      for (let i = 0; i < n >> cut; i++) {
        const k = ((hash(i, 2) * 260 + t * (7 + hash(i, 1) * 7)) % 260) / 260;
        const x = Math.round(x0 + ((hash(i, 3) * (x1 - x0) + Math.sin(t * 1.1 + i) * 4 + t * 2.5) % (x1 - x0)));
        const y = Math.round(40 + k * 260);
        const [light, base, shade] = kinds[i % kinds.length] ? dao : mai;
        m.globalAlpha = Math.min(1, k * 8, (1 - k) * 6);
        m.fillStyle = base;
        m.fillRect(x, y, 2, 2);
        m.fillStyle = light;
        m.fillRect(x, y, 1, 1);
        if (hash(i, 4) <= 0.5) continue;
        m.fillStyle = shade;
        m.fillRect(x + (Math.floor(t * 2 + i) % 2), y + 2, 1, 1);
      }
      m.globalAlpha = 1;
    }
    g.drawImage(m.canvas, -SIDE * U, 0, m.canvas.width * U, STAGE_H);
  }

  /** Back to front: sky, clouds, fireworks, houses, moving parts, stalls. */
  function paint(): void {
    const held = still();
    const at = held || !moves() ? 0 : t;
    const scene = back && ctx.look.scene;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (back) g.drawImage(back, 0, 0);
    else g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(1, 0, 0, 1, ox, oy);
    if (front) {
      g.globalAlpha = 0.5;
      CLOUDS.slice(0, 3 >> ctx.theme.screenCut).forEach(([w, y, v], i) => {
        // as wide as the wide picture, so none appears or ends inside the side strips
        const x = Math.round(((160 + i * 520 + at * v) % (1600 + w)) - w - 160);
        STRIPS.forEach(([dx, less], j) => {
          g.fillStyle = j < 2 ? '#8A5078' : '#744468';
          g.fillRect(x + dx, y + j * 4, w - less, 4);
        });
      });
      g.globalAlpha = 1;
    }
    if (fires.length) paintFires(held);
    if (!scene) return;
    if (front) g.drawImage(front, -ox, -oy);
    paintParts(scene.id, at);
    // one row a screen, units y 210 to 360; the boats of a water scene four rows down
    if (stalls) g.drawImage(stalls, 0, ((kind === 'rules' ? 0 : 1) + (AFLOAT[scene.id] ? 4 : 0)) * 150, 640, 150, 0, 420, STAGE_W, 300);
  }

  function frame(now: number): void {
    raf = 0;
    start ??= now;
    t = (now - start) / 1000;
    paint();
    next();
  }
  /** One loop, and none while nothing moves. */
  function next(): void {
    if (!raf && !still() && (fires.length || (back && moves()))) raf = requestAnimationFrame(frame);
  }

  /** Puts what has arrived on the screen: canvas, glass and switch together. */
  function refresh(): void {
    const { theme, look } = ctx;
    const place = (back && look.scene) || theme.scenes[0];
    fires = !settled || !place || !suiteOn(theme, 'screenFireworks') ? [] : kind === 'podium' ? (look.stand?.bursts?.[place.id] ?? place.podium) : kind === 'results' ? place.results : [];
    canvas.hidden = !back && !fires.length;
    if (back) canvas.dataset.scene = look.scene!.id;
    else delete canvas.dataset.scene;
    root.toggleAttribute('data-scene-on', !!back);
    root.toggleAttribute('data-glass', !!back && suiteOn(theme, 'glassPanels'));
    renderSwitch();
    paint();
    next();
  }

  function load(src: string, put: (i: HTMLImageElement | null) => void): void {
    const mine = token;
    void picture(src).then((i) => {
      if (mine !== token) return;
      put(i);
      refresh();
    });
  }
  function loadScene(): void {
    const want = (asked = shapeOf(root.clientWidth, root.clientHeight));
    load(sceneUrl(ctx.theme, ctx.look.scene!, want), (i) => {
      if (want !== asked) return;
      settled = true;
      if (!i) return; // the current one stays
      img = i;
      shape = want;
      compose();
    });
  }

  const resized = new ResizeObserver(() => {
    if (!fit()) return;
    if (ctx.look.scene && asked !== shapeOf(root.clientWidth, root.clientHeight)) loadScene();
    compose();
    refresh();
  });

  function hide(): void {
    shown = false;
    token++;
    cancelAnimationFrame(raf);
    raf = 0;
    resized.disconnect();
    // the race gets this memory back
    img = back = front = parts = stalls = mov = null;
    canvas.width = canvas.height = 0;
    drawn.clear();
    // one canvas and one switch in the page: this screen's
    for (const e of [canvas, sw.btn, sw.note]) e.remove();
    canvas.hidden = true;
    delete canvas.dataset.scene;
    for (const a of ['data-scene-on', 'data-glass']) root.removeAttribute(a);
  }

  function show(): void {
    hide();
    shown = true;
    start = null;
    t = 0;
    stage.prepend(canvas);
    // beside the greeting where there is a title row, else in the corner
    const title = stage.querySelector('.podium-title, .results-title');
    if (title) (stage.querySelector('.greeting-line') ?? title).after(sw.btn, sw.note);
    else stage.querySelector('.app-controls')?.append(sw.btn, sw.note);
    fit();
    const scene = ctx.look.scene;
    settled = !scene;
    refresh();
    if (scene) {
      loadScene();
      load(sheetUrl(ctx.theme, 'bg/screens/parts'), (i) => (parts = i));
      if (kind === 'rules' || kind === 'cancelled') load(sheetUrl(ctx.theme, 'bg/screens/stalls'), (i) => (stalls = i));
    }
    resized.observe(root);
  }

  return {
    get still() {
      return still();
    },
    show,
    hide,
    setTheme() {
      if (shown) show();
    },
    setLang(s, lang) {
      texts.setLang(s, lang);
      renderSwitch();
    },
  };
}

// WI-20261224-01 FR-413, FR-416 (design spec "Victory stands", "Confetti on the podium"): one layout under every drawn
// stand. The drawing and the halo are one still canvas; the runners and all text stay podium.ts's own elements.
import type { AppContext } from '../context';
import { el } from '../dom';
import { picture, standUrl } from '../scene';
import '../../styles/stand.css';

/** A runner's box: centre x, feet y and side, stage px; the feet are at 0.94 of the side. `text`: x, y, w, h of its plaque's plain area. */
export const FIGURES = [
  { place: 1, cx: 640, feetY: 352, size: 1024 / 3, text: [444, 372, 392, 140] },
  { place: 2, cx: 272, feetY: 412, size: 256, text: [128, 432, 288, 85] },
  { place: 3, cx: 1008, feetY: 412, size: 256, text: [864, 432, 288, 85] },
] as const;

/** The picture's rows to draw, in order: left step 0, right step 1, the centre with its back 2. */
export const partsFor = (places: number): number[] => [...(places > 1 ? [0] : []), ...(places > 2 ? [1] : []), 2];

export const clipFrame = (ms: number, frameMs: number): number => Math.floor(Math.max(0, ms) / frameMs) % 8;

export const PIECES = 36;
/** Piece `i` over a stand: 16 down the middle from above the screen, 10 down each side; `x`, `y` are its centre. */
export function piece(i: number): { x: number; y: number; fall: number; ms: number; delay: number; rest: number } {
  const h = ((i * 7) % 11) / 10;
  const mid = i < 16;
  return { x: mid ? 366 + i * 36.5 : i < 26 ? 30 + (i - 16) * 36 : 920 + (i - 26) * 36, y: mid ? -20 : 72, fall: mid ? 360 : 320, ms: 1500 + h * 500, delay: (i % 9) * 60, rest: 0.12 + h * 0.8 };
}

/** The name's sizes on the winner's plaque and on the other two, stage px: the design's two, then for the widest names. */
const NAME_PX = [[35, 29, 24, 20], [25, 20, 17, 14]] as const;
/** Gives a place's name the largest size at which every line of its text is on the plaque, by the widths drawn. */
function fitText(li: HTMLElement): void {
  const [name, role] = [li.querySelector<HTMLElement>('.podium-name')!, li.querySelector<HTMLElement>('.podium-role')!];
  li.classList.remove('small-role');
  li.classList.toggle('small-role', role.offsetHeight > 30); // two lines
  for (const size of NAME_PX[li.classList.contains('p1') ? 0 : 1]) {
    li.classList.toggle('long', size < (li.classList.contains('p1') ? 35 : 25));
    name.style.fontSize = `${size}px`;
    if (li.scrollHeight <= li.clientHeight) return;
  }
}

const px = (left: number, top: number, width: number, height: number) => ({ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
/** The pale discs behind second and third: 100, 108 and 116 px, not added together. */
const halo = (cx: number) => `radial-gradient(circle at ${cx}px 300px, #c9c3ee75 100px, #c9c3ee4d 100px 108px, #c9c3ee29 108px 116px, #0000 116px)`;

/** `on`: the drawing shows; else today's blocks stay. */
export function createStand(stage: HTMLElement, ctx: AppContext) {
  const canvas = el('canvas', 'stand');
  canvas.dataset.testid = 'stand';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  stage.append(canvas);
  let token = 0;
  const fit = () => stand.on && stage.querySelectorAll<HTMLElement>('.podium-step').forEach(fitText);
  document.fonts.addEventListener('loadingdone', fit); // a font that arrives late has other widths
  const stand = {
    on: false,
    fit,
    show(places: number, ready: () => void): void {
      const mine = ++token;
      const { stand: look } = ctx.look;
      if (!look) return;
      void picture(standUrl(ctx.theme, look)).then((img) => {
        if (!img || mine !== token) return;
        const w = (canvas.width = img.naturalWidth);
        const h = (canvas.height = img.naturalHeight / 3);
        const g = canvas.getContext('2d') as CanvasRenderingContext2D;
        for (const row of partsFor(places)) g.drawImage(img, 0, row * h, w, h, 0, 0, w, h);
        canvas.style.background = FIGURES.slice(1, places).map((f) => halo(f.cx)).join();
        canvas.dataset.stand = look.id;
        stand.on = true;
        canvas.hidden = false;
        ready();
      });
    },
    hide(): void {
      token++;
      stand.on = false;
      canvas.hidden = true;
    },
    /** Puts a place's text on its plaque and its runner on the step, or both back as on the blocks. */
    place(li: HTMLElement, runner: HTMLElement, place: number): void {
      const f = FIGURES[place - 1];
      runner.style.cssText = '';
      if (!stand.on || !f) return;
      const [x, y, w, h] = f.text;
      Object.assign(li.style, px(x, y, w, h));
      if (place > 1) li.style.backgroundColor = ctx.look.stand?.plaque ?? '';
      Object.assign(runner.style, px(f.cx - f.size / 2 - x, f.feetY - f.size * 0.94 - y, f.size, f.size));
    },
  };
  return stand;
}

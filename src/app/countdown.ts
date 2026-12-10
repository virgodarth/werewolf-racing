// The 3-2-1 overlay (A-128, AC-FE-05 b): the shell's own element over the arena, timed from the performance.now()
// value passed to startRace and recomputed every frame, so a hidden tab shows the right digit on return (Q-07).
const el = (cls: string) => Object.assign(document.createElement('div'), { className: cls }); // no strings import: unit-tested in node

export const COUNTDOWN_MS = 3000;

/** ceil((t + 3000 − now) / 1000), or null once the countdown is over. */
export function countdownDigit(startedAt: number, now: number): number | null {
  const d = Math.ceil((startedAt + COUNTDOWN_MS - now) / 1000);
  if (d <= 0) return null;
  return Math.min(d, 3);
}

export class Countdown {
  readonly root = el('countdown');
  private readonly digit = el('countdown-digit');
  private raf = 0;
  private shown: number | null = null;

  constructor() {
    this.root.setAttribute('aria-hidden', 'true'); // the status chip announces "Get ready"; digits are not read out
    this.root.hidden = true;
    this.root.append(this.digit);
  }

  start(startedAt: number): void {
    this.stop();
    const frame = () => {
      const d = countdownDigit(startedAt, performance.now());
      if (d !== this.shown) {
        this.shown = d;
        this.root.hidden = d === null;
        this.digit.textContent = d === null ? '' : String(d);
        // Restart the zoom on each new digit (none under reduced motion, app.css).
        this.digit.classList.remove('zoom');
        void this.digit.offsetWidth;
        this.digit.classList.add('zoom');
      }
      if (d !== null) this.raf = requestAnimationFrame(frame);
    };
    frame();
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
    this.shown = null;
    this.root.hidden = true;
  }
}

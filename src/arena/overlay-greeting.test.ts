// WI-20261223-01 AC-FE-07 (FR-193, FR-194, NFR-96 a, A-607): the greeting chips' hide rule, a pure function of the chip
// box and the frame's obstacle boxes, all in stage px. One case per obstacle kind and a clear case.
import { describe, expect, it } from 'vitest';
import { greetingHidden } from './overlay';
import { figureBox } from './draw';

const chip = { x: 400, y: 74.67, width: 100, height: 18 }; // a track banner's chip on the arch chips' row
const at = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });
const fromBox = (b: { x0: number; y0: number; x1: number; y1: number }) => at(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);

describe('greeting hide rule (AC-FE-07)', () => {
  it('AC-FE-07: clear of every obstacle, the chip shows', () => {
    expect(greetingHidden(chip, [])).toBe(false);
    expect(greetingHidden(chip, [at(0, 300, 1280, 300), at(1053, 56, 216, 300), at(400, 92.67, 100, 10)])).toBe(false); // touching an edge is clear
  });
  it('AC-FE-07: a runner figure box hides it, a found runner at its enlarged size included', () => {
    expect(greetingHidden(chip, [fromBox(figureBox(450, 100, 1))])).toBe(true);
    const small = fromBox(figureBox(450, 40, 0.5)); // a small figure that ends above the chip
    expect(greetingHidden(chip, [small])).toBe(false);
    expect(greetingHidden(chip, [fromBox(figureBox(450, 40 + small.height * 1.5, 2))])).toBe(true); // the same feet at 2x reach it
  });
  it('AC-FE-07: a name tag hides it', () => {
    expect(greetingHidden(chip, [at(480, 80, 120, 18)])).toBe(true);
  });
  it('AC-FE-07: another chip (arch, marker or greeting) hides it', () => {
    expect(greetingHidden(chip, [at(380, 74.67, 60, 18)])).toBe(true);
  });
  it('AC-FE-07: a mark (ring or pointer) hides it', () => {
    expect(greetingHidden(chip, [at(495, 88, 12, 12)])).toBe(true);
  });
  it('AC-FE-07: a panel (ranked list, lead banner, final stretch, winner card) hides it', () => {
    expect(greetingHidden({ ...chip, x: 1100 }, [at(1053, 56, 216, 300)])).toBe(true); // the ranked list
    expect(greetingHidden(chip, [at(330, 56, 620, 28)])).toBe(true); // the widest lead banner
    expect(greetingHidden(chip, [at(0, 0, 1280, 720)])).toBe(true); // the winner card over the stage
  });
});

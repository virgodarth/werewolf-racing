// AC-FE-25 c, FR-63, R-019: color.signal (#FFD23F) only on the clock, the leader, the winner, the primary on dark
// grounds, focus on dark grounds and pressed controls, plus the uses WI-03 shipped and R-019 keeps (the brand plate,
// the found card's ring, pressed .seg and .ibtn; RV-FE-S5-06). Every app.css rule that uses it is listed with its role.
import { describe, expect, it } from 'vitest';
import css from '../styles/app.css?raw';

const ALLOWED: Record<string, string> = {
  '.on-dark :focus-visible, .arena-host :focus-visible': 'focus on dark',
  '.toggles :focus-visible': 'focus on dark',
  ".btn-signal:focus-visible, .toggles [aria-pressed='true']:focus-visible, .still-btn[aria-checked='true']:focus-visible": 'focus on dark',
  '.brand': 'brand plate (WI-03, accepted)',
  ".seg button[aria-pressed='true'], .ibtn[aria-pressed='true']": 'pressed control',
  ".ibtn[aria-pressed='true']": 'pressed control',
  ".still-btn[aria-checked='true']": 'pressed control (WI-20261223-02, RV-ux-1-02)',
  '.btn-signal': 'primary on dark',
  '.card.found': 'found card ring (WI-03, accepted)',
  '.countdown-digit': 'the clock (3-2-1)',
  '.stretch-clock': 'the clock',
  '.winner-card': 'the winner (card border)',
  '.podium-step.p1 .podium-block': 'the winner (podium place 1)',
};

describe('accent use in app.css', () => {
  it('only the listed rules use the signal or dark-focus colour', () => {
    const used = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .filter((m) => /--color-(signal|focus-dark)/.test(m[2]!))
      .map((m) => m[1]!.split(/\s+/).join(' ').trim());
    expect(used.filter((s) => !(s in ALLOWED))).toEqual([]);
  });
});

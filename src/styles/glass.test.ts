// WI-20261224-01 AC-FE-12, NFR-205, NFR-207: the glass of the real CSS, proven on the brightest pixel a scene can have.
import { describe, expect, it } from 'vitest';
import css from './glass.css?raw';
import tokens from './tokens.css?raw';

const ALL = import.meta.glob<string>('/src/styles/*.css', { query: '?raw', import: 'default', eager: true });
const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const lum = (c: number[]) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const ratio = (a: number[], b: number[]) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
/** The two values a block gives the glass. */
const values = (block: RegExp) => {
  const body = bare.match(block)?.[1] ?? '';
  return { colour: body.match(/--glass: (#[0-9a-f]{6});/)?.[1] ?? '', blend: body.match(/--glass-blend: (\w+);/)?.[1] };
};
const WHITE = [1, 1, 1];
const RING = rgb(tokens.match(/--color-focus-dark: (#[0-9a-f]{6})/)![1]!);

describe('glass.css', () => {
  it('white text holds 4.5:1 and the focus ring 3:1 over the glass on a pure white pixel', () => {
    const { colour, blend } = values(/@supports \(mix-blend-mode: multiply\) \{\s*\[data-scene-on\]\[data-glass\] \{([^}]*)\}/);
    expect(blend).toBe('multiply');
    const over = rgb(colour); // times white
    expect(ratio(WHITE, over)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(RING, over)).toBeGreaterThanOrEqual(3);
  });

  it('is solid without blend support, with the switch off, and when the device asks for it', () => {
    const plain = values(/^\s*[\s\S]*?\[data-scene-on\] \{([^}]*)\}/);
    const asked = values(/@media \(prefers-reduced-transparency: reduce\), \(prefers-contrast: more\), \(forced-colors: active\) \{\s*\[data-scene-on\]\[data-glass\] \{([^}]*)\}/);
    for (const v of [plain, asked]) {
      expect(v.blend).toBe('normal');
      expect(ratio(WHITE, rgb(v.colour))).toBeGreaterThanOrEqual(4.5);
    }
    // the fallback stands after the glass, so it wins
    expect(bare.indexOf('@media (prefers-reduced')).toBeGreaterThan(bare.indexOf('@supports'));
  });

  it('no style blurs anything', () => {
    for (const [file, text] of Object.entries(ALL)) expect(text.replace(/\/\*[\s\S]*?\*\//g, ''), file).not.toMatch(/backdrop-filter|blur\(/);
  });
});

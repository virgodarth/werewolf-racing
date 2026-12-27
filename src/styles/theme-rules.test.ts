// WI-20261227-02: what every theme must keep, whoever adds it. Each rule is a function that names the faults of one entry, so
// the tests can plant a fault in a made-up entry; the list itself must have none. The records of Christmas and New Year have
// their own tests in themes.test.ts.
import { describe, expect, it } from 'vitest';
import { deltaE2000 } from './ciede2000';
import { normalTheme, THEMES, themeById, type Theme } from './themes';

const ny = themeById('newyear')!;

/**
 * Every colour under `v` with its path, but those Normal's entry has in the same place: a theme that keeps Normal's scenery
 * (FR-187) keeps its #FFD23F flower.
 */
const colours = (v: unknown, normal: unknown, path = ''): [path: string, colour: string][] =>
  typeof v === 'string'
    ? v.startsWith('#') && v !== normal ? [[path, v]] : []
    : Object.entries(v ?? {}).flatMap(([k, x]) => colours(x, (normal as Record<string, unknown> | null | undefined)?.[k], path ? `${path}.${k}` : k));
const ownColours = (t: Theme) => colours(t, normalTheme());
/** AC-FE-02, R-019; a colour that is not #RRGGBB cannot be measured, so it fails too. */
const yellowFaults = (t: Theme): string[] => ownColours(t).filter(([, c]) => !/^#[0-9a-f]{6}$/i.test(c) || deltaE2000(c, '#FFD23F') < 10).map(([path, c]) => `${path} ${c}`);

describe('colours of every theme (AC-FE-02)', () => {
  const others = THEMES.filter((t) => t !== normalTheme());

  it('AC-FE-02: no colour of its own within CIEDE2000 10 of #FFD23F, for every theme but Normal', () => {
    expect(others.length).toBe(THEMES.length - 1);
    for (const t of others) {
      expect(ownColours(t).length, `${t.id}: colours read`).toBeGreaterThan(0);
      expect(yellowFaults(t), t.id).toEqual([]);
    }
  });

  it('AC-FE-02: planted faults: a yellow track, a yellow scene edge, plaque and sky, a colour in another form', () => {
    expect(yellowFaults({ ...ny, colors: { ...ny.colors, road: '#FFD23F' } })).toEqual(['colors.road #FFD23F']);
    expect(yellowFaults({ ...ny, scenes: [{ ...ny.scenes[0]!, edge: ['#FBCB3A', '#2F172C'] }] })).toEqual(['scenes.0.edge.0 #FBCB3A']);
    expect(yellowFaults({ ...ny, stands: [{ id: 'x', plaque: '#FFD23F' }] })).toEqual(['stands.0.plaque #FFD23F']);
    const [s1, ...rest] = ny.palettes;
    expect(yellowFaults({ ...ny, palettes: [{ ...s1, sky: ['#FFD23F', s1.sky[1], s1.sky[2]] }, ...rest] as unknown as Theme['palettes'] })).toEqual(['palettes.0.sky.0 #FFD23F']);
    expect(yellowFaults({ ...ny, colors: { ...ny.colors, tree: '#FD3' } })).toEqual(['colors.tree #FD3']);
  });
});

import { describe, expect, it } from 'vitest';
import { COLOR } from '../arena/scenery-draw';
import { SCENE, hex } from './scene';
import { defaultTheme, THEMES, themeById } from './themes';

const FIELDS = ['id', 'label', 'folder', 'isDefault', 'palettes', 'colors', 'decor', 'decorColors', 'tagRim'];
const NINE = ['treeDark', 'tree', 'flower', 'fence', 'field', 'road', 'roadDark', 'speck', 'laneLine'] as const;

describe('theme list (WI-20261222-01)', () => {
  it('AC-FE-01 a: normal and christmas with every FR-172/FR-186 field; exactly one default, christmas (Q-125)', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['normal', 'christmas']);
    for (const t of THEMES) {
      expect(Object.keys(t).sort()).toEqual([...FIELDS].sort());
      expect(t.palettes).toHaveLength(5);
      expect(Object.keys(t.colors).sort()).toEqual([...NINE].sort());
      expect(Object.keys(t.decor).sort()).toEqual(['arch', 'lights', 'snow', 'snowCaps', 'stars', 'trees']);
      expect(t.label.en && t.label.vi).toBeTruthy();
    }
    expect(THEMES.filter((t) => t.isDefault).map((t) => t.id)).toEqual(['christmas']);
    expect(defaultTheme().id).toBe('christmas');
    expect(themeById('normal')?.folder).toBe('art/sprites');
    expect(themeById('christmas')?.folder).toBe('art/themes/christmas');
    expect(themeById('nope')).toBeUndefined();
    expect(themeById('normal')?.label).toEqual({ en: 'Normal', vi: 'Thường' });
    expect(themeById('christmas')?.label).toEqual({ en: 'Christmas', vi: 'Giáng Sinh' });
  });

  it("AC-FE-04 a: Normal's palettes deep-equal SCENE.s1 to s5, its nine colours equal COLOR; no decoration, no rim", () => {
    const n = themeById('normal')!;
    expect(n.palettes).toEqual([SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5]);
    for (const k of NINE) expect(hex(n.colors[k]), k).toBe(COLOR[k]);
    expect(Object.values(n.decor).some(Boolean)).toBe(false);
    expect(n.decorColors).toBeNull();
    expect(n.tagRim).toBe(false);
  });
});

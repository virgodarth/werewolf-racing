// The theme list (WI-20261222-01 FR-172, FR-186, NFR-80): every theme the setup picker offers, as data. A theme that
// reuses the existing decorations needs only a new entry here and its art folder; a new decoration kind needs new code.
// The only file in src/ (tests aside) that names a theme other than Normal (AC-FE-01 c).
import { SCENE, SCENERY_COLORS, type SceneryColors, type SettingPalette } from './scene';

/** The landscape parts a theme may switch on (FR-186); each falls back to Normal alone (FR-187, AC-FE-15). */
export interface DecorSwitches {
  snowCaps: boolean;
  stars: boolean;
  trees: boolean;
  lights: boolean;
  arch: boolean;
  snow: boolean;
}

/** The decorations' own colours: caps and flakes, stars, trees, string lights and the arch's garland, wreath and bow. */
export interface DecorColors {
  snow: string;
  star: string;
  tree: string;
  trunk: string;
  lights: readonly string[];
  garland: string;
  bow: string;
}

export interface Theme {
  id: string;
  label: { en: string; vi: string };
  /** Under the site base: `art/sprites` for Normal (FR-172), `art/themes/<id>` otherwise. */
  folder: string;
  isDefault: boolean;
  /** S1 to S5. */
  palettes: readonly [SettingPalette, SettingPalette, SettingPalette, SettingPalette, SettingPalette];
  colors: SceneryColors;
  decor: DecorSwitches;
  /** Null when the theme has no decoration (Normal). */
  decorColors: DecorColors | null;
  /** FR-188: a 1 px #C9C3EE rim on tags, chips and mark plates. */
  tagRim: boolean;
}

export const NORMAL_FOLDER = 'art/sprites';
const OFF: DecorSwitches = { snowCaps: false, stars: false, trees: false, lights: false, arch: false, snow: false };

const NORMAL: Theme = {
  id: 'normal',
  label: { en: 'Normal', vi: 'Thường' },
  folder: NORMAL_FOLDER,
  isDefault: false,
  palettes: [SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5],
  colors: SCENERY_COLORS,
  decor: OFF,
  decorColors: null,
  tagRim: false,
};

/** Snowy settings under a night sky (FR-182, FR-183; every sky band at luminance ≤ 0.05, A-567); no #FFD23F (R-019). */
const CHRISTMAS: Theme = {
  id: 'christmas',
  label: { en: 'Christmas', vi: 'Giáng Sinh' },
  folder: 'art/themes/christmas',
  isDefault: true,
  palettes: [
    { sky: ['#0A0F2C', '#101838', '#172045'], far: ['#4A5578', '#38425F'], ground: ['#DCE4F0', '#DCE4F0'], props: ['#B9A58C', '#6E2E2E', '#A83A34', '#EDE8E0', '#5E3A38', '#1E4A32', '#4A3222'], fence: '#5E3E2C' },
    { sky: ['#0B1230', '#111A3C', '#18234A'], far: ['#566488', '#424F70'], ground: ['#E2E9F3', '#D2DCEA'], props: ['#B4C0D4', '#2E4E6E', '#5A3A26', '#4A3A2A', '#1E4A32'], fence: '#5E4A30' },
    { sky: ['#0A1232', '#0F1A40', '#16234E'], far: ['#5C6A8A', '#465473'], ground: ['#D6E0EE', '#E4EAF4'], props: ['#2A4A70', '#8FB8D6', '#1E4A32', '#4A3222'], fence: '#5A3A2A' },
    { sky: ['#0C1428', '#121C34', '#182440'], far: ['#4E6070', '#3C4C5C'], ground: ['#D8E2EC', '#C8D6E2'], props: ['#1E3A1A', '#24502C'], fence: '#4E5A30' },
    { sky: ['#160C2C', '#1E1238', '#281A44'], far: ['#5A3A50', '#48304A'], ground: ['#D8D0DC', '#D8D0DC'], props: ['#3A261C', '#D94A3A', '#F29A3A'], fence: '#5A3A2A' },
  ],
  colors: { treeDark: '#1E4A32', tree: '#24563A', flower: '#E8404A', fence: '#5E3E2C', field: '#E6ECF4', road: '#AEB8C8', roadDark: '#9EA9BB', speck: '#8693A8', laneLine: '#E4EAF2' },
  decor: { snowCaps: true, stars: true, trees: true, lights: true, arch: true, snow: true },
  decorColors: { snow: '#F4F8FF', star: '#F4F1E0', tree: '#1E5A36', trunk: '#4A3222', lights: ['#FF4A4A', '#4AD06A', '#4AA8FF', '#FFFFFF'], garland: '#1E5A36', bow: '#D93A3A' },
  tagRim: true,
};

export const THEMES: readonly Theme[] = [NORMAL, CHRISTMAS];

export const themeById = (id: string): Theme | undefined => THEMES.find((t) => t.id === id);
export const defaultTheme = (): Theme => THEMES.find((t) => t.isDefault)!;
export const normalTheme = (): Theme => NORMAL;

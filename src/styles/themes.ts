// The theme list (WI-20261222-01 FR-172, FR-186, NFR-80): every theme the setup picker offers, as data. A theme that
// reuses the existing decorations needs only a new entry here and its art folder; a new decoration kind needs new code.
// The only file in src/ (tests aside) that names a theme other than Normal (AC-FE-01 c; WI-20261223-02 AC-FE-02).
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
  /**
   * WI-20261223-02 FR-211, A-705 (replaces the single default flag): the calendar windows in which this theme is the default, as
   * MM-DD bounds, both inclusive; `to: 'tet'` ends on a season row's `tetEnd` (Rằm tháng Giêng), or on 01-01 when no
   * row covers that season (FR-212).
   */
  windows: readonly { from: string; to: string }[];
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
  windows: [],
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
  windows: [{ from: '12-01', to: '12-26' }],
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

/** WI-20261223-02 FR-210: New Year. Brief v2 builds its look from T-FE-19; until then Normal's scenery with the tag rim. */
const NEW_YEAR: Theme = {
  id: 'newyear',
  label: { en: 'Happy New Year', vi: 'Chúc Mừng Năm Mới' },
  folder: 'art/themes/newyear',
  windows: [{ from: '12-27', to: 'tet' }],
  palettes: [SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5],
  colors: SCENERY_COLORS,
  decor: OFF,
  decorColors: null,
  tagRim: true,
};

export const THEMES: readonly Theme[] = [NORMAL, CHRISTMAS, NEW_YEAR];

export const themeById = (id: string): Theme | undefined => THEMES.find((t) => t.id === id);
export const normalTheme = (): Theme => NORMAL;

/** WI-20261223-02 FR-212, A-643: one row per New Year season; 2027-28 needs a new row (Flag cleanup). */
export interface Season {
  id: string;
  /** YYYY-MM-DD, the first day of the New Year window. */
  starts: string;
  /** YYYY-MM-DD, Rằm tháng Giêng, the last day (A-620). */
  tetEnd: string;
  /** Drawn on the finish's year sign (FR-226); null draws no sign. */
  yearSign: string | null;
  /** The zodiac animal at the finish (A-632); null draws none. */
  zodiac: 'goat' | null;
}
export const SEASONS: readonly Season[] = [{ id: '2026-27', starts: '2026-12-27', tetEnd: '2027-02-20', yearSign: '2027', zodiac: 'goat' }];
export const seasonById = (id: string | null): Season | null => SEASONS.find((s) => s.id === id) ?? null;

export interface Today {
  y: number;
  /** 1 to 12. */
  m: number;
  d: number;
}
const iso = (t: Today) => `${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`;

/**
 * FR-211, FR-212, A-705: the default theme and season for a local calendar day; pure, the only rule. The first theme
 * (in list order) whose window holds the day, else Normal. The season is the row holding the day; in a New Year window
 * with no row, none; otherwise the next listed season, else the latest (Q-14). The engine never sees either (BR-40).
 */
export function pickDefault(today: Today): { theme: Theme; season: Season | null } {
  const day = iso(today);
  const md = day.slice(5);
  const row = SEASONS.find((s) => s.starts <= day && day <= s.tetEnd) ?? null;
  // a 'tet' window's season starts in December of y, or of y - 1 in January to March
  const seasonYear = today.m === 12 ? today.y : today.y - 1;
  const listed = SEASONS.some((s) => s.starts.startsWith(`${seasonYear}-`));
  const inWindow = ({ from, to }: { from: string; to: string }): boolean => {
    if (to !== 'tet') return from <= to ? from <= md && md <= to : md >= from || md <= to;
    if (row) return true;
    return !listed && (md >= from || md <= '01-01');
  };
  const theme = THEMES.find((t) => t.windows.some(inWindow)) ?? NORMAL;
  if (row) return { theme, season: row };
  if (theme.windows.some((w) => w.to === 'tet')) return { theme, season: null };
  return { theme, season: SEASONS.find((s) => s.starts > day) ?? SEASONS.at(-1) ?? null };
}

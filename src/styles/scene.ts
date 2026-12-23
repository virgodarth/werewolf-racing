// Scene and mark tokens (design spec v3/v4 "Tokens", Brief Q-07): the canvas draw code and the contrast test read these
// same values. HTML chips read their CSS twins in tokens.css (--scene-*).

/** A setting's palette: sky bands top to bottom, far layer back and front, ground pair, props, fence. */
export interface SettingPalette {
  sky: readonly [string, string, string];
  far: readonly [string, string];
  ground: readonly [string, string];
  props: readonly string[];
  fence: string;
}

export const SCENE = {
  /** S1 Quảng trường làng: hills and the communal-house roof; earth, houses with striped awnings; a banyan. */
  s1: {
    sky: ['#FFC9A0', '#FFD3AA', '#FFDDB6'],
    far: ['#E6B08F', '#C98A70'],
    ground: ['#E2BE8C', '#E2BE8C'],
    props: ['#F3D9B8', '#A8524A', '#C0503F', '#FFF1E0', '#B0705E', '#4F7F3A', '#6E4A2C'],
    fence: '#B5654F',
  },
  /** S2 Cánh đồng lúa: paddies, dikes, the channel and the distant waterwheel; areca palms. */
  s2: {
    sky: ['#B8DCE8', '#C6E3EC', '#D6ECEE'],
    far: ['#A9C9B8', '#86AE9E'],
    ground: ['#9CCB5B', '#86B84A'],
    props: ['#B8A26A', '#6FA8C8', '#7A4D2F', '#5E7F3A', '#4E8A3A'],
    fence: '#B08850',
  },
  /** S3 Bờ sông: banks, the river and its ripples; a lone tree. */
  s3: {
    sky: ['#A6D2EC', '#B5DAEF', '#C6E2F1'],
    far: ['#B4C6D4', '#8FA6BC'],
    ground: ['#6DBE8B', '#8FBF6A'],
    props: ['#4F8FB8', '#8EC3DA', '#3F7F56', '#6E4A2C'],
    fence: '#8A5A3A',
  },
  /** S4 Rừng tre: the ridge; dense culms with nodes; the bamboo frame's tall culms. */
  s4: {
    sky: ['#D6E5B5', '#DFEBC4', '#E8F0D2'],
    far: ['#8FA585', '#6F8E6C'],
    ground: ['#5A9A42', '#4E8A3A'],
    props: ['#3E6E2E', '#6FAE4E'],
    fence: '#8AA04A',
  },
  /** S5 Lễ hội đèn lồng: town roofs; the street with its crowd; lantern poles with red and orange lanterns. */
  s5: {
    sky: ['#F29E7A', '#F6B48A', '#FBCB9C'],
    far: ['#A65A55', '#8E4A50'],
    ground: ['#C9845A', '#C9845A'],
    props: ['#5A3A2A', '#D94A3A', '#F29A3A'],
    fence: '#8A5A3A',
  },
  bridge: { deck: '#9A6A40', rail: '#6E4A2C' },
  landmark: { post: '#7A3328', board: '#C0503F', boardEdge: '#E8B04A', chip: '#8E3B2E' },
  /** The egret (white with a plate-tinted shade) and the sampan (hull and reflection). */
  detail: { egret: '#FFFFFF', egretShade: '#C9C3EE', beak: '#E8B04A', sampan: '#5A3A2A', sampanRoof: '#B0705E', reflection: '#8EC3DA', leaves: '#A9D16A', wolf: '#2A2233', skin: '#E8B48A' },
  /** S1 villagers' and S5 crowd's shirts: six colours, none signal yellow (design). */
  shirts: ['#C0503F', '#5AA0D0', '#8062A8', '#3F7F56', '#FFFFFF', '#E07A3A'],
  /** Finish confetti (FR-96), never signal. */
  confetti: ['#D94A3A', '#F29A3A', '#5AA0D0', '#FFFFFF', '#8062A8'],
} as const satisfies { s1: SettingPalette; s2: SettingPalette; s3: SettingPalette; s4: SettingPalette; s5: SettingPalette } & Record<string, unknown>;

/**
 * The nine scenery colours a theme may change (WI-20261222-01 FR-186); scenery-draw.ts COLOR reads these, and the Normal
 * theme carries them as they are.
 */
export const SCENERY_COLORS = {
  treeDark: '#3F7F56',
  tree: '#4F9A68',
  flower: '#FFD23F',
  fence: '#8A5A3A',
  field: '#6DBE8B',
  road: '#C98B5A',
  roadDark: '#B87C4D',
  speck: '#9C6A42',
  laneLine: '#E8C39A',
} as const;
export type SceneryColors = Record<keyof typeof SCENERY_COLORS, string>;

/** '#RRGGBB' to the 0xRRGGBB number Phaser's graphics take. */
export const hex = (c: string): number => parseInt(c.slice(1), 16);

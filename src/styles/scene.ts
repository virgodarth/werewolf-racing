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
  bridge: { deck: '#9A6A40', rail: '#6E4A2C' },
  landmark: { post: '#7A3328', board: '#C0503F', boardEdge: '#E8B04A', chip: '#8E3B2E' },
  /** The egret (white with a plate-tinted shade) and the sampan (hull and reflection). */
  detail: { egret: '#FFFFFF', egretShade: '#C9C3EE', beak: '#E8B04A', sampan: '#5A3A2A', sampanRoof: '#B0705E', reflection: '#8EC3DA' },
} as const satisfies { s2: SettingPalette; s3: SettingPalette } & Record<string, unknown>;

/** '#RRGGBB' to the 0xRRGGBB number Phaser's graphics take. */
export const hex = (c: string): number => parseInt(c.slice(1), 16);

// The name of the reserved track, data only (A-480, A-515): the music-files build plugin reads it as the reserved ID
// and label a folder file may not take (FR-142), and as North Pole GP's label. WI-20261221-01: the six synthesised
// tracks are gone, so their names are free.
export const TRACK_NAMES = {
  vi: { track_north_pole_gp: 'North Pole GP' }, // Q-80: the track's title in both languages
  en: { track_north_pole_gp: 'North Pole GP' },
} as const;

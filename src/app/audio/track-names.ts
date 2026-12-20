// The names of the reserved tracks, data only (A-480, CH-02): strings.ts spreads them into the interface strings and
// the music-files build plugin reads them as the reserved IDs and labels a folder file may not take (FR-142).
export const TRACK_NAMES = {
  vi: {
    track_race_beat: 'Nhịp đua',
    track_merry_christmas: 'Chúc mừng Giáng sinh',
    track_jingle_bells: 'Chuông ngân vang',
    track_deck_the_halls: 'Trang hoàng nhà cửa',
    track_william_tell: 'Khúc dạo đầu William Tell (phần cuối)',
    track_mountain_king: 'Trong cung điện vua núi',
    track_north_pole_gp: 'North Pole GP', // Q-80: the track's title in both languages
  },
  en: {
    track_race_beat: 'Race beat',
    track_merry_christmas: 'We Wish You a Merry Christmas',
    track_jingle_bells: 'Jingle Bells',
    track_deck_the_halls: 'Deck the Halls',
    track_william_tell: 'William Tell Overture (finale)',
    track_mountain_king: 'In the Hall of the Mountain King',
    track_north_pole_gp: 'North Pole GP',
  },
} as const;

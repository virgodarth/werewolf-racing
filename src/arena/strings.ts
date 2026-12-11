// The arena's strings in both languages (A-116), from the design spec v2 string table. WI-03's table imports these.
// Placeholders in braces ({n}, {name}, {q}, {r}, {k}, {s}, {a}, {b}) are filled by the overlay.

export type Lang = 'vi' | 'en';

const vi = {
  brand: 'MA SÓI RACE',
  time_left: 'Còn lại',
  st_countdown: 'Chuẩn bị',
  st_racing: 'Đang đua',
  st_finished: 'Đã về đích',
  top10: 'Tốp 10',
  start_title: 'Vạch xuất phát',
  participants: '{n} người tham gia',
  leader_pct: 'Dẫn đầu {p}%',
  camera_window: 'Vùng quan sát',
  leader: 'Dẫn đầu',
  lead_change: '{name} vươn lên dẫn đầu',
  course: 'Đường đua, {n} người chạy',
  camera: 'Máy quay',
  legend_found: 'Tên đã tìm',
  legend_density: 'Số người chạy',
  start_line: 'Xuất phát',
  finish_line: 'Đích',
  follow: 'Theo người dẫn đầu',
  find_label: 'Tìm tên',
  find_one: 'Đã tìm thấy {name}, hạng {r}',
  find_many: '{k} người khớp. Chọn một:',
  find_none: 'Không tìm thấy “{q}”',
  cut: 'Đang xem {name}. Quay về người dẫn đầu sau {s} giây.',
  art_loading: 'Đang tải nhân vật {a}/{b}',
  f_VILLAGE: 'Dân Làng',
  f_WEREWOLF: 'Ma Sói',
  f_INDEPENDENT: 'Độc Lập',
  f_SPECIAL: 'Đặc Biệt',
};

export type ArenaStrings = Record<keyof typeof vi, string>;

const en: ArenaStrings = {
  brand: 'MA SÓI RACE',
  time_left: 'Time left',
  st_countdown: 'Get ready',
  st_racing: 'Racing',
  st_finished: 'Finished',
  top10: 'Top 10',
  start_title: 'Start line',
  participants: '{n} participants',
  leader_pct: 'Leader {p}%',
  camera_window: 'Camera view',
  leader: 'Leader',
  lead_change: '{name} takes the lead',
  course: 'Course, {n} runners',
  camera: 'Camera',
  legend_found: 'Found name',
  legend_density: 'Runners',
  start_line: 'Start',
  finish_line: 'Finish',
  follow: 'Follow leader',
  find_label: 'Find a name',
  find_one: 'Found {name}, rank {r}',
  find_many: '{k} runners match. Pick one:',
  find_none: 'No runner named “{q}”',
  cut: 'Showing {name}. Back to the leader in {s} s.',
  art_loading: 'Loading characters {a}/{b}',
  f_VILLAGE: 'Village',
  f_WEREWOLF: 'Werewolf',
  f_INDEPENDENT: 'Independent',
  f_SPECIAL: 'Special',
};

export const arenaStrings: { vi: ArenaStrings; en: ArenaStrings } = { vi, en };

/** Fills `{key}` placeholders. */
export const fill = (s: string, vars: Record<string, string | number>): string =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

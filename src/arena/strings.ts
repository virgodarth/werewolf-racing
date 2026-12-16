// The arena's strings in both languages (A-116), from the design spec v3 string table (AC-FE-25). WI-03's table imports these.
// Placeholders in braces ({n}, {name}, {q}, {r}, {k}, {s}, {a}, {b}) are filled by the overlay.

export type Lang = 'vi' | 'en';

const vi = {
  brand: 'MA SÓI RACE',
  time_left: 'Thời gian còn lại',
  st_countdown: 'Chuẩn bị',
  st_ready: 'Sẵn sàng',
  st_racing: 'Đang diễn ra',
  st_final: 'Nước rút',
  st_finishing: 'Đang về đích',
  st_finished: 'Đã về đích',
  top10: 'Top 10',
  start_title: 'Vạch xuất phát',
  participants: '{n} người tham gia',
  leader_pct: 'Dẫn đầu {p}%',
  camera_window: 'Vùng quan sát',
  leader: 'Dẫn đầu',
  lead_change: '{name} vươn lên dẫn đầu',
  camera: 'Vùng quan sát',
  legend_found: 'Người chơi đã chọn',
  start_line: 'Xuất phát',
  finish_line: 'Đích',
  follow: 'Theo dõi dẫn đầu',
  find_label: 'Tìm người chơi',
  find_one: 'Đã tìm thấy {name}',
  find_many: '{k} người khớp. Chọn một:',
  find_none: 'Không tìm thấy “{q}”',
  find_selected: 'Người chơi đã chọn: {name}',
  art_loading: 'Đang tải nhân vật {a}/{b}',
  f_VILLAGE: 'Dân Làng',
  f_WEREWOLF: 'Ma Sói',
  f_INDEPENDENT: 'Độc Lập',
  f_SPECIAL: 'Đặc Biệt',
  // WI-20261211-01 (FR-98, FR-112; design "Strings")
  loc_s1: 'Quảng trường làng',
  loc_s2: 'Cánh đồng lúa',
  loc_s3: 'Bờ sông',
  loc_s4: 'Rừng tre',
  loc_s5: 'Lễ hội đèn lồng',
  loc_prefix: 'Vị trí:',
  arch_start: 'XUẤT PHÁT',
  arch_finish: 'ĐÍCH',
  halfway: 'Nửa đường',
};

export type ArenaStrings = Record<keyof typeof vi, string>;

const en: ArenaStrings = {
  brand: 'MA SÓI RACE',
  time_left: 'Time left',
  st_countdown: 'Get ready',
  st_ready: 'Ready',
  st_racing: 'In progress',
  st_final: 'Final stretch',
  st_finishing: 'Finishing',
  st_finished: 'Finished',
  top10: 'Top 10',
  start_title: 'On the start line',
  participants: '{n} participants',
  leader_pct: 'Leader {p}%',
  camera_window: 'Camera view',
  leader: 'Leader',
  lead_change: '{name} takes the lead',
  camera: 'View area',
  legend_found: 'Selected participant',
  start_line: 'Start',
  finish_line: 'Finish',
  follow: 'Follow the leader',
  find_label: 'Find a participant',
  find_one: 'Found {name}',
  find_many: '{k} runners match. Pick one:',
  find_none: 'No runner named “{q}”',
  find_selected: 'Selected participant: {name}',
  art_loading: 'Loading characters {a}/{b}',
  f_VILLAGE: 'Village',
  f_WEREWOLF: 'Werewolf',
  f_INDEPENDENT: 'Independent',
  f_SPECIAL: 'Special',
  loc_s1: 'Village square',
  loc_s2: 'Rice fields',
  loc_s3: 'Riverside',
  loc_s4: 'Bamboo grove',
  loc_s5: 'Lantern festival',
  loc_prefix: 'Location:',
  arch_start: 'START',
  arch_finish: 'FINISH',
  halfway: 'Halfway',
};

export const arenaStrings: { vi: ArenaStrings; en: ArenaStrings } = { vi, en };

/** Fills `{key}` placeholders. */
export const fill = (s: string, vars: Record<string, string | number>): string =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

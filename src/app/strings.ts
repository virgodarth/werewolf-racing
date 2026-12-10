// Every interface string, VI and EN (FR-46): the design spec v2 string table, spreading the arena's own table.
// `en` is typed by `vi`'s keys, so a key missing in either language fails `pnpm typecheck` (AC-FE-09 d).
// Placeholders in braces are filled with `fill` from the arena's strings module, re-exported here.
import { arenaStrings, type Lang } from '../arena';

export type { Lang };

const vi = {
  ...arenaStrings.vi,
  lang_group: 'Ngôn ngữ',
  sound: 'Âm thanh',
  fullscreen: 'Toàn màn hình',
  setup_title: 'Thiết lập cuộc đua',
  clock_label: 'Đồng hồ cuộc đua, tính bằng giây',
  clock_help: 'Từ 22 đến 900. Hết giờ mà chưa ai về đích thì chọn ngẫu nhiên một người thắng.',
  clock_error: 'Nhập số giây từ 22 đến 900, chỉ gồm chữ số.',
  names_label: 'Người chạy, mỗi dòng một tên',
  count: '{n} / 200',
  names_help: 'Dòng trống được bỏ qua. Mỗi tên khác nhau, tối đa 40 ký tự.',
  issues_title: 'Cần sửa trước khi chia vai',
  issue_dup: 'Dòng {list} trùng tên: {name}',
  issue_more: 'Và {k} lỗi khác. Sửa các lỗi trên để xem tiếp.',
  issue_long: 'Dòng {a} dài {n} ký tự, tối đa 40',
  issue_over: '{n} tên, tối đa 200. Xoá bớt {k} tên.',
  issue_none: 'Chưa có tên nào. Dán danh sách vào ô trên.',
  list_and: ' và ',
  deal: 'Chia vai',
  deal_reason: 'Sửa {k} lỗi ở trên để chia vai.',
  credit: 'Bộ vai: Ma Sói: The Grand Grimoire, bộ vai gốc không chính thức, lấy cảm hứng từ Ultimate Deluxe.',
  stopped: 'Cuộc đua trước đã dừng, không có người thắng. Tên và đồng hồ được giữ nguyên.',
  dismiss: 'Đóng',
  preview_title: 'Vạch xuất phát',
  preview_hint: 'Số là vị trí xuất phát. Vai được chia ở màn sau.',
  dup_tag: 'Trùng',
  long_tag: 'Quá dài',
  registry_error: 'Không thể bắt đầu: dữ liệu vai có {k} lỗi. Chia vai bị tắt.',
  registry_unavailable: 'Không tải được dữ liệu vai. Tải lại trang để thử lại.',
  roster_loading: 'Đang tải dữ liệu vai…',
  webgl_unavailable: 'Trình duyệt này không vẽ được cuộc đua vì không có WebGL. Chia vai bị tắt.',
  fullscreen_unavailable: 'Trình duyệt này không hỗ trợ toàn màn hình.',
  reveal_title: 'Vai đã chia',
  reveal_summary: '{n} người chạy, {r} vai',
  reshuffle: '{k} vai được chia hai lần',
  dealing: 'Đang chia vai…',
  badge: 'Hình tạm',
  band_count: '{n} người',
  find_one_reveal: 'Đã tìm thấy {name}',
  fairness: 'Vai chỉ quyết định hình dáng. Mọi người chạy có cơ hội như nhau.',
  start: 'Bắt đầu đua',
  new_race: 'Cuộc đua mới',
  stop: 'Dừng cuộc đua',
  stop_title: 'Dừng cuộc đua?',
  stop_body: 'Sẽ không có người thắng. Cuộc đua vẫn chạy cho đến khi bạn xác nhận.',
  stop_cancel: 'Tiếp tục đua',
  stop_confirm: 'Dừng, không có người thắng',
  winner: 'Người thắng',
  decided_finish: 'Về đích đầu tiên sau {t} giây',
  decided_timeout: 'Hết giờ. Chọn ngẫu nhiên 1 trong {n} người chạy.',
  picked: 'Chọn ngẫu nhiên',
  final: 'Thứ hạng chung cuộc',
  final_note: '{n} người chạy. Danh sách cuộn được.',
  secs: '{t} giây',
  race_again: 'Đua lại',
  again_help: 'Đua lại giữ người chạy và vai. Cuộc đua mới quay về thiết lập.',
};

export type AppStrings = Record<keyof typeof vi, string>;

const en: AppStrings = {
  ...arenaStrings.en,
  lang_group: 'Language',
  sound: 'Sound',
  fullscreen: 'Fullscreen',
  setup_title: 'Race setup',
  clock_label: 'Race clock, in seconds',
  clock_help: 'From 22 to 900. If nobody finishes before time runs out, one runner is picked at random.',
  clock_error: 'Enter whole seconds from 22 to 900, digits only.',
  names_label: 'Runners, one name per line',
  count: '{n} / 200',
  names_help: 'Blank lines are skipped. Every name different, 40 characters at most.',
  issues_title: 'Fix these before dealing the roles',
  issue_dup: 'Lines {list} have the same name: {name}',
  issue_more: 'And {k} more {k|issue|issues}. Fix the ones above to see them.',
  issue_long: 'Line {a} is {n} characters long, 40 at most',
  issue_over: '{n} names, 200 at most. Remove {k}.',
  issue_none: 'No names yet. Paste the list above.',
  list_and: ' and ',
  deal: 'Deal the roles',
  deal_reason: 'Fix the {k} {k|issue|issues} above to deal the roles.',
  credit: 'Roles: Ma Sói: The Grand Grimoire, an original unofficial roster inspired by Ultimate Deluxe.',
  stopped: 'The last race was stopped with no winner. Names and clock are kept.',
  dismiss: 'Dismiss',
  preview_title: 'On the start line',
  preview_hint: 'The number is the start position. Roles are dealt on the next screen.',
  dup_tag: 'Duplicate',
  long_tag: 'Too long',
  registry_error: 'Cannot start: the role data has {k} {k|error|errors}. Dealing is off.',
  registry_unavailable: 'Role data could not be loaded. Reload the page to try again.',
  roster_loading: 'Loading the role data…',
  webgl_unavailable: 'This browser cannot draw the race because WebGL is unavailable. Dealing is off.',
  fullscreen_unavailable: 'Fullscreen is not available in this browser.',
  reveal_title: 'The roles are dealt',
  reveal_summary: '{n} {n|runner|runners}, {r} {r|role|roles}',
  reshuffle: '{k} {k|role|roles} dealt twice',
  dealing: 'Dealing the roles…',
  badge: 'Placeholder art',
  band_count: '{n} {n|runner|runners}',
  find_one_reveal: 'Found {name}',
  fairness: 'A role decides the look only. Every runner has the same chance.',
  start: 'Start the race',
  new_race: 'New race',
  stop: 'Stop race',
  stop_title: 'Stop the race?',
  stop_body: 'No winner will be declared. The race keeps running until you confirm.',
  stop_cancel: 'Keep racing',
  stop_confirm: 'Stop, no winner',
  winner: 'Winner',
  decided_finish: 'First over the line after {t} s',
  decided_timeout: 'Time ran out. Picked at random from all {n} {n|runner|runners}.',
  picked: 'Picked at random',
  final: 'Final rankings',
  final_note: '{n} {n|runner|runners}. The list scrolls.',
  secs: '{t} s',
  race_again: 'Race again',
  again_help: 'Race again keeps the runners and roles. New race goes back to setup.',
};

export const strings: { vi: AppStrings; en: AppStrings } = { vi, en };

/** Fills `{key}` placeholders (the arena's rule) and `{key|one|other}` plurals, which only the EN table uses. */
export const fill = (s: string, vars: Record<string, string | number>): string =>
  s
    .replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g, (m, k: string, one: string, other: string) => (k in vars ? (vars[k] === 1 ? one : other) : m))
    .replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/** "1, 2 và 3" / "1, 2 and 3" (design spec, 1 Setup). */
export const joinLines = (lines: readonly number[], s: AppStrings): string =>
  lines.length < 2 ? lines.join('') : `${lines.slice(0, -1).join(', ')}${s.list_and}${lines[lines.length - 1]}`;

/** One decimal, comma in VI and point in EN (DA-11). */
export const secondsText = (ms: number, lang: Lang): string => {
  const t = (ms / 1000).toFixed(1);
  return lang === 'vi' ? t.replace('.', ',') : t;
};

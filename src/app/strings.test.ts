import { describe, expect, it, vi } from 'vitest';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { fill, strings } = await import('./strings');

describe('fill and EN plurals (RV-UX-Sa)', () => {
  it('picks one or other by the count; plain placeholders still fill', () => {
    expect(fill('{n} {n|runner|runners}', { n: 1 })).toBe('1 runner');
    expect(fill('{n} {n|runner|runners}', { n: 2 })).toBe('2 runners');
    expect(fill('{n} {n|runner|runners}', {})).toBe('{n} {n|runner|runners}');
  });

  it('no EN count string of the app says "1 runners", "1 roles", "1 errors" or "1 issues"', () => {
    const arenaOwned = new Set(['find_many']); // the arena's string, filled by the arena's own fill
    for (const [key, s] of Object.entries(strings.en)) {
      if (arenaOwned.has(key)) continue;
      expect(fill(s, { n: 1, k: 1, r: 1 }), key).not.toMatch(/\b1 (runners|roles|errors|issues)\b/);
    }
    expect(fill(strings.en.registry_error, { k: 1 })).toBe('Cannot start: the role data has 1 error. Dealing is off.');
    expect(fill(strings.en.reveal_summary, { n: 1, r: 1 })).toBe('1 runner, 1 role');
  });

  it('VI strings carry no plural forms', () => {
    for (const s of Object.values(strings.vi)) expect(s).not.toMatch(/\{\w+\|/);
  });
});

describe('WI-20261223-03 Marathon preset (AC-FE-06, FR-244, A-680)', () => {
  it('the 600 s button reads "Marathon · 10:00" in both languages, with a spoken name per language', () => {
    expect([strings.vi.preset_marathon, strings.en.preset_marathon]).toEqual(['Marathon · 10:00', 'Marathon · 10:00']);
    expect(strings.vi.preset_marathon_name).toBe('Marathon, 10 phút');
    expect(strings.en.preset_marathon_name).toBe('Marathon, 10 minutes');
  });
});

describe('string table v3 (AC-FE-25 a, e)', () => {
  it('the nine A-158 strings are in place', () => {
    const vi = strings.vi;
    expect([vi.time_left, vi.st_racing, vi.stop, vi.top10, fill(vi.participants, { n: 7 }), vi.find_label, vi.follow, vi.legend_found, vi.camera]).toEqual([
      'Thời gian còn lại', 'Đang diễn ra', 'Dừng đua', 'Top 10', '7 người tham gia', 'Tìm người chơi', 'Theo dõi dẫn đầu', 'Người chơi đã chọn', 'Vùng quan sát',
    ]);
  });

  it('the v3 keys exist in both languages; removed arena keys are gone', () => {
    for (const k of ['rules_title', 'rule_looks', 'rule_first', 'rule_random', 'continue', 'window', 'fixed_rules', 'show_rules', 'to_line', 'restart', 'finished', 'crossed', 'skip', 'ref', 'ref_title', 'ref_random', 'ref_note', 'podium', 'final', 'dnf', 'cancelled', 'standings', 'not_result', 'st_ready', 'st_final', 'st_finishing', 'following', 'start_title', 'lead_change', 'leader_label'] as const)
      for (const lang of ['vi', 'en'] as const) expect(strings[lang][k].trim(), `${lang}.${k}`).not.toBe('');
    for (const gone of ['course', 'legend_density', 'cut', 'to_go']) expect(gone in strings.vi).toBe(false);
    expect(fill(strings.vi.window, { a: 51, b: 57 })).toBe('Người về đích đầu tiên dự kiến sau 51 đến 57 giây');
    expect(fill(strings.en.ref_random, { m: 1 })).toBe('Random pick, equal chance among the 1 runner not yet placed');
  });

  it('copy check: no "chính thức" or "official" except the credit\'s negated form', () => {
    for (const lang of ['vi', 'en'] as const)
      for (const [k, v] of Object.entries(strings[lang])) {
        const rest = v.replace(/không chính thức|unofficial/gi, '');
        expect(rest, `${lang}.${k}`).not.toMatch(/chính thức|official/i);
      }
  });
});

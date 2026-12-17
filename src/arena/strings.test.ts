import { describe, expect, it } from 'vitest';
import { clockText } from './overlay';
import { arenaStrings, fill } from './strings';

describe('arena strings (AC-FE-08 d)', () => {
  it('vi and en have the same keys, none empty', () => {
    const vi = Object.keys(arenaStrings.vi).sort();
    expect(Object.keys(arenaStrings.en).sort()).toEqual(vi);
    for (const lang of ['vi', 'en'] as const) for (const v of Object.values(arenaStrings[lang])) expect(v.trim()).not.toBe('');
  });

  it('the status chip texts are the design spec ones', () => {
    expect([arenaStrings.vi.st_countdown, arenaStrings.vi.st_racing, arenaStrings.vi.st_finished]).toEqual(['Chuẩn bị', 'Đang diễn ra', 'Đã về đích']);
    expect([arenaStrings.vi.st_ready, arenaStrings.vi.st_final, arenaStrings.vi.st_finishing]).toEqual(['Sẵn sàng', 'Nước rút', 'Đang về đích']);
  });

  it('AC-FE-12 d: the lead-change text (design v3 string table)', () => {
    expect(fill(arenaStrings.vi.lead_change, { name: 'An' })).toBe('An vươn lên dẫn đầu');
    expect(fill(arenaStrings.en.lead_change, { name: 'An' })).toBe('An takes the lead');
  });

  it('AC-FE-25 a: the arena keys of the nine A-158 strings, and the v3 removals', () => {
    const vi = arenaStrings.vi;
    expect([vi.time_left, vi.st_racing, vi.top10, fill(vi.participants, { n: 5 }), vi.find_label, vi.follow, vi.legend_found, vi.camera]).toEqual([
      'Thời gian còn lại', 'Đang diễn ra', 'Top 10', '5 người tham gia', 'Tìm người chơi', 'Theo dõi dẫn đầu', 'Người chơi đã chọn', 'Vùng quan sát',
    ]);
    for (const gone of ['course', 'legend_density', 'cut']) expect(gone in vi).toBe(false);
  });

  it('AC-FE-07 c: the five location labels, loc_prefix, arch_start, arch_finish and halfway in both languages (label)', () => {
    const keys = ['loc_s1', 'loc_s2', 'loc_s3', 'loc_s4', 'loc_s5', 'loc_prefix', 'arch_start', 'arch_finish', 'halfway'] as const;
    expect(keys.map((k) => arenaStrings.vi[k])).toEqual(['Quảng trường làng', 'Cánh đồng lúa', 'Bờ sông', 'Rừng tre', 'Lễ hội đèn lồng', 'Vị trí:', 'XUẤT PHÁT', 'ĐÍCH', 'Nửa đường']);
    expect(keys.map((k) => arenaStrings.en[k])).toEqual(['Village square', 'Rice fields', 'Riverside', 'Bamboo grove', 'Lantern festival', 'Location:', 'START', 'FINISH', 'Halfway']);
  });

  it('no string calls a role official (FR-38)', () => {
    for (const lang of ['vi', 'en'] as const) for (const v of Object.values(arenaStrings[lang])) expect(v).not.toMatch(/official|chính thức/i);
  });

  it('fill replaces known placeholders and keeps unknown ones', () => {
    expect(fill(arenaStrings.en.participants, { n: 200 })).toBe('200 participants');
    expect(fill('{a}/{b}', { a: 1 })).toBe('1/{b}');
  });

  it('the clock shows whole seconds left, rounded up, as mm:ss (AC-FE-08 a, E-14)', () => {
    expect(clockText(60_000)).toBe('1:00');
    expect(clockText(59_001)).toBe('1:00');
    expect(clockText(59_000)).toBe('0:59');
    expect(clockText(0)).toBe('0:00');
    expect(clockText(900_000)).toBe('15:00');
  });
});

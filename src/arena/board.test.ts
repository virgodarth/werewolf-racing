import { describe, expect, it } from 'vitest';
import { boardRows } from './board';

const participants = Array.from({ length: 30 }, (_, l) => ({ lane: l }));

describe('the one ranked list (AC-FE-12 b, e)', () => {
  it('AC-FE-12 b: in READY and START_COUNTDOWN the start line lists lanes 0 to 9, unranked', () => {
    for (const state of ['READY', 'START_COUNTDOWN'] as const) {
      expect(boardRows({ state, top10: [29, 28], participants })).toEqual({ mode: 'start', lanes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] });
    }
    expect(boardRows({ state: 'READY', top10: [], participants: participants.slice(0, 3) }).lanes).toEqual([0, 1, 2]);
  });

  it('AC-FE-12 b: from GO the engine top 10, ranked; at FINISHED the first 10 rankings', () => {
    const top10 = [5, 4, 3, 2, 1, 0, 9, 8, 7, 6];
    expect(boardRows({ state: 'RACING', top10, participants })).toEqual({ mode: 'top10', lanes: top10 });
    const rankings = Array.from({ length: 30 }, (_, i) => ({ lane: 29 - i }));
    expect(boardRows({ state: 'FINISHED', top10, participants, rankings }).lanes).toEqual(rankings.slice(0, 10).map((r) => r.lane));
  });

  it('AC-FE-12 e: exactly one list: one mode per frame', () => {
    expect(['start', 'top10']).toContain(boardRows({ state: 'RACING', top10: [], participants }).mode);
  });
});

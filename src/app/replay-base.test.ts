// WI-20261223-03 AC-FE-01, AC-FE-02 (FR-242, A-724, TC-03): seeded races at the six old presets replay exactly as at the
// merge base. REPLAY_RECORD=1 prints the record as one `REPLAY_BASE <json>` line (T-FE-01, run before any code change);
// otherwise every case must equal docs/delivery/WI-20261223-03/seeded-results-base.json.
import { describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Role } from '../engine';

const ROLES = (roster as { roles: Role[] }).roles;
const CLOCKS = [30, 60, 90, 120, 180, 300];
const FIELDS = [1, 8, 10, 200];
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);

interface Result {
  winner: number;
  method: string;
  order: number[];
}

/** One race from READY to FINISHED: the winner and the finishing order (the rankings' lanes). */
function race(clockSeconds: number, n: number, seed: number): Result {
  const game = createGame(ROLES);
  game.confirmSetup({ names: Array.from({ length: n }, (_, i) => `Người ${i + 1}`), clockSeconds, seed });
  game.revealDone();
  game.startRace(0);
  for (let t = 0; game.snapshot().state !== 'FINISHED'; ) game.advance((t += 10_000));
  const s = game.snapshot();
  return { winner: s.winner!.lane, method: s.winner!.method, order: s.rankings!.map((r) => r.lane) };
}

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const RECORD_PATH = '/docs/delivery/WI-20261223-03/seeded-results-base.json';
const records = import.meta.glob<Record<string, Result>>('/docs/delivery/WI-20261223-03/seeded-results-base.json', { import: 'default', eager: true });

describe('seeded results replay as at the merge base (AC-FE-02, FR-242)', () => {
  it('seeds 1 to 20 × clocks 30 to 300 s × 1, 8, 10 and 200 runners: winner and finishing order', () => {
    const got: Record<string, Result> = {};
    for (const clock of CLOCKS) for (const n of FIELDS) for (const seed of SEEDS) got[`${clock}/${n}/${seed}`] = race(clock, n, seed);
    if (env['REPLAY_RECORD'] === '1') {
      console.log(`REPLAY_BASE ${JSON.stringify(got)}`);
      return;
    }
    const want = records[RECORD_PATH];
    expect(want, `${RECORD_PATH} is recorded`).toBeDefined();
    expect(Object.keys(want!)).toHaveLength(CLOCKS.length * FIELDS.length * SEEDS.length);
    expect(got).toEqual(want);
  }, 300_000);
});

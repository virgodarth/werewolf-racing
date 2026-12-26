// WI-20261223-02 T-FE-11 (AC-FE-01): the records New Year must leave unchanged exist, were taken twice on one commit, and
// that commit's JS and CSS bases are named in budget-base.md.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIR = 'docs/delivery/WI-20261223-02/records';
/** Each record and its number of hashes: 2 screens x 2 languages, 7 views (three times), 4 screens x 2, 3 parts x 2 themes x 2. */
const FILES = { 'normal-setup-hashes.json': 4, 'normal-arena-hashes.json': 7, 'christmas-arena-hashes.json': 7, 'christmas-arena-180-hashes.json': 7, 'christmas-screen-hashes.json': 8, 'race-ui-hashes.json': 12 };
/** WI-20261225-03 F-01: the arena records were taken again on a later main; this note names the commit and the reason. */
const RETAKEN = 'docs/delivery/WI-20261225-03/records/arena-records.md';
const text = (p: string) => new TextDecoder().decode(readFileSync(p));
const read = (f: string) => JSON.parse(text(`${DIR}/${f}`)) as { ref: string; takes: number; masks: string; hashes: Record<string, string> };

describe('records (WI-20261223-02 AC-FE-01)', () => {
  it('AC-FE-01: each record exists, has two agreeing takes and sha256 entries, all from the commit budget-base.md names, the arena ones from the commit of their retake', () => {
    const base = text(`${DIR}/budget-base.md`);
    const commit = /\*\*Commit:\*\* `([0-9a-f]{7,})`/.exec(base)?.[1];
    const retake = /scratch clone at `([0-9a-f]{7,})`/.exec(text(RETAKEN))?.[1];
    expect(commit && retake).toBeTruthy();
    for (const [f, count] of Object.entries(FILES)) {
      const from = (f.includes('-arena-') ? retake : commit)!;
      expect(existsSync(`${DIR}/${f}`), f).toBe(true);
      const r = read(f);
      expect(r.takes, f).toBe(2);
      expect(from.startsWith(r.ref) || r.ref.startsWith(from), `${f}: ${r.ref} vs ${from}`).toBe(true);
      expect(Object.keys(r.hashes), f).toHaveLength(count);
      for (const [k, h] of Object.entries(r.hashes)) expect(h, `${f} ${k}`).toMatch(/^[0-9a-f]{64}$/);
    }
    expect(read('race-ui-hashes.json').hashes).toHaveProperty('christmas-top10-en');
  });

  it('AC-FE-01: both base files (JS and CSS) are in budget-base.md', () => {
    const base = text(`${DIR}/budget-base.md`);
    expect(base).toMatch(/\| JS \| [\d,]+ \| 10,240 \|/);
    expect(base).toMatch(/\| CSS \| [\d,]+ \| 4,096 \|/);
  });
});

# WI-20261204-01 - Race core engine QA

**Verdict:** All executed cases passed. Executed 50/50 (100.0%), pass rate 100.0% of executed.

Date 2026-12-08 · Environment worktree wi01-qa, Node v26.13.0, no URL (engine only) · Build feat/WI-20261204-01@43a459f (FE fixes RV-01..RV-04; QA specs e13039a; README 7820705) · Tester QA lane

| Passed | Failed | Blocked | Not run | Total |
|---|---|---|---|---|
| 50 | 0 | 0 | 0 | 50 |

## Spec coverage

| Item type | Covered |
|---|---|
| AC | 20/20 (100%) |

## Results

| ID | Title | Spec refs | Status | Actual / reason | Evidence |
|---|---|---|---|---|---|
| TC-01 | Clean clone builds and tests | AC-FE-01 | Passed |  | clean-clone run |
| TC-02 | TC-02 | AC-FE-11 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-03 | TC-03 | AC-FE-03, AC-FE-04 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-04 | TC-04 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-05 | TC-05 | AC-FE-06 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-06 | TC-06 | AC-FE-07 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-07 | TC-07 | AC-FE-07 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-08 | TC-08 | AC-FE-08 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-09 | TC-09 | AC-FE-08 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-10 | TC-10 | AC-FE-09, AC-FE-10 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-11 | TC-11 | AC-FE-12, AC-FE-15 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-12 | TC-12 | AC-FE-13, AC-FE-14 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-13 | TC-13 | AC-FE-02 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-14 | TC-14 | AC-FE-04 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-15 | TC-15 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-16 | TC-16 | AC-FE-16 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-17 | TC-17 | AC-FE-16 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-18 | TC-18 | AC-FE-17 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-19 | TC-19 | AC-FE-18 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-20 | TC-20 | AC-FE-19 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q01 | TC-Q01 | AC-FE-01 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q02 | TC-Q02 | AC-FE-02 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q03 | TC-Q03 | AC-FE-16 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q04 | TC-Q04 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q05 | TC-Q05 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q06 | TC-Q06 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q07 | TC-Q07 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q08 | TC-Q08 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q09 | TC-Q09 | AC-FE-06 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q10 | TC-Q10 | AC-FE-05 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q11 | TC-Q11 | AC-FE-06 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q12 | TC-Q12 | AC-FE-06 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q13 | TC-Q13 | AC-FE-06 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q14 | TC-Q14 | AC-FE-14 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q15 | TC-Q15 | AC-FE-14 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q16 | TC-Q16 | AC-FE-07 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q17 | TC-Q17 | AC-FE-08 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q18 | TC-Q18 | AC-FE-08 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q19 | TC-Q19 | AC-FE-08 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q20 | TC-Q20 | AC-FE-08 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q21 | TC-Q21 | AC-FE-08 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q22 | TC-Q22 | AC-FE-16 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q23 | TC-Q23 | AC-FE-16 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q24 | TC-Q24 | AC-FE-16 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q25 | TC-Q25 | AC-FE-17 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q26 | TC-Q26 | AC-FE-13 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q27 | TC-Q27 | AC-FE-13 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q28 | TC-Q28 | AC-FE-09 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q29 | TC-Q29 | AC-FE-12 | Passed |  | junit-npm-test.xml, junit-test-stat.xml |
| TC-Q30 | README Toolchain section | AC-DC-01 | Passed |  |  |

## Defects

| ID | Severity | Title | Cases |
|---|---|---|---|
| DEF-001 | Low | README Toolchain section: node and phaser rows fall outside `grep -A8` | TC-Q30 |

## Questions for BA

- **BA-01** Internal APIs the specs need are not in the frozen sketch: `createStream`/`nextInt`/draw counter (`rng.ts`), `dealRoles(registry, count, seed) -> {roleIds, reshuffles}`, `decideWinner(...)`, and the lexer module (`findHits`, `findImports`, `identifiers`). Drafts use assumed names (marked ASSUMED).
- **BA-02** `snapshot()` shape is only listed by field name: the element shape of `top10` and `rankings` (lane only, or `{lane, timeout}`), and positions in SETUP, are not fixed.
- **BA-03** TC-13's "nextInt(3) rejects raw values >= 4294967295" cannot be run without injecting raw values; the stream has no such hook. Proxy used: a large n with ~25% rejection.
- **BA-04** AC-FE-12 e: `import { randomBytes } from 'node:crypto';` is "one hit", yet it holds a banned identifier and a non-relative source. Unclear whether it is one or two hits. Spec asserts at least one.
- **BA-05** Whether a rejected draw counts in the stream's counter ("counts each uint32 produced") is implied yes but not stated; behaviour of `nextInt(n)` for n=0, negative, non-integer or > 2^32 is unspecified.
- **BA-06** Return shape of `streamDrawCounts(game)` and its behaviour on a game not built by `createTestGame` ("works only on" those) are unspecified (throws? undefined?).
- **BA-07** `confirmSetup` rejection: whether `participants` stay empty, and whether several bad indices are grouped in one `REGISTRY_MISSING_ID` error (`#2,#3`) or listed as separate errors.
- **BA-08** AC-FE-13 b: after a finish only runners crossing in the winning step have a crossing time, so "crossed runners by crossing time" has at most a handful of cases; how a non-winner crossed runner in that step is marked is not specified. No case beyond the timeout and finish winner can be written.
- **BA-09** AC-FE-01 and AC-DC-01 clean-clone checks are shell commands, not Vitest cases; the Brief's QA lane scope says "Vitest suites". They run as scripts in Part 2.
- **BA-10** AC-FE-15 (<= 16 ms median) and AC-FE-19 depend on machine speed and a seeded float model; a slow CI host can fail AC-FE-15 without an engine defect. Classified as environment unless the median stays above 16 ms on a quiet machine.
- **BA-11** `lastRaceStopped` after a REJECTED `confirmSetup` (spec assumes it stays true: "until the next accepted") and `stopRace` with a lower nowMs (Q-18) rest on reading the FAQ; no AC states them.
- **BA-12** Story 1.2 says "the app" reports errors; the engine's per-rule grouping of ids (sorted? order of entries?) is not specified, so order within `ids` is asserted only where one id exists or the input order is natural.

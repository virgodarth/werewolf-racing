**Observer report: solution-brief-v2.md — PASS**

Gate 2, two rounds (the limit), a fresh subagent each round on `observer_brief.py --type brief` output. Round 1: 2 Critical, 9 Major, 5 Minor, FAIL. Round 2: 0 Critical, 7 Major, 4 Minor, FAIL. The strategist fixed every row after round 2; **those fixes were not re-observed** (two-round limit), so PASS means no row is left open, not a third independent read. `check_artifacts.py`: 0 errors, 0 warnings after the last edit. Prose outside tables, code and diagrams: about 1,110 words by the strategist's count (round 2's observer counted higher on the earlier text).

## Round 1

| ID | Severity | Finding (short) | Status |
|---|---|---|---|
| C-01 | Critical | kept v1 commits (T-FE-02, 03, 10, 31, 33) in no review part | fixed in round 1, completed after round 2 (R2-03, R2-04) |
| C-02 | Critical | no staging path for unapproved layers and sheets | fixed: `$LAYER_DIR` in AC-FE-11, AC-FE-12, AC-FE-51, Q-09, Q-12 |
| M-01 | Major | weighted totals wrong; OPT-0 defined as shipping revision 1 | fixed: 2.90 / 4.30 / 2.95 / 2.75; OPT-0 is defer |
| M-02 | Major | ledger rows are `kind: "image"`, not sheet/layer/anim | fixed: kind derived from `jobDir` (A-800, T-FE-45) |
| M-03 | Major | AC-FE-40 fails until T-FE-19 (names in kept themes.ts) | fixed: removals moved into T-FE-18 |
| M-04 | Major | INC-2 never re-tests five settings, memory or decode | fixed: TC-02 and AC-FE-51 in INC-2 and T-FE-17 |
| M-05 | Major | INC-2 "no `src/` change" vs switch and `cutStep` edits | fixed: entry data edits allowed at M2; other `src/` changes make v3 |
| M-06 | Major | 9 captures where FR-267 needs 11 | fixed: 11 |
| M-07 | Major | FR-283 strips-only stop rule missing | fixed in AC-FE-11 |
| M-08 | Major | FR-267 fallback keeps sparkles; AC dropped them | fixed: FR-267 governs, design-spec difference marked |
| M-09 | Major | prose over 1,200 | fixed (trimmed; counts tables apart) |
| m-01 | Minor | trunk paths and FE file list incomplete | fixed |
| m-02 | Minor | TC-07 / TC-13 claimed ACs they do not test | fixed: AC-FE-36 to TC-14; new TC-17 for AC-FE-50 |
| m-03 | Minor | pre-version-13 tasks also edit version 13 files | fixed: rule and risk row |
| m-04 | Minor | FE-art-3-01 (riders run on the mount) not carried | fixed: A-807, then R2-07 |
| m-05 | Minor | reviews, QA and G4a squeezed into 29 to 30 Dec | fixed: reviews as parts close, QA slot, risk row |

## Round 2

| ID | Severity | Finding (short) | Status |
|---|---|---|---|
| R2-01 | Major | pilot sets share the batch staging folder; `PILOT_FILL` routing unbuilt | fixed: `art/work/staging/newyear-pilot/`; T-FE-27 builds the fill routing (AC-FE-19) |
| R2-02 | Major | no way to force the three off switches on in e2e, perf, gate runs | fixed: harness-only `?force=1` (T-FE-19), `PERF_FORCE` drives the harness; app page never reads it (Q-04) |
| R2-03 | Major | kept parts of bad62a6 and 3b195dc in no review part | fixed: review part 1c |
| R2-04 | Major | parts 10a and 10b over 500 lines; total wrong | fixed: split by file (10a1, 10a2, 10b1, 10b2); about 5,600 lines in 18 parts |
| R2-05 | Major | AC-FE-02 pins switch values a gate edit would break | fixed: AC-FE-02 reads the values from `background-gate.md` |
| R2-06 | Major | background gate 2 pack and record not tasked at INC-2 | fixed: T-FE-17 serves AC-FE-12 and AC-FE-20; TC-15 at INC-2 |
| R2-07 | Major | seated rider clip only an assumption | fixed: in AC-FE-32, AC-FE-35, T-FE-46 with the `--check-mounts` seated rule |
| R2-08 | Major | prose over budget | fixed: command names and header items moved to tables; trims |
| R2-09 | Minor | `app-perf.spec.ts` uses removed names | fixed: in T-FE-18 and AC-FE-40's command |
| R2-10 | Minor | overlap and trunk lists incomplete | fixed |
| R2-11 | Minor | TC-17 outside INC-1; part 9 mixes M1 and M2; review dates | fixed: TC-17 at INC-1; parts 9a, 9b; parts 4 to 6 reviewed 26 to 27 Dec |

## G0 decision list

| # | Decision for Virgo | Recommended |
|---|---|---|
| 1 | Accept SB-WI-20261223-02-v2 and ADR-015 | accept |
| 2 | Confirm A-790 to A-807, chiefly A-790 (still toggle in the arena top bar, New Year only, in memory), A-798 (revert direction A code, keep date rule, tools and harnesses) and A-805 (`cutStep` as one number) | confirm |
| 3 | Q-190 (irreversible): the 4 superseded gala sheets (1.3 MB) stay in history when the art branch merges, or the art branch is rebuilt without that commit | accept them in history |
| 4 | Q-191: if gzipped JS passes +10,240 B, raise the allowance to the measured figure or cut code parts | raise to the measured figure |
| 5 | Note: the observer's fixes after round 2 were not re-read by an observer; the orchestrator may run one more pass before G0 | - |

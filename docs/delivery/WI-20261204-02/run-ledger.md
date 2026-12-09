# Run ledger: WI-20261204-02

**Run:** RUN-WI-20261204-02-20261209T0502
**Work item:** WI-20261204-02
**Brief:** SB-WI-20261204-02-v2
**Not applicable lanes:** DB,WF,BE,MO
**Reviewers:** nextjs-reviewer-agent, ui-ux-designer-agent, engineering:code-review, playwright-qa-agent
**Contract:** ICD-SSA-DO v1.6
**Started:** 2026-12-09T05:02Z

| Time (UTC) | Run | Step | Attempt | Verdict | S1/S2 open | Artifacts | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-09T05:02Z | RUN-WI-20261204-02-20261209T0502 | G0 | 1 | PASS | 0 | SB-WI-20261204-02-v2 | intake accepted |
| 2026-12-09T06:36Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | FU-03 waived for this build: lane skill pins run as <VERSION — verify> / why: Virgo chose 'Run marked' on 2026-12-09 (handoff.md) / cost if wrong: a lane may cite a stale version floor; AC-FE-01 reads versions live |
| 2026-12-09T06:36Z | RUN-WI-20261204-02-20261209T0502 | FE start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-09T06:36Z | RUN-WI-20261204-02-20261209T0502 | QA start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-09T06:47Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | QA G-01: FE adopts the provisional selector contract in qa/test-cases.md, or replaces it and says so in its envelope / why: the Brief names no test IDs; one contract lets QA's specs run / cost if wrong: renaming selectors in specs |
| 2026-12-09T06:47Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | QA G-03/G-04/G-05/G-07: the harness page (arena.html) accepts names= and lang= query parameters (default lang en), shows an on-page event log of onFinishShown and onEvents, exposes resident texture count and frame stats on the page, and shows WEBGL_UNAVAILABLE as text / why: test hooks on the harness page only; no change to the src/arena API sketch / cost if wrong: a few lines of harness code |
| 2026-12-09T06:47Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | QA G-08: TC-10 passes when the perf fields are reported; whether the fps targets are met is Virgo's call at the Task 3.a gate / why: the gate, not QA, judges DRV-01 and DRV-02 / cost if wrong: none at gate time |
| 2026-12-09T06:47Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | QA G-11: AC-FE-12 c is tested as order only (cut starts before the victory animation), no time bound / why: the AC states order and no bound / cost if wrong: a slow cut passes QA |
| 2026-12-09T07:14Z | RUN-WI-20261204-02-20261209T0502 | FE | 1 | NEEDS-DECISION | 1 | FE-1.md | valid |
| 2026-12-09T07:15Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | FAIL | 1 | OB-FE-1-1.md | valid |
| 2026-12-09T07:17Z | RUN-WI-20261204-02-20261209T0502 | FE | 2 | NEEDS-DECISION | 1 | FE-2.md | valid |
| 2026-12-09T07:18Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-FE-2-1.md | valid |
| 2026-12-09T07:22Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | FE1-01: exception to AC-FE-06 f, TC-Q01 in src/engine/qa/gap.test.ts allows exactly phaser and the two @fontsource packages as runtime dependencies / why: Virgo's decision 'Widen the engine test', 2026-12-09 (handoff.md) / cost if wrong: engine test edit; revert one line |
| 2026-12-09T07:23Z | RUN-WI-20261204-02-20261209T0502 | FE | 3 | NEEDS-DECISION | 0 | FE-3.md | INVALID: finding FE1-01: severity 'S2-high, closed in attempt 3' not on the house scale |
| 2026-12-09T07:23Z | RUN-WI-20261204-02-20261209T0502 | FE | 3 | NEEDS-DECISION | 1 | FE-3.md | valid |
| 2026-12-09T08:37Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Reference laptop is this MacBook Pro M4 Pro; A-120 changed for this run / why: Virgo's choice 'This MacBook Pro M4 Pro', 2026-12-09, after being told of A-120 (handoff.md) / cost if wrong: DRV-01 proven on a faster machine than the Brief's mid-range laptop |
| 2026-12-09T08:38Z | RUN-WI-20261204-02-20261209T0502 | FE | 4 | NEEDS-DECISION | 1 | FE-4.md | valid |
| 2026-12-09T08:39Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-FE-4-1.md | valid |
| 2026-12-09T08:42Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | No reference iPhone: DRV-02 and the phone bar of gate decision 1 recorded NOT PROVEN / why: Virgo's answer 'No iPhone available', 2026-12-09 (handoff.md) / cost if wrong: phone frame rate and pop-in unknown until a phone is measured |
| 2026-12-09T08:42Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Task 3.a gate decided by Virgo: go on OPT-1 (phone NOT PROVEN), nearest filtering, FE proposes camera numbers in T-FE-14, arena.html stays deployed / why: Virgo's answers, 2026-12-09 (handoff.md, 'Task 3.a gate: Virgo's decisions') / cost if wrong: phone performance unproven at launch |
| 2026-12-09T08:58Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | FE may add test-results/ to .gitignore (one line outside its file list) / why: Playwright output was showing as untracked files / cost if wrong: revert one line |
| 2026-12-09T09:26Z | RUN-WI-20261204-02-20261209T0502 | FE | 5 | NEEDS-DECISION | 1 | FE-5.md | valid |
| 2026-12-09T10:14Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | FAIL | 1 | OB-FE-5-1.md | valid |
| 2026-12-09T10:14Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Camera option B (76 px minimum gap) ships as default / why: Virgo's pick, 2026-12-09 (handoff.md) / cost if wrong: revert to A |
| 2026-12-09T10:14Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | AC-FE-14 c reworded: cycle 20 vs cycle 10 within 10% / why: Virgo's pick, 2026-12-09; cycle-1 baseline flaky as the cache fills / cost if wrong: a slow leak between cycles 1 and 10 goes unseen |
| 2026-12-09T10:14Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | API sketch: findRunners gains optional third argument ranked / why: Virgo accepted, 2026-12-09 / cost if wrong: WI-03 depends on the extra argument |
| 2026-12-09T10:24Z | RUN-WI-20261204-02-20261209T0502 | FE | 6 | FAIL | 1 | FE-6.md | INVALID: PASS with 1 open S1/S2 finding(s) (CR-022) |
| 2026-12-09T10:24Z | RUN-WI-20261204-02-20261209T0502 | G2 | - | FAIL (loop 1 of 2) | - | - | FE: FAIL, loop 1 of 2, 1 open S1/S2 |
| 2026-12-09T10:25Z | RUN-WI-20261204-02-20261209T0502 | FE | 6 | FAIL | 0 | FE-6.md | INVALID: PASS without a Checks row exiting 0 for task T-FE-01, T-FE-02, T-FE-03, T-FE-04, T-FE-05, T-FE-06, T-FE-07, T-FE-08, T-FE-12 (CR-027) |
| 2026-12-09T10:26Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-FE-6-1.md | valid |
| 2026-12-09T10:27Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | T-FE-06 proving command carries the FE1-01 exception: its git diff excludes src/engine/qa/gap.test.ts / why: direct consequence of Virgo's FE1-01 decision 'Widen the engine test'; diff with the exclusion exits 0 at 3da12d7 (orchestrator re-ran it) / cost if wrong: none beyond FE1-01 |
| 2026-12-09T10:28Z | RUN-WI-20261204-02-20261209T0502 | FE | 6 | PASS | 0 | FE-6.md | valid |
| 2026-12-09T10:28Z | RUN-WI-20261204-02-20261209T0502 | G2 | - | PASS | - | - | FE: PASS (attempt 6) |
| 2026-12-09T10:34Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Reviewers added: engineering:code-review (RV-cr) and playwright-qa-agent (RV-qa); Reviewers line of the ledger edited (no script command exists) / why: Virgo chose 'Add both', 2026-12-09 / cost if wrong: two more review lanes |
| 2026-12-09T10:34Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Trunk review over 500 lines runs as slices: slice reviewers feed one RV-fe and one RV-ux envelope / why: Virgo chose 'Split into slices', 2026-12-09; splitting the built work item is impractical / cost if wrong: more tokens |
| 2026-12-09T10:34Z | RUN-WI-20261204-02-20261209T0502 | DC start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-09T10:34Z | RUN-WI-20261204-02-20261209T0502 | RV-fe start | 1 | - | - | - | started model=opus effort=xhigh |
| 2026-12-09T10:34Z | RUN-WI-20261204-02-20261209T0502 | RV-ux start | 1 | - | - | - | started model=sonnet effort=high |
| 2026-12-09T10:34Z | RUN-WI-20261204-02-20261209T0502 | RV-cr start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-09T10:34Z | RUN-WI-20261204-02-20261209T0502 | RV-qa start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-09T10:36Z | RUN-WI-20261204-02-20261209T0502 | RV | 1 | FAIL | 2 | RV-qa-1.md | valid |
| 2026-12-09T10:36Z | RUN-WI-20261204-02-20261209T0502 | DC | 1 | FAIL | 0 | DC-1.md | INVALID: PASS but AC-DC-02 audit exit code 1 (CR-024) |
| 2026-12-09T10:36Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | AC-DC-02's doc_audit proof reads 'no new warnings against the unedited spec': the unedited design-spec.md already exits 1 on 4 warnings, and the AC forbids touching those lines / why: the AC's two clauses cannot both hold; the 'no other line changes' clause is the substantive one / cost if wrong: 4 pre-existing doc warnings stay in design-spec.md |
| 2026-12-09T10:37Z | RUN-WI-20261204-02-20261209T0502 | DC | 1 | PASS | 0 | DC-1.md | valid |
| 2026-12-09T10:37Z | RUN-WI-20261204-02-20261209T0502 | RV | 1 | FAIL | 0 | RV-cr-1.md | INVALID: PASS with unmet AC: AC-FE-14 a, b, d, Other ACs (CR-022) |
| 2026-12-09T10:37Z | RUN-WI-20261204-02-20261209T0502 | RV | 1 | PASS | 0 | RV-cr-1.md | valid |
| 2026-12-09T10:37Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-DC-1-1.md | valid |
| 2026-12-09T10:38Z | RUN-WI-20261204-02-20261209T0502 | RV | 1 | FAIL | 0 | RV-ux-1.md | INVALID: finding RV-UX-01: severity 'S2-high (owner FE)' not on the house scale; finding RV-UX-02: severity 'S3-medium (owner FE)' not on the house scale; finding RV-UX-03: severity 'S3-medium (owner: ask strategist)' not on the house scale; finding RV-UX-04: severity 'S3-medium (owner FE)' not on the house  |
| 2026-12-09T10:39Z | RUN-WI-20261204-02-20261209T0502 | RV | 1 | FAIL | 0 | RV-ux-1.md | INVALID: finding RV-UX-01: severity 'S2-high (owner FE)' not on the house scale; finding RV-UX-02: severity 'S3-medium (owner FE)' not on the house scale; finding RV-UX-03: severity 'S3-medium (owner: ask strategist)' not on the house scale; finding RV-UX-04: severity 'S3-medium (owner FE)' not on the house  |
| 2026-12-09T10:39Z | RUN-WI-20261204-02-20261209T0502 | RV | 1 | FAIL | 1 | RV-ux-1.md | valid |
| 2026-12-09T10:43Z | RUN-WI-20261204-02-20261209T0502 | QA | 1 | FAIL | 1 | QA-1.md | valid |
| 2026-12-09T11:01Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | README gains a 'Run locally' section (Virgo's request 'how to run on local, add into readme', relayed by the MaSoi Racing session); the dev server is documented as 'npx vite', no dev script added / why: package.json is a trunk file Virgo reads; documenting the command needs no code change / cost if wrong: one extra word to type; a dev script can be added later |
| 2026-12-09T11:01Z | RUN-WI-20261204-02-20261209T0502 | DC | 2 | PASS | 0 | DC-2.md | valid |
| 2026-12-09T11:02Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | FAIL | 1 | OB-DC-2-1.md | valid |
| 2026-12-09T11:03Z | RUN-WI-20261204-02-20261209T0502 | DC | 3 | PASS | 0 | DC-3.md | valid |
| 2026-12-09T11:04Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-DC-3-1.md | valid |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | RV | 1 | FAIL | 5 | RV-fe-1.md | valid |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | G3 | - | FAIL (loop 1 of 2) | - | - | RV[nextjs-reviewer-agent]: FAIL, loop 1 of 2, 5 open S1/S2; RV[ui-ux-designer-agent]: FAIL, loop 1 of 2, 1 open S1/S2; RV[engineering:code-review]: PASS (attempt 1); RV[playwright-qa-agent]: FAIL, loop 1 of 2, 2 open S1/S2 |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | AC-FE-14 c 'stopped 2 s after it starts' means 2 s after the state reaches RACING / why: a race that never leaves the countdown proves nothing about racing reuse (RV-FE-03) / cost if wrong: cycles take 3 s longer |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Remove the gate-only switches from the shipped harness: camera options A, C, D, setGateCamera, setGateFilter, cam= and filter= / why: Virgo picked B and nearest; leftover switches are unrequested work under R-009 (RV-fe S3) / cost if wrong: the comparison can't be re-shown without git history |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | e2e/** findings from RV-qa go to the FE lane, which owns e2e/** in the Brief; FE merges QA's branch first / why: one owner per file / cost if wrong: none |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | RV-UX-02 rank chip over heads (DA-05) is not built in WI-02 / why: Virgo chose 'Keep rail only' on 2026-12-09 / cost if wrong: chip waits for a later item |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | TC-07 / QA F-02: AC-FE-06 f check carries the FE1-01 exception, as T-FE-06 / why: same ruling as T-FE-06 / cost if wrong: none |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | QA F-04: @axe-core/playwright not added; no AC requires an axe scan, contrast is covered by FE's overlay spec / why: build only what was asked / cost if wrong: no automated axe scan |
| 2026-12-09T11:06Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Brief text drift (AC-FE-14 c, findRunners ranked, AC-FE-06 f exception, 76 px gap) is carried into section 13 As built by the report, not a new Brief version / why: all are Virgo's recorded decisions; report writes As built / cost if wrong: none |
| 2026-12-09T11:17Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | 3-2-1 countdown overlay (RV-UX-03) assigned to WI-03 / why: Virgo's answer 'WI-03', 2026-12-09 / cost if wrong: none for WI-02 |
| 2026-12-09T11:32Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Camera A (spec as written) replaces B; the gate-switch removal now keeps A only / why: Virgo chose 'Free overlap (camera A)', 2026-12-09 / cost if wrong: characters overlap; start shows all 10 on one spot |
| 2026-12-09T11:32Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | AC-FE-12 a amended: run frame time scales with runner speed around the 80 ms base (clamped, e.g. 60 to 120 ms); idle stays 150 ms / why: Virgo chose 'Legs don't match speed', 2026-12-09 / cost if wrong: a timing test to rewrite |
| 2026-12-09T11:32Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Run-cycle phase offset per drawn character, derived from lane index (no randomness drawn); smoothed screen x that never reorders ranks; small stride bob; no speed variation / why: Virgo's 'natural movement' choices, 2026-12-09; positions must stay truthful to the engine (fairness) / cost if wrong: more frame-loop code |
| 2026-12-09T12:40Z | RUN-WI-20261204-02-20261209T0502 | FE | 7 | FAIL | 0 | FE-7.md | INVALID: PASS without a Checks row exiting 0 for task T-FE-03, T-FE-05 (CR-027) |
| 2026-12-09T12:40Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | RV-UX-04 remainder: the find listbox opens above the field, over caption plate 2 / why: below the field there are 94 px and ten options need about 300 px; moving the field is a layout change no AC asks for / cost if wrong: plate 2 is covered while the list is open |
| 2026-12-09T12:41Z | RUN-WI-20261204-02-20261209T0502 | FE | 7 | PASS | 0 | FE-7.md | valid |
| 2026-12-09T12:41Z | RUN-WI-20261204-02-20261209T0502 | G3 | - | FAIL (loop 1 of 2) | - | - | RV[nextjs-reviewer-agent]: FAIL, loop 1 of 2, 5 open S1/S2; RV[ui-ux-designer-agent]: FAIL, loop 1 of 2, 1 open S1/S2; RV[engineering:code-review]: PASS (attempt 1); RV[playwright-qa-agent]: FAIL, loop 1 of 2, 2 open S1/S2 |
| 2026-12-09T12:41Z | RUN-WI-20261204-02-20261209T0502 | G4 | - | FAIL (loop 1 of 2) | - | - | QA: FAIL, loop 1 of 2, 1 open S1/S2; DC: PASS (attempt 3); DC: ran on an older commit than head 7520dc1: SendMessage it to re-run on the head |
| 2026-12-09T12:42Z | RUN-WI-20261204-02-20261209T0502 | DC | 4 | PASS | 0 | DC-4.md | valid |
| 2026-12-09T12:42Z | RUN-WI-20261204-02-20261209T0502 | RV | 2 | FAIL | 0 | RV-qa-2.md | INVALID: PASS with unmet AC: AC-FE-08, 11, 12, 13, 14 (CR-022) |
| 2026-12-09T12:43Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | FAIL | 1 | OB-FE-7-1.md | valid |
| 2026-12-09T12:43Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | From fix round 1 on, README.md edits go to the FE lane (its branch holds the merged docs); DC re-checks / why: one writer per file per stage; FE already maintains the harness table / cost if wrong: none |
| 2026-12-09T12:43Z | RUN-WI-20261204-02-20261209T0502 | RV | 2 | FAIL | 0 | RV-qa-2.md | INVALID: PASS with unmet AC: AC-FE-08, AC-FE-11, AC-FE-12, AC-FE-13, AC-FE-14, AC-FE-01, AC-FE-02, AC-FE-03, AC-FE-04, AC-FE-05, AC-FE-06, AC-FE-07, AC-FE-09, AC-FE-10 (CR-022) |
| 2026-12-09T12:43Z | RUN-WI-20261204-02-20261209T0502 | RV | 2 | PASS | 0 | RV-qa-2.md | valid |
| 2026-12-09T12:44Z | RUN-WI-20261204-02-20261209T0502 | RV | 2 | FAIL | 0 | RV-ux-2.md | INVALID: PASS with unmet AC: AC-FE-08 a to e, AC-FE-12 a, e, Spec items outside the ACs (CR-022) |
| 2026-12-09T12:44Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | No further design-spec errata in WI-02 (listbox above the field, rank chip and 3-2-1 overlay out of WI-02); they go to the report's follow-ups for the WI-03 design pass / why: AC-DC-02 forbids other spec changes; WI-03 reworks these screens / cost if wrong: the spec stays out of date on three points until WI-03 |
| 2026-12-09T12:44Z | RUN-WI-20261204-02-20261209T0502 | RV | 2 | PASS | 0 | RV-ux-2.md | valid |
| 2026-12-09T12:44Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-DC-4-1.md | valid |
| 2026-12-09T12:45Z | RUN-WI-20261204-02-20261209T0502 | FE | 8 | PASS | 0 | FE-8.md | valid |
| 2026-12-09T12:46Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-FE-8-1.md | valid |
| 2026-12-09T12:52Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | TC-17 commit-order clause is met by the ledger: the gate-decision ruling row is 2026-12-09T08:42Z (15:42 +07:00), before the first T-FE-10 commit 4fbcb3c at 16:06 +07:00; handoff.md was committed later by Virgo's leave / why: the clause checks the decision preceded the build; the ledger timestamp proves it / cost if wrong: none |
| 2026-12-09T12:53Z | RUN-WI-20261204-02-20261209T0502 | QA | 2 | FAIL | 0 | QA-2.md | INVALID: finding F-06: severity 'closed' not on the house scale; PASS but Docs exit code 0 / 1 (CR-024) |
| 2026-12-09T12:53Z | RUN-WI-20261204-02-20261209T0502 | G4 | - | FAIL (loop 2 of 2) | - | - | QA: FAIL, loop 2 of 2, 0 open S1/S2; DC: PASS (attempt 4); DC: ran on an older commit than head e1507c1: SendMessage it to re-run on the head |
| 2026-12-09T12:53Z | RUN-WI-20261204-02-20261209T0502 | DC | 5 | PASS | 0 | DC-5.md | valid |
| 2026-12-09T12:53Z | RUN-WI-20261204-02-20261209T0502 | QA | 2 | PASS | 0 | QA-2.md | valid |
| 2026-12-09T12:54Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-DC-5-1.md | valid |
| 2026-12-09T12:54Z | RUN-WI-20261204-02-20261209T0502 | G4 | - | PASS (awaiting approval) | - | - | QA: PASS (attempt 2); DC: PASS (attempt 5) |
| 2026-12-09T12:55Z | RUN-WI-20261204-02-20261209T0502 | RV | 2 | FAIL | 1 | RV-fe-2.md | valid |
| 2026-12-09T12:55Z | RUN-WI-20261204-02-20261209T0502 | G3 | - | FAIL (loop 2 of 2) | - | - | RV[nextjs-reviewer-agent]: FAIL, loop 2 of 2, 1 open S1/S2; RV[ui-ux-designer-agent]: PASS (attempt 2); RV[engineering:code-review]: PASS (attempt 1); RV[playwright-qa-agent]: PASS (attempt 2) |
| 2026-12-09T13:10Z | RUN-WI-20261204-02-20261209T0502 | FE | 9 | FAIL | 0 | FE-9.md | INVALID: PASS without a Checks row exiting 0 for task T-FE-01, T-FE-02, T-FE-03, T-FE-04, T-FE-05, T-FE-07, T-FE-08, T-FE-09, T-FE-10, T-FE-12 (CR-027) |
| 2026-12-09T13:11Z | RUN-WI-20261204-02-20261209T0502 | DC | 6 | PASS | 0 | DC-6.md | valid |
| 2026-12-09T13:12Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-DC-6-1.md | valid |
| 2026-12-09T13:14Z | RUN-WI-20261204-02-20261209T0502 | RV | 3 | PASS | 0 | RV-fe-3.md | valid |
| 2026-12-09T13:14Z | RUN-WI-20261204-02-20261209T0502 | G3 | - | PASS | - | - | RV[nextjs-reviewer-agent]: PASS (attempt 3); RV[ui-ux-designer-agent]: PASS (attempt 2); RV[engineering:code-review]: PASS (attempt 1); RV[playwright-qa-agent]: PASS (attempt 2) |
| 2026-12-09T13:14Z | RUN-WI-20261204-02-20261209T0502 | FE | 9 | PASS | 0 | FE-9.md | valid |
| 2026-12-09T13:16Z | RUN-WI-20261204-02-20261209T0502 | OB | 1 | PASS | 0 | OB-FE-9-1.md | valid |
| 2026-12-09T13:16Z | RUN-WI-20261204-02-20261209T0502 | G2 | - | PASS | - | - | FE: PASS (attempt 9) |
| 2026-12-09T13:29Z | RUN-WI-20261204-02-20261209T0502 | QA | 3 | PASS | 0 | QA-3.md | valid |
| 2026-12-09T13:29Z | RUN-WI-20261204-02-20261209T0502 | G4 | - | PASS (awaiting approval) | - | - | QA: PASS (attempt 3); DC: PASS (attempt 6) |
| 2026-12-09T14:39Z | RUN-WI-20261204-02-20261209T0502 | Trunk read | - | - | - | review/human-read.md | Virgo |
| 2026-12-09T14:39Z | RUN-WI-20261204-02-20261209T0502 | G4 approval | - | PASS | - | - | approved by Virgo |
| 2026-12-09T14:45Z | RUN-WI-20261204-02-20261209T0502 | Ruling | - | - | - | - | Launch row L6 (art bytes) is judged by the harness's resource timing (bytes the browser actually fetches: 1.04 MB), not the size of dist/art on disk / why: DRV-04 is about what a guest downloads; dist/art also holds PNG fallbacks the arena never requests / cost if wrong: if a browser falls back to PNG, real download is higher |

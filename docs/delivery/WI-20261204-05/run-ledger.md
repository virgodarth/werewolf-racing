# Run ledger: WI-20261204-05

**Run:** RUN-WI-20261204-05-20261215T0950
**Work item:** WI-20261204-05
**Brief:** SB-WI-20261204-05-v3
**Not applicable lanes:** DB,WF,BE,MO
**Reviewers:** nextjs-reviewer-agent
**Contract:** ICD-SSA-DO v1.6
**Started:** 2026-12-15T09:50Z

| Time (UTC) | Run | Step | Attempt | Verdict | S1/S2 open | Artifacts | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-15T09:50Z | RUN-WI-20261204-05-20261215T0950 | G0 | 1 | PASS | 0 | SB-WI-20261204-05-v3 | intake accepted |
| 2026-12-15T09:50Z | RUN-WI-20261204-05-20261215T0950 | FE start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-15T09:50Z | RUN-WI-20261204-05-20261215T0950 | QA start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-15T09:55Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | QA gaps 1, 2, 3, 5, 10: test IDs, the audio.html levels global, cue-log action names, seeds, button labels and chunk names are the FE lane's; QA Part 2 adapts its draft specs to what FE ships / why: the Brief names behaviour and measures, not identifiers; FE owns src/ and e2e/ / cost if wrong: one spec edit pass in wave 3 |
| 2026-12-15T09:55Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | QA gaps 4, 6, 7, 8: ducking is proven offline in audio.html (AC-FE-06 a); AC-FE-09 compares the same visible text and test IDs muted vs on; TC-17 runs headed with the GPU on this Mac (the reference device); touchend is emulation only and Q10 stays manual / why: matches the ACs' own checks; reversible test choices inside the Brief / cost if wrong: a looser check, fixed in the spec |
| 2026-12-15T14:31Z | RUN-WI-20261204-05-20261215T0950 | FE | 1 | NEEDS-DECISION | 0 | FE-1.md | valid tokens=287000 ms=14012845 |
| 2026-12-15T14:31Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | FE-1 NEEDS-DECISION on AC-FE-19 c: FE adds <link rel="icon" href="data:,"> to index.html so Chrome stops requesting /favicon.ico (404 console error fails TC-Q33 on base c5d02c5 and head alike) / why: pre-existing base failure, not caused by audio; one reversible line; index.html is not a v3 trunk path and no AC, API or approval point changes / cost if wrong: a one-line revert if a real favicon is wanted later |
| 2026-12-15T14:32Z | RUN-WI-20261204-05-20261215T0950 | OB | 1 | PASS | 0 | OB-FE-1-1.md | valid tokens=40000 ms=120000 |
| 2026-12-15T15:46Z | RUN-WI-20261204-05-20261215T0950 | FE | 2 | BLOCKED(env) | 0 | FE-2.md | INVALID: finding F-01: severity 'S3-medium (closed)' not on the house scale tokens=321388 ms=21169414 |
| 2026-12-15T15:46Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | AC-FE-19 (c) is met only by a full pnpm e2e exit 0 on the lane head; a separate re-run of the 3 app-finish tests that stalled under load (~5) does not stand in. FE re-runs the full suite once more / why: The AC names the full suite; the stalls look environmental but a partial run cannot prove audio did not cause them / cost if wrong: About 55 min more wall-clock; if load persists the gate stays BLOCKED(env) until Virgo decides |
| 2026-12-15T16:42Z | RUN-WI-20261204-05-20261215T0950 | FE | 3 | PASS | 0 | FE-3.md | valid tokens=330000 ms=3400000 |
| 2026-12-15T16:42Z | RUN-WI-20261204-05-20261215T0950 | G1 | - | PASS | - | - | all lanes not applicable |
| 2026-12-15T17:17Z | RUN-WI-20261204-05-20261215T0950 | OB | 1 | PASS | 0 | OB-FE-3-1.md | valid tokens=88592 ms=42891 |
| 2026-12-15T17:17Z | RUN-WI-20261204-05-20261215T0950 | G2 | - | PASS | - | - | FE: PASS (attempt 3) |
| 2026-12-15T17:17Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | Review of the 1,623-line diff (SPLIT line) runs as two reviewers in one work item: RV-fe-a on the sound engine (synth, mixer, harness and their tests), RV-fe-b on the trunk wiring (audio/index, cues, shell, toggles, vite config, audio.html, index.html) with their unit and e2e tests / why: Virgo chose 'Two reviewers' over one shallow pass or splitting the work item (AskUserQuestion, 2026-12-16) / cost if wrong: Two reviewer spawns; findings across the seam between the halves may be missed, so RV-fe-b also reads the audio/index.ts imports |
| 2026-12-15T17:17Z | RUN-WI-20261204-05-20261215T0950 | DC start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-15T17:17Z | RUN-WI-20261204-05-20261215T0950 | RV-fe start | 1 | - | - | - | started model=opus effort=xhigh |
| 2026-12-15T18:35Z | RUN-WI-20261204-05-20261215T0950 | DC | 1 | PASS | 0 | DC-1.md | valid tokens=60000 ms=600000 |
| 2026-12-15T19:10Z | RUN-WI-20261204-05-20261215T0950 | OB | 1 | FAIL | 2 | OB-DC-1-1.md | valid tokens=50000 ms=300000 |
| 2026-12-15T19:19Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | OB-02: README keeps the heading 'Deploy to GitHub Pages'; the DC rename is reverted and launch-runbook.md is left alone / why: The runbook links to that heading, and the name was an accepted ruling in WI-03 (DC1-01) / cost if wrong: One doc_audit warning about the heading stays |
| 2026-12-15T20:55Z | RUN-WI-20261204-05-20261215T0950 | DC | 2 | NEEDS-DECISION | 3 | DC-2.md | valid tokens=30000 ms=300000 |
| 2026-12-15T21:11Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | F-03 reverses the OB-02 ruling: README keeps DC's heading 'Deploy the production build to GitHub Pages', and DC updates the pointer on line 3 of docs/delivery/launch-runbook.md to match / why: The old heading cannot pass AC-DC-01's doc_audit check, and changing the AC's command is a Brief change, not a ruling; the WI-03 heading name was a ruling, so it can be undone / cost if wrong: One extra line changed in the runbook; anyone linking to the old heading anchor from outside the repo gets the top of the README |
| 2026-12-15T21:21Z | RUN-WI-20261204-05-20261215T0950 | QA | 1 | BLOCKED(env) | 0 | QA-1.md | INVALID: finding QA-E1: severity 'S2' not on the house scale; finding QA-E2: severity 'S3 (suspected product/test)' not on the house scale tokens=152223 ms=13928804 |
| 2026-12-15T22:16Z | RUN-WI-20261204-05-20261215T0950 | DC | 3 | FAIL | 1 | DC-3.md | INVALID: PASS with 1 open S1/S2 finding(s) (CR-022) tokens=6000 ms=2700000 |
| 2026-12-15T22:16Z | RUN-WI-20261204-05-20261215T0950 | QA | 1 | BLOCKED(env) | 1 | QA-1.md | valid tokens=153220 ms=1224941 |
| 2026-12-15T22:22Z | RUN-WI-20261204-05-20261215T0950 | DC | 3 | FAIL | 3 | DC-3.md | INVALID: PASS with 3 open S1/S2 finding(s) (CR-022) tokens=2000 ms=60000 |
| 2026-12-15T22:42Z | RUN-WI-20261204-05-20261215T0950 | DC | 3 | PASS | 0 | DC-3.md | valid tokens=2000 ms=60000 |
| 2026-12-15T23:18Z | RUN-WI-20261204-05-20261215T0950 | OB | 1 | PASS | 0 | OB-DC-3-1.md | valid tokens=20000 ms=300000 |
| 2026-12-16T01:41Z | RUN-WI-20261204-05-20261215T0950 | RV | 1 | FAIL | 1 | RV-fe-1.md | valid tokens=456897 ms=59806345 |
| 2026-12-16T01:41Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | The G3 fix loop also takes the two S3 sound-engine findings RV1a-01 (lost crowd swell, a real bug) and RV1a-02 (missing overlapping-duck test); the S3/S4 nits RV1a-03 to RV1a-05 stay open as follow-ups. FE gates its fixes with typecheck, pnpm test and the audio e2e specs; the full e2e is QA's on the fixed head / why: RV1a-01 loses the final-stretch swell in reachable races and is a one-line fix; a second full e2e by FE would duplicate QA's run on an overloaded machine / cost if wrong: If the fix breaks a non-audio e2e, it surfaces in QA's rerun rather than FE's envelope |
| 2026-12-16T02:41Z | RUN-WI-20261204-05-20261215T0950 | FE | 4 | FAIL | 1 | FE-4.md | INVALID: PASS with 1 open S1/S2 finding(s) (CR-022) tokens=40000 ms=3000000 |
| 2026-12-16T02:41Z | RUN-WI-20261204-05-20261215T0950 | FE | 4 | PASS | 0 | FE-4.md | valid tokens=40000 ms=3600000 |
| 2026-12-16T02:42Z | RUN-WI-20261204-05-20261215T0950 | OB | 1 | PASS | 0 | OB-FE-4-1.md | valid tokens=15000 ms=120000 |
| 2026-12-16T02:42Z | RUN-WI-20261204-05-20261215T0950 | QA | 2 | FAIL | 0 | QA-2.md | INVALID: PASS with unmet AC: TC-Q01..Q04, Q06, Q08, Q09, Q10 (keydown), Q12, Q13, Q15..Q24, Q27, Q28, TC-Q05, Q10 touchend, Q14, Q26 (CR-022); PASS but README exit code 0 / 0 / 0 (CR-024) tokens=30000 ms=9000000 |
| 2026-12-16T02:42Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | QA's own extra cases TC-Q01 to TC-Q28 are not gate rows: the Brief's TC-01 to TC-10 and TC-17 are. TC-Q cases without a spec become a follow-up; the manual ones (TC-Q05, Q10 touchend, Q14, Q26 audible clipping on room speakers) go into launch.md as launch checks / why: They were designed in Part 1 beyond the Brief; the Brief's cases cover every AC, and the manual ones need a person and the event room / cost if wrong: Edge cases in TC-Q stay unproven until the follow-up or the launch checks run |
| 2026-12-16T02:43Z | RUN-WI-20261204-05-20261215T0950 | Ruling | - | - | - | - | NFR-26's bed range (−24 to −18 dBFS RMS) is read per bed, as AC-FE-06 (a) words it ('renders each cue'); the final-stretch layer of C5 plus the swollen crowd at −17.46 dBFS RMS is not a defect (RV1a-04 stays an S4 note) / why: The AC text renders and measures each cue; master peak ≤ −1 dBFS still bounds the layered mix / cost if wrong: If Virgo meant the combined layer, the final stretch is about 0.5 dB too loud: a one-constant change in mixer.ts |
| 2026-12-16T02:45Z | RUN-WI-20261204-05-20261215T0950 | RV | 2 | FAIL | 1 | RV-fe-2.md | valid tokens=104000 ms=342000 |
| 2026-12-16T02:51Z | RUN-WI-20261204-05-20261215T0950 | QA | 3 | PASS | 0 | QA-3.md | valid tokens=20000 ms=3600000 |
| 2026-12-16T02:56Z | RUN-WI-20261204-05-20261215T0950 | FE | 5 | PASS | 0 | FE-5.md | valid tokens=30000 ms=2400000 |
| 2026-12-16T02:57Z | RUN-WI-20261204-05-20261215T0950 | OB | 1 | PASS | 0 | OB-FE-5-1.md | valid tokens=10000 ms=60000 |
| 2026-12-16T02:57Z | RUN-WI-20261204-05-20261215T0950 | G2 | - | PASS | - | - | FE: PASS (attempt 5) |
| 2026-12-16T02:59Z | RUN-WI-20261204-05-20261215T0950 | RV | 3 | FAIL | 0 | RV-fe-3.md | INVALID: PASS with unmet AC: AC-FE-08, AC-FE-18, AC-FE-19 (CR-022) tokens=60000 ms=600000 |
| 2026-12-16T02:59Z | RUN-WI-20261204-05-20261215T0950 | RV | 3 | PASS | 0 | RV-fe-3.md | valid tokens=60000 ms=600000 |
| 2026-12-16T02:59Z | RUN-WI-20261204-05-20261215T0950 | G3 | - | PASS | - | - | RV[nextjs-reviewer-agent]: PASS (attempt 3) |
| 2026-12-16T03:06Z | RUN-WI-20261204-05-20261215T0950 | QA | 4 | PASS | 0 | QA-4.md | valid tokens=20000 ms=2400000 |
| 2026-12-16T03:06Z | RUN-WI-20261204-05-20261215T0950 | DC | 4 | PASS | 0 | DC-4.md | valid tokens=10000 ms=300000 |
| 2026-12-16T03:06Z | RUN-WI-20261204-05-20261215T0950 | OB | 1 | PASS | 0 | OB-DC-4-1.md | valid tokens=10000 ms=120000 |
| 2026-12-16T03:08Z | RUN-WI-20261204-05-20261215T0950 | QA | 5 | PASS | 0 | QA-5.md | valid tokens=10000 ms=600000 |
| 2026-12-16T03:08Z | RUN-WI-20261204-05-20261215T0950 | DC | 4 | PASS | 0 | DC-4.md | valid tokens=5000 ms=60000 |
| 2026-12-16T03:08Z | RUN-WI-20261204-05-20261215T0950 | G4 | - | PASS (awaiting approval) | - | - | QA: PASS (attempt 5); DC: PASS (attempt 4) |
| 2026-12-16T04:46Z | RUN-WI-20261204-05-20261215T0950 | Trunk read | - | - | - | review/human-read.md | Virgo |
| 2026-12-16T04:46Z | RUN-WI-20261204-05-20261215T0950 | G4 approval | - | PASS | - | - | approved by Virgo (relayed verbatim by session MaSoi Racing: "Merge, I read them") |

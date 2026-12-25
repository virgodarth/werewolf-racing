**Observer report: requirements-delta.md — FAIL**

Round 2 (same observer): round 1 confirmed fixed except M-03 (partly) and M-05 (NFR-89 missed). New: M-06 (Major, greeting chips must also yield to runner figures, FR-193 and NFR-96), M-07 (Major, NFR-89 said passes at 54 s), m-05 to m-07 (Minor). The writer applied all five after the hand-back: runner figures added to FR-193 and NFR-96; NFR-89 now 6 and 30 s; RK-72 names the 30 s case; NFR-96 in §10; §1 says "titles and buttons". No round 3 was run, so the verdict stays FAIL until the OB lane re-checks.

## Round 1

Round 1 (independent Sonnet observer, Gate 2, type package): 3 Critical, 5 Major, 4 Minor. The writer applied a fix for every finding (table below). A round-2 re-check was started but had not returned when the writer handed back, so the fixes are not independently confirmed. The verdict stays FAIL until a re-check passes; the orchestrator's OB lane should re-observe.

| ID | Severity | Location | Problem | Fix applied |
|---|---|---|---|---|
| C-01 | Critical | FR-204, §1 Goal | 8 gate parts did not map to switches (one `screens` switch for 3 parts) | §2 "Part" lists 8 parts with one switch each; FR-204 uses them |
| C-02 | Critical | §3 screens row | Claimed no screen reads the theme; setup's picker and podium strips do | Row rewritten with `setup.ts:104-116`, podium `spriteUrl` |
| C-03 | Critical | §1 Goal and Cost | 1.5 to 2 days of build against one day left, not stated | §1 says it does not fit, gives build order, names screen décor as expected to ship off; Q-134 updated |
| M-01 | Major | §1 Also accepted, A-575 | Wording limit to three screens hidden | §1 now says "décor and wording", names the buttons kept Normal |
| M-02 | Major | Q-132 | Field labels not addressed | Q-132 says titles and buttons only; field labels and help keep their words |
| M-03 | Major | FR-193, FR-194, FR-196 | HTML greeting chips could cover runners or tags | FR-193 adds the hide-on-overlap rule; new NFR-96 tests it |
| M-04 | Major | NFR-87 | Screen hash capture unstable (podium motion) | Capture conditions stated: reduced motion, 60 s clock, fonts loaded, pose settled |
| M-05 | Major | FR-189, A-569 | 1 pass on 30 s; cut-off last passes | 12 s interval on 30 s; no pass starts unless it ends by the clock; counts stated; Gherkin fixed |
| m-01 | Minor | A-568 | Tooling note | Replaced with the "ửods" = "words" reading |
| m-02 | Minor | §1 Goal | "gates" vs one gate | "gate" |
| m-03 | Minor | §6, §10 | Requirements with no story or trace row | "Across all stories" line; two trace rows added |
| m-04 | Minor | Kept unchanged | NFR-83 listed unchanged though NFR-90 replaces it | NFR-83 named as replaced for this item |

## Round 3 fixes (report: requirements-delta.observer.r3.md)

| ID | Fix applied |
|---|---|
| M-01 | §1, FR-201 and Q-132 now name exactly 5 keys: `setup_title`, `deal`, `podium`, `race_again`, `new_race`; `final` (results title and podium button) keeps its words |
| M-02 | FR-193: greeting chips sit at the arch board height in the sky band, clear of the runner band; NFR-96 (b): each chip visible in ≥ 90% of sampled frames its board is fully on screen; scenario gains that line |
| m-01 | A-569 states the 30 s and 300 s cases as departures for Virgo |
| m-02 | Placement limit (behind the fence or foreground, not on rows, no signal yellow) moved into FR-195 |
| m-03 | Build order names greeting with its screen lines |
| m-04 | RK-70 lists L1, L2, L6, L8 to L10 |
| m-05 | §1 quotes "christmas ửods" and points to A-568 |
| m-06 | CSS base file named: `docs/delivery/WI-20261223-01/merge-base-css-<sha>.json` |
| m-07 | §2 points to the documents defining AG-, UC-, option B, MV-07, AC-FE-05 d, CR-02, QA-03 |
| m-08 | NG-68 dropped (repeated NG-57); §11 kept, as the P2 check reads it |

## Round 4 fixes (report: requirements-delta.observer.r4.md)

| ID | Fix applied |
|---|---|
| C-01 | Chosen: scope the floor. NFR-96 (b) counts only frames in which the chip's board is fully on screen and its box is clear of every HTML panel (ranked list x 1053 to 1269 from y 56, `arena.css:415-422`). (a) keeps the hide rule, so (a) and (b) no longer conflict. The expected visible share of about 80% of on-screen time is stated, from the list's 17% of the stage width. The scenario now says the chip hides under the ranked list |
| m-01 | FR-193's row rule now covers only the track banners. FR-194 puts the finish greeting on its own line below the FINISH chip, not overlapping it, under the same hide rule |
| m-02 | §2 now names the WI-20261211-01 Brief for AC-FE-05 d |

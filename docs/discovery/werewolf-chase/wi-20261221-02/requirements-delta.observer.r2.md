**Observer report: requirements-delta.md (WI-20261221-02), Gate 2, round 2** · 2 findings: 0 Critical, 0 Major, 2 Minor · Verdict: ship

Round 1 findings: all 13 closed (table below). G-09 was checked against the package and later deltas: no goal of that id exists elsewhere (the other "-09" hits are NG-09 and AG-09), and AG-09 is correctly used as the content maintainer.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-14 | Minor | §4 FR-160 vs FR-169 | F3 | Round 1's text said a role is "listed as held if none passes". The rewrite drops that. If every take of the second pass is also dropped, no requirement says what happens (FR-169 covers only a gate rejection) | Add: IF the second pass is all dropped, THEN the role is listed as missing for Virgo's ruling |
| m-15 | Minor | §11 intro line vs bullets "D17" and "D18"; §7 numbering | R3 | §11 names D17 and D18 as changed in the intro and again as bullets. A-530 was removed, leaving A-529 then A-531 | Keep D17 and D18 in one place; renumber or leave a note for A-530 |

Round 1 status:

| Round 1 ID | Status | Evidence |
|---|---|---|
| M-01 | Closed | §2 defines Pass; FR-160, FR-169, NFR-70 and Q-118 share one budget of 2 passes, 6 takes; Gherkin covers the second pass |
| M-02 | Closed | FR-166 keeps only the approved take's raw PNG; A-529, A-531 and NFR-72 (0.78 GB + 0.6 GB, under 3 GB) agree |
| M-03 | Closed | G-09 defined in §1 with a measure and target; Goal column and §10 use it |
| M-04 | Closed | FR-157 states the rule, Q-124 asks Virgo, Q-124 appears in §1 and §8 |
| M-05 | Closed | §11 cut to one short line per item, glossary now in §2. Lines kept because the P2 script requires them (not verified by me; accepted on the coordinator's word) |
| m-06 | Closed | NFR-74 and Q-121: a garbled label means not approved; the code-label switch is gone |
| m-07 | Closed | Q-120, Q-122, Q-123 now ask what the FRs leave open |
| m-08 | Closed | §3 row 2 and Q-117 label working tree 10 MB versus WI-04's 7.2 MB git estimate |
| m-09 | Closed | 2026-12-22 is in the §1 pilot target and NFR-71 |
| m-10 | Closed | §1 "9 gates (the pilot gate and 8 batch gates)"; Q-119 "8 batch reviews after the pilot gate" |
| m-11 | Closed | "Reference sheet" and `concept_en` defined in §2 |
| m-12 | Closed | Header states it once; A-530 removed |
| m-13 | Closed | FR-165 whole words; "Unofficial" is not a match; Gherkin scenario added |

**Fix first:** m-14.
**Open for the owner:** Virgo answers Q-116 to Q-124; none blocks the gate.

**Observer report: solution-brief.md — PASS**

**Document:** SB-WI-20261221-02-v1 (type `brief-fast`), Gate 2, two rounds by independent observer subagents (Sonnet), prompts from `observer_brief.py`. After the last edit, `check_artifacts.py` reports 0 errors and 0 warnings, and prose is 775 of 800 words.

## Round 1: 0 Critical, 5 Major, 7 Minor

| ID | Severity | Location | Problem | Resolution |
|---|---|---|---|---|
| M-01 | Major | whole Brief | Prose at 950 of 800 words; repeated content and stub sections | fixed: header and §2 trimmed, n/a rows and §8 collapsed, FAQ Q-07 and Q-08 now point back to the source; round 2 counted 774 |
| M-02 | Major | AC-FE-02 (a), A-534, Q-05 | No size check before the gate, so an approved take could fail the byte cap | fixed: `--fit` added as AC-FE-02 (g) and to the take procedure |
| M-03 | Major | AC-FE-04, T-FE-04 | The grep with escaped pipes could not count the 4 rows | fixed: the command now uses `grep -c -e '^. V001 ' …` with no pipes |
| M-04 | Major | §0 OPT-2 | OPT-2 was credited to the wrong driver, and the options had different cost criteria | fixed: OPT-2 now cites DRV-01, and both options give a line count |
| M-05 | Major | §11 | FR-168 and NFR-72 were traced to `--guard`; nothing measured the 3 GB cap | fixed: the 3 GB cap is in `--preflight` (AC-FE-02 (e)), and the trace row is corrected |
| m-06 | Minor | §0 Decision | "9 gates" left out round R | fixed |
| m-07 | Minor | §10 | The free-space figure had no source | fixed: 20 GiB by `df -h` on 2026-12-21 |
| m-08 | Minor | §10 | No RK-58 row; the reversibility row was not qualified | fixed |
| m-09 | Minor | Q-01 vs AC-FE-02 (a) | The deletion scope differed | fixed |
| m-10 | Minor | AC-FE-02 | Membership of `pilot` and `R` was undefined | fixed: AC-FE-02 (h) |
| m-11 | Minor | CH-06 | QA promised a dist comparison that no AC carries | fixed: the promise is removed (A-533) |
| m-12 | Minor | §3 figure, TC-01 | The figure title was a label; TC-01 left out the title and the skin rule | fixed |

## Round 2: 0 Critical, 1 Major, 6 Minor (all round-1 Majors confirmed fixed)

| ID | Severity | Location | Problem | Resolution |
|---|---|---|---|---|
| C-01 | Major | AC-FE-02 (h) vs AC-FE-05 (a); §6 | Re-take membership was defined two ways, and the field for a second rejection was not named | fixed: one rule in AC-FE-02 (h). A first rejection goes in `rejected`; a second rejection, or a second pass with every take dropped, goes in `missing`. AC-FE-05 (a) and the DBML notes now refer to that rule |
| C-02 | Minor | FAQ Q-09 | Described a case that cannot happen | fixed: Q-09 now covers a re-take role that is rejected again |
| C-03 | Minor | §9, §11 | No test case for `--fit`, `--ledger`, membership or the 3 GB cap | fixed: AC-FE-02 states that each clause (a) to (h) is a self-test case, proven by T-FE-02 |
| C-04 | Minor | CH-01, §12 | The m-14 and m-15 labels were undefined | fixed: they now cite the observer file |
| C-05 | Minor | AC-FE-04, T-FE-04, T-FE-05 | The row shape was not stated, and the task commands differed from the AC checks | fixed: the row shape is stated, and each task says its command is part of the AC's check |
| C-06 | Minor | §0 Revisit trigger | The "quarter of a batch" threshold had no source | fixed: replaced by Virgo's own judgement at a gate |
| C-07 | Minor | AC-FE-02 (a) | The order of reading and deleting the chosen take was not stated | fixed: provenance is written first, and the chosen folder is deleted last |

**Open Critical or Major:** none.

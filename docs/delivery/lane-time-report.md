# Lane time report: all build runs

Generated 2026-12-23 from each `docs/delivery/WI-*/run-ledger.md`.

## How to read it

- **Minutes** run from the lane's first start row to its last valid PASS. They are clock time, including waiting: for other lanes, for the merge gate, for Virgo, and for fix loops. They are **not** agent working time. The ledgers hold no per-lane working time or token counts, because `record` was run without `--ms` and `--tokens`.
- Lanes run side by side, so their minutes add up to more than the work item's clock time.
- **Results** counts every result row the ledger recorded for the lane. A **format refusal** is an envelope the script rejected for its format (marked INVALID), not a defect. A **real FAIL** is a valid envelope with a failing verdict.
- The QA lane is one span, from writing test cases in wave 1 to the end of the test run. The ledger has no row for when the test cases were finished, so writing, waiting and running can't be told apart.
- Observer rows are the independent document checks on FE's and DC's reports.

## Across all runs

| Lane | Runs | Median min | Shortest | Longest | Total h | Results | Format refusals | Real FAILs |
|---|---|---|---|---|---|---|---|---|
| FE | 13 | 651 | 75 | 6648 | 268.2 | 113 | 37 | 1 |
| QA | 13 | 736 | 79 | 6671 | 283.8 | 46 | 16 | 4 |
| DC | 13 | 161 | 2 | 5374 | 129.9 | 58 | 16 | 0 |
| RV-fe | 12 | 76 | 10 | 5371 | 112.9 | 33 | 9 | 9 |
| RV-cr | 5 | 3 | 1 | 4 | 0.2 | 10 | 4 | 1 |
| RV-ux | 4 | 182 | 94 | 5307 | 96.1 | 16 | 9 | 3 |
| RV-qa | 3 | 129 | 92 | 5295 | 91.9 | 12 | 6 | 3 |
| Observer of FE | 11 | 361 | 0 | 6610 | 187.8 | 61 | 1 | 21 |
| Observer of DC | 13 | 82 | 0 | 5368 | 116.1 | 37 | 2 | 4 |

Lane names: FE builds the code and art, QA tests, DC writes the documents. RV-fe is the frontend code reviewer, RV-cr the general code reviewer, RV-ux the design reviewer and RV-qa the reviewer of the test code.

## Notes

- **WI-20261210-01** spans 5 days (12-10 to 12-15) because of waits between sessions, so its lanes are the outliers.
- **WI-20261204-04:** RV-fe was started but no result was ever recorded.
- **WI-20261222-01:** the one FE-art row is a partial envelope the script refused, covered by a ruling. FE's combined envelope carries its rows.
- **WI-20261223-01** (Christmas extras) is building: FE and QA started at 12-23 11:43, with no results yet.
- Format refusals are 37 of FE's 113 results. Real FAILs are mostly reviewer and observer findings: the reviewers' 16 FAIL verdicts and the FE observer's 21.

## Per work item

### WI-20261204-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-08 02:31 | 12-08 03:46 | 75 | 3 | 1 | 0 | PASS |
| QA | 12-08 02:31 | 12-08 03:50 | 79 | 4 | 0 | 1 | PASS |
| DC | 12-08 02:59 | 12-08 03:49 | 50 | 6 | 1 | 0 | PASS |
| RV-fe | 12-08 02:59 | 12-08 03:49 | 50 | 2 | 0 | 0 | PASS |
| OB:OB-DC | 12-08 03:02 | 12-08 03:50 | 48 | 3 | 0 | 0 | PASS |
| OB:OB-FE | 12-08 03:49 | 12-08 03:49 | 0 | 1 | 0 | 0 | PASS |

### WI-20261204-02
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-09 06:36 | 12-09 13:14 | 398 | 14 | 5 | 0 | PASS |
| QA | 12-09 06:36 | 12-09 13:29 | 413 | 4 | 1 | 1 | PASS |
| OB:OB-FE | 12-09 07:15 | 12-09 13:16 | 361 | 8 | 0 | 3 | PASS |
| DC | 12-09 10:34 | 12-09 13:11 | 157 | 7 | 1 | 0 | PASS |
| RV-fe | 12-09 10:34 | 12-09 13:14 | 160 | 3 | 0 | 2 | PASS |
| RV-ux | 12-09 10:34 | 12-09 12:44 | 130 | 5 | 3 | 1 | PASS |
| RV-cr | 12-09 10:34 | 12-09 10:37 | 3 | 2 | 1 | 0 | PASS |
| RV-qa | 12-09 10:34 | 12-09 12:43 | 129 | 4 | 2 | 1 | PASS |
| OB:OB-DC | 12-09 10:37 | 12-09 13:12 | 155 | 6 | 0 | 1 | PASS |

### WI-20261204-03
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-09 16:14 | 12-10 02:46 | 632 | 7 | 5 | 0 | PASS |
| QA | 12-09 16:14 | 12-10 02:15 | 601 | 4 | 2 | 0 | PASS |
| DC | 12-10 00:13 | 12-10 02:14 | 121 | 6 | 3 | 0 | PASS |
| RV-fe | 12-10 00:13 | 12-10 01:45 | 92 | 3 | 2 | 0 | PASS |
| RV-ux | 12-10 00:13 | 12-10 01:47 | 94 | 4 | 3 | 0 | PASS |
| RV-qa | 12-10 00:13 | 12-10 01:45 | 92 | 3 | 1 | 1 | PASS |
| OB:OB-DC | 12-10 00:53 | 12-10 02:15 | 82 | 3 | 0 | 0 | PASS |

### WI-20261204-04
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-08 07:57 | 12-09 02:54 | 1137 | 12 | 2 | 0 | PASS |
| QA | 12-08 07:57 | 12-09 03:39 | 1182 | 2 | 1 | 0 | PASS |
| OB:OB-FE | 12-08 08:13 | 12-09 02:33 | 1100 | 10 | 0 | 5 | PASS |
| DC | 12-09 02:54 | 12-09 03:37 | 43 | 2 | 0 | 0 | PASS |
| RV-fe | 12-09 02:54 | - | - | 0 | 0 | 0 | no result |
| RV-cr | 12-09 03:14 | 12-09 03:15 | 1 | 3 | 1 | 1 | PASS |
| OB:OB-DC | 12-09 03:15 | 12-09 03:38 | 23 | 2 | 0 | 0 | PASS |

### WI-20261204-05
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-15 09:50 | 12-16 02:56 | 1026 | 6 | 2 | 0 | PASS |
| QA | 12-15 09:50 | 12-16 03:08 | 1038 | 6 | 2 | 0 | PASS |
| OB:OB-FE | 12-15 14:32 | 12-16 02:57 | 745 | 4 | 0 | 0 | PASS |
| DC | 12-15 17:17 | 12-16 03:08 | 591 | 7 | 2 | 0 | PASS |
| RV-fe | 12-15 17:17 | 12-16 02:59 | 582 | 4 | 1 | 2 | PASS |
| OB:OB-DC | 12-15 19:10 | 12-16 03:06 | 476 | 3 | 0 | 1 | PASS |

### WI-20261210-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-10 16:14 | 12-15 07:02 | 6648 | 15 | 4 | 1 | PASS |
| QA | 12-10 16:14 | 12-15 07:25 | 6671 | 4 | 2 | 0 | PASS |
| OB:OB-FE | 12-10 16:52 | 12-15 07:02 | 6610 | 9 | 0 | 2 | PASS |
| DC | 12-11 13:33 | 12-15 07:07 | 5374 | 7 | 3 | 0 | PASS |
| RV-fe | 12-11 13:33 | 12-15 07:04 | 5371 | 3 | 0 | 2 | PASS |
| RV-ux | 12-11 13:33 | 12-15 06:00 | 5307 | 3 | 1 | 1 | PASS |
| RV-qa | 12-11 13:33 | 12-15 05:48 | 5295 | 5 | 3 | 1 | PASS |
| OB:OB-DC | 12-11 13:39 | 12-15 07:07 | 5368 | 4 | 0 | 1 | PASS |

### WI-20261211-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-16 10:51 | 12-18 06:25 | 2614 | 14 | 6 | 0 | PASS |
| QA | 12-16 10:51 | 12-18 08:01 | 2710 | 3 | 1 | 1 | PASS |
| OB:OB-FE | 12-17 06:37 | 12-18 06:26 | 1429 | 7 | 0 | 2 | PASS |
| DC | 12-18 01:57 | 12-18 08:02 | 365 | 8 | 4 | 0 | PASS |
| OB:OB-DC | 12-18 02:04 | 12-18 08:04 | 360 | 5 | 1 | 0 | PASS |
| RV-ux | 12-18 02:06 | 12-18 06:01 | 235 | 4 | 2 | 1 | PASS |
| RV-fe | 12-18 02:26 | 12-18 06:08 | 222 | 2 | 0 | 1 | PASS |

### WI-20261216-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-16 11:22 | 12-17 03:00 | 938 | 8 | 4 | 0 | PASS |
| QA | 12-16 11:22 | 12-17 04:22 | 1020 | 4 | 2 | 0 | PASS |
| OB:OB-FE | 12-16 15:46 | 12-16 18:07 | 141 | 2 | 0 | 0 | PASS |
| DC | 12-17 00:44 | 12-17 04:21 | 217 | 2 | 0 | 0 | PASS |
| RV-fe | 12-17 00:44 | 12-17 03:02 | 138 | 6 | 2 | 2 | PASS |
| OB:OB-DC | 12-17 00:47 | 12-17 04:22 | 215 | 2 | 0 | 0 | PASS |

### WI-20261218-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-18 12:10 | 12-18 19:28 | 438 | 4 | 0 | 0 | PASS |
| QA | 12-18 12:10 | 12-18 21:48 | 578 | 4 | 1 | 0 | PASS |
| OB:OB-FE | 12-18 16:17 | 12-18 19:29 | 192 | 4 | 0 | 2 | PASS |
| DC | 12-18 19:06 | 12-18 21:47 | 161 | 2 | 0 | 0 | PASS |
| RV-fe | 12-18 19:06 | 12-18 19:18 | 12 | 2 | 1 | 0 | PASS |
| OB:OB-DC | 12-18 19:08 | 12-18 21:47 | 159 | 2 | 0 | 0 | PASS |

### WI-20261220-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-20 15:05 | 12-21 01:56 | 651 | 4 | 2 | 0 | PASS |
| QA | 12-20 15:05 | 12-21 04:06 | 781 | 2 | 1 | 0 | PASS |
| DC | 12-21 01:00 | 12-21 04:06 | 186 | 3 | 1 | 0 | PASS |
| RV-fe | 12-21 01:00 | 12-21 02:01 | 61 | 2 | 1 | 0 | PASS |
| RV-cr | 12-21 01:00 | 12-21 01:02 | 2 | 2 | 1 | 0 | PASS |
| OB:OB-DC | 12-21 01:05 | 12-21 01:05 | 0 | 1 | 0 | 0 | PASS |

### WI-20261221-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-21 05:04 | 12-21 07:45 | 161 | 6 | 2 | 0 | PASS |
| QA | 12-21 05:04 | 12-21 14:34 | 570 | 4 | 1 | 0 | PASS |
| DC | 12-21 07:07 | 12-21 14:33 | 446 | 4 | 1 | 0 | PASS |
| RV-fe | 12-21 07:07 | 12-21 07:47 | 40 | 2 | 0 | 0 | PASS |
| RV-cr | 12-21 07:07 | 12-21 07:11 | 4 | 1 | 0 | 0 | PASS |
| OB:OB-FE | 12-21 07:09 | 12-21 07:46 | 37 | 4 | 0 | 2 | PASS |
| OB:OB-DC | 12-21 07:10 | 12-21 07:11 | 1 | 2 | 0 | 1 | PASS |

### WI-20261221-02
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-22 00:57 | 12-22 11:42 | 645 | 15 | 1 | 0 | PASS |
| QA | 12-22 00:57 | 12-22 11:47 | 650 | 3 | 1 | 1 | PASS |
| OB:OB-FE | 12-22 01:58 | 12-22 11:44 | 586 | 10 | 1 | 4 | PASS |
| RV-fe | 12-22 11:08 | 12-22 11:45 | 37 | 2 | 1 | 0 | PASS |
| DC | 12-22 11:41 | 12-22 11:43 | 2 | 1 | 0 | 0 | PASS |
| OB:OB-DC | 12-22 11:44 | 12-22 11:44 | 0 | 1 | 0 | 0 | PASS |

### WI-20261222-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-22 16:40 | 12-23 04:47 | 727 | 5 | 3 | 0 | PASS |
| QA | 12-22 16:40 | 12-23 04:56 | 736 | 2 | 1 | 0 | PASS |
| FE-art | 12-22 16:52 | 12-22 16:52 | 0 | 1 | 1 | 0 | FAIL |
| DC | 12-23 03:36 | 12-23 04:56 | 80 | 3 | 0 | 0 | PASS |
| RV-fe | 12-23 03:36 | 12-23 03:46 | 10 | 2 | 1 | 0 | PASS |
| RV-cr | 12-23 03:36 | 12-23 03:40 | 4 | 2 | 1 | 0 | PASS |
| OB:OB-FE | 12-23 03:38 | 12-23 04:48 | 70 | 2 | 0 | 1 | PASS |
| OB:OB-DC | 12-23 03:40 | 12-23 04:57 | 77 | 3 | 1 | 0 | PASS |

### WI-20261223-01
| Lane | Started | Finished | Minutes | Results | Format refusals | Real FAILs | Final |
|---|---|---|---|---|---|---|---|
| FE | 12-23 11:43 | - | - | 0 | 0 | 0 | no result |
| QA | 12-23 11:43 | - | - | 0 | 0 | 0 | no result |

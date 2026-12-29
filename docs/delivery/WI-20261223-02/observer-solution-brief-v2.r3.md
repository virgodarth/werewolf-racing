**Observer report: SB-WI-20261223-02-v2 (`solution-brief-v2.md`), Gate 2** · 14 findings: 0 Critical, 4 Major, 10 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | § 12 items 1 and 3 | F3, F5 | "Accept SB-WI-20261223-02-v2 and ADR-015. (non-blocking)", while § 5 Schedule starts work "after G0 v2" and § 1 lists it as a G0 decision. Q-190 is marked "(irreversible)" and "(non-blocking)" with no answer-by point, and § 10's irreversible-step table omits it | Mark acceptance as blocking the build. Give Q-190 a deadline (before G4a) and add it to the irreversible table |
| M-02 | Major | § 1 Base; AC-FE-01, AC-FE-17; § 10 Risks | F5 | Only the version 13 order is stated. WI-20261223-03 (version 15) is in build (`feat/WI-20261223-03-fe`), and its wave 2 changes options, strings, setup, app helpers and arena. No merge order or conflict risk is given. If it merges before M1, the race UI hashes and `budget-base.md` pinned to version 13 are stale, and NFR-105 says "above the previous merge's recorded figures". A-795 and AC-FE-42 also lean on ADR-014 | State the order of version 15 against M1 and M2, which merge gives the JS, CSS and hash bases in each case, and add the risk row |
| M-03 | Major | § 5 Schedule, row "26 to 28 Dec"; T-FE-37 | R1 | "sprite gate 2 (kits and outfits drawn)" and "sheet gate 2" share one window, listed in that order. Outfits can be drawn only from approved sheets, so apart from the 4 pilots, M1 outfits depend on sheet gate 2 closing before 28 Dec. No date says so | Date sheet gate 2 ahead of sprite gate 2, or say M1 carries only the pilot outfits plus what that order allows |
| M-04 | Major | AC-FE-38, AC-FE-43, AC-FE-51; § 11 | D2 | NFR-135 requires each animation to keep to its §4a line for bytes, sprites and frame cost. Sprites and cost have checks. Per-part bytes (crowd ≤ 300,000 B and the rest) have none: `check_layers.py` checks only totals. NFR-135 traces only to AC-FE-11, 19, 51 | Add the per-part byte limits to AC-FE-38, or say who checks them at which gate |
| m-01 | Minor | § 5 Review size, part 1c | R4 | It puts `ciede2000.ts` among the kept parts of bad62a6 and 3b195dc. git shows 8236ab9 added it, and that commit is in part 1a | Move it to 1a |
| m-02 | Minor | AC-FE-31 | R4 | "ledger rows since 352 ≤ 368". The ledger writes two rows per call (reserved, done), and `check_sheets.py --ledger-span` counts reservations | Say "calls (reservations)" |
| m-03 | Minor | AC-FE-36 | D2 | "four strips ≤ 15,000 B" drops NFR-103's "unless that gate raises it" | Restore the clause |
| m-04 | Minor | § 12, A-801 | R4 | The single forge images omit sparkles. A-745, the source A-801 cites, includes them, and the design spec's sheet table lists a sparkle | Add sparkle, or say it is code-drawn and why |
| m-05 | Minor | § 11, row "FR-264 to FR-266"; AC-FE-38, AC-FE-12, AC-FE-20 | D2 | FR-266's letter-by-letter check of painted text is traced to AC-FE-38 and 39, and neither statement mentions it. It appears only in § 10 | Name the check in AC-FE-12 or AC-FE-20 |
| m-06 | Minor | A-798, A-799; FAQ Q-01 | F5 | The kept art branch holds revision 1's kit parts (`hd-sparkler`, `hd-firecrackers`, `hw-tophat`, `hw-papercrown`, `pt-carp` and others in `art/themes/newyear/kit/`). Neither the kept list nor the deletion list says what happens to them | Say they are removed or kept |
| m-07 | Minor | Tasks T-FE-48 and T-FE-38 | R3 | Both place layers, sheets and `bg/index.json` into `$NY` after the gate | Give placement to one task |
| m-08 | Minor | § 3, OPT-0 | R4 | Brief: defer means "no New Year theme this season (revision 1's night cannot ship)". ADR-015: defer means "ship revision 1's code-drawn night" | Align ADR-015's wording |
| m-09 | Minor | AC-FE-01 to AC-FE-51, § 6, § 10, § 12, FAQ Q-09 | R2 | FE-art-3-01, m-03, G-06, R-015, R-016, R-021, A-544, A-708, L10 (used before § 10 defines it) are not defined or linked. "as v1" (§ 6, Q-09) points to the superseded Brief | Link or gloss them once, and state the "as v1" content |
| m-10 | Minor | § 1 Decisions for Virgo; § 12 item 2 | F5 | "chiefly A-790, A-798, A-805" leaves out A-807 (mounted riders sit, new seated clips), a visible art change Virgo has not seen | Add A-807 to the named ones |

**Fix first:** M-02. A second item in build shares the files, the budget base and the hash records, and the Brief does not say which merges first.

**Open for the owner:**
- Virgo: FR-283 cut steps 1 to 3 (sparkles, branches, awnings) already ship off at M1, so only steps 4 and 5 can be cut without asking. Is that still enough for 30 Dec?
- Virgo: if version 13 slips, background gate 1's pack (T-FE-14 waits for it) slips too. Cut M1's scope, or move the date?

Checked against the repository: branch heads, the listed commits, the ledger start line (352), the decision matrix totals, and that the draft matches `solution-brief-v2.md`. No proving command was run.

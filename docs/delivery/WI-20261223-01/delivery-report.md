# Delivery report: WI-20261223-01, Christmas full suite

**State: merged into local `main`, not launched.** The merge commit is 4ed2742 (`--no-ff` of the integration branch at 04c323e). 0bb89f6 holds the work item's records. Nothing is pushed or deployed.
**Asked:** complete the Christmas theme with a sleigh and reindeer, a Christmas Eve sky, greetings, track-side props, and décor and words on setup, podium and results.
**Passed:** 24/24 ACs, 35/35 QA cases, G3 and G4. Both code reviewers and the design reviewer passed with no S1 or S2 open.
**Parts shipped off:** none. All 8 switches are on, as Virgo approved at both suite gates.
**Still Virgo's:** close the 9 checks in `launch.md`, which renumbers the Brief's L1 to L5 as its L3 to L7. They include deploying, one 60 s race per theme on the event machine, and reading the 8 trunk files, merged unread by his G4 answer.

## Measured against the Brief

The code was last changed at 4d7d334. Every later commit changes only reports, `README.md` or ADR-012.

| Target | Measured | Commit |
|---|---|---|
| JS gzipped ≤ 473,936 + 10,240 B | 478,498 B (+4,562) | 4d7d334 |
| CSS gzipped ≤ base + 4,096 B | 8,360 B (+92) | 4d7d334 |
| No new image, no `data:image/` | none | 4d7d334 |
| 200 runners, all parts on: median ≥ 55 fps, 1% low ≥ 45 fps | 120.5 fps (display cap), 1% low 96 to 97 fps, on this Mac | 4d7d334 |
| Normal pixel-identical: 7 arena and 8 screen hashes equal 8f6256a | theme-landscape and theme-screens `normal` pass | 4c2f8f9 full run |
| 0 chips over any obstacle, each chip ≥ 90% of clear samples | 0 overlaps, 100% in 9 of 9 seed and chip rows | 88e18a3, re-passed in the 4c2f8f9 run |
| Engine untouched, winner unaffected | `src/engine` diff empty; fairness tests pass | 4d7d334, 4c2f8f9 |
| Full command (AC-FE-23) | exit 0: 665 unit tests; e2e 273 passed, 1 skipped (PERF) | 4c2f8f9 |

On merged main 0bb89f6, typecheck, the 665 unit tests and the build exit 0. The e2e suite was not re-run there.

## Where the evidence is

- **FE ACs:** `FE-1.a7.md` covers the 23 FE ACs.
- **AC-DC-01:** `DC-7.md` covers it; its full command exits 0 at 04c323e.
- **QA cases:** `qa/tc-report/testcase-report.md`. There is no `.xlsx` workbook.
- **Reviews:** the code review was split in two by Virgo's choice: `RV-fe-3` (arena) and `RV-cr-3` (screens), both PASS on the third round. The design review, `RV-ux-1`, passed on the first.

## Open findings, all to the backlog

| ID | Sev | Finding |
|---|---|---|
| RV-ux F-01 | S3 | With 200 runners the lead banner covers the banner greetings, so they show for about 0.7 s and 1.2 s |
| RV-fe-1-04 | S3 | The 90% visibility test takes its denominator from the overlay's own panel check |
| RV-ux F-03 | S3 | Pre-existing: on a 375 × 812 viewport the theme select is about 37 × 13 px, below the WCAG 2.5.8 target size |
| RV-fe-1-05, -1-08, -2-01, -3-01, RV-ux F-02 | S4 | Tree pop-in; duplicated panel list; a wall-clock test wait; `BUDGET_DIST` not tied to the served build; `dress.ts` colours |

## Decisions

- **Virgo's in this run:**
  - G4: merge, with the trunk files unread.
  - README: delete the stale roster-art phrase, fix the music list, and limit the final check to this work item's lines.
  - Music label: fix the README now, rename the file later.
- **Brief assumptions:** a selection is listed here; all of A-600 to A-614 are in Brief §12.
  - A-601: words reach three screens only.
  - A-603: `@axe-core/playwright` is a new dev dependency, with 0 bytes in `dist/`.
  - A-612: greeting visibility is sampled in the arena harness.
  - A-614: `?parts=` can only remove parts.
- **Two one-off rulings:**
  - A flaky full run, FE-A-02 on 630e340, was re-run rather than accepted.
  - A full run on the lane's own ports was redone once on the standard ports.
  - All rulings are in `run-ledger.md`.

## Follow-ups

- Rename `nastelbom-jingle-bells-647253.mp3` and update README "Race music".
- README clean-up: "Further reading" and "Engine API" name older ADRs.
- Make the `sleigh` and `wording` tests read their part switch.
- Commit `shape-ledger.md`, whose rows mix work items.

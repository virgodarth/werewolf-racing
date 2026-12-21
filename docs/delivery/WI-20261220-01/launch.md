# Launch checklist: WI-20261220-01

**Work item:** WI-20261220-01 · **Run:** RUN-WI-20261220-01-20261220T1505
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (vite.config.ts, src/build/music-files.ts, src/app/audio/tunes.ts, src/app/seam.test.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | L1: the release build prints three `music:` lines, one per file, with the sizes of the delta §2 (DRV-03, FR-144) | open | | |
| L4 | L2: the added gzipped JS over 475,554 B as `journey-budget.spec.ts` logs it, ≤ 1,024 B (DRV-02) | open | | |
| L5 | L3: Task 8.a: Virgo hears "Werewolf Howl" and "Werewolf Start" over a full 60 s race and keeps or deletes each (RK-42, RK-43) | open | | |
| L6 | L4: on the live Pages site, picking "Werewolf Howl" gets a 200 for `music/werewolf-howl.mp3` and C4 logs `tune: "werewolf-howl"` (FR-141 through the real deploy) | open | | |
| L7 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |

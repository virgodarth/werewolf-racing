# Launch checklist: WI-20261221-01

**Work item:** WI-20261221-01 · **Run:** RUN-WI-20261221-01-20261221T0504
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/app/shell.ts, src/app/options.ts, src/build/music-files.ts, src/app/audio/index.ts, src/app/audio/cues.ts, src/app/audio/mixer.ts) and owns the change | open | | |
| L3 | L1: the release build prints three `music:` lines and exits 0 (FR-144, FR-152) | open | | |
| L4 | L2: gzipped JS and audio payload as the budget specs log them, ≤ 475,708 B and ≤ 5,615 B (DRV-03) | open | | |
| L5 | L3: Task 8.c: Virgo runs one 60 s race with the default track and one with sound toggled off and on, and hears nothing but his music (DRV-01) | open | | |
| L6 | L4: on the live Pages site, a fresh load makes one 200 request to `music/north-pole-gp.mp3`, and a race logs C4 `tune: "north-pole-gp"` (FR-149 through the real deploy) | open | | |
| L7 | L5: Task 8.a's loop check of "Werewolf Howl" and "Werewolf Start" (RK-43), carried from WI-20261220-01 | open | | |
| L8 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |

# Launch checklist: WI-20261216-01

**Work item:** WI-20261216-01 · **Run:** RUN-WI-20261216-01-20261216T1122
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/app/audio/index.ts, src/app/shell.ts, src/app/options.ts, src/app/seam.test.ts) and owns the change | open | | |
| L3 | v2: at the venue, pick "North Pole GP" on the event laptop and note the fetch-plus-decode time and whether the status cleared before Start (NFR-60, RK-34); one race with it through the room's speakers | open | | |
| L4 | Task 8.a: Virgo hears each of the five tunes at room volume and keeps, drops or renames each (RK-30). A drop or rename is a one-line change to `tunes.ts` and `strings.ts`, shipped as a small follow-up work item with its own Brief, never edited in place on the deployed site | open | | |
| L5 | WI-05's rehearsal race repeated with a tune picked: no clipping heard, C5 takes over at the final stretch | open | | |
| L6 | the DRV-03 byte budget on the deployed build | open | | |
| L7 | Exposure step `production build on this Mac (`vite preview`)`: errors and alerts watched before the next step | open | | |
| L8 | Exposure step `Chrome at 1280×720 and 1920×1080`: errors and alerts watched before the next step | open | | |
| L9 | Exposure step `deploy`: errors and alerts watched before the next step | open | | |
| L10 | Exposure step `one rehearsal race per tune on the event laptop through the room's speakers (Task 8.a)`: errors and alerts watched before the next step | open | | |
| L11 | Exposure step `the first event`: errors and alerts watched before the next step | open | | |
| L12 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |

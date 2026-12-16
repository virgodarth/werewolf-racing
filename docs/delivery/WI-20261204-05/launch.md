# Launch checklist: WI-20261204-05

**Work item:** WI-20261204-05 · **Run:** RUN-WI-20261204-05-20261215T0950
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/app/audio/index.ts, src/app/audio/cues.ts, src/app/shell.ts, src/app/toggles.ts, vite.config.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | the DRV-06 desktop frame rate on the deployed site, 60 s preset, sound on | open | | |
| L4 | one rehearsal race at room volume: no clipping heard, every cue of TC-01 heard in order, Virgo's verdict on the sound (DRV-02, RK-18) | open | | |
| L5 | the DRV-03 byte budget on the deployed build | open | | |
| L6 | Exposure step `production build on this Mac (`vite preview`)`: errors and alerts watched before the next step | open | | |
| L7 | Exposure step `Chrome at 1280x720 and 1920x1080`: errors and alerts watched before the next step | open | | |
| L8 | Exposure step `deploy`: errors and alerts watched before the next step | open | | |
| L9 | Exposure step `one rehearsal race on the event laptop with sound through the room's speakers`: errors and alerts watched before the next step | open | | |
| L10 | Exposure step `the first event`: errors and alerts watched before the next step | open | | |
| L11 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |

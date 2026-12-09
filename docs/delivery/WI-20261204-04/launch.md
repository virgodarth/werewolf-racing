# Launch checklist: WI-20261204-04

**Work item:** WI-20261204-04 · **Run:** RUN-WI-20261204-04-20261208T0723
**Risk tier:** leaf · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | pilot: 4 of 4 pilot roles approved for the code-drawn route (DRV-01, met 2026-12-08) | done | Pilot gate 2026-12-08: Virgo "Decide on code only" and "All four" (handoff.md; batches.json pilot entry, route code, V001 W076 I131 N172) | Virgo ("Close the met rows") |
| L3 | every batch: `check_sprites.py --batch k` exits 0 (DRV-02), and the batch gate with the lookalike review is recorded (DRV-06) | done | Batches 1 to 8: check_sprites.py art/work/staging/batch-k --batch k exit 0 for k=1..8 (re-run 2026-12-09 on the fixed checker); gates 1 to 8 quoted in handoff.md; --gates --public-guard exit 0 on 195 roles | Virgo ("Close the met rows") |
| L4 | every batch: average session minutes per role in the batch report at most 10, or Virgo accepts the measured figure (DRV-03) | done | Batch reports 1 to 8 give batch-level minutes per role, all under 10 (batch 5: 0.4, batch 6: 1.9, batch 7: 0.4, batch 8: 0.4; batches 1 to 4 in their reports); per-batch minutes by ruling | Virgo ("Close the met rows") |
| L5 | end: N distinct characters plus M ruled placeholder roles, N + M = 195, with M reported as a G-07 gap if above 0; total WebP at most 124.8 MB (DRV-04) | done | check_sprites.py public/art/sprites --totals exit 0: N=195, M=0, N+M=195; 1,032,510 bytes WebP, under 124.8 MB | Virgo ("Close the met rows") |
| L6 | Exposure step `pilot in `art/pilot/code/` (done)`: errors and alerts watched before the next step | done | Pilot sets in art/pilot/code passed every clause; check_sprites.py art/pilot/code --ids V001,W076,I131,N172 exit 0 | Virgo ("Close the met rows") |
| L7 | Exposure step `pilot gate (recorded 2026-12-08)`: errors and alerts watched before the next step | done | Pilot gate recorded 2026-12-08 before batch 1 started; no checker failures | Virgo ("Close the met rows") |
| L8 | Exposure step `batch 1 staged in `art/work/staging/``: errors and alerts watched before the next step | done | Batch 1 staged in art/work/staging/batch-1; --batch 1 exit 0 before its gate | Virgo ("Close the met rows") |
| L9 | Exposure step `gate 1`: errors and alerts watched before the next step | done | Gate 1 recorded 2026-12-08T15:53Z ("Approve batch 1") before any copy to public/ | Virgo ("Close the met rows") |
| L10 | Exposure step `copied to `public/art/sprites/``: errors and alerts watched before the next step | done | Each batch copied to public/art/sprites only after its gate; --gates --public-guard exit 0 after every copy (100, 125, 150, 175, 195 roles) | Virgo ("Close the met rows") |
| L11 | Exposure step `batches 2 to 8 the same way`: errors and alerts watched before the next step | done | Batches 2 to 8 followed the same staging, check, gate, copy order; gates 2 to 8 recorded 2026-12-08 to 2026-12-09 | Virgo ("Close the met rows") |
| L12 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | done | All open S3/S4 findings (RV1-07 to RV1-09, RV2-04 to RV2-08, RV2-10, RV2-11, QA F-01) moved to one debt WI candidate in delivery-report.md section 7; L1 waits for WI-02 or WI-03 | Virgo ("L1 waits, L12 to backlog") |

# Launch checklist: WI-20261204-03

**Work item:** WI-20261204-03 · **Run:** RUN-WI-20261204-03-20261209T1613
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (package.json, pnpm-lock.yaml, index.html, src/main.ts, src/app/shell.ts, src/app/seed.ts, src/app/registry.ts, src/arena/index.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | ≤ 4 host actions from paste to RACING, and reveal plus countdown ≤ 10 s, on the deployed site (DRV-01) | open | | |
| L4 | Race again and Stop race reach their screen within 1 s; heap after cycle 20 within 10% of cycle 10 (DRV-02) | open | | |
| L5 | Setup interactive ≤ 5 s on 50 Mbps with an initial download ≤ 15 MB; a 200-runner deal's art ready within 10 s of Deal the roles (DRV-05) | open | | |
| L6 | `popInFrames` = 0 per race on the deployed app, READY through the finish, with frames within 250 ms after the winner is recorded excluded (counted as `finishPlaceholderFrames` and reported), as WI-02's gate bar; a race above 0 fails the check and Virgo decides (WI-02 gate decision 1) | open | | |
| L7 | `pnpm-lock.yaml` read by Virgo before the first deployment (FU-02) | done | pnpm-lock.yaml was on review/human-read.md; Virgo read it before the G4 merge (ledger Trunk read row 2026-12-10T03:23Z) and confirmed on 2026-12-10 | Virgo |
| L8 | one race with one role checked on the deployed app, which closes launch row L1 of WI-01, WI-02 and WI-04 (WI-02 L8) | open | | |
| L9 | Exposure step `production build on this Mac (`vite preview`)`: errors and alerts watched before the next step | done | 2026-12-10, main 6c82e27: pnpm build clean (dist 12 MB); vite preview on localhost:4173; one 10-runner 22 s race through Deal, Reveal, countdown, race and Winner (Linh, 19.2 s); console empty; all requests to localhost:4173 only; localStorage and sessionStorage empty | Virgo |
| L10 | Exposure step `the deployed GitHub Pages site, opened by Virgo`: errors and alerts watched before the next step | open | | |
| L11 | Exposure step `one rehearsal race with real names on the event screen before the first event`: errors and alerts watched before the next step | open | | |
| L12 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | done | Virgo, 2026-12-10: delivery-report section 7 follow-ups go to one debt work item; README Brief/ADR-004 links resolved by the paperwork commit; RV-UX-Sb-06 no action (intended by the design spec); TC-Q24 and TC-Q29 run by hand in the rehearsal race (L11) | Virgo |

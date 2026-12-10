# Observations

Only what implies a rule. Roles, not names. Remove a row once it becomes a proposal.

| ID | Date | Source | Seen | Suggests |
|---|---|---|---|---|

| Date | Observation | Evidence |
|---|---|---|
| 2026-12-09 | An untracked pnpm-lock.yaml sits beside package-lock.json while README and Briefs say npm. Not touched. The last proposed rule (npm) is only proposed until Virgo says which manager holds | git status; README.md |
| 2026-12-09 | ADR-001 and ADR-003 still say Status proposed although WI-01 is merged and WI-02's Brief is accepted. Rules citing them are marked ready on Virgo's accepted Briefs, not on the ADR status | docs/architecture/adr |
| 2026-12-09 | CLAUDE.md is partly stale (says no application code, WI-01 and WI-04 unmerged). Not edited | CLAUDE.md |
| 2026-12-10 | E2E specs select by role and accessible name; class selectors only where an element has no accessible name. Seen once (ruling G-01, RV-QA-06) | WI-20261204-03 run-ledger Ruling G-01; envelopes/RV-qa-1.md |
| 2026-12-10 | Brief file lists omit tests that an allowed change breaks (loop.test.ts, e2e/app-helpers.ts); lanes guessed and a ruling accepted each. Seen twice | envelopes/FE-1.md; ruling FE1-01 |
| 2026-12-10 | Lanes disagree on commit scope: FE-1 commits per task under the run's instruction, R-006 says only when Virgo asks. R-006 reading needs the user's ruling | envelopes/FE-1.md |
| 2026-12-10 | Full pnpm e2e takes about 27-29 min and failed under machine load (load average 142) and a held port 4173 | envelopes/FE-2.md, FE-3.md |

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
| 2026-12-15 | WI-20261210-01 envelopes | Run prompt "commit per task" vs R-006 noted by six FE lanes, each resolving it the same way (local commits, nothing pushed) | Proposed as an R-006 amendment (see register) |
| 2026-12-15 | WI-20261210-01 run-ledger.md:43,46,57,60,82,88 | Many lane envelopes rejected as INVALID for record format (severity scale, status row per AC, exit-1 Checks rows); orchestrator reformatted twice by ruling. Tooling, not a project rule | Lane prompt should state the record format; seen 6 times |
| 2026-12-15 | WI-20261210-01 delivery-report.md:294,356,369 | Write tool blocked by a hook in lane worktrees; lanes wrote files with the shell. Seen in FE-6 to FE-10 | Environment note; check hook scope |
| 2026-12-15 | WI-20261210-01 run-ledger.md:30,32,36 | FE lanes exhausted context (FE-3 BLOCKED env, FE-4 ~340k tokens); orchestrator re-ran as fresh agents. Second run with e2e load failures | Smaller task slices per FE lane |
| 2026-12-16 | WI-20261204-05 run-ledger.md:32,34 | A README heading rename was ruled, then reversed (OB-02, F-03) because the runbook links to it and doc_audit checks it. Seen once; run-local | Docs: change a linked heading and its pointer together |
| 2026-12-16 | WI-20261204-05 run-ledger.md:16; WI-20261204-03 run-ledger.md:33 | Test identifiers and locators belong to the FE lane, QA adapts specs to them (second run with this ruling) | Possible rule on e2e identifier ownership; one more sighting makes three |
| 2026-12-17 | Two lanes in WI-20261216-01 ran e2e on a temporary untracked playwright config on ports 4373/4374 when another lane held 4173/4174; WI-20261204-03 FE-3 instead failed a run on the held port. Two sightings of the workaround; a third makes a rule. R-022 (waiting) covers the machine-load side | WI-20261216-01 envelopes/FE-1.md:113, FE-2.md:107; WI-20261204-03 envelopes/FE-3.md:61 |
| 2026-12-17 | Reviewer envelopes RV-fe-1 and RV-fe-2 both note the template header says -v1 while the accepted Brief is v2. Tooling, not a project rule | WI-20261216-01 envelopes/RV-fe-1.md, RV-fe-2.md |
| 2026-12-17 | Ruling that one owner per file per stage holds while two work items touch the same file (shell.ts, seam.test.ts), lifted after the other session confirmed disjoint edits. Seen once | WI-20261216-01 run-ledger.md:16-17 |
| 2026-12-17 | A delivery-report open-findings table kept placeholder resolution text ("[fixed later / accepted by <name>: <reason>]") for DC and OB findings. Seen once | WI-20261216-01 delivery-report.md:87-93 |
| 2026-12-24 | Conflict, no rule proposed. Two earlier runs ruled that test identifiers belong to the FE lane and QA adapts its specs; this run ruled that FE takes the identifiers QA specs already used, because the Brief named none | WI-20261204-05 run-ledger.md:16; WI-20261204-03 run-ledger.md:16; WI-20261223-01 run-ledger.md Ruling 2026-12-23T11:49Z |
| 2026-12-24 | Third sighting of e2e on non-standard ports: a full run on 4573/4574 failed TC-18 (it reads the shared dist/) and was re-run on 4173/4174 with nothing else running. Load failures recurred too. Both support R-022 (still waiting); no separate rule | WI-20261223-01 run-ledger.md Ruling 2026-12-24T04:08Z; envelopes/FE-1.a4.md, FE-1.a5.md |
| 2026-12-24 | The documentation observer failed repeatedly, partly on README lines that predate the work item, until the user scoped the check to the item's own diff. Seen once | WI-20261223-01 run-ledger.md Ruling 2026-12-24T07:29Z; envelopes/OB-DC-4-1.md to OB-DC-6-1.md |
| 2026-12-24 | Envelopes rejected again on record format (severity words off the house scale, PASS with an unmet AC). Tooling, not a project rule | WI-20261223-01 run-ledger.md (INVALID rows for FE-1, FE-2, FE-1.a2 to a4, QA-1) |

## Stage return: WI-20261204-03/DC attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261204-03-v1 · **Skill:** technical-writer-agent · **Date:** 2026-12-10T00:00:00Z

Work is done and committed on `feat/WI-20261204-03-dc` @ `d68d9aa` (from `feat/WI-20261204-03` @ a1ca8c59a4b2ea8e009eefd5347217093bf49c61). Nothing pushed. The one open point is the doc_audit exit code (DC1-01, DC1-02).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| DC1-01 | S4-low | `README.md` heading "Deploy to GitHub Pages" | `doc_audit.py` flags it as Title Case (a false positive: GitHub Pages is a proper name). The heading text is fixed by AC-DC-01, and the audit does not honour `doc_audit: off` for headings. README alone therefore exits 1 on this one warning. Base README exited 0. | Accept the warning, or rename the heading (then AC-DC-01's wording changes). Orchestrator or Virgo decides | AC-DC-01 |
| DC1-02 | S4-low | `design-spec.md` lines 151, 183, 244, 254 | Four curly-quote and future-tense warnings that exist on main (same text, shifted by my 9-line insert). AC-DC-02 forbids changing other lines, so the combined audit cannot exit 0. 0 new warnings from my lines | Leave as is | AC-DC-02 |
| DC1-03 | S3-medium | rtm_gen output | UNTRACED: AC-DC-01, AC-DC-02 and every other AC and TC of the Brief; DANGLING: FR-16, FR-17, FR-25, FR-27, FR-32, FR-49, FR-50, NFR-01, NFR-02, NFR-09, NFR-10, NFR-15. The README and design spec cite no AC IDs (docs for readers, not a traceability layer), and the FR/NFR IDs are defined in the requirements package, not in this Brief. QA's TC report is left out, as ordered | Orchestrator re-runs rtm_gen with the TC report at G4 | AC-DC-01, AC-DC-02 |
| DC1-04 | S4-low | README link to `docs/delivery/WI-20261204-03/solution-brief.md` | The WI-03 Brief is untracked, so the link dangles until the orchestrator commits it | Commit the Brief with the run's paperwork | AC-DC-01 |

### Artifacts
Written against commit a1ca8c59a4b2ea8e009eefd5347217093bf49c61 of feat/WI-20261204-03.

| Path or ref | Kind | Note |
|---|---|---|
| `README.md` | doc | New "App" (screens table, "Debug seed") and "Deploy to GitHub Pages" sections; Summary block, Setup, scripts, "Run locally", Harness and Engine API fixture note updated; pnpm throughout, pnpm 12.6.0 named |
| `docs/discovery/werewolf-chase/design/design-spec.md` | doc | 13 added lines: one erratum block before "### 1 Setup", two string-table rows, one erratum after DA-20 |
| `feat/WI-20261204-03-dc` @ `d68d9aa` | code | One commit, T-DC-01, in /private/tmp/claude-502/s/624793361261/scratchpad/wi03-dc-wt |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 doc_audit, both files | `python3 .../doc_audit.py README.md docs/discovery/werewolf-chase/design/design-spec.md` | 1 | 0 errors, 5 warnings: 4 old design-spec ones (DC1-02) and the heading false positive (DC1-01). Base run: 4 warnings, exit 1 |
| doc_audit, base README (git stash) | same on README.md before my edits | 0 | clean |
| no npm | `grep -nE '\bnpm (ci\|run\|test)\b\|\bnpx\b' README.md` | 1 | no match (exit 1 is the expected "nothing found") |
| spec adds only | `git diff main -- design-spec.md \| grep -c '^-[^-]'` | 0 | 0 removed lines, 13 added |
| rtm_gen | `python3 .../rtm_gen.py --upstream <Brief> --downstream README.md design-spec.md` | 0 | UNTRACED and DANGLING listed in DC1-03 |
| Not run | the deploy commands themselves | n/a | nothing pushes or deploys; the procedure is unrun and written from git 2.54 behaviour (`git worktree add --orphan`, needs git 2.42 or later) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | not met (one check) | Content met: "App" and "Deploy to GitHub Pages" sections exist with the preconditions, `pnpm install --frozen-lockfile && pnpm build`, a `git worktree` onto `gh-pages`, a normal push, no force push, the Pages setting and a rollback by revert-push; the grep finds no npm or npx. Not met: `doc_audit.py` on README.md exits 1 on the mandated heading (DC1-01) |
| AC-DC-02 | met | `git diff main` shows 13 added lines and 0 removed. doc_audit shows no new warnings (the 4 present are on main). All seven items are present; two more erratum lines were added (see Assumptions) |

### Assumptions
- Scope is the lane row (README and design-spec). The prompt's default "changelog entry + release note" is not in the row, and the repository has no `CHANGELOG.md`, so none was written. The API-reference step is skipped: no HTTP endpoints.
- The scrim-below-top-bar and the missing "m to go" errata are added as two bullets in the same erratum block. They record what WI-03 settled (FE envelope), so I judged them within AC-DC-02's intent. Drop those two bullets if AC-DC-02 is read as closed.
- Errata were added in place, not in a new file: one block before "### 1 Setup" (3-2-1 overlay, portraits, find list, scrim, rankings, 360 px), the two string rows after `again_help` (VI and EN text copied from `src/app/strings.ts`), and one block after DA-20 (DA-19 by A-135, DA-05 not built). Older text stays as drawn, as earlier errata did.
- The two string rows give "Added by WI-20261204-03" as fit check, not a slot-test claim; TC-17 covers the WebGL panel text per the FE envelope.
- Deploy procedure choices: sibling directory `../werewolf-racing-pages`; `rsync -a --delete` to replace the tree; rollback is `git revert --no-edit HEAD` and a normal push (history keeps the bad build). The Pages URL is `https://<owner>.github.io/werewolf-racing/` because only the repository name is known. "A few minutes" for Pages comes from the Brief (an estimate).
- The README does not say how to read `popInFrames` on the app (the Brief's launch check, DRV-05); it links the Brief's "Risk and rollout" instead of guessing.
- Versions: pnpm 12.6.0 from `package.json` `packageManager`. "27 minutes" for `pnpm e2e` is from the FE run on the reference laptop. No web lookups.
- Not read end to end: `release-docs.md` and `ops-docs.md` were not opened; the observer gates ran as a self-review pass of the diff (single agent), not a subagent.

### Open questions
- DC1-01: accept the audit's false positive on "Deploy to GitHub Pages" (exit 1), or change the heading? Recommendation: accept, since the AC names the heading. NEEDS-DECISION only because the AC requires exit 0.

### Handoff notes for next lane
- OB: the two documents above are the whole diff (`git diff a1ca8c5 d68d9aa`). Check the deploy commands against a real clone before Virgo's first deployment; they were not run.
- Orchestrator: commit the WI-03 Brief so the README link resolves, and re-run rtm_gen with the TC report at G4.

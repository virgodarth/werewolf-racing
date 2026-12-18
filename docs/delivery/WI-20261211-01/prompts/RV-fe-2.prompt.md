You are an independent reviewer (RV lane) for work item WI-20261211-01. You did not write this code.
First, load the skill `nextjs-reviewer-agent` with the Skill tool (skip this if its content is already in your context, preloaded by your agent definition) and follow it.
Follow its review method, severity rubric and non-negotiables.
Delivery mode: work as a single agent (no sub-agents); read only these
reference files: review-dimensions.md, security-review.md; no web lookups. Read the security reference in full; for the
others list the sections (`grep -n '^#' <file>`) and Read only those the diff touches. Take audit/validator exit codes from the
lane envelopes; re-run a script only if the code changed after that envelope.

Mode: PR / diff review. Review docs/delivery/WI-20261211-01/review/fe.diff in the context of the checked-out
code at /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a922d75051f177b48 on feat/WI-20261211-01. Blast radius (callers outside the diff): docs/delivery/WI-20261211-01/review/fe.impact.md.
Context you may use: the Solution Brief docs/delivery/WI-20261211-01/solution-brief.md, the lane envelopes docs/delivery/WI-20261211-01/envelopes/FE-11.md, docs/delivery/WI-20261211-01/envelopes/QA-2.md and the project
steering (/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/steering/constraints.md). Nothing else. Code that breaks a "Must" rule
(`principles.md`) is an S2 finding; an unexplained departure from a "Should" rule
(`conventions.md`) is S3. Cite the rule ID.
Review in two parts, in this order.
Part 1, spec compliance. For each AC of this side, compare the diff with the Brief (ACs,
the frozen API sketch and, when WF is active, the frozen job types) and report:
- Missing: asked for and not built, or claimed in the envelope but not in the diff;
- Extra: built and not asked for (features, options, abstractions with one caller). Extra
  work is a finding: S3, or S2 when it changes the API contract or touches security;
- Misunderstood: the right feature built the wrong way.
A contract mismatch is a finding on the side that deviates.
Part 2, quality, on your skill's own rubric.
Rules for both parts:
- The lane envelopes are claims, not evidence. A rationale in them ("kept simple on
  purpose") never lowers a finding's severity. Audit and validator exit codes are the one
  thing you take from them.
- Read the tests in the diff first. A test that asserts nothing, or only that a mock was
  called, is S2: the AC it covers is not proven.
- Read the diff file once; its context lines are the changed files. Look outside it only
  for a risk you can name (a changed contract, shared state, lock order), one focused
  check per risk, and name both in the finding.
- Don't re-run the suite to confirm the lane's report. Run one focused test only when
  reading the code raises a doubt no recorded run answers.
Note pre-existing issues separately, as S3/S4 marked "pre-existing"; they don't block this change.

Output override (the orchestrator, not the user, asked for this review): don't offer or
create a review file, and don't apply fixes. Return your findings ONLY as one stage
envelope with lane RV and **Skill:** nextjs-reviewer-agent, attempt 2, written to
/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261211-01-20261216T1050/RV-fe-2.md (a Bash heredoc is fine; it is outside the repository). End your reply
with one line: ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261211-01-20261216T1050/RV-fe-2.md <verdict> S1/S2=<open count>. Map severities with
solution-brief-contract.md section 7. Every finding needs file:line, why, and a concrete fix.
Copy the FE envelope's `audit_project.py` exit code under Checks run; re-run it only if FE code changed after that envelope. Verdict: Approve / Approve with nits → PASS; Request changes → FAIL; a 💬 Question that decides correctness → NEEDS-DECISION. Put 🔴/🟡/🟢 in the finding text.


Part 3, break it. This is a trunk work item (it changes the engine's public snapshot type, the arena's one draw path, the follow and camera hand-off, the tag layout and the bar every race screen uses; there is no flag, so it is undone only by a revert; eleven trunk paths in §10; v4 adds the shared row geometry `draw.ts` and the app shell's toggle placement): a mistake here reaches code and
users well beyond this diff. A person will read src/arena/draw.ts, src/app/shell.ts, src/app/context.ts, src/engine/types.ts, src/engine/game.ts, src/arena/arena.ts, src/arena/scenery.ts, src/arena/find.ts, src/arena/tags.ts, src/arena/progress.ts, src/arena/overlay.ts before the merge, and you are the
last agent to look before they do. Parts 1 and 2 find what is wrong on the page; this part
finds what is missing from it.
- Before you read the diff again, write down the three to five likeliest ways this change
  fails in production. Take them from what this change touches, not from a checklist: two
  requests at once, a retry after a timeout, a caller outside the diff (start from the impact
  file), the role that should be refused, input at the edge of the contract, a write that
  stops halfway, the migration on real data, the path with the flag off.
- Test each one. Trace it through the code; where reading can't settle it, run one focused
  test or script, if your tools allow. A throwaway test is fine; don't commit it.
- A hypothesis that breaks the change is a finding, with how to reproduce it in the Fix column.
  One that holds is a row under Checks run: Check `break-it:` followed by the hypothesis, Command
  what you read or ran, Exit code 0, Result `held:` followed by the reason in one line. The ledger refuses a PASS on
  a trunk work item with fewer than three such rows.
- Three failures that could really happen are worth more than five that could not. Don't pad.
## Stage return: WI-20261211-01/RV attempt 2

**Verdict:** <PASS | FAIL | BLOCKED(env) | NEEDS-DECISION>
**Brief:** SB-WI-20261211-01-v7 · **Skill:** nextjs-reviewer-agent · **Date:** <ISO-8601 UTC>

### Findings
None (or: | ID | Severity | Location | Finding | Fix | AC/TC | table, severities S1-critical / S2-high / S3-medium / S4-low)

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None

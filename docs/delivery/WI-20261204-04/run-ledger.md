# Run ledger: WI-20261204-04

**Run:** RUN-WI-20261204-04-20261208T0723
**Work item:** WI-20261204-04
**Brief:** SB-WI-20261204-04-v1
**Not applicable lanes:** DB,WF,BE,MO
**Reviewers:** engineering:code-review (check_sprites), engineering:code-review (helpers)
**Contract:** ICD-SSA-DO v1.6
**Started:** 2026-12-08T07:23Z

| Time (UTC) | Run | Step | Attempt | Verdict | S1/S2 open | Artifacts | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-08T07:23Z | RUN-WI-20261204-04-20261208T0723 | G0 | 1 | PASS | 0 | SB-WI-20261204-04-v1 | intake accepted |
| 2026-12-08T07:57Z | RUN-WI-20261204-04-20261208T0723 | FE start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-08T07:57Z | RUN-WI-20261204-04-20261208T0723 | QA start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-08T07:57Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | FE lane runs inline in the orchestrating session, not as a spawned worktree agent / why: Virgo asked that the plugin be driven by the active Claude session (handoff.md 2026-12-08); DRV-05 / cost if wrong: slower wall clock; reversible by spawning the rendered FE-1 prompt |
| 2026-12-08T07:58Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Master stills attach the example sheet as the only image, labelled style-only with an explicit do-not-copy clause / why: Q-07 bars card art as identity, so no identity image exists; master_still.py then sends the style ref alone. Q-07's 'never first' rule is kept for action sheets, where the master is first / cost if wrong: a model may lean harder on the example; the clause (k) hash and Virgo's lookalike review catch it |
| 2026-12-08T08:09Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Ignore .forge/ (the sprite plugin's call ledger and CLI run records) / why: plugin bookkeeping, not art; A-98 commits only gate-approved art / cost if wrong: none; remove the line to track it |
| 2026-12-08T08:10Z | RUN-WI-20261204-04-20261208T0723 | FE | 1 | NEEDS-DECISION | 0 | FE-1.md | valid tokens=0 ms=0 |
| 2026-12-08T08:13Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | PASS | 0 | OB-FE-1-1.md | valid tokens=90481 ms=33460 |
| 2026-12-08T08:15Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | QA G-01: TC-13 is in QA scope / why: Brief §9 defines TC-13 and traces it to AC-FE-02/07; the lane row's TC-01 to TC-12 is a slip / cost if wrong: one extra case |
| 2026-12-08T08:15Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | QA G-16: no Playwright; QA executes the cases as shell and Python commands with exit codes / why: Brief §5 QA row: no browser, no screen exists; adding @playwright/test would change package.json for no gain / cost if wrong: the art-tools.spec.ts draft is not run; its cases are run as commands |
| 2026-12-08T08:50Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Codex masters use the plugin's HD finish, not its pixel finish / why: the example sheet is painted art at sprite size; the pixel finish quantises to one palette with binary alpha, which the example does not have / cost if wrong: if Virgo wants chunkier pixels, re-finish from the kept masters (A-93), no new masters |
| 2026-12-08T15:35Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Brief v2 (accepted at G0 2026-12-08, intake G0 PASS) continues run RUN-WI-20261204-04-20261208T0723; init is not re-run / why: init refuses an existing ledger; deleting it would lose the v1 pilot history. FE attempt 1's NEEDS-DECISION is answered by Virgo's pilot-gate messages (handoff.md) / cost if wrong: the ledger header still names Brief v1; the report must say v2 governs from this row |
| 2026-12-08T15:49Z | RUN-WI-20261204-04-20261208T0723 | FE | 2 | NEEDS-DECISION | 0 | FE-2.md | valid tokens=0 ms=0 |
| 2026-12-08T15:51Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | FAIL | 1 | OB-FE-2-1.md | valid tokens=89554 ms=32250 |
| 2026-12-08T15:52Z | RUN-WI-20261204-04-20261208T0723 | OB | 2 | FAIL | 1 | OB-FE-2-2.md | valid tokens=98556 ms=20454 |
| 2026-12-08T15:52Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Batch 1 report observer: round 2 findings OB-06 (k range) and OB-07 (envelope copy) fixed and verified by script; no third observer round / why: two-round cap per the orchestrator; both fixes are mechanical and checked (range computed from the table, copy synced) / cost if wrong: a missed wording slip in the batch report |
| 2026-12-08T16:08Z | RUN-WI-20261204-04-20261208T0723 | FE | 3 | NEEDS-DECISION | 0 | FE-3.md | valid tokens=0 ms=0 |
| 2026-12-08T16:09Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | PASS | 0 | OB-FE-3-1.md | valid tokens=0 ms=0 |
| 2026-12-08T16:44Z | RUN-WI-20261204-04-20261208T0723 | FE | 4 | NEEDS-DECISION | 0 | FE-4.md | valid tokens=0 ms=0 |
| 2026-12-08T16:45Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | FAIL | 1 | OB-FE-4-1.md | valid tokens=87265 ms=28617 |
| 2026-12-08T16:45Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Batch reports give batch-level minutes, not per-role minutes (AC-FE-07) / why: rigs are authored in groups of 6 or 7 in one pass; a per-role split would be invented; the batch average and the A-102 target are reported instead / cost if wrong: a slow role could hide inside the batch average; Virgo can ask for timed single-role takes |
| 2026-12-08T16:45Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Batch 3 report observer findings OB-01 to OB-04 fixed and verified by grep; no second observer round / why: OB-01 was a copied gate number in the envelope (now gate 3, 0 'gate 2' left); OB-02 to OB-04 are wording, fixed in the generator / cost if wrong: a missed wording slip |
| 2026-12-08T17:14Z | RUN-WI-20261204-04-20261208T0723 | FE | 5 | NEEDS-DECISION | 0 | FE-5.md | valid tokens=0 ms=0 |
| 2026-12-08T17:15Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | FAIL | 1 | OB-FE-5-1.md | valid tokens=88811 ms=30648 |
| 2026-12-08T17:15Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Batch 4 report observer OB-01 (I150 missing from re-renders) and OB-02 (command not pasted) fixed and verified by grep; no second observer round / why: OB-01 was already fixed while the observer ran (generator now counts render folders, since failed packs are not logged); OB-02 is a paste / cost if wrong: a missed wording slip |
| 2026-12-09T00:36Z | RUN-WI-20261204-04-20261208T0723 | FE | 6 | NEEDS-DECISION | 0 | FE-6.md | valid |
| 2026-12-09T00:37Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | FAIL | 2 | OB-FE-6-1.md | valid tokens=79853 ms=23513 |
| 2026-12-09T00:37Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Batch 5 report observer OB-01 to OB-03 fixed and verified by grep; no second observer round / why: OB-01 and OB-02 were review bullets duplicated by the notes argument (one Concepts and one Lookalikes bullet now); OB-03 adds a pointer to the Brief's assumptions in the generator. The observer's envelope header names Brief v1 by mistake; FE-6 and the report name v2 / cost if wrong: a missed wording slip |
| 2026-12-09T01:41Z | RUN-WI-20261204-04-20261208T0723 | FE | 7 | NEEDS-DECISION | 0 | FE-7.md | valid |
| 2026-12-09T01:42Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | PASS | 0 | OB-FE-7-1.md | valid |
| 2026-12-09T02:13Z | RUN-WI-20261204-04-20261208T0723 | FE | 8 | NEEDS-DECISION | 0 | FE-8.md | valid |
| 2026-12-09T02:13Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | PASS | 0 | OB-FE-8-1.md | valid |
| 2026-12-09T02:32Z | RUN-WI-20261204-04-20261208T0723 | FE | 9 | NEEDS-DECISION | 0 | FE-9.md | valid |
| 2026-12-09T02:33Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | PASS | 0 | OB-FE-9-1.md | valid |
| 2026-12-09T02:53Z | RUN-WI-20261204-04-20261208T0723 | G2 | - | NEEDS-DECISION | - | - | FE: NEEDS-DECISION (attempt 9) |
| 2026-12-09T02:53Z | RUN-WI-20261204-04-20261208T0723 | FE | 10 | FAIL | 0 | FE-10.md | INVALID: FE PASS without a audit_project.py row in Checks run (CR-024) |
| 2026-12-09T02:53Z | RUN-WI-20261204-04-20261208T0723 | G2 | - | FAIL (loop 1 of 2) | - | - | FE: FAIL, loop 1 of 2, 0 open S1/S2 |
| 2026-12-09T02:54Z | RUN-WI-20261204-04-20261208T0723 | FE | 11 | FAIL | 0 | FE-11.md | INVALID: PASS without a Checks row exiting 0 for task T-FE-01, T-FE-02, T-FE-03, T-FE-04, T-FE-05, T-FE-07, T-FE-11, T-FE-12, T-FE-08 (CR-027) |
| 2026-12-09T02:54Z | RUN-WI-20261204-04-20261208T0723 | G2 | - | PASS | - | - | FE: PASS (attempt 11) |
| 2026-12-09T02:54Z | RUN-WI-20261204-04-20261208T0723 | FE | 12 | PASS | 0 | FE-12.md | valid |
| 2026-12-09T02:54Z | RUN-WI-20261204-04-20261208T0723 | G2 | - | PASS | - | - | FE: PASS (attempt 12) |
| 2026-12-09T02:54Z | RUN-WI-20261204-04-20261208T0723 | DC start | 1 | - | - | - | started model=sonnet effort=medium |
| 2026-12-09T02:54Z | RUN-WI-20261204-04-20261208T0723 | RV-fe start | 1 | - | - | - | started model=opus effort=high |
| 2026-12-09T02:55Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | RV-fe reviews with engineering:code-review, as the accepted Brief v2's lane table names, not the routed default nextjs-reviewer-agent; RV prompt edited to v2 and that skill / why: the diff is Python tooling under tools/art and .gitignore; no Next.js code exists in this WI; the accepted Brief is the contract / cost if wrong: a Python-blind spot if engineering:code-review misses something nextjs-reviewer would catch; low, since the latter targets React and Next.js |
| 2026-12-09T03:11Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | Review split across two engineering:code-review reviewers (Virgo: "Two reviewers"): RV-cr attempt 1 reviews tools/art/check_sprites.py (792 lines), RV-cr attempt 2 reviews code_anims.py, code_pack.py, pack_strips.py, requirements.txt and .gitignore (513 lines); Reviewers header line edited to name both units / why: the scoped diff is 1,305 lines, over the 1,000-line leaf limit; the full branch diff (185,061 lines) is almost all sprite assets, which Virgo judges at the gates, not RV; init refuses an existing ledger, so the header is the only place the reviewer list lives / cost if wrong: a hand edit to the ledger header; if wrong, G3 waits on a reviewer name that never reports, which is visible at once |
| 2026-12-09T03:14Z | RUN-WI-20261204-04-20261208T0723 | DC | 1 | PASS | 0 | DC-1.md | valid |
| 2026-12-09T03:14Z | RUN-WI-20261204-04-20261208T0723 | RV | 1 | FAIL | 0 | RV-cr-2.md | INVALID: PASS with unmet AC: AC-FE-10 (CR-022) |
| 2026-12-09T03:15Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | PASS | 0 | OB-DC-1-1.md | valid |
| 2026-12-09T03:15Z | RUN-WI-20261204-04-20261208T0723 | RV | 1 | FAIL | 1 | RV-cr-1.md | valid |
| 2026-12-09T03:15Z | RUN-WI-20261204-04-20261208T0723 | RV | 1 | PASS | 0 | RV-cr-2.md | valid |
| 2026-12-09T03:18Z | RUN-WI-20261204-04-20261208T0723 | RV | 2 | FAIL | 0 | RV-cr-2b.md | INVALID: finding RV2-01: severity 'closed' not on the house scale; finding RV2-02: severity 'closed' not on the house scale; finding RV2-03: severity 'closed' not on the house scale; finding RV2-09: severity 'closed' not on the house scale |
| 2026-12-09T03:18Z | RUN-WI-20261204-04-20261208T0723 | RV | 2 | FAIL | 1 | RV-cr-1b.md | INVALID: PASS with 1 open S1/S2 finding(s) (CR-022) |
| 2026-12-09T03:18Z | RUN-WI-20261204-04-20261208T0723 | G3 | - | FAIL (loop 2 of 2) | - | - | RV[engineering:code-review (check_sprites)]: FAIL, loop 2 of 2, 1 open S1/S2; RV[engineering:code-review (helpers)]: FAIL, loop 1 of 2, 0 open S1/S2 |
| 2026-12-09T03:18Z | RUN-WI-20261204-04-20261208T0723 | RV | 2 | PASS | 0 | RV-cr-2b.md | valid |
| 2026-12-09T03:19Z | RUN-WI-20261204-04-20261208T0723 | RV | 2 | PASS | 0 | RV-cr-1b.md | valid |
| 2026-12-09T03:19Z | RUN-WI-20261204-04-20261208T0723 | G3 | - | PASS | - | - | RV[engineering:code-review (check_sprites)]: PASS (attempt 2); RV[engineering:code-review (helpers)]: PASS (attempt 2) |
| 2026-12-09T03:32Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | QA TC-12 (portraits) is n/a in this run; TC-11 runs against the real tree of 195 role folders / why: Virgo supplied no card file, so AC-FE-09 is n/a (FE-12); T-FE-10's command (check_sprites.py --portraits public/art/portraits) exits 0 on the empty set and its synthetic cases are in the checker self-test / cost if wrong: a portrait defect would surface only when the first card file arrives; T-FE-10 runs then |
| 2026-12-09T03:36Z | RUN-WI-20261204-04-20261208T0723 | QA | 1 | FAIL | 0 | QA-1.md | INVALID: finding F-01: severity 'S3' not on the house scale; finding F-02: severity 'S4' not on the house scale; PASS with unmet AC: TC-Q04, TC-Q21 (CR-022); AC marked met without real evidence: TC-10 (CR-022) |
| 2026-12-09T03:36Z | RUN-WI-20261204-04-20261208T0723 | G4 | - | FAIL (loop 1 of 2) | - | - | QA: FAIL, loop 1 of 2, 0 open S1/S2; DC: PASS (attempt 1); DC: ran on an older commit than head 3da9276: SendMessage it to re-run on the head |
| 2026-12-09T03:36Z | RUN-WI-20261204-04-20261208T0723 | Ruling | - | - | - | - | QA F-01 / TC-Q04: T-FE-01's ignore check runs as one git check-ignore -q per path (.venv-art, art/work, art/pilot), each exit 0 / why: git check-ignore accepts -q with a single path only, so the Brief's one-line command exits 128 whatever the rules say; the AC (paths ignored) is unchanged, only its proving command is / cost if wrong: none to the product; the Brief's command text stays wrong until the next Brief version, noted as a follow-up |
| 2026-12-09T03:37Z | RUN-WI-20261204-04-20261208T0723 | DC | 2 | PASS | 0 | DC-1.md | valid |
| 2026-12-09T03:38Z | RUN-WI-20261204-04-20261208T0723 | OB | 1 | PASS | 0 | OB-DC-1-1.md | valid |
| 2026-12-09T03:39Z | RUN-WI-20261204-04-20261208T0723 | QA | 2 | PASS | 0 | QA-1.md | valid |
| 2026-12-09T03:39Z | RUN-WI-20261204-04-20261208T0723 | G4 | - | PASS (awaiting approval) | - | - | QA: PASS (attempt 2); DC: PASS (attempt 2) |
| 2026-12-09T03:45Z | RUN-WI-20261204-04-20261208T0723 | G4 approval | - | PASS | - | - | approved by Virgo ("Merge to main") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L2 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L3 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L4 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L5 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L6 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L7 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L8 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L9 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L10 done by Virgo ("Close the met rows") |
| 2026-12-09T03:48Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L11 done by Virgo ("Close the met rows") |
| 2026-12-09T03:49Z | RUN-WI-20261204-04-20261208T0723 | Launch | - | - | - | launch.md | L12 done by Virgo ("L1 waits, L12 to backlog") |

# Delivery report: WI-20261204-04

**Run:** RUN-WI-20261204-04-20261208T0723
**Work item:** WI-20261204-04
**State:** merge approved, not launched (no launch checklist yet: run_ledger.py launch docs/delivery/WI-20261204-04)
**Risk tier:** leaf · **Flag:** none
**Generated:** 2026-12-09T03:45Z
**Not applicable lanes:** DB, WF, BE, MO

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PASS | FE: PASS (attempt 12) |
| G3 | PASS | RV[engineering:code-review (check_sprites)]: PASS (attempt 2); RV[engineering:code-review (helpers)]: PASS (attempt 2) |
| G4 | PASS | QA: PASS (attempt 2); DC: PASS (attempt 2) |
| G5 | PENDING | no launch checklist yet: run_ledger.py launch docs/delivery/WI-20261204-04 |

**Attempts per lane:** DC=2, FE=12, OB=2, QA=2, RV[engineering:code-review (check_sprites)]=2, RV[engineering:code-review (helpers)]=2

### Lane timing

**Wall clock, first lane start to last lane return:** 1179 min. **Sum of lane times:** 1199 min. **Slowest lane:** QA attempt 1 (1179 min). **Subagent tokens:** 0 (opus 0). **First-attempt passes:** 1/2 (routing data: `lane_tools.py route` reads this across runs).

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 07:57Z | 08:10Z | 0 | 0 |
| DC | 1 | sonnet | medium | 02:54Z | 03:14Z | 20 | — |
| QA | 1 | sonnet | medium | 07:57Z | 03:36Z | 1179 | — |
| RV-fe | 1 | opus | high | 02:54Z | — | open | — |

## 2. Acceptance criteria

| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | met | met at the pilot; requirements pinned, venv in use |
| AC-FE-02 | FE | met | self-test exit 0; every batch check exit 0 |
| AC-FE-03 | FE | met | self-test exit 0 |
| AC-FE-04 | FE | met | concepts-only exit 0 for batches 1 to 8 |
| AC-FE-05 | FE | met | met at the pilot gate |
| AC-FE-06 | FE | met | gates pilot and 1 to 8 recorded; --gates --public-guard exit 0 |
| AC-FE-07 | FE | met | batch reports 1 to 8, each gate recorded from Virgo's own message |
| AC-FE-08 | FE | met | --totals exit 0, N+M = 195 |
| AC-FE-09 | FE | n/a | no card file supplied; T-FE-10 run after batch 8, exit 0 |
| AC-FE-10 | FE | met | code_anims and code_pack self-tests exit 0 |
| AC-FE-02 | RV[engineering:code-review (check_sprites)] | met | clauses (a) to (l), --totals, --gates, --public-guard, --portraits, --concepts-only, --report and --self-test match the Brief; RV1-01 to RV1-06 are closed |
| AC-FE-07 | RV[engineering:code-review (check_sprites)] | met | RV1-07 is an open S4 note, not a gap in the AC |
| AC-FE-01 | RV[engineering:code-review (helpers)] | met | unchanged since attempt 1 |
| AC-FE-03 | RV[engineering:code-review (helpers)] | met | unchanged since attempt 1 |
| AC-FE-10 | RV[engineering:code-review (helpers)] | met | RV2-01, RV2-02 and RV2-03 closed at 3da9276; self-tests exit 0 |
| AC-DC-01 | DC | met | grep prints 7; doc_audit exit 0, both re-run at b6106ea |

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| TC-01 | QA | met | TC-01 runner steps, exit 0 x6 and 1 x1 (6-frame idle) |
| TC-02 | QA | met | TC-02 runner steps, exit 1 naming V001 (b) |
| TC-03 | QA | met | TC-03 runner steps, exit 1 x3 (c) |
| TC-04 | QA | met | TC-04 runner steps, exit 1 for stray alpha, exit 0 on packed output |
| TC-05 | QA | met | TC-05 runner steps, exit 1 x4 (g)(g)(f)(e); centroid 49 case exit 0 |
| TC-06 | QA | met | TC-06 runner steps, exit 0 with (h) warning; just under no warning; --totals exit 1 |
| TC-07 | QA | met | TC-07 runner steps, exit 1 x3 (i) |
| TC-08 | QA | met | TC-08 runner steps, exit 1 for concept and for .svg and .json rig (j) |
| TC-09 | QA | met | TC-09 runner steps, exit 0 x5 |
| TC-10 | QA | met | the sixteen TC-10 rows under Checks run above, exit codes 0 or 1 as stated |
| TC-11 | QA | met | TC-11 runner steps: real totals exit 0, N+M=195, 194 roles exit 1, patched limit exit 1 and 0 |
| TC-12 | QA | n/a | ledger ruling: no card file; AC-FE-09 n/a. The T-FE-10 command exits 0 on the empty folder (TC-12 step, exit 0) |
| TC-13 | QA | met | TC-13 runner step: tc13_inproc.py exit 0 (112 frames, warnings, public guard, changed sheet exits 2) |
| TC-14 | QA | met | TC-14 runner steps, exit 0 x3 and 1 x2 (missing arm_f, second run) |
| TC-Q01 | QA | met | Checks run, TC-Q01 row |
| TC-Q02 | QA | met | Checks run, TC-Q02 row |
| TC-Q03 | QA | met | Checks run, TC-Q03 row |
| TC-Q04 | QA | met | TC-Q04 ignore rules row: three single-path runs, exit 0 each |
| TC-Q05 | QA | met | Checks run, TC-Q05 row |
| TC-Q06 | QA | met | Checks run, TC-Q06 row |
| TC-Q07 | QA | met | Checks run, TC-Q07 row |
| TC-Q08 | QA | met | Checks run, TC-Q08 row |
| TC-Q09 | QA | met | Checks run, TC-Q09 row |
| TC-Q10 | QA | met | Checks run, TC-Q10 row |
| TC-Q11 | QA | met | Checks run, TC-Q11 row |
| TC-Q12 | QA | met | Checks run, TC-Q12 row |
| TC-Q13 | QA | met | Checks run, TC-Q13 row |
| TC-Q14 | QA | met | Checks run, TC-Q14 row |
| TC-Q15 | QA | met | covered by TC-06 (just under and just over 64,000 bytes) |
| TC-Q16 | QA | met | Checks run, TC-Q16 row |
| TC-Q17 | QA | met | Checks run, TC-Q17 row |
| TC-Q21 | QA | met | TC-Q21 nonexistent root row: exit 2 |
| TC-Q22 | QA | met | Checks run, TC-Q22 row |
| TC-Q23 | QA | met | check_sprites self-test row, exit 0 |
| TC-Q24 | QA | met | Checks run, TC-Q24 row |
| TC-Q25 | QA | met | Checks run, TC-Q25 row |
| TC-Q26 | QA | met | covered by the TC-10 rows |
| TC-Q30 | QA | met | Checks run, TC-Q30 row |
| TC-Q31 | QA | met | Checks run, TC-Q31 row |
| TC-Q32 | QA | met | Checks run, TC-Q32 row |
| TC-Q33 | QA | met | Checks run, TC-Q33 row |
| TC-Q35 | QA | met | Checks run, TC-Q35 row |
| TC-Q36 | QA | met | Checks run, TC-Q36 row |
| TC-Q37 | QA | met | Checks run, TC-Q37 row |
| TC-Q38 | QA | met | in-process geometry steps in results.json (1024 x 128, png equals webp, row 119, centroid) |
| TC-Q39 | QA | met | Checks run, TC-Q39 row |
| TC-Q40 | QA | met | Checks run, TC-Q40 row |
| TC-Q41 | QA | met | Checks run, TC-Q41 row |
| TC-Q46 | QA | met | Checks run, TC-Q46 row |
| TC-Q48 | QA | met | in-process comparison with the independent A-86 computation, results.json |
| TC-Q50 | QA | met | Checks run, TC-Q50 row |
| TC-Q51 | QA | met | Checks run, TC-Q51 row |
| TC-Q18, Q19, Q20, Q27, Q29, Q34 | QA | n/a | manual: need hash-crafted cells, a doctored sheet (not saved), a portrait command or card file; Q27 and Q29 are covered by TC-11's 194-role and patched-limit runs |
| TC-Q42, Q43, Q44, Q45, Q47 | QA | n/a | manual: image or prose content reads |
| TC-Q49, Q52 | QA | n/a | Q49 covered by TC-10; Q52 is WI-03 behaviour |

## 4. Findings still open in the latest envelopes

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| RV2-01 | S4-low | RV[engineering:code-review (check_sprites)] | 🟢 Nit from the RV1-03 fix. When `prompts` is malformed, the function returns before the strip sha256 loop, so strip mismatches go unreported. The role still fails (i), so only the detail lines change. | [fixed later / accepted by <name>: <reason>] |
| RV2-02 | S4-low | RV[engineering:code-review (check_sprites)] | 🟢 Nit from the RV1-05 fix. TC-13 says "a copy of the example sheet with one changed pixel", but the test points `EXAMPLE` at a different image (`good/idle.png`). The same sha256 path runs, so the guard is still proven. | [fixed later / accepted by <name>: <reason>] |
| RV1-07 | S4-low | RV[engineering:code-review (check_sprites)] | 🟢 Open, as the coordinator chose. With `--batch` and several roots, the missing-role check runs per root, and a ruled role whose failing set is still in staging fails the batch. It does not block. | [fixed later / accepted by <name>: <reason>] |
| RV2-04 | S4-low | RV[engineering:code-review (helpers)] | 🟢 Open from attempt 1. `el.tag.endswith("g")` also matches the root `{…svg}svg` element; harmless today because rig roots carry no `data-pivot`. | [fixed later / accepted by <name>: <reason>] |
| RV2-05 | S4-low | RV[engineering:code-review (helpers)] | 🟢 Open from attempt 1. The plugin version "agent-sprite-forge 0.6.0" is hard-coded, so provenance would record a stale version after a plugin update without any error. | [fixed later / accepted by <name>: <reason>] |
| RV2-06 | S4-low | RV[engineering:code-review (helpers)] | 🟢 Open from attempt 1. `plugin_qa` keeps only `id/status/value/threshold` of each failing check and drops any other field rig_animate reports. | [fixed later / accepted by <name>: <reason>] |
| RV2-07 | S4-low | RV[engineering:code-review (helpers)] | 🟢 Open from attempt 1. The self-tests do not exercise the CLI exit codes of `main()`, and pack_strips does not test a frame wider than the cell. | [fixed later / accepted by <name>: <reason>] |
| RV2-08 | S4-low | RV[engineering:code-review (helpers)] | 🟢 Open from attempt 1. A missing clip surfaces as a bare `KeyError` (`error: 'run'`), which names neither the role nor the problem. | [fixed later / accepted by <name>: <reason>] |
| RV2-10 | S4-low | RV[engineering:code-review (helpers)] | 🟢 Open from attempt 1. Versions are pinned without hashes; acceptable for a local, hand-run tool venv. | [fixed later / accepted by <name>: <reason>] |
| RV2-11 | S4-low | RV[engineering:code-review (helpers)] | 🟢 New, informational. Because the pilot check no longer skips, deleting a pilot role's folder under `public/art/sprites/` (the Brief's turn-off route, FR-31) makes `code_anims.py --self-test` fail for that role. This is the intended trade for no silent skip. | [fixed later / accepted by <name>: <reason>] |
| OB-06 | S2-high | OB | Note says unrelated characters land "11 to 14 bits" from their nearest example; the table holds 15, 16, 17 and 18 bits for 10 roles (e.g. V001 17, N173 18, N176 18) | [fixed later / accepted by <name>: <reason>] |
| OB-07 | S3-medium | OB | The repo copy still reads "no commit (CLAUDE.md)" and "no commit". The inbox copy of FE-2.md has the fixed results, so the two copies differ | [fixed later / accepted by <name>: <reason>] |

## 5. Approvals

| Gate | Approved by |
|---|---|
| G4 | Virgo ("Merge to main") |

## 6. Rulings and assumptions

**Rulings** (decided by the orchestrator during the build):

- FE lane runs inline in the orchestrating session, not as a spawned worktree agent / why: Virgo asked that the plugin be driven by the active Claude session (handoff.md 2026-12-08); DRV-05 / cost if wrong: slower wall clock; reversible by spawning the rendered FE-1 prompt
- Master stills attach the example sheet as the only image, labelled style-only with an explicit do-not-copy clause / why: Q-07 bars card art as identity, so no identity image exists; master_still.py then sends the style ref alone. Q-07's 'never first' rule is kept for action sheets, where the master is first / cost if wrong: a model may lean harder on the example; the clause (k) hash and Virgo's lookalike review catch it
- Ignore .forge/ (the sprite plugin's call ledger and CLI run records) / why: plugin bookkeeping, not art; A-98 commits only gate-approved art / cost if wrong: none; remove the line to track it
- QA G-01: TC-13 is in QA scope / why: Brief §9 defines TC-13 and traces it to AC-FE-02/07; the lane row's TC-01 to TC-12 is a slip / cost if wrong: one extra case
- QA G-16: no Playwright; QA executes the cases as shell and Python commands with exit codes / why: Brief §5 QA row: no browser, no screen exists; adding @playwright/test would change package.json for no gain / cost if wrong: the art-tools.spec.ts draft is not run; its cases are run as commands
- Codex masters use the plugin's HD finish, not its pixel finish / why: the example sheet is painted art at sprite size; the pixel finish quantises to one palette with binary alpha, which the example does not have / cost if wrong: if Virgo wants chunkier pixels, re-finish from the kept masters (A-93), no new masters
- Brief v2 (accepted at G0 2026-12-08, intake G0 PASS) continues run RUN-WI-20261204-04-20261208T0723; init is not re-run / why: init refuses an existing ledger; deleting it would lose the v1 pilot history. FE attempt 1's NEEDS-DECISION is answered by Virgo's pilot-gate messages (handoff.md) / cost if wrong: the ledger header still names Brief v1; the report must say v2 governs from this row
- Batch 1 report observer: round 2 findings OB-06 (k range) and OB-07 (envelope copy) fixed and verified by script; no third observer round / why: two-round cap per the orchestrator; both fixes are mechanical and checked (range computed from the table, copy synced) / cost if wrong: a missed wording slip in the batch report
- Batch reports give batch-level minutes, not per-role minutes (AC-FE-07) / why: rigs are authored in groups of 6 or 7 in one pass; a per-role split would be invented; the batch average and the A-102 target are reported instead / cost if wrong: a slow role could hide inside the batch average; Virgo can ask for timed single-role takes
- Batch 3 report observer findings OB-01 to OB-04 fixed and verified by grep; no second observer round / why: OB-01 was a copied gate number in the envelope (now gate 3, 0 'gate 2' left); OB-02 to OB-04 are wording, fixed in the generator / cost if wrong: a missed wording slip
- Batch 4 report observer OB-01 (I150 missing from re-renders) and OB-02 (command not pasted) fixed and verified by grep; no second observer round / why: OB-01 was already fixed while the observer ran (generator now counts render folders, since failed packs are not logged); OB-02 is a paste / cost if wrong: a missed wording slip
- Batch 5 report observer OB-01 to OB-03 fixed and verified by grep; no second observer round / why: OB-01 and OB-02 were review bullets duplicated by the notes argument (one Concepts and one Lookalikes bullet now); OB-03 adds a pointer to the Brief's assumptions in the generator. The observer's envelope header names Brief v1 by mistake; FE-6 and the report name v2 / cost if wrong: a missed wording slip
- RV-fe reviews with engineering:code-review, as the accepted Brief v2's lane table names, not the routed default nextjs-reviewer-agent; RV prompt edited to v2 and that skill / why: the diff is Python tooling under tools/art and .gitignore; no Next.js code exists in this WI; the accepted Brief is the contract / cost if wrong: a Python-blind spot if engineering:code-review misses something nextjs-reviewer would catch; low, since the latter targets React and Next.js
- Review split across two engineering:code-review reviewers (Virgo: "Two reviewers"): RV-cr attempt 1 reviews tools/art/check_sprites.py (792 lines), RV-cr attempt 2 reviews code_anims.py, code_pack.py, pack_strips.py, requirements.txt and .gitignore (513 lines); Reviewers header line edited to name both units / why: the scoped diff is 1,305 lines, over the 1,000-line leaf limit; the full branch diff (185,061 lines) is almost all sprite assets, which Virgo judges at the gates, not RV; init refuses an existing ledger, so the header is the only place the reviewer list lives / cost if wrong: a hand edit to the ledger header; if wrong, G3 waits on a reviewer name that never reports, which is visible at once
- QA TC-12 (portraits) is n/a in this run; TC-11 runs against the real tree of 195 role folders / why: Virgo supplied no card file, so AC-FE-09 is n/a (FE-12); T-FE-10's command (check_sprites.py --portraits public/art/portraits) exits 0 on the empty set and its synthetic cases are in the checker self-test / cost if wrong: a portrait defect would surface only when the first card file arrives; T-FE-10 runs then
- QA F-01 / TC-Q04: T-FE-01's ignore check runs as one git check-ignore -q per path (.venv-art, art/work, art/pilot), each exit 0 / why: git check-ignore accepts -q with a single path only, so the Brief's one-line command exits 128 whatever the rules say; the AC (paths ignored) is unchanged, only its proving command is / cost if wrong: none to the product; the Brief's command text stays wrong until the next Brief version, noted as a follow-up

**Assumptions the lanes made:**

- DC-1: Later commits after 3da9276 touched only tools/art/check_sprites.py and qa/report; the README is unaffected. Its clause descriptions follow the Brief's AC-FE-02, not the later checker edits.
- FE-1: The lane ran inline in the orchestrating session (ruling recorded), so no worktree or branch; nothing committed, per CLAUDE.md.
- FE-1: Master stills attach the example sheet as the only image, style-only (ruling recorded).
- FE-1: Code-drawn rigs share one clip timing table; each role's rig (body, costume, props, secondary bones) is hand-written.
- FE-1: Pilot helper scripts (code_anims.py, code_pack.py, make_board.py) live in git-ignored art/work/, since the Brief's task list names no board tool.
- FE-10: Minutes were reported per batch, not per role (ruling recorded).
- FE-11: Minutes were reported per batch, not per role (ruling recorded).
- FE-12: Minutes were reported per batch, not per role (ruling recorded).
- FE-2: Lane inline in the orchestrating session (ruling). Board and contact scripts stay in git-ignored art/work (A-103).
- FE-2: Per-role minutes are the batch average; the rigs were drawn in groups.
- FE-3: Same tools and template as batch 1; no rig needed a re-render.
- FE-4: Same tools and template as batch 1; I147 re-rendered once to clear a clause (k) warning.
- FE-5: Same tools and template as batches 1 to 3. Minutes are reported per batch (ruling recorded).
- FE-6: Same tools and template as batches 1 to 4. Minutes are reported per batch (ruling recorded).
- FE-7: Same tools and template as batches 1 to 5. Minutes are reported per batch (ruling recorded).
- FE-8: Same tools and template as batches 1 to 6. Minutes are reported per batch (ruling recorded).
- FE-9: Same tools and template as batches 1 to 7. Minutes are reported per batch (ruling recorded).
- QA-1: Same as attempt 1: fixture strips use the checker repo's `synth_figure` and `write_set` helpers; the checker under test always ran as a CLI against a copy of tools/art; the example sheet is symlinked, never copied or saved, and TC-13 reads it in memory.
- QA-1: (e) is 64 ± 16 and the (h) threshold is 64,000 bytes, per v2; superseded v1 items (Codex route, ±12 centroid, 128 px bands, 640 KB) are not run.
- QA-1: Rows that say "Checks run, <TC> row" refer to that case's commands tagged in commands.json (each with its exit code); the per-case summary rows are in the table above.
- RV-cr-1: The review prompt names branch feat/WI-20261204-04, but the checkout is `main` and tools/ is untracked. I reviewed the working tree, which matches cr1.diff byte for byte.
- RV-cr-1: The skill's reference files (review-dimensions.md, security-review.md) do not exist in the engineering:code-review skill folder (only SKILL.md), so I used the review dimensions in SKILL.md. No dependency changes, so version-awareness.md was not needed.
- RV-cr-1: No tier escalation: the diff stays inside tools/art/, which nothing in src/ imports (cr.impact.md). The tool only reads local files. Security: there is no network, no shell and no deserialization beyond `json`. Provenance `file` paths can point outside the folder, but they are only hashed and read, which is low risk for a tool run by hand.
- RV-cr-1b: `main` is still checked out. I read the branch content through the working tree, which is identical to the branch file. I did not switch branches or commit.
- RV-cr-2: The checkout is on `main`, not `feat/WI-20261204-04`. The files under review are untracked working-tree files, and they byte-match cr2.diff, so the review stands for that content.
- RV-cr-2: The prompt names reference files (review-dimensions.md, security-review.md, version-awareness.md). The installed engineering:code-review skill ships only SKILL.md, so its four built-in dimensions were used. No `principles.md` or `conventions.md` steering is approved, so no rule IDs are cited.
- RV-cr-2: The dependency pins were not checked against upstream advisories (no web lookups allowed).
- RV-cr-2b: Verified fixed at 3da9276: RV2-01 (code_pack.py:45-46, the stage folder is created beside the set folder after `out.parent.mkdir`, so the rename stays on one volume; the name check runs before the mkdir), RV2-02 (code_pack.py:43-44, spec names must equal `{rid}.rig.svg` and `{rid}.anim.json`, with a new self-test case), RV2-03 (code_anims.py:152-156, the pilot check reads committed public/art/sprites files and fails instead of skipping), RV2-09 (unused numpy import removed; no `np.` use left).
- RV-cr-2b: main stays checked out; the files under review were compared byte for byte with commit 3da9276.


## 7. Follow-ups

Moved to the backlog by Virgo on 2026-12-09 ("L1 waits, L12 to backlog"). All are optional and none blocks; one debt WI candidate holds them.

**WI candidate (type `debt`): art tools tidy-up**

| ID | Severity | Item |
|---|---|---|
| RV1-07 | S4 | `check_sprites.py --batch` with several roots checks missing roles per root; a ruled role whose failing set is still in staging fails the batch |
| RV1-08 | S4 | (reviewer's attempt-2 nit, filed as "RV2-01" in RV-cr-1b) a malformed `prompts` list returns before the strip sha256 loop, so strip mismatches go unreported; the role still fails (i) |
| RV1-09 | S4 | (filed as "RV2-02" in RV-cr-1b) TC-13's self-test points the sheet at a different image instead of a one-pixel change; same checksum path |
| RV2-04 | S4 | `code_anims.py` tag test also matches the `<svg>` root |
| RV2-05 | S4 | `code_pack.py` hard-codes the plugin version in provenance |
| RV2-06 | S4 | `plugin_qa` keeps only id, status, value and threshold of each failed check |
| RV2-07 | S4 | self-tests do not cover the CLI exit codes of `pack_strips.py` and `code_pack.py`, or a frame wider than the cell |
| RV2-08 | S4 | a missing clip in `code_pack.py` surfaces as a bare `KeyError` |
| RV2-10 | S4 | `tools/art/requirements.txt` pins without hashes (acceptable for a local tool venv) |
| RV2-11 | S4 | withdrawing a pilot role (deleting its public folder, FR-31) makes `code_anims.py --self-test` fail; drop its `ROLE_SWING` entry in the same change |
| F-01 | S3 | the Brief's T-FE-01 command `git check-ignore -q .venv-art art/work art/pilot` exits 128 (git allows `-q` with one path); correct it to one call per path in the next Brief version (ruling recorded) |

**Waiting, not backlog:** launch row L1 (the merged commit runs in the target environment) waits until WI-02 or WI-03 maps the sprites into a screen; then one role is checked there and L1 closes.

**Carried decisions for Virgo:** the checker numbers (c), (f), (g) and (k) stay provisional (A-97); clause (k)'s 10-bit warning sits 1 bit below the closest unrelated art, so the eye review stays the real lookalike guard.

## 8. Read by a person before the merge

- None: a leaf work item

**Recorded at G4:** nothing recorded

## 9. Launch

Not started. `run_ledger.py launch docs/delivery/WI-20261204-04` writes the checklist.

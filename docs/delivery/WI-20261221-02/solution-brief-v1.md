# SB-WI-20261221-02-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261221-02-v1
**Work item:** WI-20261221-02
**Type:** feature
**Version:** 1
**Track:** fast
**Status:** accepted
**Risk tier:** leaf (new files only: standalone tools in `tools/art/` that `src/` never imports, and images under `art/`; nothing under `public/` or `src/` changes; no shared module, contract, account or money. A revert does not undo the git history cost, at most 97.5 MB, RK-58)
**Readiness:** RR-WI-20261221-02-r1 (READY-WITH-ASSUMPTIONS), embedded in §0
**ADR:** none (fast track: Y-statement in §0; no architecture choice, the route is Virgo's)
**Analysis record:** none (fast track: §0)
**Date:** 2026-12-21
**Source:** `docs/discovery/werewolf-chase/wi-20261221-02/requirements-delta.md` (requirements v11 delta, accepted by Virgo at P2 on 2026-12-21, "Accept delta (Recommended)"; Q-116 to Q-124 as recommended), Epic-9 Stories 9.1 and 9.2, Task 9.a; `handoff.md` section "WI-20261221-02 shape"
**Base:** `main` at `2af880c` (the start commit for NFR-75)
**Precedent:** SB-WI-20261204-04-v2 (pilot gate, then 8 batch gates; tools in `tools/art/` with `--self-test`; venv `.venv-art`)

**In one line:** one Christmas outfit sheet per role through the Codex route on Virgo's sign-in, referencing only the role's own shipped art; pilot of four, then 8 gated batches; approved sheets committed as WebP with provenance; the game unchanged. Decision and accepted cost: §0.

**Decisions for Virgo at G0:** accept v1 with A-533 to A-540 (§12), including the re-take round R after gate 8 (A-539).

## 0. Fast-track decision record

| Eligibility | Holds |
|---|---|
| At most two active build lanes (DB, WF, BE, FE, MO) | yes: FE only |
| No new technology without an incumbent in the project | yes: agent-sprite-forge, Pillow, resvg-py and `.venv-art` are incumbents from WI-04; the Codex route was verified 2026-12-21 |
| No destructive or non-additive data change, no public API break | yes: new files only; deletions touch git-ignored takes only (FR-166) |
| Not security-sensitive (authentication, authorization, payments, personal data) | yes: Virgo's own Codex sign-in; Claude enters no key (FR-158) |
| Decision is reversible within one sprint | yes: delete or revert `art/concept-sheets/`; the git history cost stays (RK-58, accepted by Virgo at Q-117) |
| No new app permission, privacy-manifest entry, minimum-OS raise or store-policy change | yes |
| Risk tier is leaf: no shared module, existing public contract, transaction boundary or state machine changes (contract §5a) | yes |

### Readiness: RR-WI-20261221-02-r1

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Lenses applied: all ten. Value, security-compliance and conflict with ADR-002 are clean (ADR-002 governs shipped sprites; these sheets ship nothing, BR-27).

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-160, FR-169 | completeness | If every take of a role's second pass is dropped before a gate, no requirement says what happens | `requirements-delta.observer.r2.md` row m-14; Q-123 | The role is shown on the board as "proposed missing" and, once Virgo's gate is recorded, listed under that gate's `missing`; no further call (AC-FE-05 (c)) | A-538 | answered | no |
| CH-02 | FR-165 | feasibility | "No ledger row is written" on a banned word only holds if the check runs before `route_media.py` is called | `route_media.py` writes the `reserved` row first | The prompt builder runs the check and writes no `prompt.txt` on a match; the lane never edits `prompt.txt` by hand (AC-FE-01 (c), FAQ Q-04) | Brief | answered | no |
| CH-03 | FR-162, FR-169 | consistency | Gate records: WI-04's `art/batches/batches.json` `gates` are sprite gates; mixing sheet gates in would make its checker read them | `batches.json` gate entries for WI-04 | Sheet gates go in a new `art/concept-sheets/gates.json`; membership is still read from `batches.json` | A-536 | answered | no |
| CH-04 | NFR-70 | edge-case | Take counts cannot be read from take folders, since FR-166 deletes them | FR-166 | Count reservations in `.forge/ledger.jsonl` whose job folder is under `art/work/concept-sheets/<id>/` | A-537 | answered | no |
| CH-05 | NFR-71 | nfr | "Session time per role" has no stated clock | NFR-71 | Measured from the role's first `reserved` row to its last `done` or `failed` row in the ledger, plus prompt build time from the input folder's mtime | A-535 | answered | no |
| CH-06 | NFR-75 | feasibility | Building `dist/` at the start commit needs a second checkout and install | NFR-75 | Prove it by inputs: no path outside `art/`, `tools/art/`, `docs/` changes, so every build input is the start commit's | A-533 | answered | no |
| CH-07 | NFR-69 | edge-case | A detailed sheet may not fit 500,000 bytes at good quality | verify PNG 1.1 MB; no WebP measured | Quality ladder 90 down to 50 in steps of 5, measured on every take before the gate (`--fit`); a take that still exceeds is dropped, never resized | A-534 | answered | no |
| CH-08 | FR-169 | edge-case | A role rejected at gate 8 has no "next gate" | FR-162 membership ends at batch 8 | One re-take round "R" after gate 8 for those roles, with its own board and gate | A-539 | answered | no |

**Definition of Ready:** DoR-01 met · DoR-02 met · DoR-03 met · DoR-04 met (A-533 to A-540) · DoR-05 met · DoR-06 n/a (no UI in the game) · DoR-07 met · DoR-08 met · DoR-09 met

### Options

| Option | Approach | Drivers it serves | Main cost | Verdict |
|---|---|---|---|---|
| OPT-0 | Defer: no sheets this season | DRV-05, DRV-06 | No Christmas design reference; a later sprite item starts blank | rejected: Virgo asked for the sheets and accepted the delta |
| OPT-1 | One Codex `image_gen` call per take renders the whole sheet, labels included (Q-121), from a prompt built by a tool and two references from the role's shipped set; Virgo judges every sheet at a gate | DRV-01 to DRV-06 | Drift and garbled labels (RK-52, RK-53); up to 1,170 quota calls; tools about 580 lines | chosen |
| OPT-2 | The model draws only the front and back views; code composes the frame, panels, swatches and typed labels with Pillow | DRV-01 (no garbled labels) | Panels need component art the model is not asked for; contradicts Q-121 and Virgo's layout; tools about 980 lines (OPT-1's plus a layout engine of about 400) | rejected |
| OPT-3 | Code-drawn sheets with codeart2d, no image model | DRV-05 | Hours per sheet for 195 detailed illustrations; FR-158 forbids the switch without Virgo's say | rejected |

### Decision

> In the context of 195 roles needing a Christmas outfit concept sheet each, facing invented views and model-drawn labels, we decided for OPT-1 and neglected OPT-2 and OPT-3, to achieve the layout Virgo described at $0 through his Codex sign-in, accepting up to 6 takes per role and missing roles where two passes fail.

We accept model drift and the review time of 9 gates (plus round R if needed) because the gate is the only judge of "the same character" (Q-120) and no check can replace it. **Revisit when:** the Codex route loses its image tool (FR-158), or Virgo finds the rejection rate too high at a gate.

## 2. Goal

Every role has a Christmas outfit concept sheet Virgo approved as the same character (G-09). **Done when:** AC-FE-06 passes.

## 3. Chosen approach

**Figure: Nothing reaches git until Virgo's quoted words are in gates.json; the shipped sprite is only read**

```mermaid
flowchart LR
    R["roster + concept_en"] --> P["sheet_prompt.py: prompt.txt, ref-rig.png, ref-idle.png"]
    S["public/art/sprites/id (read only)"] --> P
    P -->|"route_media.py image --route codex-cli"| T["take: art/work/concept-sheets/id/pP-tT"]
    T --> B["sheet_board.py: board PNG"]
    B -->|"Virgo's words, quoted in handoff.md"| G["art/concept-sheets/gates.json"]
    G --> A["check_sheets.py --approve: sheet.webp + provenance.json"]
    T -. ledger rows .-> L[".forge/ledger.jsonl"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Virgo looks at a sheet beside the shipped sprite | Approved at the gate as the same character: face, build, species, identity colours, signature prop (Q-120); 0 garbled labels on an approved sheet (NFR-74) |
| DRV-02 | A batch is made | ≤ 3 takes per pass, ≤ 6 per role; every ledger row `reservedUsd` 0.0 (NFR-70) |
| DRV-03 | Session time | ≤ 8 minutes per role on average over a batch; pilot board by 2026-12-22 within 1 hour; batch of 25 within 3.5 hours (NFR-71) |
| DRV-04 | A sheet is committed | 1536 × 1024 WebP ≤ 500,000 bytes; all ≤ 97.5 MB; provenance sha256 matches (NFR-69, NFR-73) |
| DRV-05 | Rights | 0 banned words in prompts and provenance; references only the role's own shipped files (FR-156, FR-165, BR-28) |
| DRV-06 | The game | 0 files changed under `public/` and `src/` (NFR-75); disk ≥ 10 GiB free at each start (FR-168) |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable | - | - | - |
| WF | camunda-senior-agent | not applicable | - | - | - |
| BE | backend-principal-agent | not applicable | - | - | - |
| FE | nextjs-principal-agent as the art lane, as in WI-04: writes Python tools and drives `route_media.py` inline | `tools/art/sheet_prompt.py`, `tools/art/sheet_board.py`, `tools/art/check_sheets.py`; `art/concept-sheets/`; pilot and batch reports under `docs/delivery/WI-20261221-02/` | AC-FE-01 to AC-FE-06 | G0; pilot gate before batch 1; gate k-1 before batch k | tools with self-tests, sheets, provenance, boards (git-ignored), reports with reservation ids |
| MO | mobile-principal-agent | not applicable | - | - | - |
| RV | engineering:code-review (Python; as WI-04) | diff of `tools/art/**`. Virgo judges the images at the gates | reviewer PASS; no open S1/S2 | FE tools tasks | one review envelope |
| QA | playwright-qa-agent | TC-01 to TC-12 as self-tests and checker runs; no browser | all TC pass | G3 | run report with exit codes |
| DC | technical-writer-agent | `art/README.md` section "Christmas concept sheets" | AC-DC-01 | G3 | doc diff, doc_audit report |

**Take procedure** (FE lane, every take; `FORGE` = `/Users/devvirgo/.claude/plugins/cache/agent-sprite-forge/agent-sprite-forge/0.6.0/skills/generate2dmedia/scripts`):

```bash
.venv-art/bin/python tools/art/sheet_prompt.py <id> --pass <p> --take <t> [--change "<Virgo's words>"] --out art/work/concept-sheets/<id>/p<p>-t<t>-in
.venv-art/bin/python $FORGE/route_media.py image --route codex-cli --project-dir . \
  --prompt-file art/work/concept-sheets/<id>/p<p>-t<t>-in/prompt.txt \
  --reference art/work/concept-sheets/<id>/p<p>-t<t>-in/ref-rig.png \
  --reference art/work/concept-sheets/<id>/p<p>-t<t>-in/ref-idle.png \
  --size 1536x1024 --purpose "WI-20261221-02 <id> p<p>-t<t>" \
  --out-dir art/work/concept-sheets/<id>/p<p>-t<t>
```

Then `check_sheets.py --fit` on the take. Exit 3 (`TOOL_UNAVAILABLE`): stop the item and return NEEDS-DECISION (FR-158). A quota failure: pause, resume after the reset (Q-122).

**Acceptance criteria:**

Lettered clauses are separate self-test cases named by letter.

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | `tools/art/sheet_prompt.py <id> --pass p --take t [--change TEXT] --out <new dir>`: **(a)** writes `ref-rig.png` (the role's `<id>.rig.svg` rendered with resvg-py to 1024 px tall) and `ref-idle.png` (cell 0 of `idle.png`, 128 × 128, scaled 4× nearest to 512 × 512) (FR-156); **(b)** writes `prompt.txt` from one fixed template holding FR-155's title, layout, five panel names, four swatches with hex, tartan swatch, three variant names, style and size 1536 × 1024, FR-157's skin rule, English labels (Q-116), and only `name_en`, `faction`, `ability_en`, `concept_en` and `--change`; and `labels.txt` (A-540); **(c)** exits 1 and writes nothing when the prompt holds a whole word "Ultimate Deluxe", "official" or "chính thức", case-insensitive; "unofficial" passes (FR-165); **(d)** exits 1 if a reference's sha256 equals `run-cycle-reference.png`'s or its source is outside `public/art/sprites/<id>/`; **(e)** exits 1 for t > 3, p > 2, or when the ledger already holds 6 reservations for the role (A-537); **(f)** exits 1 when free space is below 10 GiB (FR-168); **(g)** exits 1 for an unknown id or a role with no concept; **(h)** refuses an existing `--out` | `.venv-art/bin/python tools/art/sheet_prompt.py --self-test` |
| AC-FE-02 | `tools/art/check_sheets.py`: **(a)** `--approve <id> --take <take dir> --gate <pilot\|1..8\|R>` refuses unless `gates.json` holds that gate with the id in `approved`; writes `art/concept-sheets/<id>/sheet.webp` (lossy, 1536 × 1024, quality ladder of A-534, ≤ 500,000 bytes or exit 1) and `provenance.json` with every FR-164 field; copies the raw PNG to `art/work/concept-sheets/<id>/approved.png`; then, after provenance is written from the chosen take's `job.json`, deletes all the role's take and `-in` folders, the chosen one last (FR-166); **(b)** `art/concept-sheets --ids\|--batch\|--all` exits 1 naming id and clause for: wrong size or format, over 500,000 bytes, missing provenance field, disclosure not exactly "image model output", sha256 mismatch, route not `codex-cli`, banned word in provenance, no approving gate; **(c)** `--totals` prints approved N, missing M by id, total bytes; exits 0 only if N + M = 195 and bytes ≤ 97,500,000; **(d)** `--guard <start>` exits 1 if any committed or working-tree path changed since `<start>` lies under `public/` or `src/`, or outside `art/`, `tools/art/`, `docs/` (A-533); **(e)** `--preflight` runs `route_media.py resolve --kind image --route codex-cli --references 2`, the 10 GiB free check (FR-168) and the 3 GB cap on `art/work/concept-sheets/` (NFR-72), printing the Codex CLI version, free space and folder size; exits 1 on any failing; **(f)** `--ledger <gate>` exits 1 if a reservation of that gate's roles lacks a `done` or `failed` row, has `reservedUsd` other than 0.0, or a role exceeds 6; prints reservation ids per role (FR-159); **(g)** `--fit <take dir>` runs (a)'s quality ladder to a temporary file, prints the bytes and quality, and exits 1 when 500,000 bytes is not reached at 50 (the take is then dropped before the gate, A-534); **(h)** gate membership: `pilot` is the four ids of FR-161; `k` is `batches.json` batch k less those four, plus gate k-1's `rejected`; `R` is gate 8's `rejected`. A first rejection goes in `rejected` only; a second rejection, or a second pass all dropped, goes in `missing` only, so every `rejected` role has a pass left. Each clause (a) to (h) is a self-test case | `.venv-art/bin/python tools/art/check_sheets.py --self-test` |
| AC-FE-03 | `tools/art/sheet_board.py --gate <g> --picks <json> --out <png>` draws one row per role: the chosen take, the shipped idle frame at 4×, `concept_en`, "take p-t" with the other takes' numbers and drop reasons, and `labels.txt`; a role with no take left shows "proposed missing" (FR-163) | `.venv-art/bin/python tools/art/sheet_board.py --self-test` |
| AC-FE-04 | Pilot: V001, W076, I131, N172, one pass each (a second before the gate if the first is all dropped, FR-160). Board in `art/work/concept-sheets/boards/pilot.png`; `docs/delivery/WI-20261221-02/pilot/pilot-report.md` has one row per role with takes, drop reasons, reservation ids, minutes (A-535) and the pick; rows start `| <id> |`; the lane returns NEEDS-DECISION. No batch call before `gates.json` holds the pilot entry. After it, every approved role passes (a) and (b) of AC-FE-02 | `.venv-art/bin/python tools/art/check_sheets.py --preflight && .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4` exit 0; after the gate `.venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot` exit 0 |
| AC-FE-05 | Batch k = 1 to 8, each after gate k-1 (the pilot gate for k = 1): **(a)** members are `batches.json` batch k less the pilot roles (21, 25, 25, 25, 25, 25, 25, 20), plus gate k-1's `rejected` (AC-FE-02 (h)), re-taken with Virgo's stated change as `--change` (FR-169); **(b)** board and `batches/batch-<k>-report.md` as AC-FE-04; **(c)** a role whose second pass is all dropped, or that is rejected a second time, is shown "proposed missing" and gets no further call (CH-01, Q-123); **(d)** after gate 8, roles rejected there get round "R" (A-539) | per batch: `.venv-art/bin/python tools/art/check_sheets.py --preflight && .venv-art/bin/python tools/art/check_sheets.py --ledger <k>`; after gate k: `.venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch <k> && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c` |
| AC-FE-06 | Close: every role is approved or listed missing in `gates.json`; the closing report names each missing role; NFR-75 holds | `.venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --all && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c` |
| AC-DC-01 | `art/README.md` has a section "Christmas concept sheets": the route and the stop rule (FR-158), the take procedure, the take caps, the gate file, the disclosure, the rights rules (BR-28), and that the game never loads the sheets (BR-27) | `grep -q '^## Christmas concept sheets$' art/README.md` and doc_audit.py exit 0 |

**Tasks:**

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `tools/art/sheet_prompt.py` with self-test, about 180 lines | `.venv-art/bin/python tools/art/sheet_prompt.py --self-test` |
| T-FE-02 | FE | AC-FE-02 | `tools/art/check_sheets.py` with self-test, about 280 lines; `art/concept-sheets/gates.json` created empty (`{"gates": []}`) | `.venv-art/bin/python tools/art/check_sheets.py --self-test` |
| T-FE-03 | FE | AC-FE-03 | `tools/art/sheet_board.py` with self-test, about 120 lines | `.venv-art/bin/python tools/art/sheet_board.py --self-test` |
| T-FE-04 | FE | AC-FE-04 | pilot takes, board, `pilot/pilot-report.md`; returns NEEDS-DECISION; after the gate, `--approve` per approved role; runs AC-FE-04's full check (the command here is its pre-gate part) | `.venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4` |
| T-FE-05 | FE | AC-FE-05 | batch k, once per k = 1 to 8 (and R), each after the gate before it; runs AC-FE-05's full check (the command here is a subset) | `.venv-art/bin/python tools/art/check_sheets.py --ledger <k> && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c` |
| T-FE-06 | FE | AC-FE-06 | closing report `docs/delivery/WI-20261221-02/batches/closing-report.md` | `.venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c` |
| T-DC-01 | DC | AC-DC-01 | `art/README.md` | `grep -q '^## Christmas concept sheets$' art/README.md` |

## 6. Data delta

**Migration intent:** additive (new committed files; no database)

```dbml
Table gate_entry {
  gate varchar [note: 'pilot, 1..8 or R; file art/concept-sheets/gates.json, recorded only by the orchestrator from Virgo words quoted in handoff.md']
  date varchar
  quote varchar
  approved varchar [note: 'list of role ids']
  rejected varchar [note: 'map role id to Virgo stated change; first rejection only']
  missing varchar [note: 'list of role ids, Q-123: second rejection or second pass all dropped']
}

Table sheet_provenance {
  role_id varchar [pk, note: 'art/concept-sheets/<id>/provenance.json']
  route varchar [note: 'codex-cli']
  model varchar [note: 'as the route reported, e.g. codex-image_gen']
  codex_cli_version varchar
  reservation_id varchar
  prompt_sha256 varchar
  reference_sha256 varchar [note: 'one per reference']
  raw_sha256 varchar
  file_sha256 varchar
  take varchar [note: 'pP-tT']
  gate varchar [ref: > gate_entry.gate]
  date varchar
  disclosure varchar [note: 'image model output']
}
```

### Process delta

not applicable

## 7. API sketch

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| CLI | `sheet_prompt.py <id>` | `--pass --take [--change] --out` | input folder: `prompt.txt`, `labels.txt`, `ref-rig.png`, `ref-idle.png` | exit 1 naming clause (c) to (h) |
| CLI | `route_media.py image` (plugin, unchanged) | take procedure above | `generated.png`, `job.json`; ledger rows | exit 3 no image tool: stop |
| CLI | `sheet_board.py` | `--gate --picks --out` | board PNG | exit 1 on a missing take folder |
| CLI | `check_sheets.py` | `--approve`, validate, `--totals`, `--guard`, `--preflight`, `--ledger` | exit 0, or 1 naming id and clause | as AC-FE-02 |

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Gate board (no game UI) | n/a | "proposed missing" | n/a | AC-FE-03 |

## 9. Test cases

TC-01 covers: AC-FE-01

```gherkin
Scenario: The prompt and references for W076 come only from W076
  When sheet_prompt.py builds W076 pass 1 take 1
  Then ref-rig.png is 1024 px tall and ref-idle.png is 512 x 512
  And no reference has the sha256 of run-cycle-reference.png
  And prompt.txt holds the title "Christmas event outfit – component breakdown", the five panel names, the four hex swatches and the three variant names
  And prompt.txt states the skin rule: face, build, species, identity colours and the signature prop stay
```

TC-02 covers: AC-FE-01, AC-FE-02

```gherkin
Scenario Outline: Banned words block, "unofficial" passes
  Given a concept or change text holding "<text>"
  When the prompt is built
  Then the builder exits <code>
  Examples:
    | text                  | code |
    | official look         | 1    |
    | Ultimate Deluxe style | 1    |
    | chính thức            | 1    |
    | unofficial expansion  | 0    |
```

TC-03 covers: AC-FE-01

```gherkin
Scenario: A seventh take is refused
  Given the ledger holds 6 reservations under art/work/concept-sheets/N172/
  When sheet_prompt.py builds N172 pass 2 take 1
  Then it exits 1 and writes no prompt.txt
```

TC-04 covers: AC-FE-01, AC-FE-02

```gherkin
Scenario: Low disk stops before any call
  Given the data volume has 9 GiB free
  When the preflight or the prompt builder runs
  Then it exits 1 and prints the free space
```

TC-05 covers: AC-FE-02

```gherkin
Scenario: The route has no image tool
  Given route_media.py resolve reports TOOL_UNAVAILABLE for codex-cli
  When check_sheets.py --preflight runs
  Then it exits 1 and no image call is made to any route
```

TC-06 covers: AC-FE-02

```gherkin
Scenario: Approval needs a recorded gate
  Given gates.json has no entry approving V001
  When check_sheets.py --approve V001 runs
  Then it exits 1 and art/concept-sheets/V001/ does not exist
```

TC-07 covers: AC-FE-02

```gherkin
Scenario: An approved sheet is committed with provenance
  Given the pilot gate approves V001
  When check_sheets.py --approve V001 --take art/work/concept-sheets/V001/p1-t2 --gate pilot runs
  Then art/concept-sheets/V001/sheet.webp is 1536 x 1024 and at most 500000 bytes
  And provenance.json holds "image model output" and a file sha256 that matches
  And only approved.png remains of V001's takes
```

TC-08 covers: AC-FE-03

```gherkin
Scenario: The board shows each sheet beside its shipped frame
  When sheet_board.py draws a gate of two roles, one with no take left
  Then each row holds the take, the 4x idle frame, concept_en and the label list
  And the second row reads "proposed missing"
```

TC-09 covers: AC-FE-04

```gherkin
Scenario: The pilot makes four sheets and waits
  When the pilot runs
  Then pilot-report.md has rows for V001, W076, I131 and N172 with reservation ids
  And no ledger row names a batch-1 role until gates.json holds the pilot entry
```

TC-10 covers: AC-FE-05

```gherkin
Scenario: A rejected role gets one more pass, then is listed missing
  Given Virgo rejected N172 at the pilot gate with "keep the wolf-pelt hood"
  When batch 1 is made
  Then N172 gets up to 3 takes of pass 2 with that change in prompt.txt
  And if all are dropped or he rejects it again, N172 is "proposed missing" and gets no further call
```

TC-11 covers: AC-FE-06

```gherkin
Scenario: The item closes with the game unchanged
  When check_sheets.py --totals and --guard 2af880c run
  Then approved plus missing is 195, the total is at most 97500000 bytes
  And no changed path lies under public/ or src/
```

TC-12 covers: AC-DC-01

```gherkin
Scenario: The README explains the sheets
  Then art/README.md has the section "Christmas concept sheets" and doc_audit passes
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Invented views or a dropped prop drift from the character (RK-52, RK-55) | high | medium: rejections and missing roles | both references; FR-157 in every prompt; board; second pass with Virgo's change | FE lane, Virgo |
| Garbled labels (RK-53) | medium | low: take dropped or rejected | English only; `labels.txt` on the board; NFR-74 by eye | FE lane, Virgo |
| Codex quota or rate limit stalls batches (RK-54) | medium | low: delay only | pause and resume (Q-122); `--ledger` shows use | FE lane |
| Codex loses its image tool again (RK-59) | low | high: item stops | `--preflight` before the pilot and each batch; stop and ask (FR-158) | FE lane, Virgo |
| Publisher style reproduced (RK-56) | low | high | no publisher image or wording in prompts (FR-156, FR-165); gate review | Virgo |
| Disk fills (RK-57) | medium | medium | 10 GiB stop and 3 GB work cap (`--preflight`); FR-166 deletion; 20 GiB free by `df -h` at writing, 2026-12-21 | FE lane |
| Git history grows by up to 97.5 MB, which a revert does not undo (RK-58) | certain if all approved | low: accepted by Virgo at Q-117 | lossy WebP cap of 500,000 bytes (NFR-69); `--totals` reports the sum | FE lane |

**Irreversible steps needing human approval:** commits and pushes, only when Virgo asks (RK-58). Take deletion is limited to git-ignored `art/work/concept-sheets/`, after the deciding gate (FR-166).

**Human gates:** each is Virgo's own message quoted in `handoff.md`, recorded in `gates.json` by the orchestrator; a report saying "approved" is not a gate.

### Rollout

**Flag:** none: design-reference files that no code path loads (BR-27, NFR-75); nothing to gate
**Kill switch:** delete or revert `art/concept-sheets/<id>/`, under 1 minute; nothing is built or deployed
**Exposure steps:** pilot → pilot gate → batch 1 → gate 1 → … → batch 8 → gate 8 → round R if needed → close
**Launch checks:**
- pilot board by 2026-12-22, within 1 hour of session time (DRV-03)
- every gate: `--ledger <g>` exit 0, all `reservedUsd` 0.0, ≤ 6 takes a role (DRV-02); minutes per role ≤ 8 on average in the report (DRV-03)
- every approval: `check_sheets.py art/concept-sheets --batch <g>` exit 0 (DRV-04, DRV-05)
- close: `--totals` exit 0 with missing roles named (DRV-01, DRV-04); `--guard 2af880c` exit 0 (DRV-06)

**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-155, FR-156, FR-157, BR-28, DRV-05 | AC-FE-01 | TC-01, TC-02 |
| FR-158, Task 9.a, RK-59 | AC-FE-02 (e) | TC-05 |
| FR-159, NFR-70, DRV-02 | AC-FE-01 (e), AC-FE-02 (f) | TC-03 |
| FR-160, FR-161, Story 9.1, NFR-71, DRV-03 | AC-FE-04 | TC-09 |
| FR-162, FR-169, Q-123, Story 9.2 | AC-FE-05 | TC-10 |
| FR-163, NFR-74, DRV-01 | AC-FE-03 | TC-08 |
| FR-164, FR-165, FR-166, NFR-69, NFR-73, DRV-04 | AC-FE-02 (a), (b), (g) | TC-02, TC-06, TC-07 |
| FR-167, NFR-75, BR-27, DRV-06 | AC-FE-02 (d), AC-FE-06 | TC-11 |
| FR-168, NFR-72 | AC-FE-01 (f), AC-FE-02 (e) | TC-04 |
| G-09 | AC-FE-06 | TC-11 |
| DC | AC-DC-01 | TC-12 |

## 12. Open questions and assumptions

Accepting the Brief accepts A-533 to A-540; to decline one, name it.

| ID | Assumption |
|---|---|
| A-533 | NFR-75's `dist/` check is proven by inputs: `--guard 2af880c` shows no change outside `art/`, `tools/art/`, `docs/` |
| A-534 | WebP quality ladder 90 → 50 in steps of 5; a sheet over 500,000 bytes at 50 is a dropped take, never resized |
| A-535 | Session minutes per role are read from the ledger (first `reserved` to last `done` or `failed`) plus prompt build time |
| A-536 | Sheet gates live in a new `art/concept-sheets/gates.json`; WI-04's `batches.json` gives membership only and is not edited |
| A-537 | The 6-take cap is counted from `.forge/ledger.jsonl` reservations whose job folder is under `art/work/concept-sheets/<id>/` |
| A-538 | A role whose second pass is all dropped before a gate is shown "proposed missing" and, at the gate, recorded missing (m-14) |
| A-539 | Roles rejected at gate 8 with a pass left get one re-take round "R" with its own gate |
| A-540 | The board's label list is: the title, the role's `name_en`, the five panel names, the four swatch names and the three variant names |

The delta's open numbering note (m-15 in its observer report) affects no AC.

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade: what goes when a role is approved, or a sheet is removed later? | On approval, the role's other take and input folders under `art/work/concept-sheets/<id>/` are deleted; `approved.png` stays until the item closes. Removing a committed sheet means deleting `art/concept-sheets/<id>/` and moving the id from `approved` to `missing` in a new gate entry from Virgo's words; ledger rows are never edited | answered |
| Q-02 | Conflicting state: the session ends mid-batch, or the quota runs out | Takes made stay in their folders and their ledger rows stand; the lane resumes at the next take of the same role. On a quota failure it waits for the reset and continues without asking (Q-122). A failed call counts toward the cap | answered |
| Q-03 | Access-control edge | n/a: local files on Virgo's Mac; Codex runs on his sign-in; Claude never enters or stores a key (FR-158) | answered |
| Q-04 | May the lane tweak `prompt.txt` by hand to fix a bad take? | No. Every change goes through `--change`, so the banned-word check and the prompt sha256 in provenance stay true. Between takes of one pass the prompt is the same; the model varies | answered |
| Q-05 | Which takes are dropped before the gate? | A take not 1536 × 1024, missing a panel, the front or back view or the palette, with a banned word drawn in it, or failing `--fit` (A-534). Label spelling is judged on the board; the lane drops a take with an obviously garbled label | answered |
| Q-06 | Codex returns another size, or exit 3 | Another size: drop the take. Exit 3: stop the item and return NEEDS-DECISION; never switch route (FR-158) | answered |
| Q-07 | Does the outfit replace V001's "no hat"? | Yes: FR-157 as Q-124 answered it | answered |
| Q-08 | What may the lane attach? | Only the two files of AC-FE-01 (a); `public/art/sprites/` is never written | answered |
| Q-09 | A re-take role is rejected again | It goes in that gate's `missing`, not `rejected`; no further call (AC-FE-02 (h)) | answered |

# Requirements version 11 delta for WI-20261221-02: Christmas outfit concept sheets, one per role

2026-12-21 · Requirements delta, accepted by Virgo at P2 on 2026-12-21 ("Accept delta (Recommended)") · Stage reached: 5 · A new work item, not a delta on WI-20261204-04, which is closed (merged and launched on the code-drawn route) and whose Brief names no concept sheets. Written against `main` at 2af880c.

## 1. Summary

**The ask.** Virgo, 2026-12-21 (`handoff.md`, section "WI-20261221-02 shape"): a "Christmas event outfit – component breakdown" concept sheet per character. His scoping answers, verbatim: "current 195 roles, design new for each chars as component"; "as your suggestion" (the sheets are design reference, later turned into pixel sprites); "agent-sprite-forge" (the image tool). His answers to the open points the same day: "One sheet per role (Recommended)", "Skin, sheets only now (Recommended)", "4 roles, one per faction (Recommended)", "Retry Codex sign-in".

**Goal.** This delta adds **G-09: every role has a Christmas outfit concept sheet that Virgo approved as the same character.** Measure: approved sheets out of 195, counted from the gate quotes in `handoff.md`. Target: 195, or 195 less the roles Virgo lets the item close without (Q-123).

**What changes.**
- Each of the 195 roles gets one concept sheet: a winter game-UI frame, full-body front and back views on the left, five boxed component panels on the right, a fixed Christmas palette, a tartan swatch and three colour variants (FR-155).
- Each sheet keeps the role's own face, build and identity. The identity source is the role's shipped rig, sprite frames and concept, and nothing else (FR-156, FR-157).
- The image is made by agent-sprite-forge through the local Codex CLI on Virgo's own sign-in. If that route has no image tool, the item stops and asks (FR-158).
- Four pilot roles first (V001, W076, I131, N172), then the other 191 in 8 gated batches, each approved in Virgo's own words (FR-161, FR-162).
- Every sheet carries provenance and the disclosure "image model output" (FR-164).
- The sheets are design reference only. No sprite changes and nothing ships in the game (BR-27, NG-47).

**Targets.**
- Pilot: 4 sheets, one per faction, on one board beside each role's shipped sprite, ready by 2026-12-22 and within 1 hour of session time (NFR-71).
- At most 3 takes per pass and 6 per role in all, $0 list cost on every ledger row (NFR-70).
- Each committed sheet is 1536 × 1024 px and at most 500,000 bytes as WebP, at most 97.5 MB for 195 (NFR-69, Q-117).
- 0 files change under `public/` and `src/` (NFR-75).

**Cost.** One prompt builder and one provenance and banned-word checker in `tools/art/`, about 585 Codex image calls for a first pass, and Virgo's review time at 9 gates (the pilot gate and 8 batch gates). No game code changes.

**Decisions for Virgo** (§8; each has a recommended answer):
- Q-116: labels on the sheet in English, Vietnamese or both? Recommended: English.
- Q-117: are approved sheets committed to git, and in what form? Recommended: WebP under `art/concept-sheets/<id>/`.
- Q-118: how many takes per pass? Recommended: 3, and 6 per role in all.
- Q-119: must all 195 be done by Christmas, 2026-12-25? Recommended: no.
- Q-120: is a sheet whose invented front and back views differ in detail from the side-view sprite still "the same character"? Recommended: yes, when face, build, species, identity colours and the signature prop match.
- Q-121: does the model draw the labels? Recommended: yes; a garbled label means the sheet is not approved.
- Q-122: when the Codex quota runs out, may the item pause and resume after the reset without asking again? Recommended: yes.
- Q-123: may the item close with a role listed as missing? Recommended: yes.
- Q-124: does the Christmas outfit override a concept's "no hat" or its colours? Recommended: headwear may be added; body and identity colours stay.

**Biggest risk.** The model must invent the front and back views, which no shipped sprite shows, so a sheet can drift from the character (RK-52, RK-55).

## 2. Terms

| Term | Meaning |
|---|---|
| Concept sheet (sheet) | One 1536 × 1024 image for one role, laid out as FR-155 states. Design reference only (BR-27) |
| Take | One image call for one role and its output |
| Pass | One round of up to 3 takes for one role, made before one gate |
| Board | The review image for a pilot or batch: each role's chosen take beside its shipped idle frame, concept and label list (FR-163) |
| Gate | Virgo's own message approving the pilot or a batch, quoted in `handoff.md`. A file or an agent report saying "approved" is not a gate |
| Concept, `concept_en` | The role's concept of at most 60 words in `art/concepts/visual-concepts.json`, field `concept_en` |
| Reference sheet | `docs/discovery/werewolf-chase/design/reference/run-cycle-reference.png`, Virgo's sprite sheet with 16 characters |
| The system | The FE lane's sheet pipeline: a prompt builder and a provenance and banned-word checker in `tools/art/`, with self-tests, run in the Claude session (A-527) |

## 3. As-is (2af880c)

Read from the repository on 2026-12-21.

| Fact | Where |
|---|---|
| 195 roles, ids V001 to N195, factions VILLAGE 75, WEREWOLF 55, INDEPENDENT 40, SPECIAL 25, each with `name_en`, `name_vi`, `faction`, `color`, `ability_en` | `docs/discovery/werewolf-chase/role-roster-195.json` |
| Every role ships a code-drawn set: `<id>.rig.svg`, `<id>.anim.json`, four 1024 × 128 strips (idle, run, victory, defeat) as WebP and PNG, and `provenance.json` with disclosure "code-drawn, no image model". Side view, facing right, 128 px cells. The working tree holds 10 MB under `public/art/sprites/`; WI-04 estimated 7.2 MB of git history for the same sets | `public/art/sprites/<id>/`; SB-WI-20261204-04-v2 §1, §3 |
| Every role has a concept (§2) | `art/concepts/visual-concepts.json`; AC-FE-04 |
| Pilot roles: V001 Seer (Tiên Tri), W076 Alpha Wolf (Lang Vương), I131 Vampire Lord (Ma Cà Rồng Chúa), N172 Wild Child (Đứa Trẻ Hoang Dã). V001's concept says "No hat, no beard" | roster; `visual-concepts.json`; `art/batches/batches.json` batch 1 |
| WI-04 batch membership: batches 1 to 7 hold 25 roles, batch 8 holds 20; batch 1 starts with the four pilot roles | `art/batches/batches.json` |
| Rights rules: no publisher, edition or "official" wording; the reference sheet is subject-matter reference only; Virgo's cards are never a sprite input | SB-WI-20261204-04-v2 A-92, AC-FE-02 (j) |
| Storage rules: only gate-approved art is committed; `art/work/`, `art/pilot/`, `.venv-art/` and `.forge/` are git-ignored; no Git LFS | A-98; `.gitignore` |
| The Codex route failed on 2026-12-08 (`status: failed`). A route verify call on 2026-12-21 succeeded: codex-cli 0.165.0, model reported `codex-image_gen`, 22 s wall, a 1536 × 1024 PNG of 1,101,717 bytes, estimate $0.00, "subscription quota call" | `.forge/ledger.jsonl`; `.forge/route-checks/codex-cli-20261221T152704Z-b43c1c/job.json` |
| `route_media.py image --prompt-file P --reference R ... --size WxH --out-dir D --route codex-cli` attaches references to Codex `image_gen` and logs every call to `.forge/ledger.jsonl`. `master_still.py` keys and crops one character to a 1024 × 1024 master | agent-sprite-forge 0.6.0, `generate2dmedia/scripts/route_media.py`, `generate2dsprite/SKILL.md` |
| The data volume had 22 GiB free (95% used) | `df -h`, 2026-12-21 |

## 4. Requirements register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-155 | THE SYSTEM SHALL make, for each role it is asked for, one landscape concept sheet of 1536 × 1024 px titled "Christmas event outfit – component breakdown" and the role's name, in a winter game-UI frame, holding: on the left, the full-body front view and back view; on the right, five boxed panels named "Headwear & hair accessories", "Upper body & outerwear", "Lower body & footwear", "Weapon & equipment" and "Details & palette"; in the palette panel, swatches Crimson Red #C8102E, Holly Green #1B4D3E, Gold #D4AF37 and Snow White #F4F6F7, one tartan swatch, and three small colour variants labelled "Classic Red", "Frost Blue" and "Forest Green"; drawn as crisp cel-shaded 2D anime/fantasy concept art with labels and callout arrows | FR | Virgo's request; A-523, A-524 | G-09 |
| FR-156 | THE SYSTEM SHALL attach as references only the role's own shipped rig rendered to a 1024 px tall PNG and its first idle frame scaled 4× with nearest sampling, and SHALL build the prompt only from the role's `name_en`, `faction`, `ability_en` and `concept_en` and the fixed layout of FR-155. It SHALL NOT attach or describe the reference sheet or any crop of it, any publisher image, or Virgo's card files | FR | Virgo: "keep each character's face, build and identity"; A-92; A-03 | G-09 |
| FR-157 | THE SYSTEM SHALL state in every prompt that the outfit is a seasonal skin over the role's current look: the face, build, species, body traits, identity colours (skin, fur, hair, eyes) and the one prop of `concept_en` stay as the concept and rig show them; Christmas pieces, headwear included, are added to or replace garments, and the garments take FR-155's palette. This holds even where the concept says "no hat" (Q-124, as recommended) | FR | Virgo: "Skin, sheets only now (Recommended)"; Q-124 | G-09 |
| FR-158 | THE SYSTEM SHALL make every image with `route_media.py image --route codex-cli` on Virgo's own Codex sign-in. IF `route_media.py resolve --kind image --route codex-cli` or any call reports no image tool (`TOOL_UNAVAILABLE`, exit 3), THEN THE SYSTEM SHALL stop the item and ask Virgo, and SHALL NOT switch to an API key route, a paid provider or codeart2d without his written say. Claude never enters or stores a key. IF a call reports the quota exhausted, THEN THE SYSTEM SHALL pause and resume after the reset (Q-122) | FR | Virgo: "Retry Codex sign-in"; ledger failure 2026-12-08 | G-09 |
| FR-159 | THE SYSTEM SHALL record every image call, failed calls included, in `.forge/ledger.jsonl` (a `reserved` row and a `done` or `failed` row), and every batch report SHALL list the reservation ids it used | FR | Virgo's request; `route_media.py` | G-09 |
| FR-160 | WHEN a role's sheet is made, THE SYSTEM SHALL run one pass of up to 3 takes, drop any take that breaks FR-155's layout or FR-165, and show the best remaining take on the board with the other takes' numbers. A role has at most 2 passes, 6 takes, in all. IF every take of a role's first pass is dropped, THEN THE SYSTEM SHALL run its second pass before the gate | FR | Q-118 | G-09 |
| FR-161 | THE SYSTEM SHALL make the sheets of V001, W076, I131 and N172 first and SHALL NOT start any batch until the pilot gate is quoted in `handoff.md` | FR | Virgo: "4 roles, one per faction (Recommended)" | G-09 |
| FR-162 | WHEN the pilot gate is recorded, THE SYSTEM SHALL make the other 191 sheets in 8 batches with the membership of `art/batches/batches.json` less the four pilot roles (21, 25, 25, 25, 25, 25, 25, 20), and SHALL start batch k+1 only after gate k is quoted in `handoff.md` | FR | Virgo's answer; A-525 | G-09 |
| FR-163 | THE SYSTEM SHALL show each pilot or batch on a board that places every sheet beside the role's shipped idle frame at 4×, its `concept_en`, its take number and the list of labels the sheet should carry | FR | Q-120 | G-09 |
| FR-164 | THE SYSTEM SHALL write a `provenance.json` beside every kept sheet holding: role id, route, model as the route reported it, Codex CLI version, ledger reservation id, the sha256 of the prompt file, the sha256 of each reference, the sha256 of the raw output and of the committed file, take number, date, and the disclosure "image model output" | FR | Virgo's request; FR-159 | G-09 |
| FR-165 | BEFORE each call, THE SYSTEM SHALL check the prompt file, and before each commit the provenance file, for the whole words "Ultimate Deluxe", "official" and "chính thức", case-insensitive, and refuse on a match. "Unofficial" is not a match (FR-38 requires it). Text drawn inside the image is checked by eye on the board (NFR-74) | FR | A-92; AC-FE-02 (j); FR-38 | G-09 |
| FR-166 | THE SYSTEM SHALL keep takes, raw outputs and boards under `art/work/concept-sheets/` (git-ignored). WHEN the gate that decides a role is recorded, THE SYSTEM SHALL write the approved sheet as lossy WebP with its provenance to `art/concept-sheets/<id>/` (Q-117), keep only that take's raw PNG in `art/work/concept-sheets/<id>/approved.png` until the item closes, and delete the role's other takes. A rejected role keeps its takes until its last pass is decided | FR | Q-117; A-98; A-531 | G-09 |
| FR-167 | THE SYSTEM SHALL NOT place any concept sheet or take under `public/` or `src/`, and SHALL NOT change any file of `public/art/sprites/` | FR | Virgo: "Skin, sheets only now (Recommended)" | G-09 |
| FR-168 | IF the data volume has less than 10 GiB free at the start of the pilot or a batch, THEN THE SYSTEM SHALL stop and report the free space before any call | FR | `df -h` 22 GiB free; A-531 | G-09 |
| FR-169 | WHEN Virgo rejects a role's sheet at a gate with a stated change, THE SYSTEM SHALL, if the role has a pass left (FR-160), run it applying that change and show the result at the next gate. IF the role has no pass left or is rejected again, THEN THE SYSTEM SHALL list it as missing for his ruling and make no further calls for it (Q-123) | FR | Q-123 | G-09 |
| BR-27 | The concept sheets are design reference only. They change no shipped sprite, the game never loads them, and each is disclosed as "image model output". Christmas race sprites need their own work item and Brief | BR | Virgo: "Skin, sheets only now (Recommended)" | G-09 |
| BR-28 | A sheet copies, traces or recreates no illustration of the publisher's Ultimate Deluxe edition, never uses the 16 characters of the reference sheet as a reference, and calls no role official | BR | CLAUDE.md art rules; NG-04; A-92; FR-38 | G-09 |
| NFR-69 | Each committed sheet is 1536 × 1024 px and at most 500,000 bytes as WebP; the 195 together are at most 97.5 MB. The batch report states each file's bytes | NFR | A-524; Q-117 | G-09 |
| NFR-70 | At most 3 takes per pass and 6 per role in all, re-takes after a rejection included: at most 1,170 calls for 195 roles, about 585 for one pass each. Every ledger row of the item shows `reservedUsd` 0.0 | NFR | Q-118; Virgo: "$0" route | G-09 |
| NFR-71 | Session time per role, from prompt to a sheet on the board, averages at most 8 minutes over a batch (the verify call took 22 s of wall time). The pilot board is ready by 2026-12-22 and within 1 hour; a batch of 25 within 3.5 hours | NFR | ledger 2026-12-21; DRV-03 of WI-04 | G-09 |
| NFR-72 | `art/work/concept-sheets/` stays at or below 3 GB under FR-166's deletion rule (195 kept PNGs at up to 4 MB, 0.78 GB, plus one batch in flight, 25 × 6 × 4 MB, 0.6 GB); the data volume keeps at least 10 GiB free (FR-168) | NFR | A-531 | G-09 |
| NFR-73 | 100% of committed sheets have a `provenance.json`, and its sha256 of the committed file matches the file | NFR | FR-164 | G-09 |
| NFR-74 | 0 misspelled or garbled labels on an approved sheet, checked by eye against FR-163's label list on 100% of sheets; a sheet with one is not approved | NFR | RK-53; Q-121 | G-09 |
| NFR-75 | At the end of the item, 0 files changed under `public/` and `src/` (`git diff --stat <start>..HEAD -- public src` prints 0 lines), and the built `dist/` differs from the start commit's build in 0 files | NFR | BR-27; FR-167 | G-09 |

**Kept unchanged:** every FR, BR and NFR of WI-20261204-04, including FR-49 and FR-31, and NG-04 and NG-07; R-024.

## 5. Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-47 | Christmas race sprites, or any change to the 195 shipped sprite sets | Virgo: "Skin, sheets only now (Recommended)"; a later work item |
| NG-48 | Showing the sheets anywhere in the game: setup screen, podium, results or a gallery | BR-27 |
| NG-49 | A shared body across roles (A-54) | Virgo: "One sheet per role (Recommended)"; NG-07 |
| NG-50 | Animated outfits, turnarounds beyond front and back, or video | Virgo asked for one still sheet per role |
| NG-51 | A paid image API, a new account or a key | FR-158; Virgo chose the Codex sign-in |
| NG-52 | Portraits or card art | A-03: portraits are Virgo's cards |

## 6. Stories (Epic-9)

New Epic-9 "Christmas outfit concept sheets": FR-155 to FR-169, BR-27, BR-28, NFR-69 to NFR-75.

**Story 9.1: Pilot sheets.** As Virgo, I want Christmas outfit sheets for one role of each faction, so that I can judge the look before 191 more are made.

**Story 9.2: Batch sheets.** As Virgo, I want the other 191 sheets in batches I approve, so that every role has a Christmas design to turn into sprites later.

**Task 9.a: Route check.** One `route_media.py resolve` and one verify call before the pilot (done once on 2026-12-21, A-519); repeated before each batch if a day has passed.

```gherkin
Feature: Christmas outfit concept sheets

  Scenario: The pilot makes four sheets and waits
    Given the Codex route resolves with an image tool
    When the pilot runs
    Then sheets exist for V001, W076, I131 and N172 under art/work/concept-sheets/
    And the board shows each beside its shipped idle frame at 4x
    And no batch call is made until Virgo's pilot approval is quoted in handoff.md

  Scenario: The route has no image tool
    Given route_media.py resolve reports TOOL_UNAVAILABLE for codex-cli
    When a sheet is requested
    Then no image call is made to any other route
    And the item stops with a question to Virgo

  Scenario: Only the role's own art is a reference
    When the prompt and references for W076 are built
    Then the references are W076's rendered rig and its 4x idle frame
    And no reference has the sha256 of run-cycle-reference.png

  Scenario: A banned word blocks the call
    Given a prompt file contains the word "official"
    When the call is about to be made
    Then it is refused naming the word and no ledger row is written

  Scenario: "Unofficial" is allowed
    Given a prompt file contains "unofficial expansion"
    When the call is about to be made
    Then the banned-word check passes

  Scenario: A rejected role gets its second pass once
    Given Virgo rejected N172's sheet at the pilot gate with "keep the wolf-pelt hood"
    And N172 used one pass
    When batch 1 is made
    Then up to 3 new takes for N172 apply that change
    And if he rejects it again, N172 is listed as missing and no further call is made for it

  Scenario: An approved sheet is committed with provenance
    Given Virgo approved V001's sheet at the pilot gate
    Then art/concept-sheets/V001/ holds a 1536x1024 WebP of at most 500000 bytes
    And its provenance.json holds the disclosure "image model output" and matching sha256 values
    And V001's other takes are deleted from art/work/concept-sheets/
    And nothing under public/ or src/ has changed
```

## 7. Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-519 | The Codex route works today: the verify call of 2026-12-21 completed with a 1536 × 1024 image. Its quota limits are unknown | `.forge/ledger.jsonl`, reservation 90b707ac…; RK-54 |
| A-520 | Sheets are made with `route_media.py image` directly, not `master_still.py`, which keys and crops a single character to a 1024 × 1024 master and would destroy the sheet layout | agent-sprite-forge 0.6.0 SKILL.md |
| A-521 | The identity source is the shipped rig rendered large (it is vector, so it renders sharp at 1024 px) plus the 4× idle frame and the concept. The shipped set is side view facing right | SB-WI-20261204-04-v2 §3; Virgo's identity rule |
| A-522 | The front and back views are the model's invention: no shipped art shows them | RK-52; Q-120 |
| A-523 | The three colour variants are small recoloured thumbnails inside the palette panel, not three full sheets | Virgo's layout lists them with the palette |
| A-524 | Sheets are landscape 1536 × 1024, the size Codex returned for the verify call, which fits the left-views, right-panels layout | job.json, 2026-12-21 |
| A-525 | Batches reuse WI-04's membership, so each batch's faction mix matches what Virgo already reviewed | `art/batches/batches.json` |
| A-526 | Sending a role's own code-drawn rig and frames to Codex on Virgo's sign-in is allowed: they are his project's own art and he chose the route | Virgo: "Retry Codex sign-in" |
| A-527 | The system's tools live in `tools/art/` with self-tests, like WI-04's A-103 | SB-WI-20261204-04-v2 A-103 |
| A-528 | Until Q-116 is answered, labels and title are English; the role's name in the title is `name_en` | Q-116 |
| A-529 | Lossy WebP is fine for a design reference; the approved take's raw PNG stays in `art/work/` until the item closes (FR-166) | Q-117 |
| A-531 | A detailed sheet PNG is 1 to 4 MB (the simple verify image was 1.1 MB). FR-166's deletion rule keeps `art/work/concept-sheets/` within NFR-72 | verify PNG 1.1 MB; `df -h` |
| A-532 | No faction-wide Christmas motif is imposed; each role's outfit grows from its own concept | Virgo: "design new for each chars as component" |

## 8. Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Answer |
|---|---|---|---|---|---|
| Q-116 | Labels on the sheet: English, Vietnamese or both? | **English.** Short English labels render most reliably; Vietnamese diacritics are more often garbled (RK-53), and both doubles the text in small panels | FR-155, NFR-74 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-117 | Are approved sheets committed, and how? | **Yes, as lossy WebP of at most 500,000 bytes with provenance under `art/concept-sheets/<id>/`.** Up to 97.5 MB of git history, against WI-04's 7.2 MB estimate for all sprite sets; the alternative is keeping them only on this Mac | FR-166, NFR-69 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-118 | How many takes per pass? | **3 per pass, 2 passes, 6 per role in all, re-takes after a rejection included.** About 585 calls for a first pass; 1 take is cheaper but every miss costs a gate round | FR-160, NFR-70 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-119 | Must all 195 sheets be done by Christmas, 2026-12-25 (4 days)? | **No.** The pilot board is ready by 2026-12-22, then batches go as your gates allow. Nothing in the game uses the sheets, and 191 roles at 8 minutes is about 25 hours of session time before your 8 batch reviews after the pilot gate | NFR-71 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-120 | The front and back views are invented. Is a sheet "the same character" when face, build, species, identity colours and the signature prop match the side-view sprite, even if details such as hair length or a tail differ? | **Yes.** Reject a sheet only when those five things differ | FR-163, A-522 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-121 | Does the model draw the labels and callout text, as your request describes? | **Yes, small, checked by eye.** A sheet with a garbled label is not approved (NFR-74) and gets its next pass | FR-155, NFR-74 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-122 | When the Codex quota runs out mid-batch, may the item pause and resume after the reset without asking you again? | **Yes.** No paid route is used either way (FR-158) | FR-158 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-123 | May the item close with roles listed as missing (rejected after both passes)? | **Yes,** with each missing role named in the closing report; a later item can retry them | FR-169, G-09 | Virgo | answered as recommended (Virgo, 2026-12-21) |
| Q-124 | Does the Christmas outfit override a concept's "no hat" (V001) or its colours, and does headwear count as a garment? | **Headwear counts as a garment and may be added even where the concept says "no hat"; garments take the Christmas palette; body traits ("no beard"), identity colours (skin, fur, hair, eyes) and the signature prop stay.** Your layout has a headwear panel for every role | FR-157 | Virgo | answered as recommended (Virgo, 2026-12-21) |

## 9. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-52 | Front and back views are invented, so they can contradict the side-view sprite (hair length, cape, tail) | FR-156 references; the board (FR-163); Q-120's rule; a second pass (FR-169) |
| RK-53 | The model garbles labels, more so with Vietnamese diacritics | Short English labels (Q-116); eye check (NFR-74) |
| RK-54 | 585 or more calls exceed the Codex subscription quota or rate limit, stalling batches | Pause and resume (FR-158, Q-122); calls capped (NFR-70); the ledger shows use |
| RK-55 | Identity drift: the model turns a wolf or vampire into a generic anime human, or drops the signature prop | FR-157; the board; rejection with a stated change |
| RK-56 | The model reproduces a known published style or character, including the publisher's card art, which no hash can check since those images are not held | BR-28; FR-156 forbids describing them; Virgo's gate review |
| RK-57 | Disk: 22 GiB free, takes grow to gigabytes | FR-168 stop at 10 GiB; FR-166 deletion rule |
| RK-58 | Git history grows by up to 97.5 MB | Q-117; lossy WebP cap (NFR-69) |
| RK-59 | The Codex CLI or its image tool changes again, as on 2026-12-08 | Task 9.a check per batch; FR-158 stop |

## 10. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-09 (every role has an approved Christmas outfit concept sheet) | each role gets a sheet that keeps its identity | AG-09 (content maintainer) and Virgo at the gates | none (art production, outside the game) | Role Catalog | B | Epic-9 / Story 9.1: FR-155 to FR-161, FR-163 to FR-168; Story 9.2: FR-162, FR-169; NFR-69 to NFR-74 |
| G-09 | rights held: no publisher art, nothing official | AG-09 | none | Role Catalog | B | Epic-9: BR-28, FR-165 |
| G-09 | the game is unchanged | AG-09 | none | Race Spectacle | B | Epic-9: BR-27, FR-167, NFR-75 |

## 11. Discovery items in this delta

Changed: D1 (frame and G-09, §1; non-goals, §5), D5 (terms, §2), D6 (§4), D17 (the recommended answers of §8) and D18 (Epic-9, §6). The P2 check needs a line for each other item:

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's answers of 2026-12-21 and the repository.
- D4: not applicable - no new actor goal.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-09 is in §1.
- D9: not applicable - no game event.
- D10: not applicable - Virgo chose scope and route.
- D11: not applicable - no use case.
- D12: not applicable - no use case spec.
- D13: not applicable - no context map change (BR-27).
- D14: not applicable - no context canvas change.
- D15: not applicable - no stored data.
- D16: not applicable - one option, Virgo's.
- D17: changed. §8's recommended answers.
- D18: changed. §6.
- D19, D20: not applicable - no flow or decision table.

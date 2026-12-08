# RR-WI-20261204-04-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261204-04-r1
**Work item:** WI-20261204-04 (Epic-4 roster art: Task 4.a art pilot, Stories 4.2 and 4.3)
**Round:** 1
**Date:** 2026-12-08
**Documents reviewed:** docs/discovery/werewolf-chase/discovery-package.md version 3 (accepted at P2 2026-12-07: Epic-4, Task 4.a, Stories 4.2 and 4.3, FR-22, FR-31, FR-36, FR-37, FR-49, FR-50, NFR-15 to NFR-17, C-02, NG-04, NG-07, R-02, R-06, R-08, A-03, A-17, A-63, A-64, A-68, A-72, D15); handoff.md (every Virgo answer to 2026-12-08, including "base on my provided images (8 frames per char)" then "they are example", and the route preference "plugin use active claude on this session"); design/design-spec.md (approved at P3: art cell, sizes, "Asset and manifest rules"); design/design-review.md (E-03 to E-08, E-22); role-roster-195.json; design/reference/run-cycle-reference.png (looked at); the agent-sprite-forge skills generate2dsprite, video2dsprite, codeart2d (with `references/style-envelope.md`) and generate2dmedia (`cli-routes.md`, `prices.json`); the forge_doctor capability check of 2026-12-08 as reported by the orchestrator

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Four blocking gaps: no route in this environment can make the plugin's standard 8-frame animation; Virgo's preferred route cannot reach the accepted style target; the frame counts conflict; and no role has the visual concept Story 4.2 starts from. Nobody can answer during this run, so A-82 to A-85 carry them. Virgo picks the route himself at the pilot gate, after seeing both routes side by side (Brief §12, question 1).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | Task 4.a, Story 4.2, C-02 | feasibility | The plugin makes a character's animation as one image-to-video clip per action from an approved master still. This machine has no video route, so that path cannot produce the 8-frame run, nor idle, victory or defeat | generate2dsprite SKILL.md ("Character animation is one image-to-video clip per action"); video2dsprite SKILL.md route order; forge_doctor 2026-12-08: image route Codex CLI ready, no video route, no API key | Decide the frame route in ADR-002: frames drawn as one sheet per animation through the image route with the master attached (the plugin's own run-sheet tools: `plan_guide.py --frames 8 --cycle run`, `sheet_qc.py frames`, `process`), or code-drawn frames, or a video key added later. Prove it in the pilot | A-83 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-02 | C-02, Virgo's route preference of 2026-12-08 | conflict | Virgo wants the plugin run by this Claude session. The only route with no image model is codeart2d, and its own envelope says characters above 64 px are "not offered as final art" and that it is not for painterly or detailed art. C-02 requires the detailed fantasy style of his example sheet, the figure is up to 112 px in a 128 px cell (A-63), NFR-15 draws it at 77 to 128 px, and the Winner screen at 2.0x (256 px) | codeart2d SKILL.md description; `style-envelope.md` table rows "Pixel characters 49 to 64 px" and "Characters above 64 px"; the example sheet (painterly, image-model style); A-63; NFR-15; design-spec.md E-03 | Run both routes on the same pilot roles and show them to Virgo side by side with the example sheet. Note that a Claude session can also drive the whole plugin and use Codex only as the image tool, which may be what "active claude" means. If he picks code-drawn, C-02's style wording changes (a P2 change) | A-83 (awaiting Virgo confirmation); Brief §12 question 1 | accepted-risk | yes |
| CH-03 | A-63, design-spec "Asset and manifest rules", FR-49 | consistency | Virgo's "8 frames per char" fits the run (FR-49). A-63 and the design spec fix idle at 4 frames and victory and defeat at 6 (strips of 512 and 768 px). If idle, victory and defeat are also 8, a role has 32 frames, not 24: 6,240 frames in all instead of 4,680 | handoff.md answer of 2026-12-08; A-63; design-spec.md strips; R-02 | Make 8 frames for every animation (A-82). If Virgo confirms 4/6/6, cut idle, victory and defeat down to 4, 6 and 6 of their frames, with no new generation. The checker reads frame counts from one table that holds both readings. The design spec and A-63 need a follow-up by their owners | A-82 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-04 | Story 4.2 AC 1, D15 `role.visual_concept` | completeness | Story 4.2 starts from "a role's visual concept", but the roster holds only id, names, faction, colour and ability. No role has a concept, and no one is named to write or approve 195 of them. The abilities are drafts (R-06), so a concept drawn from an ability may need redrawing | role-roster-195.json (no `visual_concept` key on any of 195 roles); D15 note "added in Epic-4"; R-06 | The FE lane drafts each role's concept from its names, faction and ability text, batch by batch. Concepts live in `art/concepts/visual-concepts.json`, keyed by role id. Virgo approves them with the batch contact sheet. No concept names the publisher or the edition, or describes a card illustration (NG-04) | A-84 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-05 | Task 4.a | clarity | "In the reference style" has no measure, and a pilot of one role shows neither the spread across factions nor the lookalike risk with the example's werewolf and vampire | Task 4.a text; example sheet rows (werewolf, vampire); NG-07 | Pilot four roles, one per faction, two of them close to example characters (A-85). The measure is Virgo's own message after a side-by-side board at 0.6x, 0.75x, 1.0x and 2.0x (A-94), plus the scripted FR-49 checks | A-85, A-94 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-06 | FR-49 "feet on the baseline at y = 120" | edge-case | A run cycle has flight frames with both feet off the ground, so "feet on the baseline" cannot hold in every frame. "y = 120" can also be read as the last body row or the first empty row | FR-49; action-recipes.md (run frame 3 is flight); design-spec "Cell" | Scripted rule: rows 120 to 127 hold no pixel with alpha above 0; rows 0 to 7 are empty (figure at most 112 px); in each animation at least one frame has a pixel with alpha 128 or more on row 119 (A-95) | A-95 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-07 | NFR-17, A-68, R-08 | nfr | Every size figure is an estimate. CH-03 adds a third more frames, and WI-04 has no per-role byte budget to meet, so batches could ship art that breaks NFR-17 and is found out only in WI-02 | design-review E-08 ("arithmetic estimates"); A-68 ("estimates until Task 3.a and Task 4.a measure them"); proxy measured 2026-12-08: crops of the example sheet give 125 to 153 KB per 7-frame row as lossless WebP (`cwebp -lossless -z 9`), about 18 to 22 KB a frame | A total budget of 124.8 MB for 195 roles at 8/8/8/8 (93.6 MB at A-63's counts), about 640 KB a role, with the per-role figure as a warning (A-88). The pilot measures real bytes, and a batch over budget goes to Virgo (lossy WebP measured at about half the size) | A-88 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-08 | NG-04, NG-07, C-02 | security-compliance | An image model given the example sheet can reproduce its 16 characters, and roles such as Alpha Wolf and Vampire Lord sit close to the sheet's werewolf and vampire. A prompt that names the edition invites publisher likenesses. No script can detect either | NG-04, NG-07; example sheet; generate2dsprite `--style-ref` ("style and framing only") | Prompts never name the publisher, the edition or "official". The example sheet is attached only as the style reference, never as an identity reference, and no publisher image is ever attached. Each batch contact sheet shows the 16 example characters beside the new ones for Virgo's lookalike review (A-92) | A-92 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-09 | Story 4.2 AC 1 "are in the manifest", FR-30, FR-32 | completeness | The asset manifest and loader belong to WI-02 and WI-03, which have no Brief yet, so WI-04 has no path or file shape to deliver to | handoff.md work-item table; design-spec "Asset and manifest rules" | WI-04 delivers to a fixed folder layout that WI-02 and WI-03 build their manifest from (A-87). The layout is a cross-WI interface, and their Briefs must confirm it | A-87 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-10 | Task 4.a, every route | feasibility | Every plugin script needs Python 3.10+ with numpy and Pillow, and neither is installed. ffmpeg 9.0.2 has no libwebp encoder, so it cannot write the WebP strips the design spec requires | `python3 -c "import numpy"` and `"import PIL"` fail (2026-12-08); `ffmpeg ... -c:v libwebp` gives "Unknown encoder"; `cwebp` is at /opt/homebrew/bin; Python 3.15.2 | A pinned art toolchain in a project virtualenv as the first task; WebP is written by Pillow with WebP support or by `cwebp` (A-89) | A-89 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-11 | A-72 batches, R-02 | edge-case | Neither the Codex subscription quota nor the time per image call is known. A quota stop halfway through a batch would leave roles half made | cli-routes.md ("spend the subscription quota of the user's own sign-in"); no measurement exists | The pilot records image calls, minutes and any quota stop per role. A batch is promoted role by role, so an unfinished role keeps the placeholder (FR-31). Batch membership is fixed in advance (A-86) | A-86 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-12 | Story 4.3 | completeness | No card file has arrived, and no portrait size, crop or format is specified. The Reveal shows cards at 100, 64 and 44 px, square | design-spec "Art cell and sizes" (DA-12); handoff decision 10 | Each card becomes a 256 x 256 px lossless WebP plus PNG, centre-cropped, with the first crop approved by Virgo. Mapping the portrait into the manifest is WI-03's job (A-91) | A-91 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-13 | Story 4.2, A-72 | edge-case | A later re-make of one action (a rejected defeat, say) needs the same master still, or the character drifts. Masters are large files and the repository has no LFS | video2dsprite "All actions of one character share one body height, taken from the master's rest pose"; no LFS in the repository | Masters and raw takes stay in `art/work/<role_id>/`, ignored by git and archived per batch. Committed: final strips, concept, provenance and prompts (A-93) | A-93 (awaiting Virgo confirmation) | accepted-risk | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Task 4.a art pilot | CH-05 | clean | clean | clean | CH-01, CH-10 | clean | clean | clean | CH-07 | clean |
| Story 4.2 character per role | clean | CH-04, CH-09 | clean | CH-02 | CH-01 | clean | clean | CH-13 | clean | CH-08 |
| Story 4.3 card portraits | clean | CH-12 | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-49 sprite-set rule | clean | clean | CH-03 | clean | clean | clean | clean | CH-06 | clean | clean |
| FR-31, FR-50 four animations, A-63 counts | clean | clean | CH-03 | clean | clean | clean | clean | clean | clean | clean |
| NFR-15 display scale | clean | clean | clean | CH-02 | clean | clean | clean | clean | clean | clean |
| NFR-17, A-68, R-08 load and memory | clean | clean | clean | clean | clean | clean | clean | clean | CH-07 | clean |
| C-02, NG-04, NG-07 art rules | clean | clean | clean | CH-02 | clean | clean | clean | clean | clean | CH-08 |
| A-72 batches | clean | clean | clean | clean | clean | clean | clean | CH-11 | clean | clean |

Notes on clean lenses. `value` is clean everywhere: each item traces to G-06 or G-07, and Virgo asked for one character per role. `simpler-alternative` is clean: a shared body, the obvious simplification, was ruled out by Virgo's decision 4 (NG-07). `security-compliance` finds no access-control surface: the art is static files in a one-tab app (A-11). Its one concern is rights, which CH-08 covers. Story 4.3 needs no generation, so CH-01 and CH-02 do not reach it.

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1 to C15 pass | met with assumptions | CH-01 to CH-13 carried by A-82 to A-95 |
| DoR-02 | FRs are EARS, stories have Gherkin | met | FR-49 and FR-50 have SHALL; Stories 4.2 and 4.3 have Given/When/Then |
| DoR-03 | Every NFR has a measure | met with assumptions | NFR-15 and NFR-17 have numbers; the per-role byte budget is A-88 |
| DoR-04 | One meaning per term | met with assumptions | "8 frames per char" read as every animation (A-82); "baseline" made exact (A-95) |
| DoR-05 | No conflict with accepted ADRs or invariants | met with assumptions | Route preference vs C-02 left to Virgo at the pilot gate (CH-02, A-83); ADR-001 untouched |
| DoR-06 | Data known at field level | met with assumptions | `sprite_set`, `visual_concept` and provenance in Brief §6; file layout A-87 |
| DoR-07 | Dependencies and owners named | met | Virgo (gates, card files), Codex CLI sign-in, agent-sprite-forge, WI-02 and WI-03 (manifest and loader) |
| DoR-08 | At least three things out of scope | met | Brief §2: manifest and loader, arena atlas pages and GPU textures, generated portraits, Story 4.1, publisher art, a shared body |
| DoR-09 | Every blocking challenge closed | met | CH-01 to CH-04 accepted-risk via A-82 to A-85 |

## 5. Requirement rewrites

Offered for the package's next version. The Brief carries them as assumptions until Virgo confirms them.

- **FR-49 (CH-06):** "THE SYSTEM SHALL accept a role's sprite set only if each of its idle, run, victory and defeat strips is made of 128 x 128 px cells in which rows 120 to 127 and rows 0 to 7 hold no pixel with alpha above 0, at least one cell of each strip has a pixel with alpha 128 or more on row 119, and the run strip has exactly 8 cells; IF a set breaks this, THE SYSTEM SHALL treat the role as having no sprite set (FR-31) and log the role id."
- **Task 4.a (CH-05, CH-01, CH-02):** "Art pilot: take four roles (V001, W076, I131, N172) end to end through each candidate route of ADR-002; check every set with the asset checker; record image calls, minutes, bytes and quota stops per role; show Virgo a side-by-side board with the example sheet at 0.6x, 0.75x, 1.0x and 2.0x; no batch starts before his recorded choice."
- **Story 4.2 AC 1 (CH-04):**

```gherkin
Scenario: A role's character is made from its approved concept
  Given role V001 has a visual concept in art/concepts/visual-concepts.json that Virgo approved with its batch
  When the chosen route of ADR-002 produces its idle, run, victory and defeat strips
  Then each strip passes tools/art/check_sprites.py with 8 cells per strip
  And the role's provenance file names the route and its disclosure
```

## 6. Assumptions

| ID | Assumption | Carries |
|---|---|---|
| A-82 | Every animation has 8 frames (idle, run, victory, defeat), so 32 frames a role and 6,240 for 195 roles. A-63's 4/6/6 reading (24 a role, 4,680 in all) remains possible: its frames are cut from the 8 with no new generation | CH-03 |
| A-83 | The pilot runs two routes on the same roles: code-drawn by this Claude session with codeart2d (Virgo's preference), and the Codex CLI image route driven by this Claude session, with frames drawn as one sheet per animation. Virgo picks the route for the batches from the pilot board (ADR-002) | CH-01, CH-02 |
| A-84 | The FE lane drafts visual concepts from each role's names, faction and ability text, batch by batch, in `art/concepts/visual-concepts.json`. Virgo approves them with each batch | CH-04 |
| A-85 | Pilot roles: V001 Seer (Village), W076 Alpha Wolf (Werewolf), I131 Vampire Lord (Independent), N172 Wild Child (Special) | CH-05 |
| A-86 | Batches of 25 with fixed membership: batch 1 is the four pilot roles plus the next 21 roles taken round-robin by faction (Village, Werewolf, Independent, Special) in id order, and later batches continue the same sequence, so batch 8 holds 20. Virgo may reorder before a batch starts | CH-11 |
| A-87 | File layout: shipped strips in `public/art/sprites/<role_id>/{idle,run,victory,defeat}.webp` with a `.png` of the same pixels; portraits in `public/art/portraits/<role_id>.webp` and `.png`; `provenance.json` and prompts beside each set; concepts and the batch list in `art/`; pilot output in `art/pilot/` (not shipped) | CH-09 |
| A-88 | Byte budget: the 195-role total is the hard limit (124.8 MB at 8/8/8/8, 93.6 MB at 4/8/6/6); the per-role figure (640 KB or 480 KB) only warns until the pilot measures real sets | CH-07 |
| A-89 | The art toolchain lives in a git-ignored virtualenv `.venv-art`, with numpy and Pillow (with WebP support) pinned in `tools/art/requirements.txt` | CH-10 |
| A-91 | Portraits: 256 x 256 px, centre-cropped from Virgo's card file, lossless WebP plus PNG; Virgo approves the first crop | CH-12 |
| A-92 | Rights rules for every route: no publisher, edition or "official" in any prompt or concept; the example sheet is attached as the style reference only; no publisher image is ever attached; Virgo's lookalike review is done on each batch contact sheet, with the 16 example characters shown beside the new ones | CH-08 |
| A-93 | Masters and raw takes live in `art/work/<role_id>/`, ignored by git and archived per batch; final strips, concepts, provenance and prompts are committed | CH-13 |
| A-94 | The pilot board shows each pilot role from both routes next to example-sheet characters, at 0.6x (77 px), 0.75x (96 px), 1.0x (128 px) and 2.0x (256 px), on the arena sky and road colours | CH-05 |
| A-95 | The baseline rule of FR-49 is read as in §5 | CH-06 |

A-90, A-96 and A-97 are defined in the Brief (lane skill, pilot time box, provisional checker numbers); they carry no challenge.

## 7. Next step

Stage 4: frame and score the options and decide in ADR-002, which holds the analysis (no separate analysis-record file), then write SB-WI-20261204-04-v1. Virgo confirms A-82 to A-98 when he accepts the Brief, except A-83's route choice, which he makes at the pilot gate.

## Stage return: WI-20261223-02/DC attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** technical-writer-agent · **Date:** 2026-12-25T11:50:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| DC-1-01 | S3-medium | rtm_gen over solution-brief.md | UNTRACED: AC-DC-02 and the Brief's FE ACs, FR, NFR, Q and TC IDs are not cited in the DC documents. DANGLING: AC-FE-22 (README, older text), AC-FE-22, BR-16, FR-31, FR-38, FR-49, FR-176, NFR-01, NFR-84, Q-114 belong to earlier work items | None in the user documents; QA's report carries the trace at G4 | AC-DC-02 |
| DC-1-02 | S3-medium | README.md "The race as a journey" | "The scenery adds no image files" and "Scenery never changes the race ... two exceptions" do not cover New Year's image layers, lion dance and finish burst. df024454 changes that line, so it was left alone | Edit after df024454 merges: New Year adds image layers (ADR-015); the lion dance reads the race clock and the burst reads finishedCount | AC-DC-01 |
| DC-1-03 | S4-low | design/wi-20261223-02/design-spec.md:108, :187 | doc_audit exits 1 on two wording warnings that were in the file before; only the Top 10 end height was in scope | Leave, or a wording pass later | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| README.md | doc | "Themes" rewritten; two intro lines; one sentence under Deploy |
| art/README.md | doc | New Year kit sets, celebrate, layers and animation sheets, plate rule |
| CHANGELOG.md | doc | Two Unreleased "Added" entries |
| docs/architecture/adr/ADR-013-new-year-theme-date-windows-baked-extras-two-merges.md | doc | Copied from the main checkout; status accepted |
| docs/architecture/adr/ADR-015-new-year-painted-layers-decoded-ahead-animations-as-pure-parts.md | doc | Copied from the main checkout; status accepted |
| docs/discovery/werewolf-chase/design/wi-20261223-02/design-spec.md | doc | Copied from the main checkout; Top 10 ends at y 333 (two places) |
| feat/WI-20261223-02-dc b938b5b9 | commit | Written against e4f53b4f (New Year's code head); the final head follows. Not pushed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 | - | 0 | b938b5b9 |
| T-DC-02 | - | 0 | b938b5b9 |
| AC-DC-01 command | doc_audit.py README.md && grep -q ADR-015 README.md && grep -q bg/index.json README.md | 0 | run on the committed text |
| AC-DC-02 command | doc_audit.py art/README.md && grep -q celebrate.json art/README.md && grep -q 'code-drawn, no image model' art/README.md | 0 | run on the committed text |
| doc_audit other docs | doc_audit.py on CHANGELOG.md, ADR-013, ADR-015 | 0 | info findings only |
| design spec adds no doc_audit finding | diff of doc_audit warnings and errors, main checkout's original against the branch copy | 0 | the same two older warnings in both, so the audit itself fails on them (DC-1-03) |
| rtm_gen | rtm_gen.py --upstream solution-brief.md --downstream README.md art/README.md CHANGELOG.md ADR-015 | 0 | UNTRACED and DANGLING listed in DC-1-01 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | AC command exit 0 on this attempt; the cutStep paragraph holds once FE/code's 2f8edf03 (not run yet) is merged |
| AC-DC-02 | met | AC command exit 0 |

### Assumptions
- The design spec meant is design/wi-20261223-02/design-spec.md, untracked in the main checkout, so it was copied into the branch like the two ADRs.
- "Accepted" for ADR-013 and ADR-015 rests on "Accept v3 (Recommended)" in handoff.md, G0 v3. Each status line also names what later revisions changed.
- The live URL and "a push of main releases" are reported by the coordinating session, not verified in the repository.
- CHANGELOG got an entry (skill step 1); no release note file and no API reference, per your facts.
- Art rules, ears and the ears check were read from c6bb3c18, not from this branch. No count of redrawn ears is stated (after the ear redraws are placed).
- art/README names art/themes/newyear/ears.md and `--check-ears`, which exist only on feat/WI-20261223-02-art-kits until that branch is merged (after the ear redraws are placed).
- Kit, layer and check commands were written from the tools' docstrings and argument parsers. None was run (the Mac is reserved).
- Read the Brief slice only; opened source, gate records and review envelopes for facts. No other skill reference file was opened.

### Open questions
- None

### Handoff notes for next lane
- OB-DC-1-01: **waits for FE/code's commit 2f8edf03** (feat/WI-20261223-02-code, written, not run; not merged or cherry-picked here). README now matches it: a row only for a step on a switched-on part; 4 and 5 take a `report` row naming a file in perf/ or an approval; other steps an approved row with Virgo's words. It links background-gate.md for the row formats, which arrive with that commit.
- OB-DC-1-02: the switch steps name the two tests `sparkles` breaks and the `### WI-20261223-02 background gate` heading; "Add a setting" step 4 names the heading.
- OB-DC-1-03: "One role's New Year look" drops the id from the `celebrate` rows too, regenerates `celebrate.json` and runs the checks; a test, build, release line follows the table.
- OB-DC-1-04: new "Release to the live site" section (push of `main`, the Vercel URL, marked as not configured or checked in the repository); New Year release steps link to it, as do the Christmas and music steps. The gh-pages section is labelled the older manual route, Virgo to confirm. Warning reworded; first-screen Target updated.
- OB-DC-1-05: art README stages `bg/index.json` and a copy of `anim/` first, and runs `check_layers.py` without `--exports`, because the copied sheets have no export PNG in the stage.
- OB-DC-1-06: ADR-013 status line only.
- OB-DC-1-07, 08: the check table adds the ear top-half, overlap, Prop column, rider scale, ground line and aura height conditions, read from c6bb3c18.
- OB-DC-1-09: states the `celebrate` Gate cell rule. 10: mentions `layer_prompt.py --list`. 11: points to "Change the default", which now also names `e2e/theme-newyear.spec.ts`. 12: marks the role notice as applying to Christmas too.
- Merge: the main checkout holds untracked copies of the two ADRs and the design spec; move them aside first. After df024454 merges, fix DC-1-02. No hunk touches df024454's README lines.

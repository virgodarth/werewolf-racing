## Stage return: WI-20261222-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261222-01-v2 · **Skill:** observer · **Observes:** DC-1.md · **Date:** 2026-12-23T03:40:20Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S1-critical | art/README.md, "Gate, then list in index.json", last paragraph (line 190) | "delete its folder and its id, and record it under Dropped ids": a reader who does this to an approved role gets a failing `--check` ("listed in gates.md but no folder"), because tools/art/theme_gates.py counts every id in "Approved ids" and does not subtract "Dropped ids" (read from the code, not run) | Also say what happens to the id in the gate row's "Approved ids" (or route the checker behaviour to FE) | AC-DC-01 |
| OB-02 | S2-high | docs/architecture/adr/ADR-011-themes-as-data-with-theme-art-folders.md, Consequences (line 36) | "adds up to 7 MB (NFR-77)": NFR-77 is 7,100,000 B since Brief v2, art/README.md says 7,100,000 B, and the folder is 7,053,724 B per handoff.md, above 7 MB (R4). DC-1 Assumptions says it was left as written | State the current cap, or date the figure | AC-DC-02 |
| OB-03 | S3-medium | art/README.md, "Theme sets", "The role's anim file is the normal one, unchanged." | Reads as a rule; Brief AC-FE-22 (A-544) allows a new keyframe for a moving part. All 195 shipped anim files do match the normal ones | Keep the allowance | AC-DC-01 |
| OB-04 | S3-medium | art/README.md, "Pack and stage" code block and "Gate, then list in index.json" step 1 | Both commands name only `art/work/staging/christmas`; hat sets are staged in `christmas-hats/`, so a hat maker must guess the check and contact-sheet commands | Say which folder to use for hats | AC-DC-01 |
| OB-05 | S3-medium | art/README.md, "Draw the rig", Outfit bullet | The keep rule of AC-FE-22 (face, build, species, identity colours, signature prop) is absent; the bullet says only to edit the costume from the sheet | Add the keep rule | AC-DC-01 |
| OB-06 | S3-medium | README.md, first screen "What" (line 4); art/README.md, "Why/What/Target" (lines 5-7) | Neither first screen mentions themes: README does not say the app now opens on Christmas, and art/README's Target checks only `public/art/sprites` (F1) | One clause on each first screen | AC-DC-01, AC-DC-02 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Documents at f32ae39 | `git log --oneline -1`; `git diff 3142dbc -- README.md art/README.md` | 0 | read |
| anim files | `cmp` of each theme anim.json with its normal one | 0 | 0 of 195 differ |
| OB-01 | read tools/art/theme_gates.py `check()` | - | approved ids not reduced by dropped ids |

### Acceptance criteria status
None

### Assumptions
- Brief, DC-1.md and handoff.md were read from the main checkout; they are not in the worktree.
- Pre-existing README and art/README text outside this item's sections was judged only where this change affects it.

### Open questions
- None

### Handoff notes for next lane
- OB-01 may be a checker defect rather than a wording one; the orchestrator decides which lane takes it.

## Stage return: WI-20261222-01/DC attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v2 · **Skill:** technical-writer-agent · **Date:** 2026-12-23T03:38:43Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| DC-01 | S3-medium | rtm_gen: Brief to `art/README.md`, `README.md` | 91 of 98 Brief IDs UNTRACED (FR-170 to FR-188, NFR, most AC-FE, BR, Q, TC, AC-DC-02): the two user docs do not cite them. TC report left out as instructed | Re-run at G4 with the TC report; no ID stuffing in the READMEs | AC-DC-01, AC-DC-02 |
| DC-02 | S3-medium | `README.md:48`, `art/README.md:86` | DANGLING FR-38 and FR-49: defined in earlier requirements, not in this Brief; both citations predate this item | None for this item | - |
| DC-03 | S3-medium | main checkout, `docs/architecture/adr/ADR-011-...md` | The ADR was untracked and absent from the int branch; it is now committed there. The untracked copy left in the main checkout will make the merge refuse ("untracked working tree files would be overwritten") | Before merging, move or delete the untracked main-checkout copy (the committed one differs only in its status line) | AC-DC-02 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `README.md` | doc | new "Themes" section under "App"; `setArtTheme`, `handle.setTheme`, `spriteUrl` rows in Public API; `theme` row in the Harness table |
| `art/README.md` | doc | new "Theme sets" section |
| `docs/architecture/adr/ADR-011-themes-as-data-with-theme-art-folders.md` | doc | status proposed to accepted; file added to the int branch so the README link resolves |
| `feat/WI-20261222-01-int` @ `f32ae39` | code | commits `1db18f6` (T-DC-01) and `f32ae39` (T-DC-02), written against `3142dbc`; not pushed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 | art/README.md | 0 | 1db18f6 |
| T-DC-02 | README.md | 0 | f32ae39 |
| doc_audit | `doc_audit.py art/README.md README.md` | 0 | 0 errors, 0 warnings, 58 info |
| rtm_gen | `rtm_gen.py --upstream solution-brief.md --downstream art/README.md README.md` | 0 | 7 of 98 traced; DC-01, DC-02 |
| documented commands | `check_sprites.py`, `theme_gates.py` (--check with `--handoff <main checkout>`, --check-sheets, --check-hats, --expect outfits, --expect hats) on `public/art/themes/christmas`; 4 `--self-test` | 0 | all 10 exit 0; `hat_rig.py`, `code_pack.py` pack and `theme_contact.py` draw examples not run on real roles |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | the Brief's command (doc_audit, grep `index.json`, grep `code-drawn, no image model`) exits 0; the section calls no role official |
| AC-DC-02 | met | the Brief's command (doc_audit, grep `ADR-011`, grep `themes.ts`) exits 0 |

### Assumptions
- The run prompt's "Edit only README.md, art/README.md and the ADR-011 status line" overrides its own CHANGELOG and release-note steps and the skill default: `CHANGELOG.md` is not edited.
- "ADR-011 status line": the file existed only untracked in the main checkout, so it was copied into the int worktree and committed with the status changed. Its text "up to 7 MB (NFR-77)" predates the 7.1 MB cap and is left as written.
- "Accepted" rests on the handoff.md quote of Virgo's G0 answer, "Accept Brief v1 (Recommended)"; Brief decision 1 names v1 and ADR-011.
- README's "Make Normal the default" lists four test files (themes, options, app-setup, theme-art), found by grep; the Brief's kill-switch line names two. No run with the default flipped was made.
- References used: the technical-writer-agent skill body only; no reference file opened.

### Open questions
- `CHANGELOG.md` has no entry for this item. Add the text under Handoff notes? (non-blocking)

### Handoff notes for next lane
- Proposed `CHANGELOG.md` entry, under [Unreleased], Added (nothing Breaking): "Christmas theme: a "Theme" picker on Setup offers Normal and Christmas, and Christmas is the default. Under it the runners wear outfits or Santa hats and the course is snowy, under a night sky with trees, lights and falling snow. Places and the winner are unchanged. See README, "Themes" (WI-20261222-01)."
- Release note for hosts, if wanted: "The race opens in the Christmas look. Pick Normal under Theme on Setup for the previous look. The pick lasts until you reload the page."
- Untracked `e2e/qa-theme-*` files in the int worktree are another lane's and were left alone.

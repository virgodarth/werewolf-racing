## Stage return: WI-20261223-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-02-v3 · **Skill:** observer · **Observes:** DC-1.md · **Date:** 2026-12-25T11:38:18Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC-1-01 | S1-critical | README.md, "Animation switches and `cutStep`" ("Steps 4 and 5 can follow a frame-rate report") | Following it fails `pnpm test`. themes.test.ts requires an approved "Cut step N" row for steps 1, 2 and 3 once `cutStep` reaches them, so `cutStep` 4 or 5 needs them. Any such row is also parsed as a switch row (filter at themes.test.ts:82), which breaks the PART_KEYS checks. Read from the code, not run | FE fixes the test, or the README says a non-zero `cutStep` needs a test change | AC-DC-01 |
| OB-DC-1-02 | S2-high | README.md, "Animation switches and `cutStep`" steps 1 to 3; "Add a setting" step 4 | Steps are incomplete. Turning `sparkles` on fails themes.test.ts:127 (expects false), which is not named. An approved quote counts only under a handoff.md heading starting "### WI-20261223-02 background gate"; neither procedure says so | Name the test to update and the required heading | AC-DC-01 |
| OB-DC-1-03 | S2-high | README.md, "Turn something off", row "One role's New Year look" | celebrate.json is built from the `celebrate` rows of gates.md. The steps do not say to drop the id there or regenerate the file, so it keeps listing a deleted folder and `--celebrate-list --verify` still passes. No row says to test and release | Add the celebrate row, the regenerate command, and "release" | AC-DC-01 |
| OB-DC-1-04 | S2-high | README.md "Themes" warning; "then release" (New Year steps); "Deploy the production build to GitHub Pages"; first-screen Target | Two release routes: a push of `main` publishes, while the steps push `gh-pages` only and say nothing in the repository deploys. A host removing something cannot tell which changes the live site. "Once New Year is on local `main`" will also go stale | State which procedure releases (owner question); link "release" to it | AC-DC-01 |
| OB-DC-1-05 | S2-high | art/README.md, "New Year layers and animation sheets" steps 3 to 5 | Step 5 fails as written for a new setting: check_layers.py (c6bb3c18) needs STAGE/bg/index.json and STAGE/anim/ with parts.json, every part key and provenance. No step creates them | Add the step that stages index.json and the anim folder | AC-DC-02 |
| OB-DC-1-06 | S2-high | docs/architecture/adr/ADR-013, Status line | "Accepted" names only the revision 3 kit change. The body still gives "14 new part switches" and "14 landscape kinds"; ADR-015 replaced the drawn scenery and the code has 11 animation switches | Add to Status: scenery and switches superseded in part by ADR-015 | - |
| OB-DC-1-07 | S3-medium | art/README.md, check table, `--check-ears` row | Omits a fail condition in c6bb3c18: an ear's top half must stand clear of the hat in idle and run | Add the condition | AC-DC-02 |
| OB-DC-1-08 | S3-medium | art/README.md, check table, `--check-occlusion` and `--check-mounts, --check-auras` rows | Omits fail conditions: two parts overlapping over 10%, rider scale under 0.75, aura front pieces too high | Add the conditions | AC-DC-02 |
| OB-DC-1-09 | S3-medium | art/README.md, "Celebrate and `celebrate.json`" and "Gate and check" | The list reads only rows whose Gate cell starts "celebrate"; the text says "its celebrate row" without that rule | Name the Gate cell format | AC-DC-02 |
| OB-DC-1-10 | S3-medium | art/README.md, layers step 1 (`--asset NAME`) | Allowed names are not given; `layer_prompt.py --list` prints them | Mention `--list` | AC-DC-02 |
| OB-DC-1-11 | S3-medium | README.md, "Turn something off", row "New Year as the date default" | `windows: []` breaks the date tests; only "Change the default" says to update them | Point to "Change the default" | AC-DC-01 |
| OB-DC-1-12 | S3-medium | README.md, New Year "Setup notices", first row | The "Theme pictures could not load" notice also applies to Christmas but sits only under New Year | Say it applies to any art theme | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02-dc 4a28c9ce | commit | Documents observed, in .claude/worktrees/wi-20261223-02-dc; nothing changed |
| c6bb3c18 | commit | Art tools and data, read with git show |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Claims against code and tools | git show, grep, sed (read only) | 0 | Date table, shipped switch states, cutStep effects, notice texts, layer file lists and byte limits match, except as listed above |

### Acceptance criteria status
None

### Assumptions
- The envelope and the Brief were read from the main checkout; they are not in the DC worktree.
- The Brief was read through AC-FE-57; its later text was not read.
- art/README.md and the design spec were read for the changed sections and first screen, not line by line throughout. The design spec's only change (Top 10 ends at y 333) is consistent in its two places.
- Not reported, as known and planned: the journey section's image-files line (df024454), and ears.md and `--check-ears` arriving with the art branch.

### Open questions
- Virgo: which release procedure is real, a push of `main` or the `gh-pages` steps?

### Handoff notes for next lane
- FE: OB-DC-1-01 is at root a test/record mismatch (themes.test.ts:82 and :306 to :307); AC-FE-20 limits the quote rule to switched-on parts, the test does not.

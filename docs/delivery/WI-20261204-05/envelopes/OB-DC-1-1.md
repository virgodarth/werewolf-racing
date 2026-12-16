## Stage return: WI-20261204-05/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-05-v3 · **Skill:** observer · **Observes:** DC-1.md · **Date:** 2026-12-16T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | README.md line 6, "**Not in scope:**" | First screen lists "sound" as out of scope (WI-20261204-05) while the new "## Sound" section documents it. The first screen contradicts the body (F3); a reader stops there and believes there is no sound. The envelope records this line as deliberately not edited. | Remove sound from Not in scope; add a mention of sound to "What" | AC-DC-01 |
| OB-02 | S2-high | README.md heading "## Deploy the production build to GitHub Pages" (renamed, F-02) | The rename breaks a live reference: docs/delivery/launch-runbook.md line 3 points to the README's "Deploy to GitHub Pages" section. The envelope says no in-repo references were found; this one exists. The old name was also an earlier accepted ruling (DC1-01, WI-03). | Update the runbook reference, or restore the old heading and accept the warning | AC-DC-01 |
| OB-03 | S3-medium | README.md "### Mute", first sentence | "The speaker button in the top toggles mutes and unmutes" is garbled ("toggles mutes"; "the top" unnamed). | Reword: "toggles between muted and unmuted", name the top bar | AC-DC-01 |
| OB-04 | S3-medium | README.md "## Sound", first paragraph and "### Synthesised, original cues" | "original to this project, as is the roster, which is unofficial" repeats the roster note from the opening block; it is not about sound. | Drop the roster clause | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| README.md @ 7aa6401 (feat/WI-20261204-05) | doc | Observed in full; diff against bb8e001 read |
| docs/delivery/WI-20261204-05/envelopes/DC-1.md | doc | Observed envelope |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Stale heading references | grep -rn "Deploy to GitHub Pages" (md, ts, html) | 0 | launch-runbook.md:3 still cites the old name (OB-02) |
| Diff read | git diff bb8e001 7aa6401 -- README.md | 0 | 50 insertions, 2 deletions; only Sound and the rename |

### Acceptance criteria status
None

### Assumptions
- Cue facts, sizes and limits not re-verified against source code; Fidelity (D1/D2) judged only against the diff and the Brief's AC-DC-01 text.

### Open questions
- None

### Handoff notes for next lane
- DC: fix OB-01 and OB-02 (Major), OB-03 and OB-04 (Minor), then re-run AC-DC-01's command.

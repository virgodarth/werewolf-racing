## Stage return: WI-20261204-05/DC attempt 2

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261204-05-v3 · **Skill:** technical-writer-agent · **Date:** 2026-12-16T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | README.md line 6 | Closed. "sound" removed from Not in scope; "What" now says the app plays synthesised race sound with a mute button (see "Sound") | Done, 70b076b | AC-DC-01 |
| OB-02 | S2-high | README.md heading | Closed as ruled: heading restored to "Deploy to GitHub Pages"; the runbook is untouched. Side effect: see F-03 | Done, 70b076b | AC-DC-01 |
| OB-03 | S3-medium | README.md "### Mute" | Closed. Now: "The speaker button in the top bar toggles between muted and unmuted, and the sound changes within 100 ms." | Done, 70b076b | AC-DC-01 |
| OB-04 | S3-medium | README.md "### Synthesised, original cues" | Closed. Roster clause dropped. The first paragraph of "Sound" had no roster clause. Official/unofficial line counts still equal (3 and 3 before, 2 and 2 now in the remaining lines, test passes) | Done, 70b076b | AC-DC-01 |
| F-03 | S2-high | README.md line 172, doc_audit | With the heading restored, `doc_audit.py README.md` exits 1 again: one heading-case warning on the proper noun "GitHub Pages" (false positive). It is pre-existing: the base README exited 1 too. `doc_audit: off` markers do not suppress heading checks, and no rewording keeps the old heading. So the AC-DC-01 command as written cannot exit 0 while OB-02's ruling stands | Needs a ruling: (a) accept exit 1 for this one false positive and change the AC check to `--max-warnings 1`, (b) fix doc_audit's heading rule for proper nouns, or (c) revert OB-02 and update the runbook's pointer | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261204-05 @ bb8e001a906e3e1f96aa26113073caaacf680673 | ref | written against this commit |
| README.md | doc | fixes OB-01 to OB-04; commit 70b076b (earlier: 7aa6401) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 | doc_audit.py README.md && grep -qx '## Sound' README.md | 1 | 70b076b; only warning is the heading-case false positive (F-03); 0 errors |
| doc_audit (max 1 warning) | doc_audit.py README.md --max-warnings 1 | 0 | the single warning is F-03 |
| grep Sound | grep -qx '## Sound' README.md | 0 | |
| official count | test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)" | 0 | equal |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | not met (as worded) | content met; the doc_audit step exits 1 on the pre-existing heading false positive (F-03), pending a ruling |

### Assumptions
- Used `--max-warnings 1` only as a diagnostic, not as a pass.
- Only README.md changed; the runbook and ADR are untouched. Nothing outside the four findings changed.

### Open questions
- F-03: which of (a), (b), (c) does the orchestrator rule? NEEDS-DECISION.

### Handoff notes for next lane
- OB: re-read README.md lines 1 to 8 and the "Sound" section (about 124 to 171).
- Heading anchor "Deploy to GitHub Pages" is back to its WI-03 name, so docs/delivery/launch-runbook.md line 3 resolves again.

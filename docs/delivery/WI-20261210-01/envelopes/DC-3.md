## Stage return: WI-20261210-01/DC attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** technical-writer-agent · **Date:** 2026-12-11

### Findings
None open. OB-1 to OB-7 fixed (see Handoff notes).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| ea6b187 | ref | feat/WI-20261210-01 commit written against |
| e6edf01 | ref | commit on feat/WI-20261210-01-dc (worktree wi10-dc-wt), not pushed |
| README.md | doc | Engine API aligned to run-on, four new sections, App table and intro |
| docs/discovery/werewolf-chase/design/design-spec.md | doc | one pointer line near the top and the errata block at the end, added lines only |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 doc_audit (agreed proof, DC1-01) | `doc_audit.py --max-warnings 1 README.md` | 0 | one warning, the heading-case false positive on "Deploy to GitHub Pages" accepted by Virgo 2026-12-10; 0 errors |
| doc_audit, README and design-spec | `doc_audit.py --max-warnings 1 README.md design-spec.md` | 0 | the same single warning, no new one |
| Section count | `grep -c '^## Race rules and timing$' README.md` | 0 | prints 1 |
| Engine API example | temporary Vitest copy of the README example, deleted after | 0 | 1 test passed |
| Removed lines in design-spec | `git diff main -- design-spec.md | grep -c '^-[^-]'` | 0 | prints 0 (grep exits 1 on no match; the count is the result) |

Note: the default run without `--max-warnings` exits 1 on that one warning only.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | four sections present, count 1; harness parameters covered between the Harness table and "Measure the race screen"; no role or result called official; doc_audit proof exit 0 |
| AC-DC-02 | met | 0 removed lines against main; added lines only; no new warning |

### Assumptions
- Intro and flow use one list: ten steps (Rules, Setup, Reveal, Start line, Countdown, Racing with the final stretch as a phase, Finishing, Verification, Podium, Final results), matching design-spec's "ten steps".
- The README Engine API example was changed to loop on `snapshot().state !== 'FINISHED'` and tested; its "checked" date is now 2026-12-11.

### Open questions
- None

### Handoff notes for next lane
- OB-1: Engine API rows for advance, stopRace, snapshot changed; skipToResults row added; example loop rewritten.
- OB-2: Measure section lists only the clock presets note and find; the Harness table's clock row now reads the presets (an edit outside the four new sections, required by the fix).
- OB-3: the App table now maps screens to engine states only; button behaviour lives in Race flow, rules in Race rules and timing.
- OB-4, OB-5: errata intro names what it supersedes; handoff.md and the Brief defined at first use; NFR-19 split into three lines; pointer line added after the Source of truth line.
- OB-6, OB-7: Nước rút, Task 6.a and 6.b defined; "FE lane" replaced by "the build run".

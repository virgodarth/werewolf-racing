## Stage return: WI-20261221-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261221-02-v1 · **Skill:** observer · **Observes:** FE-12.md · **Date:** 2026-12-22T09:00:09Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S1-critical | docs/delivery/WI-20261221-02/batches/batch-3-report.md line 80, "Bone Crusher (W092)" | False statement. The report says "The club is held low, not over the shoulder". On the pick (p1-t2) the bone club rests over the shoulder on the front view, the back view and all three variants | Replace that sentence with "The club stays over the shoulder" | AC-FE-05 |
| OB-02 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-3-report.md line 13, "If you reject a role" | "up to 3 new takes" is not true for Cult Acolyte (I143): it has used 4 of its 6 calls, so 2 are left | Add "(Cult Acolyte: 2)" | AC-FE-05 |
| OB-03 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-3-report.md line 102, "Rabid Wolf (W089)" arrow row | The "Lower body & footwear" line does not end on the cape hem. It joins the "Weapon & equipment" line there and runs on to the bell | "'Lower body & footwear' joins the weapon line and ends at the bell" | AC-FE-05 |
| OB-04 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-3-report.md, "What differs on each sheet", The Herald (N185) row | Unreported mark: a short white line is drawn under the letters "kd" of "breakdown" in the title. Spelling is correct | Add "A stray white line sits under 'breakdown' in the title" | AC-FE-05 |
| OB-05 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-3-report.md line 80, "Bone Crusher (W092)" | Unreported: the hat's white pompom is on the picture's right in both the front and back views, so it changes sides on the character. The report states this kind of change for other sheets | Add "The hat's pompom changes sides on the back view" | AC-FE-05 |
| OB-06 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-3-report.md line 165, "Corrections" | "the art lane's own words" is run jargon that the report does not explain to Virgo | "in words written by Claude, not by Virgo" | AC-FE-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-02/batches/batch-3-report.md | doc | observed, not changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| labels | view of title, name, headings, hex codes and variant names at 2x crops plus the full sheet, 25 picks; V015 p1-t2 at 1x only | - | no misspelling found |
| identity, front/back, weapons, extra text | each pick viewed beside the 5 board parts | - | no unstated identity fault; no invented weapon; no extra words |
| arrows | each pick viewed; close crops where unclear | - | 16 wrong, 8 none wrong, 1 without arrows: counts and lists agree; one row inaccurate (OB-03) |
| calls, times | .forge/ledger.jsonl matched against the report's table | 0 | 54 calls, 49 done, 5 failed, every id matches its role, 08:28 to 08:52, average 7.3 minutes, 11 roles over 8 |

### Acceptance criteria status
None

### Assumptions
- Skill-specific observer checks: none installed, core rubric only.

### Open questions
- None

### Handoff notes for next lane
- Not checked: the sampled hex colours in "Identity traits"; the tail, hair and eye judgements beyond a visual comparison; the claim about corrections in the redraw prompts; "the arrow instruction is the same as in batch 2"; pixel-level spelling of V015 p1-t2 at 2x.

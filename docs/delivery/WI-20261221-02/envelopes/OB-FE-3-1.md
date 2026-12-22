## Stage return: WI-20261221-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261221-02-v1 · **Skill:** observer · **Observes:** FE-3.md · **Date:** 2026-12-22T02:30:55Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-3-1-01 | S2-high | docs/delivery/WI-20261221-02/batches/batch-1-report.md "What differs on each sheet", row Investigator (V006); also row Aura Seer (V002) and "Look hardest at these five" | Skin tone, one of the report's own five identity colours, is not reported. Investigator: sprite face is medium brown (#C98F66), sheet face is very pale (about #FDD8B7). Aura Seer: sprite is a warm mid-brown (#C08A5E), sheet is a lighter tan (about #F3B68C), a smaller but visible shift. Virgo could approve a changed skin colour without noticing | List the lighter skin in both rows; put Investigator in the look-hardest table | AC-FE-05 |
| OB-FE-3-1-02 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-1-report.md "What differs on each sheet", row Blood Alpha (W079) | The sprite has a large wolf tail; neither the front nor the back view shows one. The report names this only for Shadow Alpha | Add "no tail on either figure" to the row | AC-FE-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-02/batches/batch-1-report.md | doc | observed; not edited |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Picked takes | Read of 21 generated.png and boards 1-part1.png to 1-part4.png | - | all 21 viewed |
| Faces and details against sprites | magick crops of generated.png and idle.png | 0 | OB-FE-3-1-01, -02; Elder Wolf torn ear, Archivist 5 scrolls against 4 and Cursed Villager take 3 back view hold |
| Arrow claims | by eye on each sheet | - | the 16 wrong-arrow rows, the 4 all-right sheets, the Blood Knight near miss and the ten sheets with no palette arrow hold |
| Labels | by eye on each sheet at 1536 x 1024 | - | no misspelling seen |

### Acceptance criteria status
None

### Assumptions
- Skin hex values are read from single sheet samples and the sprite's dominant skin pixel; they are approximate.

### Open questions
- None

### Handoff notes for next lane
- Only the report needs the change; whether the lighter skin rejects a sheet is Virgo's call.

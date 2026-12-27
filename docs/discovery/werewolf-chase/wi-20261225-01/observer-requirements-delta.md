**Observer report: requirements-delta.md — PASS**

2026-12-25. Three rounds, each by a fresh Sonnet subagent that only read files. Open at the end: 0 Critical, 0 Major, 1 Minor. Problems and fixes are shortened from the observers' reports.

| Round | Scope | What it found | Verdict |
|---|---|---|---|
| 1 | whole delta | 2 Critical, 5 Major, 3 Minor | fix then ship |
| 2 | whole delta | 0 Critical, 2 Major, 1 Minor | fix then ship |
| 3, after Virgo's acceptance | the round 2 fixes, the "decided" marks, agreement with the Brief | both Majors fixed, the Minor not fixed; 4 new Minor | ship |

The four Minors of round 3 were fixed after it by the author; no observer has checked those one-line edits. `check_package.py` passes on the final file.

## Round 1

| ID | Severity | Problem | Status |
|---|---|---|---|
| C-01 | Critical | It said Virgo had approved the full set; he had asked for a plan | fixed |
| C-02 | Critical | The target of 56 hand items ignored characters that keep their kit | fixed |
| M-01 | Major | The first sentence promised an outfit for every character | fixed |
| M-02 | Major | Dates, fallback and replacement were guesses stated as fact | fixed: A-926 to A-928, Q-253 |
| M-03 | Major | Slots, suites, styles, zodiac animals and motion had no requirement | fixed: FR-410, FR-411, FR-403 |
| M-04 | Major | The goal had no target | fixed |
| M-05 | Major | One speed race instead of three was not marked as a reduction | fixed: A-929 |
| m-01 | Minor | FR-218 was missing from the changes | fixed |
| m-02 | Minor | Q-252 did not name the five companions | fixed |
| m-03 | Minor | D-codes unexplained, "batch" undefined, "five boards" unsourced | partly fixed: the D-codes stay, because the package check needs them |

## Round 2

| ID | Severity | Problem | Status |
|---|---|---|---|
| M-01 | Major | The Summary hid the choices and their cost | fixed, confirmed in round 3 |
| M-02 | Major | The floor of 39 contradicted FR-406 | fixed, confirmed in round 3 |
| m-01 | Minor | Version 16's goal measure and gate also change | not fixed at round 3, then fixed as N-01 |

## Round 3

| ID | Severity | Problem | Status |
|---|---|---|---|
| N-01 | Minor | §6 read as if version 16's goal lost all its measures | fixed after the round |
| N-02 | Minor | FR-400 ignored the floor of 39 | fixed after the round |
| N-03 | Minor | "May be dropped" lacked "if time runs short" | fixed after the round |
| N-04 | Minor | The status line said Virgo accepted this delta; his recorded words accept the plan | fixed after the round |

**Not checked by any round:** the count of 46 in A-920 and the exact option texts that Virgo saw.

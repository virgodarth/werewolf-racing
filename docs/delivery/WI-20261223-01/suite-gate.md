# WI-20261223-01 suite gate (FR-205, NFR-97, AC-FE-22)

Status: open

The arena half was shown to Virgo on 2026-12-23 (six of the gate shots in `art/work/suite-gate/` on
feat/WI-20261223-01-arena at 88e18a3) and he answered in his own message. His answer is recorded in
`docs/discovery/werewolf-chase/handoff.md` on the line that begins "WI-20261223-01 suite gate, arena half": he ticked
all four of "Sleigh + reindeer", "Christmas Eve sky", "Greetings in the race" and "Track-side props".

The screen décor and the wording go to the décor gate by 24 Dec 18:00 (Q-151); their rows stay `pending` until then.
T-FE-16 settles every pending row as `approved` (with the quote) or `not approved` (switch off in the Christmas entry
of `src/styles/themes.ts`) and sets the status above to `closed`; from then `src/styles/themes.test.ts` (AC-FE-22)
fails on any pending row. The greeting row covers the arena chips; the screens' greeting lines ride on the same switch
and are shown at the décor gate.

| Part | Switch | Status | Quote |
|---|---|---|---|
| Sleigh and reindeer | sleigh | approved | Sleigh + reindeer |
| Christmas Eve sky | eveSky | approved | Christmas Eve sky |
| Greetings in the race | greeting | approved | Greetings in the race |
| Track-side props | props | approved | Track-side props |
| Setup décor | setupDecor | pending | |
| Podium décor | podiumDecor | pending | |
| Results décor | resultsDecor | pending | |
| Christmas wording | wording | pending | |

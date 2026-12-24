# WI-20261223-01 suite gate (FR-205, NFR-97, AC-FE-22)

Status: closed

The arena half was shown to Virgo on 2026-12-23 (six of the gate shots in `art/work/suite-gate/` on
feat/WI-20261223-01-arena at 88e18a3) and he answered in his own message. His answer is recorded in
`docs/discovery/werewolf-chase/handoff.md` on the line that begins "WI-20261223-01 suite gate, arena half": he ticked
all four of "Sleigh + reindeer", "Christmas Eve sky", "Greetings in the race" and "Track-side props".

The screen half was shown to Virgo on 2026-12-23 (six 1920 × 1080 screenshots of setup, podium and results in VI and
EN from feat/WI-20261223-01-screens at c8e09a3) and he answered in his own message, recorded in `handoff.md` under
"WI-20261223-01 suite gate, screen half": "Setup décor,Podium + results décor,Greeting line,Christmas button words". That approves the setup décor, the podium and results décor, the
screens' greeting line (the same `greeting` switch as the arena chips, approved in both halves) and the wording.

Every part is approved, so all 8 switches of the Christmas entry in `src/styles/themes.ts` stay on and no part ships
switched off (Q-134). The status is closed: `src/styles/themes.test.ts` (AC-FE-22) now fails on any pending row.

| Part | Switch | Status | Quote |
|---|---|---|---|
| Sleigh and reindeer | sleigh | approved | Sleigh + reindeer |
| Christmas Eve sky | eveSky | approved | Christmas Eve sky |
| Greetings in the race | greeting | approved | Greetings in the race |
| Track-side props | props | approved | Track-side props |
| Setup décor | setupDecor | approved | Setup décor,Podium + results décor,Greeting line,Christmas button words |
| Podium décor | podiumDecor | approved | Setup décor,Podium + results décor,Greeting line,Christmas button words |
| Results décor | resultsDecor | approved | Setup décor,Podium + results décor,Greeting line,Christmas button words |
| Christmas wording | wording | approved | Setup décor,Podium + results décor,Greeting line,Christmas button words |

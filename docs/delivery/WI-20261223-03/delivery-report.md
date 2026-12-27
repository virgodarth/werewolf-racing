# Delivery report: WI-20261223-03

**State:** live on the site, not launched: 0 of 9 launch checks are closed (G5).
**Risk tier:** trunk, no flag · **Brief:** SB-WI-20261223-03-v1 · **Date:** 2026-12-25

**Released:** PR 4 merged as 52569e68 after Virgo's "Yes, merge it", with the same files as the tested commit df024454. PR 3 (d994fbf3) went live earlier that day, before its review and QA.

**Virgo still has to:**
- read the six core race files, or say who did (L2);
- run a 30 s race and a Marathon on the event machine (L7).

## Tested

| Check | Commit | Result |
|---|---|---|
| Full browser run, alone on the Mac | df024454 | 303 passed, 8 skipped, 0 failed (`evidence/final-run-df024454/e2e.log`) |
| Unit tests, type check | df024454 | 680 passed; exit 0 (`envelopes/FE-9.md`) |
| Statistic suite: fairness, one winner, pacing | df024454 | 52 passed, 2 skipped (`evidence/final-run-df024454/test-stat.log`) |
| Live site: 10 JS and CSS files; one 30 s race, 20 runners | 52569e68 | Byte-identical to the tested build; Setup to podium, no errors |
| Frame rate, 200 runners, 30 s and 600 s (AC-FE-11) | 5b69481f | Median 120.5 fps, 1% low 96.2 to 97.1 (`perf/frame-rate-30.md`, `-600.md`) |
| Speed in the browser (AC-FE-12) | ef579f32 | 1.010 and 1.001 of the 180 s speed |
| Look gate stills (AC-FE-13) | ef579f32 | Approved by Virgo |

All 15 acceptance criteria are met and all 11 test cases pass. QA judged that the changes after the older commits cannot alter those results (`envelopes/QA-4.md`).

**Not tested:**
- a Marathon played to the results;
- the 10-runner Marathon check (TC-Q10);
- the 60 s frame rate;
- any race on the event machine or a phone;
- on df024454, the six seeded 180 s name-tag races (last passed at 99d08a9c).

## Gates

G2, G3 and G4 pass. G1 does not apply. G5 is open. Attempts and rulings: `run-ledger.md`.

## Accepted assumptions

A-720 to A-730 held, except two:
- **A-722:** changed. The referee still is never narrower than at 180 s (Virgo, "Yes, widen it").
- **A-727:** overtaken. PR 3 merged before the code review; the look gate itself came before the merge.

## Open findings and follow-ups

1. **Screen sleep (QA-2-01, S3):** the app does not keep the screen awake. Turn off display sleep before a Marathon, or add a wake lock.
2. **Marathon coverage (QA-2-02, QA-2-03, S4):** play one to the results and run TC-Q10. Both need Virgo to allow a run over 60 s.
3. **60 s frame rate (QA-2-04, S4):** measure it with sound and 200 runners on the event machine.
4. **Docs wording (DC-1-01 to 06, OB-01):** fixed; PR 5 merged as 250d4496.
5. **Delivery records:** not committed.
6. **Governance step:** not run, because another session has uncommitted changes in `docs/steering`.

## Launch checks

Rows and wording: `launch.md`. Evidence so far, for a person to accept:

| Row | Evidence | Still needed |
|---|---|---|
| L1 live site | Live race above | Virgo's close |
| L2 core files read | None | A named reader |
| L3 frame rate on the merged commit | 5b69481f only | A run on an idle Mac |
| L4 bundle size | Budget tests passed on identical files | Save the new base record |
| L5 180 s pictures | Hash test passed on identical files | Virgo's close |
| L6 speed | Speed table passed on identical files | Browser check at 600 s |
| L7 event machine | None | Virgo's two races |
| L8 watch for errors | None | Virgo's report after use |
| L9 findings triaged | List above | Virgo's decisions |

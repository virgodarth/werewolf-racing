# fe slice 3 of 4: reveal, countdown, stop dialog

**Reviewer:** RV, nextjs-reviewer-agent rubric (Vite + plain DOM, so the Next.js-specific rules have nothing to match) · **Code:** feat/WI-20261204-03 at a1ca8c5 · **Date:** 2026-12-10
**Files:** src/app/screens/reveal.ts, src/app/portraits.ts, src/app/countdown.ts, src/app/countdown.test.ts, src/app/screens/stop-dialog.ts. Calls followed: src/app/screens/arena.ts, src/app/shell.ts (act.start/stop, onEvent), src/engine/game.ts (startRace, stopRace, participants by lane), src/engine/clock.ts, src/arena/find.ts, src/styles/app.css (hidden, scrim, flip, reduced motion), e2e/app-stop.spec.ts, e2e/app-reveal.spec.ts TC-08.

**Slice read:** clean. The countdown, the stop dialog and the reveal flip match the Brief. Two S3 findings, both in Find on the Reveal: the 3 s highlight can end early, and choosing a name from the list drops keyboard focus. No S1 or S2.

## Findings

| ID | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-FE-S3-01 | S3-medium | src/app/screens/reveal.ts:174 | 🟡 An earlier highlight's timer can end a later one early. Each `highlight()` queues its own `later(() => c.classList.remove('found'), 3000)` and never cancels the previous timer. Typing "t", "th", "thu" (each matching only "Thu Hà") highlights the same card three times, and the first timer clears `found` 3 s after the first keystroke, so the card is lit about 2.5 s after the last one. AC-FE-04 says "highlights it for 3 s". TC-08 uses `fill()`, which sends one input event, so it cannot catch this. | FE | Keep one highlight timer: `let hl = 0;` then in `highlight` do `clearTimeout(hl); hl = window.setTimeout(() => c.classList.remove('found'), HIGHLIGHT_MS);`, and clear `hl` in `clearTimers`. To reproduce: Reveal with "Thu Hà", type `t`, `h`, `u` at 300 ms intervals into Find. `found` drops about 2.4 s after the last key. |
| RV-FE-S3-02 | S3-medium | src/app/screens/reveal.ts:182 | 🟡 Choosing a name from the "several matches" list drops keyboard focus to `<body>`. `pick()` sets `findList.hidden = true` while the focused `find-option` button sits inside that list, so focus goes nowhere. A keyboard or screen-reader host then has to tab back in from the top of the page (WCAG 2.2 SC 2.4.3, Focus Order). | FE | After `findList.hidden = true;` in `pick`, add `findInput.focus();`. Cards are not focusable, so the input is the sensible place for focus. Add one assertion to TC-08's "several" case: press Enter on an option, then `expect(searchbox).toBeFocused()`. |
| RV-FE-S3-03 | S4-low | src/app/screens/reveal.ts:198 | 🟢 Nit: the "not found" message repeats the query untrimmed (`{ q }`), while the arena's Find trims it (`src/arena/overlay.ts:138`, `q.trim()`). " xyz " is announced with its spaces. | FE | `say('find_none', { q: q.trim() })`. |

No pre-existing issues found in this slice.

## Tried to break it

| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: the countdown shows the wrong digit after a hidden tab, or drifts from when the engine really starts the race | Read countdown.ts `start`/`countdownDigit`, shell.ts:134-140 (`t = performance.now()` goes to `startRace(t)` and `ctx.startedAt`), engine clock.ts:9 (`raceStartMs = t + 3000`), arena.ts:37 and 56 | 0 | held: the digit is computed from the same `t` on every rAF frame, rAF resumes on return and recomputes, and `place()` stops the overlay the moment the snapshot leaves START_COUNTDOWN. A second Start press returns `[]` and leaves `startedAt` alone |
| break-it: confirming "stop" twice, or after a finish has already won, corrupts state or leaves the dialog open | Read stop-dialog.ts, arena.ts:29-38, shell.ts:141 and 168, game.ts:134-143 | 0 | held: `stopRace` returns `[]` outside START_COUNTDOWN and RACING. A winner found during the stop's `advance` returns the winner events instead of `stopped`, `onEvent` calls `closeDialog()`, and `place()` closes the dialog on any non-stoppable state. TC-11 covers the finish-beats-stop path |
| break-it: leaving the Reveal mid-flip loses `revealDone()` and leaves the game stuck in CHARACTER_REVEAL | Read reveal.ts `show`/`hide`/`flip`/`renderHead` and the shell's screen choice | 0 | held: New race is hidden until READY, Start is `aria-disabled` and its click is guarded, and a language switch only re-renders the head. Nothing navigates away during CHARACTER_REVEAL, so the `done` timer always fires (reduced motion fires it at 0 ms) |
| break-it: a hostile participant name (`<img onerror>`) or query injects markup | Read reveal.ts card/runFind/say, dom.ts `el`/`nameEl`; portraits.ts | 0 | held: names and the query reach the DOM only through `textContent` (`nameEl`, `fill` into `findLive.textContent`). `img.src` comes only from the static, empty `portraits` map. Consistent with AC-FE-13 |
| break-it: Find's `snap.participants[lane]` points at the wrong runner because the array is not indexed by lane | Read game.ts:194 | 0 | held: participants are built as `names.map((n, lane) => ({ lane, ... }))`, so the index equals the lane |
| break-it: the `hidden` scrim or countdown still shows because `.scrim`/`.countdown` set `display:flex` | Read app.css:29 | 0 | held: `[hidden] { display: none !important; }` wins |
| break-it: repeated typing in Find breaks the 3 s highlight | Read reveal.ts:168-175 | 0 | broke: see RV-FE-S3-01 |

## Acceptance criteria this slice bears on

| AC | Status | Evidence |
|---|---|---|
| AC-FE-03 (a) bands, counts, A-66 sort, placeholder portrait | met | reveal.ts:112-146: FACTIONS order, empty bands omitted, sorted by `foldName` then lane. portraits.ts is an empty map, so `placeholderPortrait` is used. Asserted by TC-07 |
| AC-FE-03 (b) flip within 3 s, then `revealDone`, Start enabled and focused | met | The last card starts at (n-1)/n × 2000 ms and `done` runs at 2400 ms (reveal.ts:156-159). `update` focuses Start on the first READY (reveal.ts:242). TC-07 asserts focus within 3 s |
| AC-FE-03 (c) reshuffle line only when runners exceed the roster | met | reveal.ts:79-82 (`twice > 0`) |
| AC-FE-03 (d) placeholder badge | met | reveal.ts:84 |
| AC-FE-03 (f) art progress line | met | reveal.ts:85-86, refreshed by shell.ts `preload` |
| AC-FE-04 Find on the Reveal | partly met | `findRunners` is used, the list caps at 10 (find.ts MAX_MATCHES), not-found is localised, and the live region is polite. The 3 s highlight can end early (RV-FE-S3-01) |
| AC-FE-05 (b) digits 3, 2, 1 by the formula, gone in RACING | met | countdown.ts:7-11 implements `ceil((t + 3000 − now) / 1000)`, capped at 3. countdown.test.ts asserts every boundary (t, t+999, t+1000, t+2999.9, t+3000, early clock read). arena.ts:37 stops the overlay outside START_COUNTDOWN |
| AC-FE-05 (c) no zoom under reduced motion | met (by CSS) | app.css:935-937 `.countdown-digit.zoom { animation: none }`. TC-22 is the e2e proof (not in this slice) |
| AC-FE-06 (a) Stop race only in START_COUNTDOWN and RACING | met | arena.ts:19 and 35 |
| AC-FE-06 (b) alertdialog, Keep racing focused, Escape cancels and returns focus, race keeps running | met | stop-dialog.ts:18-21 and 41-59. TC-10 asserts focus, the Tab trap, Escape returning focus to Stop race, and the clock still moving |
| AC-FE-06 (c) confirm calls `stopRace(performance.now())` | met | stop-dialog.ts:27 → shell.ts:141 |
| AC-FE-06 (d) a winner closes the dialog | met | shell.ts:168 and arena.ts:36. TC-11 |

## Checks run

| Check | Command | Exit code | Result |
|---|---|---|---|
| countdown unit test | `pnpm exec vitest run src/app/countdown.test.ts` (in the worktree) | 0 | 9 passed. The test asserts real values on a pure function, so it is not a mock-only test |
| audit_project.py | copied from envelopes/FE-1.md (FE code unchanged since) | 0 | 0 blocking, 0 should-fix (Vite project) |
| break-it rows | see "Tried to break it" | 0 | 6 held, 1 broke (RV-FE-S3-01) |

SLICE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-03-20261209T1613/slices/fe-s3.md S1/S2=0

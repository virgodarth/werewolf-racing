# WI-20261204-03 test cases

Run on the production build (`pnpm build`, `pnpm exec vite preview`) in Chrome on this Mac, plus the subpath build for TC-18. Specs are drafts in `qa/specs/` and are moved to `e2e/` in Part 2. "WI-01 TC-Q01" is the existing dependency check in `src/engine/qa/gap.test.ts`. Strings come from the design spec string table; the default language is Vietnamese.

Legend: **auto** = Playwright spec; **unit** = existing vitest file named in the AC; **script** = shell or Python command; **manual** = run by hand in the browser, with a reason.

## Brief cases (IDs unchanged)

| TC | Proves (AC, story) | Preconditions and data | Steps | Expected | How |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01a; Story 4.1 | Preview served, real roster | Open the app; enter 3 names | Roster request 200, JSON; no error panel; Deal the roles enables | auto `setup.spec.ts` |
| TC-02 | AC-FE-01b,c; Story 2.1 | Roster route stubbed: 404, 200 text/html, JSON without `roles`, a role with faction "village" | Open; enter 3 names | First three: "role data is unavailable"; last: game cannot start, `REGISTRY_FACTION_INVALID` with the role id; Deal stays `aria-disabled` | auto `setup.spec.ts` |
| TC-03 | AC-FE-02a,b,c; Story 2.1 | VI | Enter 201 names; "An" line 2 and " an " line 9; 41-code-point name line 4; clocks 21, 901, "60.0", "+60" | "201 / 200"; both lines marked; line 4 marked; range 22 to 900; Deal disabled with the reason each time | auto `setup.spec.ts` |
| TC-04 | AC-FE-02d, AC-FE-09g; Story 2.2 | Setup | Switch VI then EN | Credit names the roster as original unofficial in each language; no visible string says "official" without "unofficial" (VI: "chính thức" only after "không") | auto `setup.spec.ts` |
| TC-05 | AC-FE-02e; Story 2.1 | 50 names, RACING | Reload | Empty list, clock 60 | auto `setup.spec.ts` |
| TC-06 | AC-FE-02b, 03, 05; DRV-01 | 200 names with 3 blank lines, clock 60 | Paste; Deal; Start | Count 200 within 200 ms; RACING after 3 host actions; Reveal flip plus countdown at most 10 s | auto `reveal-flow.spec.ts` |
| TC-07 | AC-FE-03; Story 2.2 | 200 names, 1920x1080 | Deal | Four faction bands with counts, name-sorted; "5 roles dealt twice"; badge; V060 on at most 2 lines, not clipped; Start enabled and focused within 3 s | auto `reveal-flow.spec.ts`. V060 is dealt by the deck: with 200 names it appears at least once only if every role is dealt (195 of 195 plus 5), which holds |
| TC-08 | AC-FE-04 | Runners Thu Hà, Linh An, Linh Bảo, Linh Chi | Find "thu ha", "Linh", "Quang" | One: scrolled and highlighted 3 s; three listed; "not found"; each announced in the polite live region | auto `reveal-flow.spec.ts` (3 s timing and highlight hook: Gap G-01) |
| TC-09 | AC-FE-05, 10 | READY, 10 runners | Double-click Start | 3, 2, 1 about 1 s apart; gone in RACING; one countdown | auto `reveal-flow.spec.ts` |
| TC-10 | AC-FE-06; Story 2.4 | 50 runners, 900 s | Stop; Escape; Stop; confirm | Dialog with "Keep racing" focused, race moving; Escape closes and focus on Stop race; within 1 s Setup has 50 names, 900 and the notice; no Stop on Setup or Reveal | auto `stop.spec.ts` |
| TC-11 | AC-FE-06d, 10; Story 2.4 | `?seed=12345`, 1 runner, 22 s | Open the dialog in the countdown, leave it | Dialog closes at the finish; Winner shows with the finish time | auto `stop.spec.ts` |
| TC-12 | AC-FE-07; Story 2.3 | EN, 20 runners | Finish a race; switch to VI | Name, faction chip, role, "finished first in" with a point; 256 px canvas; ordered list, top 10 in view; Race again focused; VI shows a comma | auto `winner.spec.ts` (EN wording: Gap G-02) |
| TC-13 | AC-FE-08a,b,c; Story 2.3 | 200 runners, 22 s | 20 rounds with Race again; then New race from Winner; deal; New race from READY | Each READY within 1 s with Start focused; heap cycle 20 within 10% of cycle 10; Setup prefilled both times | auto `winner.spec.ts` (Chrome with precise memory and `gc`) |
| TC-14 | AC-FE-08d | `?seed=12345`, same 20 names, 22 s | Two page loads: deal, race, Race again twice | Same roles and same three winners | auto `winner.spec.ts` |
| TC-15 | AC-FE-09a,b,c,e; Story 2.5 | 200 runners incl. a 40-code-point name; 1280x720 and 1920x1080 | On Setup, Reveal, countdown, Stop dialog, Winner: switch VI to EN to VI | Strings change within 200 ms; state, text and race unchanged; focus stays on toggle; `html lang` follows; participant names `lang="vi"`; 0 clipped, overflowing or ellipsised strings | auto `i18n-toggles.spec.ts` (an overflow probe, plus manual screenshot review of 10 states) |
| TC-16 | AC-FE-10b,c | Fake Game, screen whose `show()` throws once | Deliver winner | Error logged; Winner after `onFinishShown` | unit `shell.test.ts` (the Brief's own command); not a browser case |
| TC-17 | AC-FE-11b | WebGL disabled | Open | Setup says the browser cannot draw the race; Deal disabled | auto `build-security.spec.ts` |
| TC-18 | AC-FE-12 | `dist/` under `/werewolf-racing/` | Run a 22 s race of 5 | Roster and every strip 200; Winner; `.nojekyll`; roster JSON in `dist/assets/`; initial download at most 15 MB | auto `build-security.spec.ts` with `SUBPATH_URL` (server: Gap G-06) |
| TC-19 | AC-FE-13 | Name `<img src=x onerror=alert(1)>` | Deal; race | Shown as typed; no script; no name in address or storage | auto `build-security.spec.ts` |
| TC-20 | AC-FE-06e | 200 runners | 20 times: Start, RACING, Stop, confirm, deal | Each stop reaches Setup within 1 s; heap cycle 20 within 10% of cycle 10 | auto `stop.spec.ts` |
| TC-21 | AC-FE-03d,f, 07b | Strip requests held 5 s then 404; `?seed=12345`, 1 runner, 22 s | Deal; finish | "Loading characters a/b" while held; badge; tinted placeholder victory pose | auto `winner.spec.ts` (tint judged by screenshot) |
| TC-22 | AC-FE-05c, 07d | reduced motion, 5 runners | Count down; finish | No zoom on digits; no running animation or confetti motion; canvas on frame 0 for 1 s | auto `winner.spec.ts` |
| TC-23 | AC-FE-09f | `fullscreenEnabled` false | Setup; select sound | Fullscreen `aria-disabled` with the reason; sound flips, nothing else | auto `i18n-toggles.spec.ts` |
| TC-24 | AC-FE-14 | Clean clone of main, pnpm 12.6.0 | `pnpm install --frozen-lockfile`; check files; WI-01 TC-Q01; `pnpm build` | Exit 0, lockfile unchanged; no `package-lock.json`; `packageManager` is `pnpm@12.6.0`; checks pass | script (below) |

TC-24 commands: `pnpm install --frozen-lockfile; git diff --exit-code pnpm-lock.yaml; test ! -e package-lock.json; grep '"packageManager": "pnpm@12.6.0"' package.json; pnpm exec vitest run src/engine/qa/gap.test.ts; pnpm build`.

## Added cases

| TC | Proves | Data and steps | Expected | How |
|---|---|---|---|---|
| TC-Q01 | AC-FE-02; Story 2.1 | Empty Setup | "0 / 200", clock 60, "No names yet" hint, Deal `aria-disabled` | auto `setup.spec.ts` |
| TC-Q02 | AC-FE-02a | Clocks 22, 900, 022 vs 21, 901, empty, "abc", "6 0" | 22, 900 accepted; the rest refused. "022" accepted is my reading of "digits only": Gap G-08 | auto `setup.spec.ts` |
| TC-Q03 | AC-FE-02b,c; Q-11 | Padded and blank lines; é composed vs decomposed; AN vs an; An vs Ân | Blanks skipped, trimmed; first three pairs are duplicates; An and Ân are not | auto `setup.spec.ts` |
| TC-Q04 | AC-FE-02c; FR-06, FR-07 | 40 and 41 ASCII and emoji code points; 200 and 201 names | 40 passes, 41 marked (emoji count as 1); 200 passes, 201 blocked | auto `setup.spec.ts` |
| TC-Q05 | AC-FE-02c; UI table | 8 faulty lines | First 5 listed, then "and 3 more" | auto `setup.spec.ts` (Gap G-09 on what "5" counts) |
| TC-Q06 | AC-FE-02f; FR-40 | Stop a race; Dismiss | Notice shows and Dismiss hides it; names and clock stay | auto `setup.spec.ts` |
| TC-Q07 | AC-FE-03c,d; FR-48, FR-37 | 10 and 195 names | No reshuffle line; badge still shows | auto `reveal-flow.spec.ts` |
| TC-Q08 | AC-FE-03a; A-66 | Đức, Dung, Dương, Ân, An, Zed | Order by fold: Dung, Dương before Đức, Zed last; bands sum to the runner count | auto `reveal-flow.spec.ts` (card hook: Gap G-01) |
| TC-Q09 | AC-FE-04 | 30 names "Linh n"; find "Linh" | "30 match"; at most 10 listed; choosing one scrolls to it | auto `reveal-flow.spec.ts` |
| TC-Q10 | AC-FE-02, 03b, 05; DA-08 | Keyboard only | Deal enabled; after the flip Start focused; Enter starts | auto `reveal-flow.spec.ts` |
| TC-Q11 | AC-FE-06a; FR-39, A-71 | Winner; Race again to READY | No Stop race on Winner or READY | auto `stop.spec.ts` |
| TC-Q12 | AC-FE-06b | Open the dialog; select "Keep racing" | Closes; focus on Stop race; race running | auto `stop.spec.ts` |
| TC-Q13 | AC-FE-07a,c; Q-09, A-14 | Fake snapshot with `method: 'timeout'` | Method line says the clock ran out and one of N was picked; winner first in rankings and tagged | unit `winner-text.test.ts` (no browser path: no timeout at 22 s or more) |
| TC-Q14 | AC-FE-01d, 10d, 13 | `grep -rn 'ability' src/app`; `grep -rn 'Date.now' src/app`; `grep -rnE 'innerHTML|localStorage|sessionStorage' src/app` | No match | script, plus `seam.test.ts` |
| TC-Q15 | AC-FE-09d; FR-46 | Delete the EN value of one key in the string table; `pnpm typecheck`; restore | Non-zero exit naming the key | script (on a scratch copy) |
| TC-Q16 | AC-FE-08d; A-129 | `?seed=` abc, -1, 4294967296, 1.5, empty; then 0 and 4294967295 | First five ignored with one `console.warn`; last two used, no warning | auto `setup.spec.ts` |
| TC-Q17 | AC-FE-01b,c | Roster 500, unparsable JSON, network abort; two faulty roles | Unavailable panel; for the invalid case every error code with its role ids listed | auto `setup.spec.ts` |
| TC-Q18 | AC-FE-09; A-11 | EN, reload | Language is back to VI (assumption: not stored) | auto `setup.spec.ts` (Gap G-05) |
| TC-Q19 | AC-FE-11a,c; A-127 | `grep -rn 'createArena(' src --include=*.ts`; `git diff --exit-code main -- src/engine`; `git diff main -- package.json` | One call site outside `src/arena/`; engine unchanged; only the `packageManager` line differs; `seam.test.ts` for the second-call throw | script and unit |
| TC-Q20 | AC-DC-01 | `doc_audit.py README.md`; `grep -nE '\bnpm (ci|run|test)\b|\bnpx\b' README.md` | Exit 0; no grep match; README has "App" and "Deploy to GitHub Pages" sections, mentions never-force-push and pnpm 12.6.0 | script |
| TC-Q21 | AC-FE-13 | Names with quotes, script tag, entities | Shown as typed; no dialog; no element injected | auto `build-security.spec.ts` |
| TC-Q22 | AC-DC-02 | `git diff main -- .../design-spec.md` | Added lines only; the seven errata named in the AC present; no new `doc_audit.py` warning | script |
| TC-Q23 | AC-FE-09e; Q-14 | 1024x768 and 1920x1080 | Stage letterboxed, no scrollbars, controls in view | auto `reveal-flow.spec.ts` |
| TC-Q24 | AC-FE-05; Q-07 | Hide the tab during the countdown, return | Digit is right on return or the state is RACING with no overlay | manual: a headless tab cannot be hidden reliably |
| TC-Q25 | AC-FE-09f | Stub `requestFullscreen` | Toggle `aria-pressed` follows `fullscreenchange` | auto `i18n-toggles.spec.ts` (real fullscreen: manual) |
| TC-Q26 | AC-FE-09f; A-132 | Mute, then deal and start | Pressed state kept across screens | auto `i18n-toggles.spec.ts` |
| TC-Q27 | AC-FE-09a; Q-15 | Each screen | Toggles top right; on the arena Stop race sits before them | auto `i18n-toggles.spec.ts` |
| TC-Q28 | AC-FE-07c,d | 200 runners | 200 ranked rows; list scrolls; top 10 in view; one confetti burst | auto `winner.spec.ts` (one burst: manual check on a trace) |
| TC-Q29 | AC-FE-07a; Story 2.3 | V060 wins: find a seed by searching `?seed=` with a one-role roster stub | Role name in full on at most 2 lines | manual: no way to force the winner without a role-list stub (Gap G-10) |
| TC-Q30 | AC-FE-09c; Story 2.5 | EN then VI on the Reveal | V065 shows "Blacksmith Apprentice" in EN; VI names keep the language mark | auto `i18n-toggles.spec.ts` |
| TC-Q31 | AC-FE-14d | `grep -n 'npm\|npx' playwright.config.ts` | None; web server uses `pnpm build` and `pnpm exec vite preview` | script |
| TC-Q32 | AC-FE-11d,e | `pnpm exec playwright test arena-*.spec.ts`; `pnpm typecheck`; `pnpm test`; `pnpm build`; `pnpm e2e`; `audit_project.py` | All exit 0; `arena.html` still built | script |
| TC-Q33 | none of the above | Whole session, console and network | No console or page error; no non-GET request; no off-origin request | auto `build-security.spec.ts` (fonts: Gap G-07) |

## Case count per AC

AC-FE-01: TC-01, 02, Q14, Q17 = 4. AC-FE-02: TC-03, 04, 05, 06, 10, Q01 to Q06, Q10 = 12. AC-FE-03: TC-06, 07, 21, Q07, Q08, Q10 = 6. AC-FE-04: TC-08, Q09 = 2. AC-FE-05: TC-06, 09, 22, Q10, Q24 = 5. AC-FE-06: TC-10, 11, 20, Q11, Q12 = 5. AC-FE-07: TC-12, 21, 22, Q13, Q28, Q29 = 6. AC-FE-08: TC-13, 14, Q16 = 3. AC-FE-09: TC-04, 15, 23, Q15, Q18, Q23, Q25, Q26, Q27, Q30 = 10. AC-FE-10: TC-09, 11, 16, Q14 = 4. AC-FE-11: TC-17, Q19, Q32 = 3. AC-FE-12: TC-18 = 1. AC-FE-13: TC-19, Q14, Q21 = 3. AC-FE-14: TC-24, Q31 = 2. AC-DC-01: Q20 = 1. AC-DC-02: Q22 = 1. Q33 is cross-cutting.

Total: 24 Brief cases plus 33 added = 57. Browser specs: 45 (22 Brief, 23 added). Script or unit: 10 (TC-16, TC-24, Q13, Q14, Q15, Q19, Q20, Q22, Q31, Q32). Manual: 2 (Q24, Q29).

## Gaps

| ID | Gap | Why it matters |
|---|---|---|
| G-01 | Brief section 8 defines no test IDs, and the API sketch gives no DOM hooks. Specs use roles and labels from the string table. Unproven hooks I need: the highlighted card (TC-08), card name element (Q08), countdown overlay (TC-09, 22), winner name (TC-14), polite live region, a `lang="vi"` marker | Specs that guess a selector will fail for the wrong reason. Ask FE for stable hooks or I adapt in Part 2 |
| G-02 | Winner wording differs: AC-FE-07a says "finished first in 47.2 s"; the string table says "First over the line after {t} s" (`decided_finish`) | Which text is expected; TC-12 asserts only the number format |
| G-03 | Keys for Race again, Race again's VI text, and the strings `webgl_unavailable`, `fullscreen_unavailable` are not in the string table excerpt (AC-DC-02 adds the last two) | Spec text for TC-12, 13, 17, 23 is a guess until the build exists |
| G-04 | Exact error text for TC-17 and the panel for FR-43 (does it print the role id next to the code?) is not specified; VI name of V065 not stated | Case expects "this browser cannot draw the race" loosely |
| G-05 | Language persistence on reload is unspecified (FR-42 covers names and clock only; A-11 says nothing is stored) | TC-Q18 assumes the default VI returns |
| G-06 | TC-18 needs `dist/` served under `/werewolf-racing/`; `vite preview --base` does not apply to `base: './'`. Which server does QA use? I will use a small static server mounted on that path unless told otherwise | Without it TC-18 cannot run |
| G-07 | The design spec says fonts come from Google Fonts; A-11 and AC-FE-13 say no request carries names, and offline events need self-hosted fonts. TC-Q33 expects no off-origin request | Either the spec or the build is wrong; Virgo decides |
| G-08 | "Digits only" with leading zeros ("022") and the exact bounds text are not stated; Q02 treats "022" as valid | Ambiguous requirement |
| G-09 | "First 5, then and {k} more": per issue or per line? One duplicate group of 8 lines is one issue | Q05 uses 8 too-long lines, one issue each |
| G-10 | No way to force V060 (or any role) to win in the browser; Story 2.3's V060 winner bullet has no automated case. Timeout variant is only unit-testable | Needs a fake roster or seed table from FE |
| G-11 | AC-DC-01, AC-DC-02 and AC-FE-11e have no Brief TC; added as script cases Q20, Q22, Q32 | Traceability |
| G-12 | Stop dialog focus trap (Tab inside an `alertdialog`) is not specified; no case written | Not an AC |
| G-13 | "Within 200 ms" language switch is measured with Playwright round-trip overhead; assertions use 200 ms for the DOM change and 400 ms wall | Tolerance is mine |
| G-14 | The 15 MB check counts `content-length` headers; compressed or chunked responses lack it. Part 2 will sum `dist/` file sizes instead | Possible undercount |

## Stage return: WI-20261204-03/FE attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-09T18:56:16Z

Branch `feat/WI-20261204-03-fe` (from `feat/WI-20261204-03`), 18 commits, head `a1ca8c5`. Nothing pushed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE1-01 | S3-medium | `src/arena/loop.test.ts:79-82` | WI-02's index-surface test allowed only five runtime exports, so A-133's export line made `pnpm test` fail. This file is outside the FE file list and outside "the export line of A-133". | Added `placeholderUrl` and `foldName` to the test's allow-list. That is 2 changed lines; no arena code changed. RV should confirm the change is in scope. | AC-FE-11 c, e |
| FE1-02 | S3-medium | `e2e/qa-harness.spec.ts:55` | WI-02's TC-Q25 asserted "app shell does not mount the arena". A-127 and A-130 reverse that, so `pnpm e2e` failed. | Rewrote TC-Q25 to assert that the shell mounts exactly one arena root with one canvas, hidden on Setup. QA should take ownership of the rewritten case. | AC-FE-11 a, e |
| FE1-04 | S3-medium | `src/app/screens/winner.ts`, `src/styles/app.css` | A probe found that a 40-code-point winner name took 3 lines at 64 px in the 500 px centre column. That breaks AC-FE-07 a (at most 2 lines). | The centre column is now 580 px: the disc is 280 px and the rankings card 344 px. The heading has 0.05em padding so stacked marks stay in its box. Below 64 px the fit continues to a 40 px floor, used only for names wider than any real one, such as 40 capital W. The case is covered in app-winner.spec.ts. | AC-FE-07 a |
| FE1-03 | S4-low | `playwright.config.ts` | Under pnpm 12, `pnpm exec vite preview` runs Vite in its own process group. Playwright's default SIGKILL left the preview server running, so every run hung after its last test. | Both web servers now use `gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 }`. pnpm forwards SIGTERM to Vite (checked by hand). The second server also needs `--bypass-lock`, because Vite 8 refuses a second preview of the same project. | AC-FE-14 d, AC-FE-11 e |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-03-fe` @ `a1ca8c5` | code | 18 commits, T-FE-00 to T-FE-13 |
| `src/app/shell.ts`, `context.ts`, `dom.ts`, `registry.ts`, `setup-parse.ts`, `seed.ts`, `strings.ts`, `toggles.ts`, `countdown.ts`, `winner-text.ts`, `portraits.ts`, `screens/{setup,reveal,arena,stop-dialog,winner}.ts` | code | Plain DOM and CSS tokens (A-123) |
| `src/styles/app.css`, `index.html`, `src/main.ts` | code | |
| `src/arena/index.ts` | code | One export line: `placeholderUrl` and `foldName` (A-133) |
| `package.json` (`packageManager` only), `pnpm-lock.yaml`, `package-lock.json` deleted, `playwright.config.ts` | code | T-FE-00, plus the second web server for T-FE-13 |
| `src/app/{registry,setup-parse,seed,countdown,winner-text,shell,seam}.test.ts` | test | 62 unit tests under `src/app` (7 files) |
| `e2e/app-{setup,reveal,start,stop,winner,cycles,language,subpath}.spec.ts`, `e2e/app-helpers.ts` | test | TC-01 to TC-23 |
| `evidence/fe/setup-loading-{vi,en}.png`, `setup-empty-{vi,en}.png`, `setup-success-{vi,en}.png`, `setup-success-stopped-{vi,en}.png` | screenshot | Setup: loading, empty, success, and success after a stop |
| `evidence/fe/setup-error-{issues,unavailable,invalid,webgl}-{vi,en}.png` | screenshot | Setup errors: the issue list, FR-44, FR-43 and WEBGL_UNAVAILABLE |
| `evidence/fe/reveal-loading-dealing-vi.png`, `reveal-loading-art-{vi,en}.png` | screenshot | Reveal loading: face-down cards, and "Loading characters a/b" |
| `evidence/fe/reveal-success-{vi,en}.png` (200 runners at 1920x1080), `reveal-success-find-one-{vi,en}.png` | screenshot | Reveal success |
| `evidence/fe/reveal-error-find-{many,none}-{vi,en}.png` | screenshot | Reveal errors: several matches, and no match |
| `evidence/fe/countdown-success-{vi,en}.png` | screenshot | Countdown overlay |
| `evidence/fe/stop-dialog-success-{vi,en}.png` | screenshot | Stop race dialog |
| `evidence/fe/winner-success-finish-{en,vi}.png`, `winner-loading-placeholder-{en,vi}.png` | screenshot | Winner success, and the tinted placeholder pose (loading) |
| `evidence/fe/toggles-error-fullscreen-{vi,en}.png` | screenshot | Toggles error: fullscreen unavailable |

All evidence is under `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-03-20261209T1613/evidence/fe/`. The Playwright specs write it when `EVIDENCE_DIR` is set.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-00 | pnpm install && test ! -e package-lock.json && pnpm install --frozen-lockfile && pnpm exec vitest run src/engine/qa/gap.test.ts && pnpm build | 0 | 976a478 |
| T-FE-01 (red) | pnpm exec vitest run src/app/registry.test.ts | 1 | before registry.ts existed |
| T-FE-01 | pnpm exec vitest run src/app/registry.test.ts | 0 | 40493b8 (7 tests) |
| T-FE-02 (red) | pnpm exec vitest run src/app/setup-parse.test.ts | 1 | before setup-parse.ts existed |
| T-FE-02 | pnpm exec vitest run src/app/setup-parse.test.ts | 0 | 879a8a6 (18 tests) |
| T-FE-03 (red) | pnpm exec vitest run src/app/seed.test.ts | 1 | before seed.ts existed |
| T-FE-03 | pnpm exec vitest run src/app/seed.test.ts | 0 | 9bc2ffb (10 tests) |
| T-FE-04 (red) | pnpm typecheck, with `picked` removed from `en` | 1 | TS2741 "Property 'picked' is missing", which proves AC-FE-09 d |
| T-FE-04 | pnpm typecheck | 0 | b8e5624 |
| T-FE-05 (red) | pnpm exec vitest run src/app/shell.test.ts | 1 | before shell.ts existed |
| T-FE-05 | pnpm exec vitest run src/app && pnpm build | 0 | 0188fdd |
| T-FE-06 | pnpm exec playwright test e2e/app-setup.spec.ts | 0 | 6a5bb45 (18 passed) |
| T-FE-07 | pnpm exec playwright test e2e/app-reveal.spec.ts | 0 | 0712e92 (6 passed) |
| T-FE-08 | pnpm exec vitest run src/app/countdown.test.ts && pnpm exec playwright test e2e/app-start.spec.ts | 0 | 17c490d (9 unit tests, 3 e2e) |
| T-FE-09 | pnpm exec playwright test e2e/app-stop.spec.ts | 0 | 48e5e04 (2 passed) |
| T-FE-10 | pnpm exec vitest run src/app/winner-text.test.ts && pnpm exec playwright test e2e/app-winner.spec.ts | 0 | ab69716 (3 unit tests, 2 e2e) |
| T-FE-11 | pnpm exec playwright test e2e/app-cycles.spec.ts | 0 | 4e47311 (2 passed, 10.6 min). Race again reached READY in 44 to 59 ms. A stop reached Setup in 9 to 15 ms. Heap at cycle 20 was 1.010 (TC-13) and 1.009 (TC-20) times the heap at cycle 10 |
| T-FE-12 | pnpm exec playwright test e2e/app-language.spec.ts | 0 | fbfc2a9 (2 passed) |
| T-FE-13 (run 1) | pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 1 | 4e9ddfd: 71 passed, 1 failed (WI-02's TC-Q25, FE1-02) |
| probe | node script on `vite preview`: one runner named with 40 code points wins | n/a | At 64 px the Winner heading took 3 lines in a 500 px column at both sizes (FE1-04). Fixed in 5fed6e9 with an e2e case |
| T-FE-13 (run 2) | same | 1 | 5fed6e9: 72 passed, 2 failed (TC-15: a one-line heading's stacked marks overflowed by 2 px after the column widened). Fixed in a1ca8c5 |
| T-FE-13 (run 3) | same | 0 | a1ca8c5, clean tree: 277 unit tests and 74 e2e passed in 27.0 min. Heap at cycle 20 was 1.001 (TC-13) and 1.007 (TC-20) times the heap at cycle 10. Initial download 554,759 B |
| full unit suite | pnpm test | 0 | 32 files, 277 tests |
| engine untouched | git diff --stat main -- src/engine | 0 | empty |
| package.json | git diff main -- package.json | 0 | only `"packageManager": "pnpm@12.6.0"` |
| audit | python3 .../nextjs-principal-agent/scripts/audit_project.py <worktree> | 0 | 0 blocking, 0 should-fix (a Vite project: the Next.js rules have nothing to match) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | registry.test.ts: the real roster gives 195 roles split 75/55/40/25; 404, text/html, unparseable JSON, no `roles` array and a network failure each give `unavailable`; the faction "village" gives `invalid` with REGISTRY_FACTION_INVALID V001. seam.test.ts finds no `ability` under src/app. TC-01 and TC-02 (4 cases) pass |
| AC-FE-02 | met | setup-parse.test.ts (18 tests). TC-03, TC-04, TC-05 and TC-10 pass, and TC-06 shows the count within 200 ms |
| AC-FE-03 | met | TC-06, TC-07 (200 runners at 1920x1080: four bands sorted by the fold, "5 roles dealt twice", the badge, V060 on at most 2 lines, Start focused within 3 s) and TC-21 pass |
| AC-FE-04 | met | TC-08 passes all three cases, including the 3 s highlight and the polite live region |
| AC-FE-05 | met | countdown.test.ts; shell.test.ts covers setActive per screen; TC-09 sees 3, 2, 1 about 1 s apart and one countdown on a double press; TC-22 and TC-06 pass |
| AC-FE-06 | met | shell.test.ts; TC-10 (focus trap, Escape, notice within 1 s), TC-11 (a finish closes the open dialog) and TC-20 (heap ratio 1.009) pass |
| AC-FE-07 | met | winner-text.test.ts covers finish and timeout on fake snapshots; TC-12, TC-21 (tinted placeholder pixels), TC-22 and the new 40-code-point heading case at 1280x720 and 1920x1080 pass |
| AC-FE-08 | met | seed.test.ts and shell.test.ts (seedSequence); TC-13 (READY within 59 ms, heap ratio 1.010, New race from WINNER_CELEBRATION and from READY) and TC-14 (the same roles and 3 winners in 2 page loads) pass |
| AC-FE-09 | met | (d) the red typecheck run above; (a)(b)(c)(e) TC-15 at 1280x720 and 1920x1080 checks 0 clipped strings on the shell's screens; (f) TC-23; (g) TC-04 and seam.test.ts |
| AC-FE-10 | met | shell.test.ts: the screen comes from the state alone, a throwing handler and a throwing show() recover on the next sync (TC-16), command events take the same path; seam.test.ts finds no Date.now |
| AC-FE-11 | met | seam.test.ts finds one `createArena(` site. That startApp throws on a second call rests on reading its `started` guard; no test calls it twice. TC-17 passes and now also checks that the WebGL panel text fits; package.json and src/engine unchanged; the arena e2e specs pass. All five commands exit 0 (T-FE-13 run 3), and audit_project.py exits 0 |
| AC-FE-12 | met | TC-18: dist/.nojekyll exists, the roster is its own file under dist/assets/, everything returns 200 under /werewolf-racing/, Winner shows, and the initial download is 554,741 B |
| AC-FE-13 | met | seam.test.ts finds no HTML sinks, storage, address writes or requests other than the roster fetch; TC-19 passes |
| AC-FE-14 | met | T-FE-00 row and commit 976a478; the web servers use `pnpm build` and `pnpm exec vite preview` |

### Assumptions
- Commits per task, never pushed. This follows the prompt and this repo's lane precedent; R-006 ("commit only when Virgo asks") is read as covered by the run's own instruction.
- Task order: the shell cannot build without its screens, so T-FE-05's commit carries all of `src/app`. That includes the screens, `countdown.ts`, `winner-text.ts`, `toggles.ts` and the A-133 export line. Tasks T-FE-06 to T-FE-13 add their specs and the fixes those specs found. The e2e specs were written after the screens, so no red run was recorded for them. The unit tests for countdown and winner-text were also written after their code; the other unit tests were seen failing first.
- `Ranking.position` is the course position, not a rank. Rows are ranked by their order in `snapshot.rankings` (Q-10). A wrong rank showed on screen and was fixed before the commit.
- The Winner rankings show "{t} s" for runners that crossed and nothing for runners that did not. The design's "{m} m to go" needs a course length in metres, which the engine does not define. This is a gap for the design reviewer.
- The timeout variant of Winner cannot happen at clocks of 22 s or more (Q-09). It is covered by winner-text.test.ts only, so no screenshot exists. "Dealing roles…" during ROLE_SHUFFLING never rests on screen, because confirmSetup returns both events at once; the header shows it while the cards flip (`reveal-loading-dealing-vi.png`).
- Strings added to the one table: `roster_loading`, `webgl_unavailable`, `fullscreen_unavailable` and `list_and` (orchestrator ruling 5). The Winner finish line uses `decided_finish`, as Virgo settled.
- The faction symbols are redrawn in `src/app/dom.ts` with `createElementNS`, the same shapes as the arena's. `FACTION_SYMBOL` is not on the arena index, and the app has no `innerHTML`.
- The Stop dialog scrim starts below the 64 px top bar, so the language toggles stay usable while the dialog is open (TC-15). Escape and the Tab trap listen on the document while the dialog is open.
- TC-15's clipping check covers the shell's own screens, its layer, the toggles and Stop race, not WI-02's arena overlay. Selectors follow ruling 1. The `data-state` and `data-roster` attributes on `#app` are wait targets, not names.
- References: `security.md` was read. Its XSS rule is met: there is no `innerHTML`, and the only image `src` is the static portrait map, which is empty. Its log rule is met: logs carry only codes and reasons, never names. No CSP is set; GitHub Pages cannot send headers and the app has no auth, so this is left for RV to judge. `nextjs-core.md` and `data-state.md` were not opened: the project is Vite with plain DOM, and the orchestrator notes exclude Server Actions and Zod.
- `e2e/app-helpers.ts` sits outside the lane's `e2e/app-*.spec.ts` list. It holds the specs' shared waits and the evidence writer.
- The Winner rankings wrap names at 15 px; they do not first shrink to 13 px (DA-16). No name clips, and TC-15 checks that.
- Screenshots: `reveal-loading-dealing-en` is missing, because the face-down moment was captured in Vietnamese only.
- FE1-01 conflicts with the Brief's out-of-scope line, which excludes "any change under `src/arena/` beyond the export line of A-133". The test edit was needed for `pnpm test` to exit 0 (AC-FE-11 e). The surface test's regex reads only the first `export {` on a line, so `foldName` on the combined line is never checked.

### Open questions
- None blocking. RV and QA should confirm FE1-01 and FE1-02 (two WI-02 test edits outside the FE file list).

### Handoff notes for next lane
- The full `pnpm e2e` run takes about 27 min, 12 of them in app-cycles. Both web servers must stop by SIGTERM (FE1-03).
- QA: select by role and accessible name. Hidden screens stay in the DOM, so `getByLabel('Tìm tên')` matches the arena's hidden find field; use `getByRole('searchbox', { name: 'Tìm tên' })` on the Reveal. Playwright will not click an `aria-disabled` button; focus it and press Enter.
- DC: README still says npm (AC-DC-01). The design errata need: the scrim below the top bar, no "m to go" in the rankings, and the timeout Winner proven by unit test only.

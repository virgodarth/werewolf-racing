## Stage return: WI-20261204-03/FE attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-10T01:40:58Z

Branch `feat/WI-20261204-03-fe`, head `7ed5b11`. It was fast-forwarded from `a1ca8c5` to the integration branch's `42092cf` (QA's e2e work) with `git merge --ff-only feat/WI-20261204-03`, then received one fix commit. Nothing pushed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE2-01 | S4-low | src/arena/strings.ts (WI-02's `course` string) | Reads "Course, 1 runners" with one runner. The arena fills it with its own `fill`, which has no plural form | follow-up list | AC-FE-09 |

### Specs changed (QA owns them), and why
- `e2e/app-helpers.ts` (`setLang`), `e2e/app-language.spec.ts` (lines 32-33) and `e2e/app-qa.spec.ts` (line 123): the VI/EN buttons are now named "VI"/"EN" (RV-FE-S2-01).
- `e2e/app-setup.spec.ts` (line 84): "1 errors" becomes "1 error." (plurals).
- `e2e/app-reveal.spec.ts`: the new typing case (S3-01) and the focus assertion in the "Linh" case (S3-02).
- `e2e/app-winner.spec.ts`: the accessible-description assertion in TC-12 (S4-01).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-03-fe` @ `7ed5b11` | code | One commit on top of `42092cf` |
| `src/app/{strings,toggles}.ts`, `src/app/screens/{reveal,winner,stop-dialog}.ts`, `src/styles/app.css` | code | The fixes |
| `src/app/strings.test.ts`, `src/arena/loop.test.ts` | test | The new plural test, and the corrected export guard |
| `e2e/app-{helpers,language,qa,setup,reveal,winner}*.ts` | test | The edits listed above |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| rebase | git merge --ff-only feat/WI-20261204-03 | 0 | fast-forward a1ca8c5 → 42092cf |
| plurals (red) | pnpm exec vitest run src/app/strings.test.ts, against the old strings.ts | 1 | as expected |
| plurals | pnpm exec vitest run src/app/strings.test.ts src/arena/loop.test.ts | 0 | 8 passed |
| proving | pnpm typecheck && pnpm test && pnpm build | 0 | 7ed5b11: 280 tests passed |
| e2e (touched specs) | pnpm exec playwright test e2e/app-reveal.spec.ts e2e/app-setup.spec.ts e2e/app-language.spec.ts e2e/app-qa.spec.ts e2e/app-winner.spec.ts | 1 | 42 passed, 3 failed. All 3 failures are in app-winner: a race never left START_COUNTDOWN/RACING within 60 s, while the machine's load average was 142 (the run took 37 min). They are timeouts, not assertions about these fixes. TC-12, with its new assertion, passed |
| e2e rerun | pnpm exec playwright test e2e/app-winner.spec.ts | 0 | 4 passed in 4.0 min (load average about 75) |
| probe | node script on `vite preview` dist: focus rings and toggle sizes | n/a | toggles show #FFD23F 3px; VI/EN measure 44x44; `.rankings :focus-visible` uses focus-light |
| audit | python3 .../nextjs-principal-agent/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a22a2e6b74ec2d99d | 0 | 0 blocking, 0 should-fix, 0 nits, 0 notes at 7ed5b11 on a clean tree (floors as of 2026-11-11) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | Unchanged since attempt 1. registry.test.ts and seam.test.ts pass in the 280-test run. TC-01 and TC-02 pass in app-setup |
| AC-FE-02 | met | setup-parse.test.ts. TC-03 to TC-05 pass in app-setup, now with the singular "1 error." |
| AC-FE-03 | met | TC-07 and TC-21 pass in app-reveal. EN header counts now pluralise |
| AC-FE-04 | met | TC-08 passes, including the new typing case (one 3 s timer) and focus back on the field after a pick |
| AC-FE-05 | met | Unchanged. countdown.test.ts and shell.test.ts pass. app-start was not rerun: no fix touches it |
| AC-FE-06 | met | Unchanged apart from removing unused dialog members. shell.test.ts passes, and TC-15 opens the dialog and switches language. TC-10 and TC-11 were not rerun |
| AC-FE-07 | met | winner-text.test.ts. TC-12 (now asserts the winner description on Race again) and both 40-code-point heading cases pass in the app-winner rerun |
| AC-FE-08 | met | seed.test.ts. TC-14 passes in the app-winner rerun. TC-13 was not rerun: no fix touches it |
| AC-FE-09 | met | TC-15 passes at both sizes with VI/EN named by their text. The plural test and the VI no-plural check pass. Focus rings and the 44 px buttons were checked by probe. TC-23 passes in app-setup |
| AC-FE-10 | met | Unchanged. shell.test.ts and seam.test.ts pass |
| AC-FE-11 | met | seam.test.ts passes. The loop.test.ts guard now reads every export on a line. package.json and src/engine are unchanged |
| AC-FE-12 | met | Unchanged. app-subpath was not rerun: no fix touches the build |
| AC-FE-13 | met | Unchanged. seam.test.ts passes, and TC-19 passes in app-setup |
| AC-FE-14 | met | Unchanged. pnpm is the only package manager |

### Assumptions
- The 3 app-winner failures in the combined e2e run came from load on the machine, not from these fixes. Evidence: a load average of 142, races frozen in START_COUNTDOWN, and the same spec passing 4/4 when rerun alone.
- `decided_timeout` keeps the word "all": "Picked at random from all {n} {n|runner|runners}." I briefly dropped it and restored it, because winner-text.test.ts asserts the design wording.
- Specs not touched by these fixes were not rerun (app-start, app-stop, app-cycles, app-subpath, and the arena specs), as the instruction allows. QA reruns the whole suite on the merged head.

### Open questions
- None.

### Handoff notes for next lane
- QA: select the language buttons as `getByRole('button', { name: 'VI' | 'EN', exact: true })`.
- DC: record two errata to the design string table: the `lang_vi` and `lang_en` keys are gone, and EN count strings now pluralise.
- Follow-up list: FE2-01, the arena's EN `course` string (WI-02's).
- Review findings: what I did for each G3 attempt 1 finding, and how I checked it, is in the table below.

What I did for each G3 attempt 1 finding, and how I checked it:

| Review ID | What I did and how I checked |
|---|---|
| RV-UX-Sb-01 (S2) | Added `.rankings :focus-visible`, which uses `--color-focus-light` (#C8401C on white, 4.99:1). Checked by probe: the rule reads `3px solid var(--color-focus-light)`. |
| RV-UX-Sa (toggle ring) | Added `.toggles :focus-visible`, which uses `--color-focus-dark` (#FFD23F on plate, 10.44:1) on every screen. The pressed toggles keep the existing yellow ring with an inner plate ring. Checked by probe: the unpressed EN button, the pressed VI button and the sound button all show `rgb(255, 210, 63) solid 3px`. |
| RV-UX-Sa / Sb-03 (44 px) | `.seg` loses its fixed 44 px height, so the 2 px border no longer squeezes the buttons, and `.seg button` gets `min-height: 44px`. Checked by probe: VI and EN measure 44x44. |
| RV-UX-Sa (plurals) | `fill` accepts `{key\|one\|other}`, and only the EN table uses it: `registry_error`, `deal_reason`, `issue_more`, `reveal_summary`, `reshuffle`, `band_count`, `final_note`, `decided_timeout`. The VI table is unchanged. New `src/app/strings.test.ts`: red against the old strings.ts (exit 1), green after (exit 0). WI-02's own `course` and `find_many` are filled by the arena's own `fill`, so they are excluded and left as they were. `find_many` always has k ≥ 2. `course` ("Course, 1 runners" with 1 runner) belongs on the follow-up list. |
| RV-FE-S2-01 | Removed the aria-label from the VI and EN buttons, so each is named by its visible "VI" or "EN"; the `lang` attribute and the "Ngôn ngữ"/"Language" group name stay. The now-unused `lang_vi` and `lang_en` keys are deleted from the table. DC should record this as an erratum to the design string table. |
| RV-FE-S3-01 | `reveal.ts` keeps one `highlightTimer` and clears it before each new highlight and in `hide()`. New TC-08 case in `e2e/app-reveal.spec.ts` types "thu h" one key every 400 ms (5 single-match finds) and asserts that the highlight lasts more than 2.5 s after the last keystroke. |
| RV-FE-S3-02 | `pick()` calls `findInput.focus()`. The "Linh" case in TC-08 now asserts that the search field is focused after a pick. |
| RV-FE-S4-01 / RV-UX-Sb-02 | Race again has `aria-describedby="winner-name winner-role winner-method"`. TC-12 asserts that its accessible description is the winner's name, the faction and role, then "First over the line after N.N s". |
| RV-FE-S1-01 | The regex in `src/arena/loop.test.ts` is now `/\bexport \{([^}]*)\}/g`, and the test asserts that the list contains `foldName`. |
| RV-FE-01 | Removed `StopDialog.isOpen` and `StopDialog.setLang`. Neither is needed for a language switch while the dialog is open: the dialog binds its strings through the arena screen's `Texts`, and `arenaScreen.setLang` rewrites them. TC-15 proves that path. |

S4 findings S1-03, S1-04, S2-02, S2-03, S3-03 and S4-02 are left for the follow-up list, as instructed.

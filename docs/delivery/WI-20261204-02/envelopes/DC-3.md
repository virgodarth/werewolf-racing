## Stage return: WI-20261204-02/DC attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** technical-writer-agent · **Date:** 2026-12-09T11:00Z

README.md gets a "Run locally" section (Virgo's request, attempt 2) and the "Arena" section, and design-spec.md gets two dated errata. Edits are uncommitted, in the checkout `/private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt` (the orchestrator note says do not commit). Size: note-sized edits, so the observer gates were skipped; I re-read the diff once.

### Findings
Observer findings on README.md, all fixed in attempt 3: OB-01 (S2) the build, `vite preview` and URL were given three times with different flags; now only "Run locally" steps 4 and 5 hold them (`npx vite preview --host`, one URL pattern), and "Harness" and "Measure on a phone" point to it. OB-02 (S3) Why now says the arena exists, and Target adds `npm run e2e` and points to the arena targets, saying the phone is not yet measured. OB-03 (S3) R-004, FR-31 and Task 3.a are replaced by plain words, and the `cam` row says what A to D are.

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| DC1-01 | S4-low | design-spec.md lines 151, 174, 235, 245 | Raw `doc_audit.py` exits 1 on the whole spec because of 4 warnings (3 curly quotes, 1 future tense) that predate this edit; the original spec also exits 1. AC-DC-02 forbids changing any other line | Left alone. My two errata add no warning. A spec-owner clean-up would make the exit 0 | AC-DC-02 |
| DC1-02 | S3-medium | rtm_gen | AC-DC-02 shows UNTRACED because the erratum does not carry the AC ID. DANGLING IDs (FR-xx, BR-xx) are the spec's own requirement IDs, defined in the discovery package, not in the Brief | Accepted: the erratum cites SB-WI-20261204-02-v1 and ADR-003 as the AC names. Orchestrator re-runs rtm_gen at G4 | AC-DC-02 |
| DC1-03 | S4-low | scope | The default "CHANGELOG.md + release note" was not written: the lane row names only README and the erratum, and the repo has no CHANGELOG.md | Raise if Virgo wants a changelog | - |

### Artifacts
Written against 3da12d7 of feat/WI-20261204-02.

| Path or ref | Kind | Note |
|---|---|---|
| `README.md` | doc | New "Run locally" section (before "Arena") and new "Arena" section (harness and query parameters, public API, seam with WI-03, phone measurement). Summary, scripts table, toolchain and further-reading lines updated where the arena made them stale (phaser installed, runtime dependencies, `e2e` script) |
| `docs/discovery/werewolf-chase/design/design-spec.md` | doc | Two erratum blockquotes (2026-12-09), under "Art cell and sizes" and "Asset and manifest rules". No other line changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Run locally (Virgo's request) | `grep -q '^## Run locally$' README.md`; commands checked against package.json and vite.config.ts at 3da12d7: `npm ci`, `npm test`, `npm run e2e`, `npm run build` exist; no `dev` script, so `npx vite` (default port 5173, `arena.html` at the root) and `npx vite preview` (default 4173) and `--host` | 0 | section present; ports are Vite defaults, 4173 matches playwright.config.ts |
| README audit after the new section | `doc_audit.py README.md` | 0 | 0 errors, 0 warnings, 2 info |
| README audit after OB-01 to OB-03 | `doc_audit.py README.md` | 0 | 0 errors, 0 warnings, 2 info; `grep -q '^## Arena$' README.md` exit 0 |
| AC-DC-01 grep | `grep -q '^## Arena$' README.md` | 0 | found |
| AC-DC-01 audit | `doc_audit.py README.md` | 0 | 0 errors, 0 warnings, 2 info (re-run after the ruling, exit 0) |
| AC-DC-02 grep | `grep -c 'Erratum (2026-12' design-spec.md` | 0 | prints 2 |
| AC-DC-02 audit (ruling of 2026-12-09: no new warnings against the unedited spec) | `git show 3da12d7:<spec> > orig.md`; `doc_audit.py orig.md` and `doc_audit.py <spec>`, warning lists (line numbers stripped) compared with `diff` | 0 | Both lists are the same 4 warnings: 3 curly-quote, 1 future-tense. Edited lines shift by 4, nothing else differs. Note: doc_audit exits 1 on both, on the same 4 pre-existing warnings; ruling of 2026-12-09 |
| Fidelity | `doc_audit.py design-spec.md --compare <original>` | 0 | no fact lost (diff is two added blocks) |
| RTM | `rtm_gen.py --upstream solution-brief.md --downstream README.md design-spec.md` | 0 | AC-DC-01 traced; AC-DC-02 UNTRACED (DC1-02) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | grep exit 0, doc_audit exit 0 |
| AC-DC-02 | met | grep prints 2; two errata, no other line changed. warning set identical to the unedited spec, compare exit 0 (ruling of 2026-12-09) |

### Assumptions
- Run locally: the dev server was not run; ports are Vite's defaults and no `dev` script was added (ruling). The harness shows only the allowed ranges without `n`, `seed` and `clock`, so the section gives them.
- Docs live in the feat checkout, since README and the spec are repository files; nothing was committed.
- The harness defaults (`lang` en, `cam` B) are read from `harness.ts` and `camera.ts`. The 15 MB, 64 MB and fps targets come from the Brief's launch checks.
- Phone steps use `vite preview --host 0.0.0.0` and `ipconfig getifaddr en0`; I did not run them on a phone (none available per the Task 3.a report).
- The README Brief link line now says it meets AC-DC-01 of both WIs. Steering R-002: the README keeps "original and unofficial".

### Open questions
- None.

### Handoff notes for next lane
- If the harness leaves the deployed build (gate decision 5), the README harness subsection needs a line saying it is local only.

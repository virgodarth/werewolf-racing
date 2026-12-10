# fe slice 2 of 4: setup, strings, toggles, DOM helpers

**Brief:** SB-WI-20261204-03-v1 · **Skill:** nextjs-reviewer-agent · **Reviewed:** feat/WI-20261204-03 at a1ca8c5 · **Date:** 2026-12-10T07:20Z
**Files:** src/app/screens/setup.ts, src/app/setup-parse.ts, src/app/setup-parse.test.ts, src/app/strings.ts, src/app/toggles.ts, src/app/dom.ts, src/app/seam.test.ts
**Slice read:** Approve with nits. No S1 or S2. Spec compliance: nothing missing, nothing extra; one small reading of "case folding" (S2-03). Tests assert behaviour (exact issue objects, clock edge values, planted-violation guard), none mock-only.

### Findings
| ID | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-FE-S2-01 | S3-medium | src/app/toggles.ts:19-21 | 🟡 The language buttons show "VI" / "EN" but `aria-label` replaces their name with "Tiếng Việt" / "English", so the accessible name does not start with the visible label (WCAG 2.2 SC 2.5.3 Label in Name). A speech-control user who says "click VI" may not hit it. The Brief asks for WCAG 2.2 AA buttons (AC-FE-09 a). | FE | Keep the visible text in the name: either drop the `aria-label` bind (the button already carries `lang`), or bind a label that starts with it, e.g. `lang_vi: 'VI, Tiếng Việt'`, `lang_en: 'EN, English'` in both tables. |
| RV-FE-S2-02 | S4-low | src/app/screens/setup.ts:167-177 | 🟢 A line that is both a duplicate and over 40 code points gets one chip tag: `tagByName` is a `Map<number, tag>`, so the later `too_long` issue overwrites `dup_tag`. Reproduced: input `"x"*41 + "\n" + "X"*41` yields issues [dup 1,2; long 1; long 2], and both chips show only "Too long". The issue list still shows both, and Deal stays disabled, so no wrong outcome. | FE | Keep a `Set` per index (`Map<number, Set<'dup_tag'|'long_tag'>>`) and append one `chip-tag` span per tag. |
| RV-FE-S2-03 | S4-low | src/app/setup-parse.ts:34 | 🟢 AC-FE-02(c) says "case folding"; the key uses `toLowerCase()`, which is not full folding: "Straße" and "STRASSE" are not flagged. Zero-width characters (U+200B) also survive `trim()`, so "An" and "An​" run as two visually identical runners. Neither affects plain Vietnamese names; both are edge cases for a pasted list. | FE (BA to confirm intent) | Either accept and note it, or widen the key: `nfc(name).replace(/[​-‍⁠﻿]/g, '').toLowerCase().replace(/ß/g, 'ss')`, with one test row each. |

### Tried to break it (break-it rows)
| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: a pasted name with markup, `{name}` placeholders or a NUL reaches the DOM as HTML or is substituted by `fill` | Read setup.ts:139-150, 178-189 and dom.ts:8-27 (every name goes through `el`/`nameEl` textContent; `fill` only ever gets line numbers and counts; the duplicate's name is a separate text node at the `\u0000` split, and `words` holds no user text); ran parseNames on `{name}\n{name}`; seam.test.ts sink and storage guards | 0 | held: participant text only enters through textContent; no user string is passed to `fill`, so placeholders in names are inert |
| break-it: Deal the roles fires while blocked (aria-disabled is still clickable) or with stale state after prefill, a language switch or a roster status change | Read setup.ts:93-102, 198-233 | 0 | held: `onDeal` recomputes `blocked()` from live `ctx.roster.status` and the current parse; `show()` runs `onInput()` after prefilling, so the parse never lags the field; blocked activation only announces the reason |
| break-it: issue links select the wrong line or chips get the wrong tag when the list has CRLF, blank or whitespace-only lines | Read setup.ts:104-109 and 167-177 against setup-parse.ts:29-39 | 0 | held: textarea `.value` normalises line ends to `\n`, prefill joins with `\n`, and both the parser and the chip map count 1-based raw lines and skip the same blank lines; only the double-tag case in RV-FE-S2-02 differs |
| break-it: length and clock limits are wrong at the edge (UTF-16 units vs code points, decomposed Vietnamese, huge or padded clock input) | `node t.ts` in scratchpad/fes2 against a copy of setup-parse.ts: `'9'*400`, `0000060`, `60 `; plus the unit test's emoji and decomposed-diacritic rows (verified with `od -c` that the test's "Thu Hà" really holds U+0300) | 0 | held: length counts NFC code points; `'9'*400` becomes Infinity and is refused; leading zeros accepted (60); whitespace refused, as the test and clock_error ("digits only") state |
| break-it: duplicate detection lets two visually identical names through | same script: ZWSP, NBSP, full-width, ß/SS | 0 | broke at the edges only: NBSP is trimmed and caught; ZWSP and ß/SS are not, see RV-FE-S2-03 (S4) |

### Acceptance criteria this slice bears on
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 (a) clock default 60, digits only, 22-900, else disabled with range | met | setup-parse.ts:46-50, setup.ts:48, 100, 129-131; setup-parse.test.ts clock rows pass |
| AC-FE-02 (b) one trimmed name per non-blank line, count and preview on input | met (200 ms timing rests on TC-06, not re-run) | setup-parse.ts:29-32; setup.ts:198-204 re-render on every input; unit test row 1 |
| AC-FE-02 (c) duplicates after trim/NFC/case, >40 code points, 0 or >200, `aria-disabled` with reason | met, with the case-folding note RV-FE-S2-03 | setup-parse.test.ts rows 3-5; setup.ts:93-102, 138, 191-195 |
| AC-FE-02 (d) credit line in the active language | met | setup.ts:83 bound through `Texts`; strings.ts:31, 94 |
| AC-FE-02 (e) reload opens empty list and 60 s | met by reading | setup.ts:48, 220-223 (prefill only when `snap.lastSetup`); TC-05 not re-run |
| AC-FE-02 (f) stop prefills with the notice | met by reading | setup.ts:114, 220-223; shell.ts:169 resets `noticeDismissed` on each stop; TC-10 not re-run |
| AC-FE-09 (a) toggles as `aria-pressed` buttons | met, with RV-FE-S2-01 on the language buttons' names | toggles.ts:17-60 |
| AC-FE-09 (d) missing key fails typecheck | met | strings.ts:69-71 (`en: AppStrings`); FE envelope red/green typecheck rows |
| AC-FE-09 (f) fullscreen unavailable, mute keeps state only | met | toggles.ts:29-52 |
| AC-FE-09 (g) / R-002 no string calls a role official | met | seam.test.ts:37-43 passes; strings.ts:31, 94 read |
| AC-FE-13 names stay in the page | met | seam.test.ts:24-29 passes; dom.ts helpers write textContent/attributes only |
| AC-FE-01 (d) no ability read | met | seam.test.ts:16-18 passes |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| unit tests for the slice | `pnpm exec vitest run src/app/setup-parse.test.ts src/app/seam.test.ts` (in the worktree) | 0 | 2 files, 25 tests passed |
| break-it parser probe | `node t.ts` in /private/tmp/claude-502/s/624793361261/scratchpad/fes2 (copy of setup-parse.ts, Node 26 type stripping) | 0 | results recorded in the break-it rows |
| audit (copied from FE envelope) | `python3 .../audit_project.py <worktree>` | 0 | 0 blocking, 0 should-fix; code unchanged since that envelope |
| R-004 import seam | read imports of setup.ts and dom.ts | 0 | both import types from `src/engine` index only |

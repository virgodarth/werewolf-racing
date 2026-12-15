## Stage return: WI-20261210-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-15T00:00:00Z

Re-review at b369d63 in a detached worktree of my own (`pnpm install --frozen-lockfile`, `pnpm build`, `vite preview` on 4373, now stopped and the worktree removed). Rendered with Playwright Chromium at 1920x1080 and 1280x720, VI and EN: start line, race, FinalStretch, Finishing, Verification, Podium, Final results (60 runners, and 200 runners with 40-code-point names), the find follow, and a reduced-motion Verification. Screenshots and probe scripts are in `slices/ux2/`. RV-ux-1's S2 is closed, none of its 14 other open rows regressed, and I found one new S3. Row 39, V-01, V-02 and V-03 were judged against Virgo's amendments, not as findings.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX2-01 | S3-medium | `src/arena/overlay.ts:451` (`name.animate([{opacity:0},{opacity:1}], 200 ms)`), leaderboard (V-01, row 41) | New, Owner FE. Rows are fixed and never overlap (0 overlaps in 60 samples), and no row stays dim. But with option D the pack swaps names every few hundred ms: in 40 samples at 250 ms, 3 to 9 of the 10 names were mid-fade in almost every sample. Each fade starts at opacity 0, so ranks 4 to 10 flicker dim, and a screenshot shows rows 6 to 10 faded (`02-race-n60-*`, `04-finalstretch-n60-1280-en.png`). Names never go empty (`emptyMax` 0), so no information is lost, and it is not a WCAG failure. It works against the calm reading the amendment intended | Start the crossfade at opacity 0.5, or hold a name for at least 500 ms before swapping it, or crossfade only ranks 1 to 3 and swap the rest in place | AC-FE-12 c |

Closed since RV-ux-1 (checked on the real build):
- RV-UX-SB-01 (S2): top 3 bottom 286.5 at 1080p and 191 at 720p, list top 298.5 and 199, no clipped card, no horizontal scroll; 200 runners, 40-code-point VI names, both widths and both languages.
- RV-UX-SB-05: ranks run down each column (4 to 12, then 103 onward), checked in the DOM and in `08-results-long-*`.
- RV-UX-SB-03: confetti covers the full stage behind the heading (`07-podium-n60-*`).
- RV-UX-SB-04: Verification shows the 4 px signal line, no tags, and no Top 10 board behind the panel (`06-verification-n60-1920-vi.png`).
- RV-UX-SB-06, -07: one stroke icon set at one size, and the brand plate shows on Rules (`11-rules-1280-vi.png`).
- RV-UX-SB-08, -10: checkbox `accent-color` is the plate navy; the box is 29 px at 1280x720, which is the 44 px target at the 0.667 scale.
- RV-UX-SB-11: the empty-state reason shows once.
- RV-UX-SB-12: reduced-motion Verification shows "2,5 giây".
- RV-UX-SA-01: the find line is visually hidden (1.5 px) but live; the cut notice sits top left without a rank (`10-find-1920-vi.png`).
- RV-UX-SA-02: banner top 282 against panel bottom 274.8 at 1080p, and 188 against 183.2 at 720p, so no overlap.
- RV-UX-SA-03, RV-UX-SB-02: focus lands on the "Chuẩn bị" / "Get ready" group after Bắt đầu đua, on Xem kết quả in Finishing, and on the verify panel in Verification.
- V-02: the band texts and the pin and leader labels sit inside the viewport and do not overlap (`pinOverlap` false in every run).
- V-03: the pin and leader labels are separate (`10-find-1920-vi.png`).
- Row 39: the followed runner stays framed (`10-find-1920-vi.png`).
- RV-UX-SB-09 (pre-existing), RV-UX-SA-04, -05, -06 (spec text for DC to amend), RV-UX-SA-07 (not re-rendered, FE claim only), RV-UX-SA-08 (not re-measured by me, FE claims popInFrames 0) and RV-UX-SB-12: no regression seen.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/slices/ux2/ | screenshots | 60-runner flow, 200-runner results, find, Rules, Setup, reduced-motion Verification |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/slices/ux2/probes/ | scripts | the Playwright probes used |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Install | pnpm install --frozen-lockfile | 0 | up to date |
| Build | pnpm build | 0 | built |
| Preview | pnpm exec vite preview --host 127.0.0.1 --port 4373 --strictPort | 0 | served 200; stopped, now 000 |
| AC-FE-02 places and winner tests | pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts | 0 | 2 files, 19 tests passed (head e7fe13e) |
| Race to results, 60 runners, 1920/1280 x VI/EN | node ux2probe.mjs | 0 | no console errors, no band overflow, no pin overlap, rows 33/22 px |
| Results with 200 runners and 40-code-point names, 1920/1280 x VI/EN | node ux2probe.mjs 200 long | 0 | top 3 clear of the list, no clipped card, no horizontal scroll |
| Leaderboard sampling and find follow | node ux2b.mjs, ux2c.mjs | 0 | 0 overlaps, 0 empty names; RV-UX2-01 observed |
| Rules, Setup, reduced-motion Verification | node ux2d.mjs | 0 | icons, plate, checkbox and reason as above |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 | met | `pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts` exit 0, 2 files, 19 tests passed (worktree wi10-int-wt, head e7fe13e); tests read against (a) to (g): a, b (two tests plus winner.test), c, d, e, f are asserted by name; g is carried by NFR-24 per-lane chi-square, not by this command. Outside my UX remit; UI changes touch no engine fairness code |
| AC-FE-10 | met | tags in `02-race-n60-*`, none under the list |
| AC-FE-11 | met | follow near the framed position (`10-find-1920-vi.png`); row 39 amendment |
| AC-FE-12 | met | list rows fixed, banner clear of the panel, labels apart; fade flicker is RV-UX2-01 (S3) |
| AC-FE-17 | met | Verification, Podium and Results reached in every run |
| AC-FE-18 | met | Rules card with icons and credit; Setup with one empty reason |
| AC-FE-19 | met | start line and countdown; focus handoff verified |
| AC-FE-20 | met | clock and FinalStretch panel clock |
| AC-FE-21 | met | Finishing with Xem kết quả focused |
| AC-FE-22 | met | (a) signal line, no board; (b) full-stage confetti; (c) top 3 readable with 200 long names; (d) copy unchanged |
| AC-FE-23 | met | not re-rendered; no code change observed in the cancelled and standings screens |
| AC-FE-25 | met | (d) no overflow in any run at either size and language |

### Assumptions
- Contrast was not recomputed; I relied on the RV-ux-1 pass and saw no colour change in the screenshots.
- Headed frame rate, the start-line hold (AC-FE-15 e), the cancelled and standings screens, and the 2 s and 2.5 s timings were not re-measured; FE claims them and they stay with the launch row.

### Open questions
- None

### Handoff notes for next lane
- FE: RV-UX2-01 is optional polish and does not block G3.
- DC/design: amend design-spec v3 for RV-UX-SA-04, -05, -06 (accepted drift), and for rows 39 and 41.

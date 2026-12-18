## Stage return: WI-20261211-01/RV attempt 2

**Verdict:** FAIL
**Brief:** SB-WI-20261211-01-v5 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-18T00:00:00Z

One S2 is open (RV-UX-Sc-01). Four items are also questions for Virgo (marked NEEDS-DECISION); they alone would give NEEDS-DECISION. Slice A and B found no S1 or S2. Code spot-checked at `af5e4e0` in `wi11-int-wt`. Owning lane is FE for code and DC for docs; slice "UX" owners are mapped to DC.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-Sc-01 | S2-high | overlay.ts:315-320 (`pick`), 280-286, 369-373, 408 | Screen-reader confirmation of a selection is unreliable (SC 4.1.3). `pick` says `find_one`, the same string already spoken while typing a one-match query (line 285), so on Enter nothing changes in `findLive`; the only other cue is the follow status, whose first appearance may be missed (Sc-02). Spot-check: confirmed in code. Severity kept S2: the one-match case (a typed number) is the commonest path and gets no spoken confirmation; the many-match path does change (`find_many` to `find_one`). Lane FE. | On pick, say the `following` string ("Đang theo dõi {n}") in `findLive`; keep `find_one` for typing only (or fix Sc-02 so the status region announces). | AC-FE-11 a, AC-FE-12 d |
| RV-UX-Sa-07 | S3-medium | `scenery-draw.ts:300` (`front` from `plan.w`); `scenery-reduced-s4.png` | NEEDS-DECISION. Under reduced motion the blend front still sweeps about 770 px of noisy dither, the largest moving thing on screen in a mode meant to be still. Per FR-97 this is as designed; Virgo to rule. Lane FE and DC (one spec line). | If ruled: under `plan.still`, step `w` to 0 or 1 at the 0.5 point (a cut) and keep the label rule; add one spec line. | AC-FE-06 c, FR-97 |
| RV-UX-Sa-01 | S3-medium | `scenery-draw.ts:289-298`; `scenery-blend-4-5-en.png`, `scenery-blend-3-4-en.png`, `scenery-blend-s2-s3-en.png` | The 48-px dither runs only from `SKY_END` to `FENCE_TOP`. Far silhouettes and tall props cut hard on a vertical line at the front; the board `blend-1920-vi.png` dithers the far layer. Lane FE. | Run the dither loop from `AREA.y0` and switch far and prop pixels by the same hash, or draw far and prop layers through the same block mask. | AC-FE-05 a |
| RV-UX-Sa-02 | S3-medium | `scenery-draw.ts:75-79, 100-107, 158-160, 196, 199-206, 235-240, 272-282` | Layer offsets wrap on a period that is not a whole number of cells or hash cycles, and cell index `k` comes from the wrapped screen origin. Periodic pop or shimmer in bamboo, karst, mountains and ripples. Code-read only; not seen in stills. Lane FE. | Index cells by world position (`k = floor((x - worldOffset)/step)` with the unwrapped offset). Add a unit test that the drawn rect list at o and o + period matches. | AC-FE-04 a |
| RV-UX-Sa-03 | S3-medium | `scenery-draw.ts:88-90`, `scene.ts` s5.ground; `scenery-s5-en.png`; `boards/s5-1920-vi.png` | S5 strip ground `#C9845A` vs road `#C98B5A` is 1.06:1; the strip and track fuse. The board has a solid crowd along the fence; the build draws 7 figures per 1,200 px, leaving an empty block. Lane FE (design to confirm). | Draw a continuous run of 2-px shirt blocks behind the fence in S5, or darken the strip's lower third (needs a spec note). | AC-FE-04 a |
| RV-UX-Sa-04 | S3-medium | `scenery-draw.ts:354-368` (`drawArch`); `scenery-s5-finish-arch-en.png` | The finish arch board sits at the same y as the S5 lantern-pole crossbar and lanterns; board and lanterns merge with the street's (2.65:1 and 2.37:1 against sky). Landmark survives only via the HTML chip. Lane FE. | Suppress the pole within about 40 px of the arch x, or raise the board 6 scenery px; outline arch lanterns in plate tint. | AC-FE-05 b |
| RV-UX-Sa-05 | S3-medium | `scenery-draw.ts:371-383` vs `:60-63, :254-278`; `scenery-s3-bridge-en.png` | Bridge collides with the lone tree and can sit over the sampan; a 1-px deck with large posts reads as a goal or gallows. Lane FE. | Skip ambient anchors and tall props within about 100 stage px of the bridge; thicken deck and rails to 2 scenery px. | AC-FE-04 a |
| RV-UX-Sa-06 | S3-medium | `scenery-draw.ts:74-94, 123-135, 167-186`; boards s2, s3, s5 | S2 palms and spokeless waterwheel, S3 thin karst towers, S5 lanterns on short bars are plainer than the boards. Fidelity only; do last. Lane FE. | 3-row frond fan; 4 wheel spokes; wider tower base; string between poles. Skip if budget is tight. | AC-FE-04 a |
| RV-UX-Sb-01 | S3-medium | `follow-dnf-vi.png` (leader tag x 1838-1920); `src/arena/tags.ts:117-120` | A key tag is cut by the right stage edge: the behind branch tests only the left edge. Key tags must never hide. Lane FE. | Clamp behind x to `area.x1 - (w + p)` or fall to the above-head branch; add a layout test with a figure at the right edge. | AC-FE-08 |
| RV-UX-Sb-02 | S3-medium | `tags-role-dense-vi.png` vs `tags.ts:19` (`ROLE_MAX = 22`) | The only dense-frame render was made at cap 18; code is now 22. No picture proves 0 overlaps at 22. Lane FE (QA to re-render). | Re-render the dense frame at af5e4e0 and replace the PNG; keep the 0-overlap assertion. | AC-FE-16 b, AC-FE-17 d |
| RV-UX-Sb-03 | S3-medium | `src/styles/arena.css:510-539`; `follow-leader-finished-en.png`, `tags-leader-followed-vi.png` | Pointer edge is about 0.75 px at 1080p; spec says 1.5 px. Signal yellow on tan ground is weak for the non-text mark (SC 1.4.11). Lane FE. | 1 px stage plate-coloured border triangle behind the fill; add the pair to `journey-contrast.test`. | AC-FE-07 |
| RV-UX-Sb-04 | S3-medium | `arena.css:664-672`; `tags-role-racing-en.png`, `race-success-en.png` | NEEDS-DECISION. Role line is 12 px at 1080p but 8 px at 1280x720; diacritics run together on line 2. NFR-53's floor holds only at 1080p. Virgo to accept the 1280 case as risk or ask for weight 500 and 13 px minimum. Lane FE and DC. | Either state the accepted risk in the Brief, or set line 2 weight 500 and 13 px minimum and re-measure the dense frame. | AC-FE-16, NFR-53 |
| RV-UX-Sc-02 | S3-medium | overlay.ts:221-223, 405-409 | Follow status is `aria-live` but starts `hidden`; text and visibility change in one tick, so the first "Đang theo dõi {n}" may not be announced. Spot-check confirmed (`followStatus.hidden = true` at 223, flipped at 408). Lane FE. | Keep the region in the tree; hide visually when empty (clip or `:empty`), as `findLive` does. | AC-FE-12 d |
| RV-UX-Sc-03 | S3-medium | `find-error-not-found-vi.png`; `find-success-many-vi.png`; arena.css:333 | The 0-match line and "{k} người khớp" sit top-left, about 590 px from the find field, at about 15 px. Met in markup, missed in sight. Lane FE with design. | Place the line next to the field; at least 18 px at 1080p. | AC-FE-10 c |
| RV-UX-Sc-04 | S3-medium | `follow-dnf-vi.png`; `follow-finished-en.png`; progress.ts:60-87 | At 100% the leader label is crossed by the flag pole and camera window; "%" is overdrawn. Lane FE. | Use x1 minus flag width plus 4 px as the right limit for the leader label, or put a plate under the label. | AC-FE-09 c |
| RV-UX-Sc-05 | S3-medium | `bar-found-followed-vi.png`; `find-success-many-vi.png` | Near the start the leader label sits 4-15 px after the participant count and reads as one string. Lane FE. | Clamp the label's left edge to the count's right edge plus 12 px, or tint the count differently. | AC-FE-09 c |
| RV-UX-Sc-06 / Sb-05 | S3-medium | arena.css:730-738; `follow-dnf-vi.png`, `follow-leader-finished-en.png` | Merged, higher severity kept (Sb-05 was S4). Same element, two aspects. The follow status (the only place the outcome is written) is 14 px at 1080p and 9 px at 1280, semi-bold, bottom-left; row sub-lines are 12 px and the bar count 13.5 px. It also sits 7 px from the bottom edge where projector overscan crops. Raising size is a design change. Lane FE, DC (spec note first). | Raise the status to 20 px at 1080p with the outcome in signal colour, lift it 8 px off the edge, raise sub-line and count to 14 px; spec note first. | AC-FE-12, NFR-53 |
| RV-UX-Sc-07 | S3-medium | overlay.ts:292-313 | Tab from the field leaves the list open and `aria-expanded` true; it covers the track while focus is elsewhere, ranks go stale. Lane FE. | Close the list on `focusout` leaving the find box. | AC-FE-10 |
| RV-UX-Sa-08 | S4-low | `scenery-draw.ts:196-213`; `scenery-s4-en.png` | S4 culms and 8-px stripes may shimmer on a projector; tall culm 1.36:1 on ridge, fence 1.44:1 on ground. FE. | Stripe step 12 px, drop every other node tick; check in motion at 1920. | AC-FE-04 a |
| RV-UX-Sa-09 | S4-low | `ambient.ts:11-12`; `scenery-draw.ts:241-251` | The wolf pops in and out in one frame and reads as a dark blob at about 21 x 19 px. FE. | Fade alpha 300 ms at each end of the 2 s window; draw one scenery px larger. | AC-FE-06 |
| RV-UX-Sa-10 | S4-low | `scenery-draw.ts:386-396`; `scenery-confetti-finish.png` | Confetti is 4 x 2.7 px, white on sky 1.49:1; weak payoff. FE. | 2 scenery px wide, 1.5x count in the first second, drop white in S5. | AC-FE-06 b |
| RV-UX-Sa-11 | S4-low | `scenery-draw.ts:263-272, 114-120` | Egret is 1.8:1 on paddy and its wing pops by 4 px; banyan has no aerial roots. FE. | Ramp `wing` with the lift; add 3 root lines. | AC-FE-06 |
| RV-UX-Sa-12 | S4-low | `tokens.css:53-57`, `scene.ts` | Palettes live in `scene.ts`, not `tokens.css`, as T-FE-04/06/07 name. Values match the spec. DC. | Doc note in the Brief or report; no code change. | T-FE-04, T-FE-06, T-FE-07 |
| RV-UX-Sb-06 | S4-low | `follow-leader-vi.png` | NEEDS-DECISION. Following the leader shows no status line while running; the spec's last table row is unclear. Spec to settle. DC. | Spec: show "[triangle] {n}" while running, or state "no line until an outcome". | AC-FE-12 |
| RV-UX-Sb-07 | S4-low | `src/arena/tags.ts:1-2` | Stale header: says tags carry the name only, never a rank; tags now carry a role line. FE. | Reword the header. | AC-FE-16 |
| RV-UX-Sc-08 | S4-low | overlay.ts:294-300 | Escape with the list closed wipes typed text; first Escape should close the list only. FE. | If `options.length > 0` close only; else clear. | AC-FE-10 |
| RV-UX-Sc-09 | S4-low | overlay.ts:254, 224-225, 355-358 | Camera window `role="img"` inside the bar's `role="img"` loses its name; `pinLabel` is read as a bare number. FE. | Drop the inner role; `aria-hidden="true"` on `pinLabel`. | AC-FE-09 |
| RV-UX-Sc-10 | S4-low | overlay.ts:211, 218 | `findLive` has both `role="status"` and `aria-live`; leader-mode status speaks a bare number. FE. | Remove `aria-live` on `findLive`; add a hidden "Dẫn đầu:" prefix for screen readers. | AC-FE-12 |
| RV-UX-Sc-11 | S4-low | arena.css:294-302; `follow-finished-en.png` | Disabled find field and "Theo dõi dẫn đầu" stay focusable with no reason spoken. FE. | Optional `aria-describedby` to a hidden note. | AC-FE-10, AC-FE-11 |

Severity counts: S1 0, S2 1, S3 17 (4 of those are decisions, see below), S4 11 (counted after merging Sb-05 into Sc-06).

NEEDS-DECISION items: Sa-07 (reduced-motion blend cut), Sb-04 (8 px role line at 1280, accept or change), Sb-06 (leader-follow status while running), Sc-06 / Sb-05 (raising the follow status size is a design change).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261211-01/review/slices/ux-sa.md | slice findings | A: scenery and journey look (12 findings) |
| docs/delivery/WI-20261211-01/review/slices/ux-sb.md | slice findings | B: tags, role line, chrome (7 findings) |
| docs/delivery/WI-20261211-01/review/slices/ux-sc.md | slice findings | C: overlay, bar, find (11 findings) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read three slice files | `cat ux-sa.md ux-sb.md ux-sc.md` | 0 | 30 findings merged to 29 IDs (Sb-05 into Sc-06) |
| Spot-check of the one S2 against code at af5e4e0 | `git log -1`; `sed -n` on overlay.ts 215-225, 280-286, 305-325, 365-412; `grep` of `find_one`, `following` | 0 | Sc-01 confirmed, severity kept S2; Sc-02 confirmed |
| Build, tests, render | none run | n/a | Read-only review; the slices read code and PNGs only |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-03 | Met (static); fairness runs not rendered | Source guard grep clean over scenery, ambient, journey (Sa). Four-way logs not run |
| AC-FE-04 | Partly met | a-c, e drawn and confirmed; fidelity gaps Sa-02, 03, 05, 06; d (NFR-48 halfway) NOT RUN |
| AC-FE-05 | Not met in part | a: dither covers only part of the layer stack (Sa-01); b arches met but Sa-04; c met |
| AC-FE-06 | Met in code; open decision | a-c confirmed in code and `scenery-reduced-*.png`; blend sweep under reduced motion is Sa-07 (NEEDS-DECISION). Motion not rendered |
| AC-FE-07 | Met with S3 | crown, triangle, ring seen; pointer edge thin (Sb-03) |
| AC-FE-08 | Not met in part | key tag clipped at the right edge (Sb-01) |
| AC-FE-09 | Not met in part | crown, triangle, 50% bridge, 100% flag present; c fails at 100% (Sc-04) and is tight at start (Sc-05) |
| AC-FE-10 | Met in markup | matching, rows, roles right; 0-match line badly placed (Sc-03); Tab leaves list open (Sc-07) |
| AC-FE-11 | Met visually; SR gap | persistence, pressed state, focus ring confirmed; spoken confirmation missing (Sc-01, S2) |
| AC-FE-12 | Not met in part | strings and outcomes render in both languages; d announce-once doubtful on first appearance (Sc-02, Sc-01) |
| AC-FE-16 | Met; b not rendered | role line, colours, language, cap 22 in code; no render at cap 22 (Sb-02) |
| AC-FE-17 | Not rendered at cap 22 | the render shows 0 overlaps at cap 18 only (Sb-02); accepted 21 of 50 stands |
| AC-FE-18 | Met | `SKY_END`, `TRACK_TOP`, baseline geometry confirmed; scenery never behind a figure |
| AC-FE-19 | Met; part not rendered | toggles on the race screen only; podium and cancelled renders not opened in detail; Finishing, Verification, Reveal not read |

### Assumptions
- Not rendered (A): all motion (parallax, egret, sampan, leaves, villagers, wolf cycle, confetti); blend at any `w` other than captured frames and panning back (FR-92) with the 0.5% label hysteresis; reduced-motion blend sweep and reduced motion at 1920; AC-FE-03 four-way fairness runs; NFR-48 halfway (NOT RUN); Vietnamese arch chips at 1920; real projector behaviour.
- Not rendered (B): AC-FE-16 b, a 22-code-point cut in a render; AC-FE-17 d overlap count at cap 22; AC-FE-19 toggles in Finishing and Verification, focus order, Reveal screen; the 2,000 ms role-line hold; reduced-motion and forced-colours behaviour of ring, pointer and outline; screen-reader output and the 100 ms live-region timing; back-of-room legibility.
- Not rendered (C): any screen-reader output (Sc-01, 02, 09, 10 are from markup, not heard); focus ring on "Theo dõi dẫn đầu" and on the field after Tab; Tab order and Escape (read from code); the 0-match line over bright S2 and S5 scenery; projector legibility at 1280x720 for the bar; reduced-motion bar and status; the list open at 200 runners with 10 rows.
- Contrast figures are computed from palette hex values, not measured on screen.
- Spot-check covered the single S2 only; S3 and S4 severities are as the slices set them.

### Open questions
- Reduced motion: should the setting blend be a cut at the 0.5 point instead of a sweep (Sa-07)? FR-97 says it follows position.
- Role line at 1280x720 is 8 px: accept as stated risk, or raise to weight 500 and 13 px minimum (Sb-04)?
- Follow status: raise to 20 px with the outcome in signal colour, and lift off the bottom edge (Sc-06 / Sb-05)? This changes the design.
- Following the leader while running: show "[triangle] {n}", or no line until an outcome (Sb-06)?

### Handoff notes for next lane
- FE, in severity order:
  1. S2 Sc-01: say the `following` string in `findLive` on pick (overlay.ts:315-320).
  2. S3 Sc-02: keep the follow-status region in the tree, hide visually when empty.
  3. S3 Sb-01: clamp key tag x1 in `tags.ts` `place`, with a right-edge layout test.
  4. S3 Sc-04 and Sc-05: reserve the flag width and the count's right edge for the leader label.
  5. S3 Sb-03: pointer plate border at 1.5 px (1080p), and a contrast pair test.
  6. S3 Sa-01 and Sa-02: dither across far and prop layers; index scenery cells by world position, with a unit test.
  7. S3 Sc-03, Sc-07: move the 0-match line beside the field at 18 px or more; close the list on focusout.
  8. S3 Sa-03, 04, 05, 06: S5 crowd and strip, arch vs poles, bridge clearance, detail richness (last).
  9. S3 Sb-02: re-render the dense frame at af5e4e0 (QA).
  10. S4: Sa-08 to Sa-11, Sb-07, Sc-08 to Sc-11.
  After Virgo rules: Sa-07, Sb-04, Sb-06, Sc-06 / Sb-05.
- DC: Sa-12 note that palettes live in `scene.ts`; spec lines for the reduced-motion blend cut (Sa-07), the follow-status size (Sc-06) and the leader-follow line (Sb-06).

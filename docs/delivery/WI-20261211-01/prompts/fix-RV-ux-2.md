### SendMessage to the FE lane (27 finding(s))

Gate G3 attempt 2 failed. Fix these findings in your worktree, then return a new
envelope with attempt <your last attempt + 1>. Don't change anything outside these findings unless a fix
requires it (say so under Handoff notes).

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-Sc-01 | S2-high | overlay.ts:315-320 (`pick`), 280-286, 369-373, 408 | Screen-reader confirmation of a selection is unreliable (SC 4.1.3). `pick` says `find_one`, the same string already spoken while typing a one-match query (line 285), so on Enter nothing changes in `findLive`; the only other cue is the follow status, whose first appearance may be missed (Sc-02). Spot-check: confirmed in code. Severity kept S2: the one-match case (a typed number) is the commonest path and gets no spoken confirmation; the many-match path does change (`find_many` to `find_one`). Lane FE. | | |
| RV-UX-Sa-07 | S3-medium | `scenery-draw.ts:300` (`front` from `plan.w`); `scenery-reduced-s4.png` | NEEDS-DECISION. Under reduced motion the blend front still sweeps about 770 px of noisy dither, the largest moving thing on screen in a mode meant to be still. Per FR-97 this is as designed; Virgo to rule. Lane FE and DC (one spec line). | | |
| RV-UX-Sa-01 | S3-medium | `scenery-draw.ts:289-298`; `scenery-blend-4-5-en.png`, `scenery-blend-3-4-en.png`, `scenery-blend-s2-s3-en.png` | The 48-px dither runs only from `SKY_END` to `FENCE_TOP`. Far silhouettes and tall props cut hard on a vertical line at the front; the board `blend-1920-vi.png` dithers the far layer. Lane FE. | | |
| RV-UX-Sa-02 | S3-medium | `scenery-draw.ts:75-79, 100-107, 158-160, 196, 199-206, 235-240, 272-282` | Layer offsets wrap on a period that is not a whole number of cells or hash cycles, and cell index `k` comes from the wrapped screen origin. Periodic pop or shimmer in bamboo, karst, mountains and ripples. Code-read only; not seen in stills. Lane FE. | | |
| RV-UX-Sa-03 | S3-medium | `scenery-draw.ts:88-90`, `scene.ts` s5.ground; `scenery-s5-en.png`; `boards/s5-1920-vi.png` | S5 strip ground `#C9845A` vs road `#C98B5A` is 1.06:1; the strip and track fuse. The board has a solid crowd along the fence; the build draws 7 figures per 1,200 px, leaving an empty block. Lane FE (design to confirm). | | |
| RV-UX-Sa-04 | S3-medium | `scenery-draw.ts:354-368` (`drawArch`); `scenery-s5-finish-arch-en.png` | The finish arch board sits at the same y as the S5 lantern-pole crossbar and lanterns; board and lanterns merge with the street's (2.65:1 and 2.37:1 against sky). Landmark survives only via the HTML chip. Lane FE. | | |
| RV-UX-Sa-05 | S3-medium | `scenery-draw.ts:371-383` vs `:60-63, :254-278`; `scenery-s3-bridge-en.png` | Bridge collides with the lone tree and can sit over the sampan; a 1-px deck with large posts reads as a goal or gallows. Lane FE. | | |
| RV-UX-Sa-06 | S3-medium | `scenery-draw.ts:74-94, 123-135, 167-186`; boards s2, s3, s5 | S2 palms and spokeless waterwheel, S3 thin karst towers, S5 lanterns on short bars are plainer than the boards. Fidelity only; do last. Lane FE. | | |
| RV-UX-Sb-01 | S3-medium | `follow-dnf-vi.png` (leader tag x 1838-1920); `src/arena/tags.ts:117-120` | A key tag is cut by the right stage edge: the behind branch tests only the left edge. Key tags must never hide. Lane FE. | | |
| RV-UX-Sb-02 | S3-medium | `tags-role-dense-vi.png` vs `tags.ts:19` (`ROLE_MAX = 22`) | The only dense-frame render was made at cap 18; code is now 22. No picture proves 0 overlaps at 22. Lane FE (QA to re-render). | | |
| RV-UX-Sb-03 | S3-medium | `src/styles/arena.css:510-539`; `follow-leader-finished-en.png`, `tags-leader-followed-vi.png` | Pointer edge is about 0.75 px at 1080p; spec says 1.5 px. Signal yellow on tan ground is weak for the non-text mark (SC 1.4.11). Lane FE. | | |
| RV-UX-Sb-04 | S3-medium | `arena.css:664-672`; `tags-role-racing-en.png`, `race-success-en.png` | NEEDS-DECISION. Role line is 12 px at 1080p but 8 px at 1280x720; diacritics run together on line 2. NFR-53's floor holds only at 1080p. Virgo to accept the 1280 case as risk or ask for weight 500 and 13 px minimum. Lane FE and DC. | | |
| RV-UX-Sc-02 | S3-medium | overlay.ts:221-223, 405-409 | Follow status is `aria-live` but starts `hidden`; text and visibility change in one tick, so the first "Đang theo dõi {n}" may not be announced. Spot-check confirmed (`followStatus.hidden = true` at 223, flipped at 408). Lane FE. | | |
| RV-UX-Sc-03 | S3-medium | `find-error-not-found-vi.png`; `find-success-many-vi.png`; arena.css:333 | The 0-match line and "{k} người khớp" sit top-left, about 590 px from the find field, at about 15 px. Met in markup, missed in sight. Lane FE with design. | | |
| RV-UX-Sc-04 | S3-medium | `follow-dnf-vi.png`; `follow-finished-en.png`; progress.ts:60-87 | At 100% the leader label is crossed by the flag pole and camera window; "%" is overdrawn. Lane FE. | | |
| RV-UX-Sc-06 / Sb-05 | S3-medium | arena.css:730-738; `follow-dnf-vi.png`, `follow-leader-finished-en.png` | Merged, higher severity kept (Sb-05 was S4). Same element, two aspects. The follow status (the only place the outcome is written) is 14 px at 1080p and 9 px at 1280, semi-bold, bottom-left; row sub-lines are 12 px and the bar count 13.5 px. It also sits 7 px from the bottom edge where projector overscan crops. Raising size is a design change. Lane FE, DC (spec note first). | | |
| RV-UX-Sc-07 | S3-medium | overlay.ts:292-313 | Tab from the field leaves the list open and `aria-expanded` true; it covers the track while focus is elsewhere, ranks go stale. Lane FE. | | |
| RV-UX-Sa-08 | S4-low | `scenery-draw.ts:196-213`; `scenery-s4-en.png` | S4 culms and 8-px stripes may shimmer on a projector; tall culm 1.36:1 on ridge, fence 1.44:1 on ground. FE. | | |
| RV-UX-Sa-09 | S4-low | `ambient.ts:11-12`; `scenery-draw.ts:241-251` | The wolf pops in and out in one frame and reads as a dark blob at about 21 x 19 px. FE. | | |
| RV-UX-Sa-10 | S4-low | `scenery-draw.ts:386-396`; `scenery-confetti-finish.png` | Confetti is 4 x 2.7 px, white on sky 1.49:1; weak payoff. FE. | | |
| RV-UX-Sa-11 | S4-low | `scenery-draw.ts:263-272, 114-120` | Egret is 1.8:1 on paddy and its wing pops by 4 px; banyan has no aerial roots. FE. | | |
| RV-UX-Sa-12 | S4-low | `tokens.css:53-57`, `scene.ts` | Palettes live in `scene.ts`, not `tokens.css`, as T-FE-04/06/07 name. Values match the spec. DC. | | |
| RV-UX-Sb-07 | S4-low | `src/arena/tags.ts:1-2` | Stale header: says tags carry the name only, never a rank; tags now carry a role line. FE. | | |
| RV-UX-Sc-08 | S4-low | overlay.ts:294-300 | Escape with the list closed wipes typed text; first Escape should close the list only. FE. | | |
| RV-UX-Sc-09 | S4-low | overlay.ts:254, 224-225, 355-358 | Camera window `role="img"` inside the bar's `role="img"` loses its name; `pinLabel` is read as a bare number. FE. | | |
| RV-UX-Sc-10 | S4-low | overlay.ts:211, 218 | `findLive` has both `role="status"` and `aria-live`; leader-mode status speaks a bare number. FE. | | |
| RV-UX-Sc-11 | S4-low | arena.css:294-302; `follow-finished-en.png` | Disabled find field and "Theo dõi dẫn đầu" stay focusable with no reason spoken. FE. | | |

### UNROUTED (2): no lane owns these locations; decide with `codegraph callers`, or ask the user
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-Sc-05 | S3-medium | `bar-found-followed-vi.png`; `find-success-many-vi.png` | Near the start the leader label sits 4-15 px after the participant count and reads as one string. Lane FE. | | |
| RV-UX-Sb-06 | S4-low | `follow-leader-vi.png` | NEEDS-DECISION. Following the leader shows no status line while running; the spec's last table row is unclear. Spec to settle. DC. | | |

Send all of these in the same turn, so the fixes run in parallel.

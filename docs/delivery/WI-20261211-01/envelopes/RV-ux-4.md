## Stage return: WI-20261211-01/RV attempt 4

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v7 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-18T00:00:00Z

No S1 or S2 remains open. RV-UX-Sc-01 (the S2) is fixed in code, and RV-UX-Sb-02 is closed by a cap-22 render. Of the 27 items, 21 are fixed, 5 are partly fixed (S4 residue only) and 1 was not checked in pixels. None is skipped or still open. Read-only review of `2026a55` in the FE worktree: diff `af5e4e0..2026a55`, plus the new PNGs. Nothing was run and no screen reader was used.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-R3-01 | S4-low | overlay.ts `pick` (line 335-337); `.ar-follow-status` | Residue of Sc-01. Picking a runner clears the find line and leaves the follow status (kept in the tree, 1 px clipped when empty) to say "Đang theo dõi {n}". This works for a first pick and for a switch from one runner to another. Picking the runner already followed leaves the text unchanged, so nothing is spoken. Rare; no action needed unless QA hears it as a gap. | Optional: on a re-pick of the same lane, clear and refill the status text in the next frame. | AC-FE-11 |
| RV-UX-R3-02 | S4-low | `scenery-s3-bridge-en.png`; `scenery-draw.ts` bridge | Sa-05 partly fixed. The deck is thicker and its posts read as a bridge. The lone tree still sits against the right post, and the sampan is under the span. FE chose not to cut the tree out, because a cut-out zone would pop as layers slide. Accepted. | None. DC records the choice. | AC-FE-04 |
| RV-UX-R3-03 | S4-low | `scenery-s5-finish-arch-en.png` | Sa-04 partly fixed. The board has a plate outline, but its y is unchanged and the lantern string runs through the same band. The board and the lanterns still touch. The FINISH chip and the checkered line carry the landmark. Accepted. | None. | AC-FE-05 |
| RV-UX-R3-04 | S4-low | `follow-dnf-vi.png` (leader tag, x 1735-1920) | Sb-01 fixed: the tag is whole and the key tag shows. Its right pointer touches the stage edge and is clipped by a few pixels. | Optional: reserve the pointer width on the right edge in `place`. | AC-FE-08 |
| RV-UX-R3-05 | S4-low | `scene.ts` palettes; `tokens.css` | Sa-12 not changed in code (only `--color-plate-92` was added to `tokens.css`). Palettes still live in `scene.ts`; values match the spec. | DC: add a spec line that scene palettes live in `scene.ts`. | T-FE-04 |
| RV-UX-R3-06 | S4-low | Sa-06 (reeds), Sa-10 (first-second burst) | Both are partial by FE's account: no S3 reeds, and no confetti burst in the first second because the draw has no finish-time input. Fidelity only. Accepted. | None. | AC-FE-04, AC-FE-06 |

**Per-item status of fix-RV-ux-2.md** (F = fixed, P = partly fixed, N = not checked in pixels):
| ID | Status | Basis |
|---|---|---|
| Sc-01 (S2) | F | `pick` now calls `say(null)`, so the find line goes quiet. The follow status has `aria-live="polite"`, is never `hidden` (class `empty`, 1 px clip, no `display:none`), and gets its text on pick, so the change is announced. It is no longer the same string as the one spoken while typing. Seen in code; not heard (R3-01 is the one gap). |
| Sc-02 | F | `.empty` keeps the region in the tree; the text changes later. |
| Sb-02 | F | `tags-role-dense-vi.png` at cap 22: 21 of 50 shown, 6 with a role line, 1 small, no overlap seen. FE's e2e count is 0 overlaps. The long names are cut cleanly. |
| Sb-01 | F | `behindX` is capped at `area.x1`; seen in `follow-dnf-vi.png` (R3-04). |
| Sb-03 | F | 1 stage px shadow on each side is 1.5 px at 1080p. Contrast test now reads the real CSS. |
| Sb-04 | F (decision 38) | Role line stays at 12 px by the ruling; row sub-lines and bar count are 14 px (9.33 stage px). Accepted by Virgo. |
| Sc-06 / Sb-05 | F | Seen: follow status 20 px, outcome in signal yellow, about 14 px clear of the bottom edge (`follow-dnf-vi.png`, `follow-leader-finished-en.png`). |
| Sb-06 | F (decision 39) | Seen: "[triangle] 2 · Finished 1st · 27.33 s" with the outcome in signal colour; the leader name is spoken through the hidden prefix. |
| Sa-07 | F (decision 36) | A cut at 0.5 under reduced motion; unit test added. Not rendered in motion. |
| Sa-01 | F | `scenery-blend-3-4-en.png`: the dither now reaches far and tall layers (bamboo, hills). |
| Sa-02 | F by code and test | World-cell indexing with wrap tests in `scenery-draw.test.ts`. Not seen in motion. |
| Sa-03 | F | `scenery-s5-finish-arch-en.png`, `follow-dnf-vi.png`: the crowd strip runs along the fence; strip and road are separate. |
| Sa-04, Sa-05, Sa-06, Sa-10 | P | See R3-02, R3-03, R3-06. |
| Sa-08, Sa-09, Sa-11 | N | Changed in the diff (culms, wolf, confetti); not seen in a still; fidelity only. |
| Sa-12 | P | R3-05. |
| Sc-03 | F | The find line sits above the field at 18 px (CSS read; the `find-error-*` PNGs were not re-saved in this run's folder). |
| Sc-04, Sc-05 | F | Seen at 100%: "▲ 2 · 100%" and "154 · 100%" stop short of the flag; the count is clear at the start. |
| Sc-07, Sc-08 | F | `focusout` closes the list; the first Escape only closes the list. Read in code. |
| Sc-09, Sc-10, Sc-11 | F | `aria-hidden` on the pin and the camera window; `findLive` is `role=status` only; disabled controls point at `ar-find-off`. Read in code. |
| Sb-07 | F | Header updated. |

Constraints: no text in the changed strings calls a role official. The art is code-drawn scenery and Virgo's own sprites; nothing resembles the publisher's card art. No finding.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| evidence/fe/tags-role-dense-vi.png, follow-dnf-vi.png, follow-leader-finished-en.png | screenshots | opened and judged |
| evidence/fe/scenery-s5-finish-arch-en.png, scenery-s3-bridge-en.png, scenery-blend-3-4-en.png | screenshots | opened and judged |
| src/arena/overlay.ts, tags.ts, follow-status.ts, src/styles/arena.css | code | read from the diff |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Diff read | `git diff af5e4e0..2026a55` on overlay, tags, follow-status, CSS, camera, arena | 0 | matches FE-11 |
| Screenshot review | Read of 6 PNGs | n/a | decisions 38 and 39 seen at 1920 |
| Build, tests, render | none run | n/a | read-only review |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-06 | met | decision 36 cut and test, read in code; motion not rendered |
| AC-FE-08 | met | key tag whole at the right edge (R3-04 is cosmetic) |
| AC-FE-11 | met | R3-01; read in code, not heard with a screen reader |
| AC-FE-12 | met | decisions 38, 39 seen in both languages |
| AC-FE-16 | met | the dense frame at cap 22, 21 of 50 shown |
| AC-FE-17 | met | no overlap seen at cap 22 |
| AC-FE-20 b2 | n/a | outside the UX lane. One 33.2 ms frame in 1 of 378 windows (task-7b-mac.json holds 378; FE wrote 451). Virgo accepted it as decision 40 in Brief v7 |

### Assumptions
- Not heard: all screen-reader output; not rendered: motion, reduced-motion blend, the find line states (the `find-*` PNGs were not re-saved), 1280x720 fits, a real projector.
- The dense-frame overlap count rests on my view of one still plus FE's e2e result.

### Open questions
None.

### Handoff notes for next lane
- QA: listen to the follow status on a first pick, a switch, and a re-pick of the same runner (R3-01) with one screen reader.
- DC, record these FE departures in the design spec. All are acceptable, none needs a redesign:
  - wolf 9x8 scenery px with a 300 ms fade (Sa-09): note it, since the wolf now fades instead of popping.
  - confetti 2 scenery px wide with no white (Sa-10): note it; it is better than the old 1.49:1 white.
  - S5 crowd strip along the fence (Sa-03): note it, and fix the board's solid crowd to match.
  - finish board and lanterns with a plate outline, board y unchanged (Sa-04): note it as a departure from the board; FINISH chip hangs from it.
  - lantern string between S5 poles at the crossbar's y (Sa-06): note it.
  - culms 12 px apart, nodes every 20 px (Sa-08): note it.
  - bridge deck 3 scenery px, rail posts every 3 px, no tree or sampan suppression (Sa-05): note it with the reason (no pop).
  - find row lifted 7 px, find line above the field at 18 px, follow status at top 696 stage px, 20 px at 1080p (Sc-03, decision 38): update the layout table; also record decision 39's "[triangle] {n}" and sub-lines at 14 px, role line left at 12 px.
  - Sa-12: scene palettes live in `scene.ts`.
- FE: R3-01 and R3-04 are optional S4 items.

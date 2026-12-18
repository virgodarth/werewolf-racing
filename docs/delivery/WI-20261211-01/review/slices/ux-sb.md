## RV ux slice B (tags, role line, chrome): WI-20261211-01

**Reviewer:** ux slice reviewer (independent; did not design or build) / **Date:** 2026-12-18 / **Code:** af5e4e0 (`wi11-int-wt`) / **Slice:** tags with crown and triangle, ground ring and pointer, role line, header location label, follow status, top-bar toggles

Slice read: the build follows the design on structure, strings, contrast and no-"official" wording; the open items are a stale dense-frame render, a clipped key tag at the stage edge, and a pointer edge thinner than the spec says. None blocks.

### Findings

| ID | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-UX-Sb-01 | S3-medium | `evidence/fe/follow-dnf-vi.png` (leader tag at x 1838 to 1920, "154 Ngu…"); `src/arena/tags.ts:117-120` (`place`, behind branch) | The leader's key tag is cut by the right stage edge when the leader's figure is near or past the right edge. The behind branch only tests the left edge (`behindX >= area.x0`) and never clamps x1 to `area.x1`. Key tags must never hide, and here the name is unreadable. | FE | In `place`, clamp the behind x to `area.x1 - (w + p)`, or fall to the above-head branch when `behindX + w + p > area.x1`. Add a layout test with a figure at the right edge. |
| RV-UX-Sb-02 | S3-medium | `evidence/fe/tags-role-dense-vi.png` (role lines read "Người Tạo Bảng Chứ…", 18 code points) against `tags.ts:19` (`ROLE_MAX = 22`) | The dense-frame render in the evidence still shows the role cut at 18. The code at af5e4e0 is 22 after "Restore cap 22". So the one render offered for AC-FE-17 (d) was made at the old cap and does not show the accepted 21 of 50 at 22. Tags at 22 are wider, so the overlap claim of 0 is not shown in a picture. | FE / QA | Re-render the dense frame at af5e4e0 and replace the PNG (or name it as the cap-18 frame). Keep the 0-overlap assertion in the spec run. |
| RV-UX-Sb-03 | S3-medium | `src/styles/arena.css:510-539` (`.ar-tag.ptr-*::after`); `follow-leader-finished-en.png`, `tags-leader-followed-vi.png` | The pointer plate edge is two `drop-shadow(0 0 0.5px)` filters, about 0.75 px at 1080p. The spec says 1.5 px (`tag.pointer`). The leader's pointer is signal yellow on tan ground (S1 ground, about 1.8:1 by eye) and the edge is barely visible, so the pointer does not carry on its own. The tag beside it keeps the cue, so it is not lost, but the non-text mark falls short of 3:1 (SC 1.4.11) on S1 and S5 grounds. | FE | Draw the pointer with a 1 px stage (1.5 px at 1080p) plate-coloured border triangle behind the fill, or use `drop-shadow(0 0 0 plate)` at 1 px offsets on four sides. Check the pair in `journey-contrast.test`. |
| RV-UX-Sb-04 | S3-medium | `src/styles/arena.css:664-672` (`.ar-tag-role` 8 stage px); `tags-role-racing-en.png`, `race-success-en.png` | Role line is 12 px at 1080p, weight 400, but the stage is scaled uniformly, so it is 8 px on a 1280x720 projector or window. NFR-53's 12 px floor holds only at 1080p. Contrast is fine (7.18 and 10.44), but at 8 px the Vietnamese diacritics (Ả, Ể, Ộ) on line 2 run together. The spec itself says projector legibility is untested. | FE / UX | Accept at 1080p and state the 1280 case as accepted risk in the Brief. If it is not accepted, give line 2 weight 500 and a 13 px minimum, and re-measure the dense frame (the tag grows). |
| RV-UX-Sb-05 | S4-low | `arena.css:730-738`; `follow-dnf-vi.png`, `follow-leader-finished-en.png` (status at y 1056 to 1073) | Follow status is 14 px at 1080p and sits 7 px above the bottom edge. Projectors with overscan crop that band. It is also the only place the outcome is written. | FE | Keep it, and mirror the outcome in the live region only if the bottom band is cut. Or lift it 8 px. Low, because the bar and tag carry the other cues. |
| RV-UX-Sb-06 | S4-low | `follow-leader-vi.png` (leader followed, running) | Following the leader shows no status line while the race runs; the spec table's last row says "[triangle] {n} · (the outcome text)" and is unclear when there is no outcome yet. Found runners show "Đang theo dõi {n}" at once. The two follow paths read differently. | UX | Settle in the spec: either show "[triangle] {n}" while running or say "no line until an outcome". |
| RV-UX-Sb-07 | S4-low | `src/arena/tags.ts:1-2` (header comment "Tags carry the name only, never a rank") | The file header is stale: tags now carry a role line. Harmless, misleading for the next reader. | FE | Reword the header. |

### AC notes

- **AC-FE-07 (crown, triangle, ring, pointer):** crown on gold leader tag and bar, triangle on followed tag, combined tag with both icons, white ground ring with a dark edge: all seen in `tags-leader-followed-*`, `tags-found-followed-*`. Followed tag outline reads clearly. Pointer weak, see Sb-03.
- **AC-FE-08 (key tags never hide, leader stacks above followed, combined):** seen in `tags-found-followed-en` (leader above, followed above-left), 0 overlaps visible. One key-tag clip at the stage edge, Sb-01.
- **AC-FE-16 (role line):** name on top, role below in the UI language (EN roles in EN renders, VI in VI), second line left-aligned, cut with "…" at the cap. Role colour muted lavender on plate, plate on gold; CSS matches the spec (`arena.css:675-677`). Role cap 22 in code; render stale (Sb-02). `p.role.lang = this.lang` and name `lang="vi"` are set in `overlay.ts:644`.
- **AC-FE-17 (dense frame, 21 of 50, 0 overlaps):** the render I read shows no overlapping tags and a visible count in the 20s, consistent with 21 of 50; it is at cap 18, so not proof for 22 (Sb-02). Accepted as stated by Virgo.
- **AC-FE-19 (top-bar toggles only on the race screen):** `race-success-en.png` shows Stop race, VI/EN, sound and full screen on the race screen. `toggles-podium-absent-en.png` and `toggles-cancelled-absent-en.png` were not opened in detail here; the CSS hides them in Verification (`arena.css:741`). The seam test covers placement.
- **Header location label:** pin icon, 20 px label, separated by a rule; present in both languages and all five settings seen (`header-label-s1/s5-*`, race renders). White on plate, high contrast. Fidelity good.
- **Follow status wording:** strings match the spec table in both languages, with the decimal comma in Vietnamese and "1st" in English. Rendered "Đang theo dõi 123 · Chưa về đích" and "▲ 2 · Finished 1st · 27.33 s" are correct.
- **Official wording:** grep of `src` finds no "official" or "chính thức" in tag, role, status or chrome strings.
- **Contrast (computed from tokens, not rendered):** muted on plate 7.18, plate on signal 10.44, white on plate above 12. Passes 4.5 for all text in this slice. Role size 12 px at 1080p meets the floor.

### Not rendered

- AC-FE-16 (b) the 22-code-point cut in a render: no VI frame at af5e4e0 with a long role on a key tag (the cap was restored after the renders).
- AC-FE-17 (d) overlap count at cap 22 in a picture (see Sb-02); the assertion is in the spec run only.
- AC-FE-19: top-bar toggles in the Finishing and Verification states, and keyboard focus order across the toggles; the Reveal screen was not read.
- The 2,000 ms role-line hold (motion over time): a still cannot show it.
- Reduced-motion and forced-colours behaviour of the ring, pointer and tag outline.
- Screen-reader output of "{name}, {role}", the live region timing for the follow status ("within 100 ms"), and the polite announcement; read from code only.
- Legibility from the back of a room on a real projector, either language.

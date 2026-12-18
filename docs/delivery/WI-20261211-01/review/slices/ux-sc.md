## RV ux slice C (overlay, bar, find): WI-20261211-01

**Reviewer:** ux slice reviewer (ui-ux-designer-agent method, WCAG 2.2 AA) / **Date:** 2026-12-18 / **Code:** af5e4e0, `src/arena/overlay.ts`, `progress.ts`, `find.ts`, `follow-status.ts`, `src/styles/arena.css` / **Slice:** C: progress bar, find field and list, Theo dõi dẫn đầu, follow status

Slice read: the build follows the design closely and the combobox/listbox wiring is sound. The weak spots are screen-reader confirmation of a selection, a few small or detached texts for a projector, and the leader label colliding with the flag at 100%.

### Findings

| ID | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-UX-Sc-01 | S2-high | overlay.ts:315-320 (`pick`), 369-373 (`say`), 408 | A screen-reader user gets no reliable confirmation that a selection took effect (AC-FE-11 a, SC 4.1.3). `pick` re-says `find_one` ("Đã tìm thấy {name}"), the same string already spoken while typing, so on Enter nothing new changes in `findLive`. The only other cue is the follow status, which has the problem in 02. | FE | On pick, say a distinct line ("Đang theo dõi {n}", the `following` string) in `findLive`, or make 02's region work. Keep `find_one` for typing only. |
| RV-UX-Sc-02 | S3-medium | overlay.ts:221-223, 405-409; AC-FE-12 d | The follow status is `aria-live` but starts `hidden`; text and `hidden=false` change in the same tick. Many screen readers do not announce content that arrives together with display:none to visible, so the first "Đang theo dõi {n}" can be missed. Later changes (finish, DNF) are announceable. | FE | Keep the region in the tree: do not use `hidden`, hide it visually when empty (clip or `:empty`), as `findLive` already does (arena.css:342 comment). |
| RV-UX-Sc-03 | S3-medium | find-error-not-found-vi.png; find-success-many-vi.png; arena.css:333 and the `.ar-find-live` override (top 88px) | The 0-match line ("Không tìm thấy “Zed”") and "{k} người khớp. Chọn một:" show at the top-left under the header, about 590 px from the find field at the bottom. A host typing at the field is not looking there; at ~15 px white on plate it is easy to miss on a projector. AC-FE-10 c is met in markup, not in sight. | FE with design | Put the line next to the field. For 0 matches use the free space above the input where the list opens. Raise it to at least 18 px at 1080p. |
| RV-UX-Sc-04 | S3-medium | follow-dnf-vi.png; follow-finished-en.png; progress.ts:60-87; arena.css .ar-leader-pct | At 100% the leader label "♛ 154 · 100%" is crossed by the flag pole and camera-window box: the "%" is overdrawn. AC-FE-09 c says neither label is clipped. `barLabelLefts` clamps to the bar end but the flag and the "Đích" gap are not reserved. | FE | Use x1 minus the flag width plus 4 px as the right limit for the leader label, or draw the flag under the label with a plate on the label. |
| RV-UX-Sc-05 | S3-medium | bar-found-followed-vi.png; find-success-many-vi.png ("5 người tham gia ♛▲2 · 0%") | Near the start the leader label sits 4 to 15 px after the participant count and reads as one string ("200 người tham gia 139 · 11%"). Count and label are both above the bar. | FE | Clamp the leader label's left edge to the count's right edge plus 12 px, or give the count a different tint from the signal label. |
| RV-UX-Sc-06 | S3-medium | arena.css:730-737 (`.ar-follow-status` 9.33 px stage = 14 px at 1080p); .ar-find-sub 8 px stage (12 px); bar ends and count 9 px stage (13.5 px) | The one fact the host wants at the end, "Về đích thứ 8 · 28,42 giây", is 14 px semi-bold in the bottom-left corner. It is within the design (14 px), but it is small for a projector across a room, and smaller still at 1280x720 (9 px). Row sub-lines (12 px) and the bar's count are the same. | design, FE | Raise the follow status to 20 px at 1080p and give the outcome part signal colour; raise sub-line and count to 14 px. This is a design change, so a spec note first. |
| RV-UX-Sc-07 | S3-medium | overlay.ts:292-313 (no blur or Tab handling) | Tab from the field leaves the list open; it keeps covering the left of the track while focus is on Theo dõi dẫn đầu, with `aria-expanded` still true. Ranks listed also go stale as the race moves. | FE | On `focusout` leaving the find box, close the list (`showOptions([])`). Optionally refresh rank text per second while open. |
| RV-UX-Sc-08 | S4-low | overlay.ts:294-300 | Escape with the list already closed wipes the typed text. The combobox pattern is: first Escape closes the list, second clears. | FE | If `options.length > 0` close the list only; else clear. |
| RV-UX-Sc-09 | S4-low | overlay.ts:254; 224-225, 355-358 (`pinLabel`) | The camera window is `role="img"` inside the bar's `role="img"`; children of an img are presentational, so its name is lost. `pinLabel` ("▲ 4") is outside the bar and not `aria-hidden`, so a reader hears a bare "4" that the bar name already gives as "Đang theo dõi 4". | FE | Drop the inner role, set `aria-hidden="true"` on `pinLabel`. |
| RV-UX-Sc-10 | S4-low | overlay.ts:211, 218 | `findLive` has both `role="status"` and `aria-live="polite"`; redundant, harmless. In follow-leader mode the status reads "{n} · Về đích thứ…" with no "Đang theo dõi", so the bare number is spoken with no subject. | FE | Remove `aria-live` on `findLive`. Prefix the leader-mode text with a hidden "Dẫn đầu:" for screen readers. |
| RV-UX-Sc-11 | S4-low | arena.css:294-302; follow-finished-en.png | The disabled find field and Theo dõi dẫn đầu (outside RACING and after finish) stay focusable with `aria-disabled` and no reason spoken. | FE | Optional: `aria-describedby` to a hidden note ("Find is off while the race is not running"). |

### AC notes

- AC-FE-09: crown, triangle, combined label, bridge at 50% and flag at 100% are present in both languages (bar-found-followed, bar-leader-followed, follow-finished). The bar `role="img"` name carries "Nửa đường 50%" and "Đích 100%" by `barName` (progress.ts:45-50). Part (c) is not met at 100% (04) and is tight at the start (05).
- AC-FE-10: number, "Người chạy N" and "Runner N" matching is in `findRunners` (find.ts:72-94), with number matches first and a cap of 10. Rows show sprite, name and "Người chạy n · Hạng r"; no rank on the start line (find-start-line-rows.png). Row height is 56 px at 1080p. The `listbox`/`option` roles, `aria-activedescendant` and `aria-selected` are right; the 0-match line is `role="status"` but poorly placed (03).
- AC-FE-11: persistence in `FollowState`; "Theo dõi dẫn đầu" is `aria-pressed` and does nothing when pressed. Focus ring is 3 px signal with a 3 px offset (10.44:1 on plate) on the field and the button; visible in find-success-many-vi.png. Row focus is the signal inset (activedescendant).
- AC-FE-12: finish, DNF and random-pick text render in both languages ("Following 4 · Finished 8th · 28.42 s", "Đang theo dõi 123 · Chưa về đích"). Part (d) "announced once per change" is doubtful for the first appearance (02).
- Names and roles: input is a labelled combobox (`for`), list is labelled by the label, and options read name plus sub-line. Language of names is `vi` on rows.

### Not rendered

- Any screen-reader output (NVDA, VoiceOver): 01, 02, 09 and 10 are from the markup and not heard.
- Focus ring on Theo dõi dẫn đầu, both pressed and unpressed, and on the field after Tab.
- Tab order and Escape behaviour; both read from code only (no run, as instructed).
- The 0-match line over bright scenery at S2 and S5.
- Projector legibility at real viewing distance and at 1280x720 for the bar (only 1920 renders carry all the states).
- Reduced-motion states of the bar and follow status.
- The list while it is open at 200 runners with 10 rows (find-success-many shows 3 rows).

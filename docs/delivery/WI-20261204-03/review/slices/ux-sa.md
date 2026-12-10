# UX slice a of 2: Setup and Reveal (WI-20261204-03, head a1ca8c5)

Rendered: Chrome (Playwright), `vite preview` on :4311, 1280x720 and 1920x1080, VI and EN, seed 7. Screenshots: `slices/ux-sa/`. Reviewer is the spec author; no source changed. Result: no S1/S2. Slice verdict PASS (S1/S2 = 0).

## Findings

| ID | Sev | Screen and state | Finding | Lane | Fix |
|---|---|---|---|---|---|
| RV-UX-Sa-01 | S3 | Setup and Reveal top bar, keyboard focus on the unpressed English button and on Fullscreen | The bar is plate-coloured but sits inside `.on-light`, so these buttons get the light ring `#C8401C` (computed 3.02:1 on plate), not `focus-dark` `#FFD23F` (10.44:1) from the spec's Tokens and Focus rules. It only just clears SC 1.4.11 and is inconsistent: pressed toggles show yellow. Shot: `reveal-focus-1280-vi.png`. (`src/styles/app.css:62-72`) | FE | Give `.app-top` the `.on-dark` focus rule so every toggle ring is yellow. |
| RV-UX-Sa-02 | S3 | Setup and Reveal, VI/EN pair | Each language button is 44x40 px (66x60 at 1080p); spec: every control at least 44 px. SC 2.5.8 (24 px) still met. | FE | Make the pair 44 px high. |
| RV-UX-Sa-03 | S3 | EN: Reveal band header, Setup registry panel | "1 runners" (band of one) and "Cannot start: the role data has 1 errors" (`strings.ts:111`, registry_error EN, used at `setup.ts:97,123`). Visible in `reveal-loading-art-en.png`. VI is fine. | FE | Add a singular form for `band_count`, `registry_error`, `deal_reason` ("Fix the 1 issues"), `issue_more`. |
| RV-UX-Sa-04 | S4 | Reveal loading (flip) | The title reads "Vai đã chia / The roles are dealt" for the whole flip while the line under it says "Đang chia vai…". The two contradict each other for about 2.4 s. | FE | Title "Đang chia vai…" while flipping (or keep the static title and drop the status line). |
| RV-UX-Sa-05 | S4 | Setup to Reveal transition (keyboard) | After Deal the roles, the Setup screen hides and `document.activeElement` is BODY (measured) until `revealDone` focuses Start the race, up to 2.4 s. A keyboard user loses their place and has no focus target. | FE | Move focus to the Find field or the Reveal heading on `show()`, then to Start at READY. |
| RV-UX-Sa-06 | S4 | Reveal success, Find one | The 3 px focus-colour border plus the 9 px yellow halo of `.card.found` is clipped by `.bands` (`overflow-y:auto`, `app.css:~520`) for cards in the first or last column (`reveal-find-one-1280-vi.png`). | FE | Add 10 px horizontal padding to `.bands`, or use an inset ring. |
| RV-UX-Sa-07 | S4 | Setup, per-line issues | The issue buttons are text-only; the spec says "text plus icon". Text carries the meaning, so SC 1.4.1 is met. (`setup.ts:141`) | FE | Prefix the same warning glyph the chips use. |
| RV-UX-Sa-08 | S4 | Reveal and Setup scroll regions | `.bands` and the preview `ol` are keyboard-focusable scroll containers (Tab reaches them) with no role or accessible name. | FE | `role="region"` plus `aria-label` (e.g. the Reveal title), or `tabindex="-1"` if the list is reachable by Find. |
| RV-UX-Sa-09 | S4 | Setup blocking panel | The panel and the reason line beside Deal the roles say the same sentence ("... Dealing is off."), twice on screen (`setup-invalid-1280-en.png`). The panel lists the failing role ids as one comma list per code, which wraps at 14 ids but is not clipped. | FE | Show the reason beside Deal only; keep the panel as the explanation. Low value, optional. |

Pre-existing: none found in these screens.

Not a finding, checked: all faction and role pairs 4.96 to 8.20:1; plate, error and disabled text pairs per the spec; 0 horizontal overflow on Reveal at 8, 40 and 200 runners; sticky band headers work; reduced motion gives 0 face-down cards; no ellipsis; Vietnamese stacked marks render in full ("Thiết lập cuộc đua", "Thẩm Phán"); long 40-code-point name wraps to 3 lines in the Setup chip without clipping.

## Direction-fidelity (Tốp đầu, Setup and Reveal)

| Element or state | Present |
|---|---|
| Setup: clock input default 60, range help, error message | yes |
| Setup: count live region "n / 200"; per-line issue buttons; first 5, then "Và k lỗi khác" | yes (icon missing, 07) |
| Setup: preview chips, 2 columns, numbered, "Trùng" / "Quá dài" tags with icon | yes |
| Setup: Deal the roles `aria-disabled`, dashed border, reason beside it, focused when valid | yes |
| Setup: FR-38 credit footer in both languages | yes |
| Setup empty, loading (usable, reason "Đang tải dữ liệu vai…"), error panels (404, invalid ids, WebGL), stopped notice with Đóng | yes (09) |
| Reveal: 4 faction bands, sticky headers, symbol plus name plus count, sorted by fold, empty band omitted | yes |
| Reveal: 3 densities (large 8, medium 40, dense 200), 4/4/5 columns | yes |
| Reveal: face-down flip within 3 s, no flip under reduced motion | yes (04, 05) |
| Reveal: header counts, reshuffle line, "Hình tạm" badge, art progress | yes |
| Reveal: Find one/many (10)/none, polite live region, 3 s highlight | yes (06) |
| Reveal: footer New race, fairness line, Start the race focused at READY | yes |
| Toggles top right on every screen, `aria-pressed` | yes (01, 02) |
| 360 px layouts | out of scope (A-131) |

## AC rows

| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 (a)-(d), (f) | met | Rendered: clock error disables Deal with the range shown; 13-line duplicate and long-name list gives 8 issues, 5 shown plus "Và 2 lỗi khác"; credit line present; stopped notice and prefill (`setup-stopped-*`) |
| AC-FE-03 (a)-(d), (f) | met | 200 runners: four bands 76/57/42/25, "5 vai được chia hai lần", badge, flip done and Start focused at READY; art progress seen in FE evidence |
| AC-FE-03 (e) V060 on at most 2 lines | not checked here | Placeholder blocks show real role names; no clipping at 200 (overflow scan clean). V060 specifically not rendered |
| AC-FE-04 | met | One match highlights and scrolls, many lists up to 10, none says "Không tìm thấy" / "No runner named"; live region text read back |
| AC-FE-09 (a) toggles, (e) clipping on Setup and Reveal | met, with 01 to 03 | 0 overflow in both languages at both sizes; 44 px rule missed by the language pair (02) |
| AC-FE-09 (b) 200 ms switch, focus stays | not checked | Switched language by click on every screen with correct strings; the 200 ms timing and focus retention were not measured |

## Checks run

- `pnpm install --frozen-lockfile && pnpm build` in the worktree: exit 0; `vite preview --port 4311 --strictPort` served 200.
- Playwright scripts (outside the repo) for: screenshots at 1280 and 1920, VI and EN, in Setup empty, issues, valid, loading (route held), unavailable (404), invalid (14 ids), WebGL blocked, stopped notice; Reveal flipping, READY at 8, 40 and 200 runners, find one, many and none, scrolled.
- Computed values: contrast for all faction pairs and band chips, target sizes, focus outline per control, tab order on Setup (toggles, clock, names, Deal, preview) and Reveal (toggles, Find, bands, New race, Start), reduced motion.
- Preview server stopped at the end. No source file changed and nothing committed.

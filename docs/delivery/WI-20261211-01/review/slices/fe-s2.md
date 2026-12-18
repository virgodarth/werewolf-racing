## RV fe slice 2 (overlay and tags): WI-20261211-01

**Reviewer:** RV-fe (nextjs-reviewer-agent rubric, read only) · **Date:** 2026-12-18 · **Code:** `feat/WI-20261211-01` @ `af5e4e0` against `main` · **Slice:** `src/arena/overlay.ts`, `src/arena/tags.ts` · **Tier:** trunk

**Slice read:** the role line, the 22-code-point cap, the 2 s hold, the collision ladder and the crown and triangle tags are built as the Brief says, and the role line is render-only. One open S2: when the leader's tag stacks above the followed runner's tag next to the ranked list, a leader tag wider than the followed one ends up partly under the opaque list.

### Findings

| ID (RV-FE-S2-nn) | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-FE-S2-01 | S2-high | `src/arena/tags.ts:162-167` (with `:156-160`) | The stacked leader tag takes `x = followedTag.x` but keeps its own width `w`. If the followed tag was moved left of the ranked list (`x = under.x0 - GAP - wFollowed`) and the leader tag is wider, the leader's box ends at `under.x0 - GAP - wFollowed + wLeader`, which is inside the list. The box is never checked against `covered()` again. The list is opaque and painted above `.ar-tags`, so part of a key tag is hidden. This breaks AC-FE-08 (e), "never hides the two key tags", the RV-FE-S3-01 rule that no shown tag sits under the list, and AC-FE-17 (e), "key tags' two-line tags visible in 100% of RACING frames". Lead-pack runners sit at the right, under the list (`.ar-board`, x 960 to 1264), so this path is common. The leader tag is also often the wider one, because its role line can run to 22 code points and its name and number differ from the followed runner's. Reproduced: with a list at x0 1000, followed w 60 and leader w 140, the leader box is x 930.7 to 1076, under the list. A seeded fuzz of 2,000 dense frames put a key tag under the list in 23 of them. The tests miss it because `tags.test.ts:33-60` and `:160` give every lane the same `size`. The stacking logic predates this work item (main `tags.ts:89-93`), but it fails this work item's ACs, and the role line widens the width spread that triggers it. | FE | In the stack branch, right-align the leader with the followed tag: keep `followedTag = { x, y, w }`, set `x = clamp(followedTag.x + followedTag.w - w, area.x0, area.x1 - w)`, rebuild `box`, and if `covered(box)` is still true, set `x = under.x0 - GAP - w`. Add a `tags.test.ts` case with unequal widths (leader 140, followed 60, both next to the list) that asserts neither key tag hits the list and that they don't overlap each other. |
| RV-FE-S2-02 | S4-low | `src/arena/tags.ts:165` | The stacked leader's `y = followedTag.y - h` is not clamped to `area.y0`. A followed tag near the top of the area would push the leader tag under the top bar. This is latent: row 0's baseline is 317 stage px (`draw.ts:27`), so the followed tag never sits within one tag height of `area.y0` (48) today. | FE | If `y < area.y0`, stack the leader below the followed tag instead (`y = followedTag.y + followedTag.h`). This fits in the same edit as RV-FE-S2-01. |
| RV-FE-S2-03 | S4-low | `src/arena/tags.ts:187` | `pointer: spot.pointer` keeps the pointer from the leader's first spot after the leader stacks above the followed tag. Its `ptr-right` arrow then points at empty space beside the followed tag, not at the leader. AC-FE-08 (c) requires the pointer only on the followed runner's tag, so this is cosmetic. | FE | Set the pointer to `null` for a leader tag that stacked, or recompute it from the final box. |

No finding against R-016: tag text goes in only through `textContent` (`overlay.ts:640-643`), and `innerHTML` appears in neither file. No finding against R-002: no role line and no comment says "official" or "chính thức". No finding against R-001: the role lookup (`overlay.ts:627-628`) and `RoleLineHold` read only `roleId`, lanes and wall time, and nothing they produce reaches the engine.

### Break-it (trunk)

The script is `/private/tmp/claude-502/s/159076886364/scratchpad/fe-s2/breakit.ts`. It runs on a copy of `tags.ts` from `af5e4e0`, with the roster at `docs/discovery/werewolf-chase/role-roster-195.json`. Nothing was committed. The exit code below is the script's own; the Result column is the verdict.

| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: a leader tag wider than the followed tag lands under the ranked list after it stacks | `node breakit.ts <roster>` (H1, and the `keyUnderList` count of H5) | 0 | **broke**: the leader box spans x 930.7 to 1076 against a list at x0 1000, and a key tag sat under the list in 23 of 2,000 fuzz frames. This is RV-FE-S2-01. |
| break-it: the stacked leader tag leaves the race area at the top | `node breakit.ts <roster>` (H2) | 0 | held in practice: the synthetic case gives y 32.6 < 48, but the shipped band puts row 0's baseline at 317 stage px (`draw.ts:27`), so the case can't happen. Recorded as latent RV-FE-S2-02. |
| break-it: a runner flapping between ranks 10 and 11 every 100 ms changes its role line more than once in 2 s (A-426) | `node breakit.ts <roster>` (H3: 10 s at 16 ms frames) | 0 | held: 0 violations. `RoleLineHold.frame` stamps each switch per lane and skips any switch within `ROLE_HOLD_MS` of the last one, on and off alike. |
| break-it: the 22 cap miscounts, cuts English names, overruns, or lets "official" through | `node breakit.ts <roster>` (H4: all 195 roles, both languages, plus an NFD input) | 0 | held: 6 `name_vi` cut, 0 `name_en` cut, 0 longer than 22 + "…", 0 "official" or "chính thức". An NFD "é" counts as one code point after NFC. |
| break-it: two visible tags overlap in a dense pack, or a key tag hides | `node breakit.ts <roster>` (H5: 2,000 seeded frames, 92 runners, mixed widths, top 10 with role lines) | 0 | held for overlaps (0) and hidden key tags (0). The list-cover failure is RV-FE-S2-01. |
| break-it: after a language switch a role line keeps the old language, or its width is measured with the old text | read `overlay.ts:465-471`, `:626-645`, `:659-668` | 0 | held: `setStrings` clears `tagWidth` and re-renders. The `fillTag` key includes `this.lang`, and `p.role.lang` follows the UI language. The first re-render uses the previous frame's layout, which AC-FE-16 (c) allows ("from the second frame"). |

### AC notes

- **AC-FE-08:**
  - (a) Met: the number is `lane + 1` and is used only for display (`overlay.ts:622`, `:629`).
  - (b) to (d) Met in this slice: `leader`, `followed` and `both` kinds, and one combined tag when the followed runner leads.
  - (e) **Partly missed.** Icons, number and pointer count inside the box, and `TAG_CAP` is 50. But a key tag can be partly hidden by the list (RV-FE-S2-01).
  - (f) Met: the hidden prefixes are built from `leader_sr` and `following` (`overlay.ts:624-625`).
  - (g) The ring and the list are outside this slice.
- **AC-FE-16:**
  - (a) Met: the role comes from `name_vi` or `name_en` by `roleId`, unchanged apart from the cut.
  - (b) Met: the cap is 22 with `tagText`'s rule; 6 Vietnamese names are cut and 0 English.
  - (c) Met: see the language-switch break-it row.
  - (d) Met: the role span carries the UI language's `lang`, the name keeps `lang="vi"`, and the hidden ", " gives "{name}, {role}" after the prefix.
  - (e) Met: the find rows show the name, runner number and rank only (`overlay.ts:337-347`).
  - (f) Met: no "official" or "chính thức" in role lines or comments.
  - (g) The coverage half is in this slice and matches. The Reveal-card match is e2e, not checked here.
- **AC-FE-17:**
  - (a) Met: `roleCoverage` covers lanes 0 to 9 before GO and the top 10 from GO, with the 2 s symmetric hold. `arena.ts:553-554` adds the key tags outside the hold, and the followed runner before GO.
  - (b) Met: the ladder runs drop the role line, then the small size, then hide; key tags keep both lines and never hide.
  - (c) Met: heights are 41 and 27 px at 1080p (`TAG_H_TWO`, `TAG_H`), and `TAG_CAP` is 50.
  - (d) The count is not measured in this slice. The FE-8 envelope claims 21 of 50 with 0 overlaps; my fuzz found 0 overlaps between visible tags.
  - (e) Same gap as AC-FE-08 (e): RV-FE-S2-01 can leave a key tag partly hidden under the list during RACING.
- **Missing / Extra / Misunderstood:** Missing: the width-mismatch case in `tags.test.ts` (part of RV-FE-S2-01's fix). Extra: none. Misunderstood: none.

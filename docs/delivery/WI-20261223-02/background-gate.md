# WI-20261223-02 background gate record (AC-FE-20; FR-266, FR-267, FR-283, FR-285)

Virgo's answers are in `docs/discovery/werewolf-chase/handoff.md` under the headings "WI-20261223-02 background gate 1 (S1)", "... (S1 revision 2) ..." and "... motion and headed runs". The New Year entry in `src/styles/themes.ts` matches this record. `src/styles/themes.test.ts` (AC-FE-02, AC-FE-20) fails when they differ, when an approved row's quote is not verbatim in those sections, or when the theme's `bg/index.json` lists a setting that is not approved.

Cut step applied: 0

Each applied step that acts on a switched-on part needs exactly one row, naming the switch that step cuts, in a table headed `| Cut step | Switch | Status | Quote or report |`. For steps 4 and 5: `| Cut step 4 | sunClouds | report | perf/<report>.md |`, where the report is `frame-rate-*.md` or `animation-cost.md`. For any other step: `| Cut step 6 | petals | approved | <Virgo's words> |`, quoted verbatim in a `handoff.md` section headed "WI-20261223-02 background gate, cut step 6"; words from another section don't count. Steps 1 to 3 act on sparkles, branches and awnings, which are off, so today they need no row.

## Settings

The painted text column names any words painted into a layer. Virgo must check those letter by letter (FR-266) before the setting is approved.

| Setting | Layers | Painted text | Status | Quote |
|---|---|---|---|---|
| s1 | far-sky and far-roofs (canvas HkTUSeWLiMNQyjszFPnnMM v1798208172-9442); mid, fence, near (v1798092454-5a10) | none: the banners and scrolls are blank red | approved | I approve this look for all three themes. Start the tests. |
| s2 | not drawn | - | not approved | |
| s3 | not drawn | - | not approved | |
| s4 | not drawn | - | not approved | |
| s5 | not drawn | - | not approved | |

S1's first drawing was not approved ("Redraw richer (Recommended)"). Revision 2 was ("Approve as is (Recommended)"); the row above is the version with the taller sky.

**Corrected street:** commit 5598aaea, "Approve the street" (Virgo, 2026-12-25; `handoff.md`, "WI-20261223-02, corrected market street"). Until that commit the race drew S1's street at 88% of its painted size, so the motion he approved earlier was captured on a misaligned street. He was shown `scene-fix-1-mid-race-before.png`, `scene-fix-2-mid-race-after.png` and `scene-fix-3-final-stretch-after.png` in `docs/delivery/WI-20261223-02/review/`. His answer covers the look of the scene, not the merge. No switch changes.

## Animations and fireworks

"Approve all (Recommended)" answered the question that showed the scene animations and the finish fireworks as captured, including sparkles, branches and awnings, each captured alone. Those three still ship off: for the first merge Virgo chose "Seven (Recommended)", and nobody has asked him since whether to turn them on. Their status is `off` until he says so.

| Part | Switch | Status | Quote |
|---|---|---|---|
| Cheering crowd | crowd | approved | Approve all (Recommended) |
| Swaying lanterns | lanterns | approved | Approve all (Recommended) |
| Falling petals | petals | approved | Approve all (Recommended) |
| Sparkles | sparkles | off | |
| Swaying branches | branches | off | |
| Awnings | awnings | off | |
| Sun and clouds | sunClouds | approved | Approve all (Recommended) |
| Lion dance | lionDance | approved | Approve all (Recommended) |
| Race UI animate-in | uiIn | approved | Approve all (Recommended) |
| Finish burst | finishBurst | approved | Approve all (Recommended) |
| Finish fireworks | fireworks | approved | I approve this look for all three themes. Start the tests. |

## Source and notes

- **Placed under:** `public/art/themes/newyear/bg/s1/` and `public/art/themes/newyear/anim/`, from the Claude Design canvas https://claude.ai/artifact/HkTUSeWLiMNQyjszFPnnMM, versions in the settings table (T-FE-48). None of revision 1's files were placed.
- **Still art and motion:** "Approve as is (Recommended)" covers the still layers and sprites; "Approve all (Recommended)" covers the captured motion and the finish fireworks. Branches and awnings are drawn at rest while their motion is off.
- **Anchors:** sprites are anchored at their bottom centre, as `arena.ts` draws them; design spec 2.1's sheet table says centre and top centre.
- **Checks:** `check_layers.py` on the placed files gives a tag-band share of 100.00%; the perceptual-hash distance is at least 15 bits from the plate and 23 from the mockup.
- **New lanes, sky and track (2026-12-25):** Virgo approved commit 2ec79931: "I approve this look for all three themes. Start the tests." (`handoff.md`, "WI-20261223-02 background gate, new lanes, sky and track"). It covers S1's taller sky and the street 53 px lower (5e41729c), the five lanes of 119 px, the banners and arches at their old height, the fireworks above the roofs, the lighter dusk (5be4de33), and his own track code in New Year, Normal and Christmas. The dusk has no switch of its own: it draws with the fireworks. Mid, fence and near keep the pixels approved before. Not a merge or release approval.

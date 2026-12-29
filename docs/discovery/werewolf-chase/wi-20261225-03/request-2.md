# WI-20261225-03: Virgo's second message, 2026-12-25

Pasted by Virgo in this work item's session, followed by his own words: **"apply for normal first"**. It is a request, not acceptance of a Brief. Where it differs from `virgo-answers.md`, it is the newer instruction.

## The pasted text, verbatim

> # Role & Objective
> Upgrade all **195 existing roles/entities** in this repository to a **2.5D Isometric, Stylized Chibi + Dark Fantasy** presentation while **strictly preserving the existing design**, layout structure, proportions, gameplay rules, hitboxes, state machines, and core visual identity.
>
> # Scope & Guardrails
> - **Target:** All 195 existing roles (characters, classes, enemies, NPCs, summons, bosses, or roster entries).
> - **Existing Design Preservation:** Do **not** redesign mechanics, rename core IDs/schemas, alter stat balance, or replace the overall UI/layout system. Treat this as a **targeted visual & rendering pass** over the existing design.
> - **No Unrequested Rewrites:** Keep existing scene graphs, folder conventions, and input/collision logic intact.
>
> # Enhancement Rules (Applied Uniformly to All 195 Roles)
> 1. **2.5D Isometric Grounding**
>    - Map each role's existing anchor to the isometric plane (`worldToIso` / depth sort by `wx + wy` + role layer offset).
>    - Pin a soft grounded contact shadow at `wz = 0` beneath every role; keep `wz` strictly for vertical offsets (jumps, knockbacks, levitation).
> 2. **Stylized Chibi Polish (Within Existing Silhouette)**
>    - Keep each role's recognizable silhouette, color motif, and gear, while tightening chibi readability (clean dark-tinted ink outline `#14101C`, crisp head/eye/prop separation at isometric zoom).
>    - Preserve existing animations; add subtle squash-and-stretch / breathing polish only where supported by the current rig.
> 3. **Dark Fantasy Lighting & Readability**
>    - Apply cool shadow tinting and rim highlights so roles separate cleanly from dark terrain without washing out their original palette.
>    - Keep faction/role tinting, status badges, and emissive accents high-contrast and readable.
> 4. **Asset & Fallback Integrity**
>    - Reuse existing sprites/rigs/shaders where available; for any of the 195 roles missing dedicated 2.5D/chibi variants, generate deterministic, design-faithful placeholders mapped to the exact same role ID.
>
> # Execution Requirements
> 1. **Inventory & Manifest:** Audit all 195 roles first and output a machine-readable manifest (or diffable registry) listing `role_id`, current visual source, upgrade status, and any missing assets/overrides.
> 2. **Batch Implementation:** Apply the upgrade in controlled batches (e.g., 25–50 roles per batch) rather than one monolithic edit, verifying compilation and zero regressions after each batch.
> 3. **Parity Check:** Confirm all 195 roles still load, sort properly against terrain/props, and retain their existing hitboxes, abilities, and UI bindings.

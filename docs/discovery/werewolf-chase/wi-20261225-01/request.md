# WI-20261225-01: Tết equipment collection, full outfits for 195 characters

Received from Virgo on 2026-12-25, pasted in this session with `tet-equipment-handoff.zip`. The design handoff is in `docs/discovery/werewolf-chase/design/tet-equipment/`.

It widens the New Year design scope: full outfits and nine slots. It replaces, for this item only, his earlier "dont change the change the chars" (WI-20261223-02). It is a request, not an accepted Brief.

## The request, verbatim

> Implement the Tết equipment collection for all 195 characters in
> Ma Sói Race using the supplied design handoff.
>
> Review first:
> - public/art/sprites/
> - public/art/themes/christmas/
> - tools/art/
> - tet-equipment/HANDOFF.md
> - tet-equipment/manifest.json
> - tet-equipment/equipment.js
> - tet-equipment/run.js
>
> OBJECTIVE
>
> Equip every character with a unique, visually coherent Tết appearance
> while preserving its original identity, silhouette and animation quality.
>
> 1. CHARACTER ANALYSIS
> - Inspect every character's SVG rig, anatomy, faction, colors,
>   signature clothing, weapons and existing accessories.
> - Identify available equipment slots and attachment points.
> - Create a compatibility matrix for all 195 characters.
>
> 2. COSTUME AND EQUIPMENT
> Support nine independent slots:
> - Outfit, Head, Face, Neck, Back, Waist, Wrist, Hand and Pet.
>
> Support all four costume suites:
> - Imperial Spring
> - Neo-Áo Dài
> - Folk Festive
> - Lion Dance Warrior
>
> Support Classic, Blossom and Jade variants for every item.
>
> Choose combinations intentionally according to each character's
> personality, faction, anatomy and original visual identity.
>
> 3. ART AND RIGGING
> - Use the supplied SVG components as design references.
> - Adapt each component to the character's actual anatomy.
> - Split outfits into torso, sleeves, waist, hem and leg components.
> - Attach equipment to the correct skeletal groups.
> - Preserve faces, ears, horns, tails and signature props.
> - Adapt clothing for non-human characters.
> - Avoid rigid overlays, floating equipment and clipping.
> - Maintain consistent pixel-art outlines and proportions.
>
> 4. ANIMATION
> Integrate equipment into idle, run, victory, defeat and celebrate.
>
> - Animate sleeves with arms and held items with hands.
> - Add secondary motion to ribbons, robes, tassels and hairpins.
> - Give companions independent running, hopping or flying cycles.
> - Preserve foot contact and the original animation timing.
>
> 5. GUARDIAN COMPANIONS
> Include all 12 Vietnamese zodiac animals, mythical beasts,
> folk companions and forest spirits.
>
> Feature the 2027 Fire Goat as the seasonal mascot.
> Assign pets selectively to avoid visual congestion.
>
> 6. DELIVERY
> - Preserve the original public/art assets.
> - Create a separate Tết theme asset collection.
> - Generate deterministic equipment assignments.
> - Produce a searchable animated gallery for all 195 characters.
> - Support original versus equipped comparison.
> - Include individual slot toggles and animation playback controls.
> - Generate contact sheets, compatibility reports and asset manifests.
> - Validate rendering performance with 200 simultaneous runners.
> - Keep all equipment cosmetic and preserve race fairness.
>
> IMPLEMENTATION PLAN
>
> Start with 12 representative characters covering different factions,
> body types and equipment conflicts.
>
> Produce fully rigged animated previews for visual review before
> expanding to all 195 characters.
>
> Use the existing asset pipeline and respect repository conventions.
> Treat full costumes and additional equipment slots as an expansion
> of the existing New Year design scope.

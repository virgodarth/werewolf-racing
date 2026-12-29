# Tết equipment concept bible

Open [the fitting room](index.html) locally. Choose a runner, apply a preset and change one slot at a time. **Show base** reveals the original silhouette. Download individual SVGs with ↓ or export the selected equipment as JSON.

## Running preview

Select a costume or companion to open the fitting room. **Run** loops the eight frames from the game’s 80 ms cadence. **Idle** restores the original fitting pose. Use **Pause**, the arrows or the slider to inspect a frame. Change the speed from ¼× to 1.5×. With reduced motion enabled the preview starts paused. **Show base** compares the same stride without the kit.

[Run preview code](run.js) uses each role’s run strip and sampled attachment positions. Costumes use articulated preview limbs and swinging hems. Companions follow a separate bounce or flight cycle. The timing matches the game, but the added layers are concept motion. Downloads remain static SVGs and idle-frame JSON.

## Style variants

Compare each item across a row in the library. **Classic** keeps the original silhouette. **Blossom** adds peach-colored embroidery, flowers and trailing silk. **Jade** uses stepped edges, stone inlays and cool green accents. The two flower species keep their identifying petal colors.

Use **Full look** to set all 54 items at once, including items in other presets. Each slot also has a style selector. Individual overrides follow the item when you switch presets. A mixed outfit exports one style and filename per equipped item. Classic filenames stay unchanged. For example, the fan also comes in `fan-blossom.svg` and `fan-jade.svg`.

## Art direction

The base library has 195 right-facing rigs with a 64 × 64 viewBox and a (32, 61) anchor. The Christmas variants show how a small patch of red can change the season while preserving the character. Use one strong silhouette, one contrasting accent and the role’s original outline. At race scale, a square parcel and a long cylinder distinguish the cakes even when their leaf colors blend together.

| Color | Use |
| --- | --- |
| Vermilion `#D63839` and wine `#87203A` | Lacquer, silk and shadow |
| Turmeric `#FFBF42` and cream `#FFF0BD` | Mai blossoms, gold edging and ties |
| Jade `#168576` and leaf `#235849` | Jewelry and rice cake wrappers |
| Peach `#FF7795` | Đào blossoms and soft trim |
| Ink `#29172C` | Shared equipment outline |

## Four looks, one base body

Choose either thumbnail in a suite to apply its outfit and accessories. The portrait focuses on clothing. Pets appear in the fitting room. Change **Outfit** to swap the costume alone. Select **None** to restore the original body. A selected guardian stays with you across costume changes. Each costume replaces the idle body below the head with a single garment plate including boots.

| Suite | First cut | Second cut |
| --- | --- | --- |
| Imperial Spring | Áo Nhật Bình with a flared brocade hem | Straight áo tấc with side fastenings |
| Neo-Áo Dài | Short panels over wide trousers | Pleated skirt with a fur collar |
| Folk Festive | Four-panel áo tứ thân and yếm | Dark áo the over light trousers |
| Lion Dance Warrior | Layered armor and shoulder fringe | Short scout plates and a trailing sash |

| Preset | Equipment direction |
| --- | --- |
| Imperial Spring · Ngự Xuân Cung Đình | Frame the neck with square Nhật Bình edging. Repeat the gold edge on the waist and mấn. For an Áo Tấc variation, swap in khăn xếp and a straight red collar. |
| Neo-Áo Dài · Du Xuân Tân Thời | Pair short split tails with a cream collar. Echo the peach pin in the branch. Remove glasses for roles identified by their eyes. |
| Folk Festive · Dân Gian Hội Làng | Suggest áo tứ thân with trailing ties under a jade pendant. Balance the wide nón quai thao with a compact bánh chưng. |
| Lion Dance Warrior · Lân Sư Thần Tướng | Repeat the hood’s eyes on the little lân. Carry the red and gold down through shoulder guards and a knotted sash. |

## Guardian companions

The **Pet** slot accepts one companion. Fire Goat (Mùi) opens the 2027 study. The zodiac row follows the Vietnamese cycle, including water buffalo and cat. The separate auspicious group includes the long dragon, qilin, golden carp and money toad. The dawn rooster, fortune cat and prosperity pig are distinct folk designs. Saola and muntjac complete the forest pair.

These 21 companions have Classic, Blossom and Jade treatments. They are cosmetic concepts. Mounts, bosses and gameplay bonuses are outside the preview.

## Component contract

[Manifest](manifest.json) lists 54 items with three SVGs each, parent groups, conflicts and presets. Edit [equipment.js](equipment.js), then run `node export.cjs` here to rebuild the files. The preview reads the source directly.

- Keep one part per slot. Equipping a conflicting part removes the older one. The hood reserves the face. The Seer keeps her scarf and lantern, the Cursed Villager his hat and the Shadow Alpha its hood.
- Align SVG coordinate (0, 0) to the exported anchor in 64-unit rig space. Outfits use a neckline origin at (22, 0) from the top left of a 44 × 40 viewBox. For accessories this point sits 20 units from the left and 18 from the top. Resolve exported filenames under `parts/`. Anchors are absolute for idle frame zero. Convert them to parent-local coordinates before animating. Split costume plates into torso, sleeve, hem and leg groups before rigging.
- Draw the back layer behind the body. Attach neck to `torso`, waist to `hips`, headwear and face to `head`, wrist and hand to `fore_f`, and pet to `root`. Keep a pet’s feet on the ground through the runner’s bounce.

## Release boundaries

**Kit** identifies families in the [New Year brief](../../wi-20261223-02/requirements-delta.md). Production uses fixed head, neck, hand and optional pet combinations. **Study** covers expansion ideas, including the four extra slots. No preview assignment is approved for shipping.

For the [Tết extension](../../wi-20261224-01/requirements-delta.md), prioritize yellow mai, pink đào, square bánh chưng and cylindrical bánh tét. The plan changes 52 held items for 56 carriers total. Keep signature props. Omit conflicting pieces and use a pet if nothing else fits.

Check all frames of idle, run, victory, defeat and celebrate. Require zero kit pixels over faces or signature props and at most 10% overlap relative to the smaller of any two pieces. Keep rows 0–7 clear at 128 px. Review the changed sets on a contact sheet before promotion.

## Future asset families

These are design notes for later batches. All race equipment is cosmetic.

- **Wearables** — Treat folk masks and talismans as face alternatives. A revolving lantern or petal aura needs a separate effects layer. Reserve carved Phúc or Lộc lettering for larger portraits.
- **Companions and mounts** — Evolve the golden carp into a dragon carp on the pet anchor. A full lân, giant koi or rocket needs a seated rider rig.
- **Event objects** — Reuse the envelope and cake silhouettes on reward cards. Give mứt Tết a segmented tray, coins a red cord and ingots a curved gold rim. Keep buffs and currency logic outside the race.
- **Hand props** — Extend the blossom branch into a staff or sword. Use the drum, sparkler bow and petal fan as alternative silhouettes for larger illustrations.
- **Market scenery** — Group cây nêu poles, lanterns and firecracker strings behind the fence. Frame the calligrapher’s stall with paired câu đối, kumquats and chrysanthemums. Place the five-fruit offering on its own table clear of the racing lanes.

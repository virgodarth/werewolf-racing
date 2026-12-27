# Tết equipment atelier · Design handoff

**Art study 04 · Ready for design review**

Extract the entire ZIP and open [index.html](index.html) in Chrome. Keep the folder together. The preview works offline without installation. [Outfit lineup](outfits.png) provides a quick comparison.

## Review walkthrough

1. Choose one of four suites and compare its two cuts. Try the Classic, Blossom and Jade treatments.
2. In the fitting room, select **Run**. Use ¼ speed, pause and step through the eight frames. Toggle **Show base** to check the original silhouette.
3. Try the Fire Goat and change the hand item to a blossom branch. Inspect face clearance, foot contact and the gap between the pet and robe. Some runners reserve slots for existing gear.
4. Export the loadout JSON and record the role, style, frame number and screenshot for any adjustments. A loadout records idle anchors even during playback.

## Files and ownership

- **Art** — [README.md](README.md) explains the visual direction and slot rules. The 54 items include eight outfits, 21 guardians and 25 original equipment pieces. Each has three styles.
- **Assets** — [manifest.json](manifest.json) maps the 162 SVGs under `parts/` to slots and variants. Edit `equipment.js` and run `node export.cjs` to regenerate the manifest and SVGs. Direct edits to generated files will be overwritten.
- **Motion** — `run.js` drives the fitting room. The archive bundles idle and run strips for I131, V001, N171 and W081 under `sprites/`. The repository version references those same files under `public/art/sprites/`.

## Before production

The outfit replacements, extra slots and guardians are proposals. Confirm the approved combinations before integrating them. The preview approximates limb motion. It does not export animated sprites. Bind selected parts to the role rigs, validate occlusion and alignment across all required clips, and review contact sheets before publishing. The remaining roster has not been fitted.

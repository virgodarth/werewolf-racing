# The modular character

**One command for everything:** `role.py docs/delivery/WI-20261226-01/paint/from-virgo docs/delivery/WI-20261226-01/modular --video`. It runs every step, skips what did not change, measures, takes the check pictures and writes `checklist.html` (what to look at in each step, with Virgo's mark) and `rig-review.md` (the audit). Order of work for every role: stage 1 the standard skeleton, stage 2 the swappable limbs, and only then clothes, movements and more.

## Rules of rig and movement (Virgo, 27 December 2026)

- Never write an offset of a limb outside the sockets of the shared skeleton. All characters rest in the same skeleton; how one stands with a staff or a sword is a pose (`POSES`, `STANCE` in `cast.py`).
- A change of limb or item keeps the time of the movement, the side it faces and the draw order.
- Every movement can be interrupted: hit window off at once, hands free, then blend from the pose on screen (`rules` in `sockets.json`).
- After every change: `role.py`, then look at the snapshots. Numbers alone do not see everything.


Virgo's assembly picture (`V002-assembly.webp`) as working parts: one skeleton, swappable limbs, facial sockets, twelve equipment slots. All paint is his own.

| File | What it does |
|---|---|
| `parts.py` | cuts the two painted bodies into six whole pieces each (head, torso, arms, legs), and the woman's hair; `build()` swaps a piece with the other body's |
| `slots.py` | puts hair, eyes, brows, mouth, forehead sigil and the 12 slots on either body, cut from the large equipped figure, never enlarged |
| `board.py` | draws the board with the four steps |
| `painted.py`, `looks.py` | his large paintings off their background, and the three characters put together as still pictures |
| `role.py`, `runs.py`, `shots.py`, `rig_audit.py` | the one command; his painted running frames with 25 traced points; pictures; the audit of every movement in four states |
| `cast.py`, `project.py` | **the current project (27 December 2026):** the three characters as bendable parts, and the Blender project made of them: 71 bones, 26 sockets, switches, 12 movements, `sockets.json` |
| `export.py` | the layers of the first project, from the small paintings. `project.py` no longer reads them |
| `bodies.py` | the body design: width profiles that set woman and man apart; `slots.choose("painted")` gives his bodies as they are |
| `moves.py`, `score.py` | the scorecard: eleven steps, each with a number, a pass mark and a picture, and the sheet where Virgo scores |
| `guide35.py`, `checklist.py` | the paint checklist for Virgo: 27 pictures, each with a design picture, a guide at 35 degrees and a text |
| `paint.py` | cuts out the face parts; also the paint of the turnable bodies |
| `body.py` | the turnable 3D bodies. Virgo found them unlike his painting (2026-12-26): not used in the project |

```bash
SHEETS=docs/discovery/werewolf-chase/wi-20261225-03/reference/sheets
OUT=docs/delivery/WI-20261226-01/modular
.venv-art/bin/python tools/art/modular/paint.py $SHEETS/V002-assembly.webp art/work/modular
.venv-art/bin/python tools/art/modular/board.py $SHEETS art/work/modular $OUT/modular-system.png
FROM=docs/delivery/WI-20261226-01/paint/from-virgo/V002_Aura_Seer
.venv-art/bin/python tools/art/modular/looks.py $FROM first-look.png
.venv-art/bin/python tools/art/modular/cast.py $FROM art/work/modular/cast
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P tools/art/modular/project.py -- art/work/modular/cast $OUT/masoi_character.blend
```

The scorecard measured the first project. `moves.py` and `score.py` do not know the new parts yet:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b $OUT/masoi_character.blend -P tools/art/modular/moves.py -- art/work/modular/moves.json
.venv-art/bin/python tools/art/modular/score.py $SHEETS art/work/modular art/work/modular/moves.json $OUT/score "what changed in this round"
```

A step is done with 80 or more measured and 4 or 5 of 5 from Virgo. The numbers can only fail a step. The pass marks are Claude's proposal. Look at every picture as well: on 2026-12-26 a round measured 100 for sharpness while the ink lines had vanished.

In Blender: click a skeleton (`seer_rig`, `ranger_rig` or `fighter_rig`), open Object Properties > Custom Properties, and change a slot. The two men share all clothes, weapons and the shield.

`sockets.json` holds, for the game, the place and angle of all 60 sockets in every frame of every movement, the draw order, and when the weapon goes behind the head.

Checks: `parts.py SHEETS --self-test`, `slots.py SHEETS FACE --self-test`, `project.py -- LAYERS --self-test`.

Limits:

- One direction only, the one he painted. The other directions need his paintings.
- The movements turn flat pieces in the plane of the picture. They show how the parts work together; the game's frames are his paintings (ADR-017).
- What one item covers on another is filled in from the cloth round it: the middle of the cape, the mantle under the braids, the skirt behind the lantern.
- The man is painted small only. His forearms, hands, legs and feet are formed from the woman's large painting; his head, shirt and upper arms are the small painting enlarged.
- Shoulders, arms and legs have a second choice: the pauldrons, bracers and leggings. They exist only as small pictures: their lines are drawn crisp again, but they hold less detail.

## 3D base (first design, 2026-12-27)

One 3D figure solves the poses; the paintings follow its joints. The game still shows the paintings.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P tools/art/modular/base3d.py -- $OUT/3d-base/masoi_3d_base.blend art/work/modular/points.json
/Applications/Blender.app/Contents/MacOS/Blender -b $OUT/masoi_character.blend -P tools/art/modular/follow3d.py -- art/work/modular/cast art/work/modular/points.json art/work/modular
```

- Weapons have joint points along the handle (`HANDLE` in `base3d.py`). Move `item_ctrl` and the holding arms follow. The build stops when a fist is more than .012 off its handle.
- `base3d_poses.py` holds the poses. `follow3d.py` puts the painted figures on the joints and shortens a limb that points towards us.
- `follow3d.py` needs a project built with the current `project.py` (107 bones).
- Not done: the 12 movements still come from `project.py`, clothes are not held by the 3D figure, and hands need a painted view for a level shaft.

## The two base bodies in 3D (stage 1 and 2)

A woman and a man without equipment, measured from Virgo's turnaround sheet, on his standard skeleton. This is the base for all roles.

| Step | File | What it does |
|---|---|---|
| 0 | `large.py SHEET LARGE_SHEET LARGE` | his large front, side and back figures brought into the shape of the turnaround: the proportions of the turnaround, the finer painting of base-body-large.webp |
| 1 | `outlines.py SHEET OUT.npz LARGE` | his outline and his colours for each of the 8 directions; the woman's eyes blue in all of them. `views` lands beside OUT.npz: copy it to `FIT/views` |
| 2 | `model3d.py SHEET HAND_SHEET MODEL LARGE` | the bodies from his front, side and back view; `shape3d.py` sculpts foot and head, `hand3d.py` the hand, its poses and his painted hand on the skin |
| 3 | `bodies3d.py -- MODEL BASE.blend PICTURES` (Blender) | standard skeleton, weights, 14 limbs to exchange |
| 4 | `fit3d.py -- OUT.npz FIT/WHO-VIEW.npz WHO VIEW` (Blender, once per body and direction, about 50 s each) | the stance he drew and a small smooth correction |
| 5 | `bodies3d.py -- MODEL FINAL.blend PICTURES FIT` (Blender) | the same again with the corrections; `FIT/views` holds the colours of step 1 |
| 6 | `audit3d_shots.py -- SHOTS` (Blender), then `audit3d.py SHEET OUT.npz SHOTS AUDIT` | the audit |

- `standard_skeleton.csv` and `standard_sockets.csv` are his tables. The build stops when a bone, a socket or a parent differs.
- Woman and man have the same points in the same order. A limb of the other body is a shape key, so no gap can open. The switches are custom properties of the skeleton ("Limb: right forearm").
- His eight drawings do not show one and the same rigid body (front against back 88 to 90 %, front-right against back-left 72 to 77 %). "View" 0 is the plain 3D body. "View" 1 to 8 adds the correction and his own colours for one direction. Use 0 for poses that turn the body.
- Weapon sockets lie in the closed hand: Y along the handle towards the thumb, Z out of the palm.
- Lines are his: neckline, armholes and shirt hem are read off his drawing (`NECKLINE`, `ARMHOLE`, `HEM`), palm creases, nails, collar bones and folds are his own pixels. Nothing is drawn anew and nothing is blurred. No drawing shows the back edge of the armhole behind the arm and the sides of the fingers: there it is a plain guess, marked in the code.
- The shoulder is a ball in the armhole: the arm turns whole. When an arm goes up, turn `clavicle` by about a third of it (`shoulder_shots.py` shows the ends of the movement).
- Raised or swung-back arm (shoulder-movement.webp): `pose_sheet.py SHEET POSES` cuts his arms out, `pose3d.py -- POSES POSES/WHO-MOVE-SIDE.npz WHO MOVE SIDE` (Blender, MOVE up or back, SIDE front or back, about 25 s) finds his pose and lays his painting on the skin, `bodies3d.py -- MODEL OUT PICTURES FIT POSES` puts it in the material. It appears by itself when the bone `upperarm` is lifted above level or swung back; the armpit swells with it (shape keys "armpit r", "armpit l"). `pose_shots.py` and `pose_check.py` show his eight pictures beside the 3D; copy its .json to AUDIT/shoulders.json.
- The man's muscles: the move "rest" (SIDE front or back, man only) is his hanging arm of the same sheet and always on, under the other moves.
- Painted fist and grip (fist-and-grip.webp, hand-pack.webp): `hand_shots.py` on a body without paintings, then `hand_paint.py FIST_AND_GRIP HAND_SHEET HAND_SHOTS POSES/hands`. In the palm view every finger takes his drawing of the same finger (`FINGERS`).
- The leg of the shorts turns whole with the thigh inside a closed pelvis. Two shape keys, "leg ahead" and "leg aside", follow the thigh by themselves: cloth above the hip goes in, the hem of a lifted leg reaches 10 px further along the thigh.
- To look at: `leg_shots.py -- OUT` (leg forward, out, back), `arm_shots.py -- OUT WHO` (the arm from hanging to raised in seven steps, to see that no painting jumps).
- "Right hand" and "Left hand" on the skeleton: 0 relaxed, 1 open, 2 fist, 3 round a handle, 4 pointing. In pose 3 every finger bone touches a handle of 6 px at `socket_weapon_grip` (`python hand3d.py` checks it).
- `hand_shots.py` (Blender) and `hand_check.py HAND_SHEET OUT.png PICTURES` compare the hands with his hand sheet; copy OUT.json to AUDIT/hands.json to have it in the audit.
- Look at every picture as well as at the audit. On 2026-12-27 a correction reached 99 % outline while the skin was torn.
- `base3d.py` is the earlier test of weapons held by both hands. It has its own small skeleton and must move to this one.

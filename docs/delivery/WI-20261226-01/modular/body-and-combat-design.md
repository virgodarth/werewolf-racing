# Body and combat design

Two bodies that read as woman and man at once, and eight combat actions designed now and made later. Both are proposals until Virgo scores them ([score sheet](score/score-sheet.html), steps 9 and 10).

## The two bodies

Same skeleton, same height, same head size. Only widths change; the shoulder joints move out for him and in for her. Drawing guides agree on the signs: chibi men and women share almost one body, so broad square shoulders say man, and soft shoulders with slightly rounder hips say woman ([Clip Studio](https://tips.clip-studio.com/en-us/articles/4863)). The waist is kept moderate for that reason.

| Part | Woman, against her painting | Man, against his painting |
|---|---|---|
| Shoulders | 2 px in | 5.5 px out |
| Neck | 12% thinner | 30% thicker |
| Jaw | narrower, small chin | 7 to 10% wider |
| Chest and waist | waist 8% slimmer, hem 3% wider | chest 12% wider, waist 5% wider |
| Hips and thighs | 7 to 12% fuller | as painted, thighs up to 12% stronger |
| Arms | 6 to 12% slimmer, fine wrists | upper arm 6 to 16% stronger; forearm formed from hers, 26 to 46% wider |
| Hands and feet | 6 to 8% smaller | hands 25% and feet 13% larger than hers |
| Face | large eyes, lashes, thin brows | smaller eyes, thick low brows |

Measured on the parts: his shoulders against his hips are 0.51 above hers (0.22 in the paintings).

Order in which a player sees it, from far to near: shoulder and hip shape, neck and jaw, hands and feet, face. So the first two must work in black at 120 px.

## The eight actions

24 frames a second. The key frame is the one that must read as a black shape.

| Action | Frames | Key frame | What the body does | What the player must read |
|---|---|---|---|---|
| Ready | 36, loop | 9 | knees soft, weapon forward, slow breath | able to fight |
| Attack | 24 | 9 | leans back 5 frames, then lunges forward, holds 4 | the reach of the weapon |
| Heavy | 36 | 11 | jumps with the weapon held far out, slams down, holds 8 | time to get away: 11 frames of warning |
| Block | 30 | 6 | weapon across the chest, weight back, slides back when struck | closed, protected |
| Dodge | 24 | 8 | low hop backwards, cape stays behind | out of reach from frame 5 to 14 |
| Hit | 18 | 4 | head and chest thrown back, eyes shut | it hurt; short, so the fight goes on |
| Down | 40 | 26 | falls on the back, stays | out of the fight |
| Victory | 40 | 10 | jumps with the weapon up, eyes glow | won |

Rules for all of them:

- Every action starts in Ready, and all but Down and Victory end in it, so they can follow each other.
- The face stays free of weapon and hands in the key frame.
- The staff has its own joint in the fist (`weapon`, `weapon_sleeve`). Another weapon goes on the same joint.
- The hand that holds the staff stays natural in every frame, not only in the key frame: the staff stands about square to the forearm, the wrist bends at most 45 degrees, and the hand turns over when the arm swings across the body. The tool sets this frame by frame (`grip`) and the scorecard measures it.
- He strikes with the staff. She keeps the staff back and strikes with the light of her other hand, because her painted sleeve cannot swing across the body.
- The black shapes of any two actions differ by at least 35%.

## Not in this design

- Damage, hit areas and rules of a fight. The race has none, and a role never changes speed or odds.
- The other directions and the real frames: they are painted, as decided in ADR-017.
- Hits and falls are not in the pilot's moves (idle, walk, run, cast).

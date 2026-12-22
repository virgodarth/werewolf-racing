# Pilot report: Christmas concept sheets

**Work item:** WI-20261221-02 · **Date:** 2026-12-22 · **Waiting for:** Virgo's answer on four sheets

**Reply wanted:** "approve" or "reject" for each of the four roles, and for each rejection the change you want.

**The test:** is it the same character as the shipped sprite? Compare five things: face, build, species, identity colours (skin, fur, hair, eyes) and signature prop. Other details may differ, because the front and back views are invented. A misspelled label also fails a sheet.

**Look at:** `art/work/concept-sheets/boards/pilot.png`, which shows each sheet beside its sprite.

| Role | If you reject it |
|---|---|
| Seer (V001), Alpha Wolf (W076), Vampire Lord (I131) | Redone with your change, up to 3 new takes, and shown again with batch 1. A second rejection lists the role as missing |
| Wild Child (N172) | **No second chance:** both passes are used. It is listed as missing and gets no more image calls in this work item |

An approved sheet is saved to `art/concept-sheets/<id>/`, and that role's other takes are deleted.

## What differs on each sheet

| Role | Character and outfit | Callout arrows on the wrong part |
|---|---|---|
| Seer (V001) | The front view is three-quarter, not straight on. The Frost Blue variant turns part of the saffron headscarf white | None. The "Details & palette" panel has no arrow |
| Alpha Wolf (W076) | On the front view the head is in profile. A Santa hat is added behind the fang crown. Trousers, boots and sleeves cover most of the fur, and the muzzle looks a little fox-like. Frost Blue and Forest Green tint the tail and fur, which should keep their colour | "Lower body & footwear" ends on the tail. "Weapon & equipment" ends on the coat's fur hem. "Headwear & hair accessories" stops just short of the ear and hat. "Details & palette" has no arrow |
| Vampire Lord (I131) | The face looks younger than the concept's "elder". The violet coat is now crimson, which your rule allows: garments take the Christmas colours | "Lower body & footwear" ends on the coat's tartan pleat. "Weapon & equipment" starts at the coat's edge, not the cane. "Details & palette" ends on the cane |
| Wild Child (N172) | A Santa hat is added. The grey wolf pelt hangs down the back, as in the concept and the sprite, but its ears show on neither figure; only the headwear panel draws them | "Weapon & equipment" starts at the belt, not the doll. "Upper body & outerwear" ends at the cape's edge beside the hand holding the doll, so it can be read as pointing at the hand. "Details & palette" starts in empty space beside the bare leg |

All text on the four sheets was read at 1.5x to 2x zoom and is spelled correctly, hex codes included. Each sheet has its five panels, a front and a back view, the tartan and the three variants. The swatch colours were not measured. None looks like a published card or character we recognise, but we hold no publisher images, so nothing was compared.

## How they were made

"p1-t2" means pass 1, take 2. A role gets at most 2 passes of 3 takes. Minutes run from building the first prompt to the end of the last image call.

| Role | Pick | Takes | Dropped or not chosen | Ledger reservation ids, in take order | Minutes |
|---|---|---|---|---|---|
| V001 | p1-t1 | 2 | p1-t2 dropped: front view is a side profile; blonde hair and blue eyes the sprite does not have | 3c357d8d2aac4252bf4b4492f974776a, 02ff2c1b197845bca145a745f313ea63 | 5.9 |
| W076 | p1-t2 | 2 | p1-t1 kept, weaker: invents a sword, no wolf ears, fur reads as a red suit | 893f6b7f3d3f42eeb52d71f17bb9627a, c7e242b6988840bf923f5c3e23a9b393 | 5.9 |
| I131 | p1-t1 | 1 | none | 7f24e0fa6def47b384485b54a7095490 | 1.1 |
| N172 | p2-t2 | 5 | p1-t1, p1-t2 and p1-t3 dropped: front view is a side profile (p1-t2 also numbers the headings; p1-t3 also has a blocky eye and hangs the doll on the belt). p2-t1 dropped: heading misspelled "accesories" | 6cf300b4aa5c4907a434e32d46f4bce1, 9a4b624c079d4c1aa418ee617eee3cfd, c6c67b5cecd543da9478448995f6ce27, 39668804098b46bc96282012171d903b, c7f3daa7075845e6a9d1fecb024bba03 | 8.9 |

- Every image is image model output, made through Virgo's Codex sign-in at $0. All 10 calls succeeded.
- The average is 5.5 minutes a role, against a limit of 8. The V001 and W076 minutes include calls for other roles made between their two takes.
- The prompt wording changed after pass 1. It now asks for a front view that faces the viewer, headings without numbers, no invented weapon, and variants that recolour garments only. Only N172's pass 2 used it. Redone roles and the batches will use it too.

# 3D workshop: equipment slots and master rig (test, 2026-12-26)

**Closed on 2026-12-26.** Virgo: "no need 3D, focus on 2.5D Isometric, Stylized Chibi + Dark Fantasy". Kept as a record only.

Virgo chose a test with two characters ("Yes, test two first") and sent the slot layout below. The 3D stays in the workshop: it renders the same five files a role, and the game stays 2D. Full production needs a new Brief version that Virgo accepts.

## Slots (Virgo's table)

| Id | Slot | Attachment | Bone or socket | Hides on the base body |
|---|---|---|---|---|
| 01 | Head, helmet | rigid | Head_Socket | hair; head too under a full helm |
| 02 | Hair, face | rigid | Head_Socket | off under a full helm |
| 03 | Shoulders L/R | rigid | Pauldron_L, Pauldron_R | none |
| 04 | Chest, torso | skinned mesh swap | Spine, Chest | Base_Torso |
| 05 | Back, cloak | rigid + cape bones | Back_Socket (Cape_01, Cape_02) | none |
| 06 | Hands, gloves | skinned mesh swap | Hand_L, Hand_R | Base_Hands |
| 07 | Belt, waist | rigid | Pelvis_Socket (Tabard_01) | none |
| 08 | Legs, greaves | skinned mesh swap | Thigh_L/R, Calf_L/R | Base_Legs |
| 09 | Feet, boots | skinned mesh swap | Foot_L/R, Toe_L/R | Base_Feet |
| 10 | Main hand | rigid | Weapon_R_Socket | none |
| 11 | Off hand | rigid | Weapon_L_Socket | none |
| 12 | Trinket | none, or a light | Waist_Relic_Socket | none |

## Skeleton (proposal: the diagram in Virgo's message did not come through)

```mermaid
---
title: Master skeleton with sockets
config:
  layout: dagre
---
flowchart TD
  Root --> Pelvis
  Pelvis --> Spine --> Chest --> Neck --> Head --> HS([Head_Socket])
  Chest --> PL([Pauldron_L]) & PR([Pauldron_R])
  Chest --> BS([Back_Socket]) --> C1[Cape_01] --> C2[Cape_02]
  Chest --> UL[UpperArm_L] --> FL[Forearm_L] --> HL[Hand_L] --> WL([Weapon_L_Socket])
  Chest --> UR[UpperArm_R] --> FR[Forearm_R] --> HR[Hand_R] --> WR([Weapon_R_Socket])
  Pelvis --> PS([Pelvis_Socket]) --> T1[Tabard_01]
  Pelvis --> WS([Waist_Relic_Socket])
  Pelvis --> TL[Thigh_L] --> CL[Calf_L] --> FoL[Foot_L] --> ToL[Toe_L]
  Pelvis --> TR[Thigh_R] --> CR[Calf_R] --> FoR[Foot_R] --> ToR[Toe_R]
```

## What an item records

| Kept from Virgo's schema | Left out, and why |
|---|---|
| ItemID, DisplayName, SlotType, AttachType, mesh, MaterialOverride, HideBodyMask, ConflictingSlots, pose set (his AnimatorOverrideID) | StatModifiers, GrantedAbilities, Rarity: a role decides looks only, never speed or odds |

His four swap steps run in the workshop before a render: clear the slot, attach the item, combine the hide masks with OR, choose the pose set. Pooling is not needed there.

## The two test recipes

| Slot | V050 Little Girl | N180 Moon Oracle |
|---|---|---|
| Body | shared skeleton, child scale | shared skeleton, adult scale |
| 01 Head | patched blue hood | dark hood |
| 02 Hair, face | brown braids, large dark eyes | long silver hair, crescent circlet, pale blue eyes |
| 04 Chest | worn cream dress | navy robe |
| 05 Back | ragged blue cape | ragged navy cape |
| 07 Belt | cloth belt | leather belt with pouches |
| 08, 09 Legs, feet | bare legs, brown shoes | dark skirt, brown boots |
| 10 Main hand | lantern | crescent staff |
| 11 Off hand | rag doll | none |
| 12 Trinket | none | moon pendant |

## The test passes when

1. Virgo says, beside his paintings, that both look like his characters: large and at race size.
2. Changing a recipe line changes the character with no hand work; proof: the Little Girl holding the staff.
3. All six views and eight running poses come out with every item present, and the five files pass `cut_role`'s measures.

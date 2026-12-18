# UI/UX proposal: the race as a journey, supplied by Virgo on 2026-12-11

Source: Virgo pasted this with "enhance UI/ UX". It refers to screenshots of the WI-20261210-01 build that are not stored in the repository. Kept here as supplied input; nothing in it is a requirement until Virgo accepts it at a gate.

Keep the pixel-art style and turn the course into a journey from the village square to a lantern festival. At a glance the viewer should find the runner they follow, see who leads, and recognise how far the race has travelled. The scenery carries that last job, leaving more of the screen for runners.

## Virgo's answers on 2026-12-11

- **Defects** (overlapping ranks, clipped footer, conflicting leader/followed markers): go into the running WI-20261210-01 fix round.
- **The rest** (scenery journey, crown and triangle markers, header location, search and camera behaviour): a new work item, shaped now, built after WI-20261210-01 merges.
- **Name tags:** keep up to 50 tags on the track (his WI-20261210-01 choice). The proposal's "leader and followed only, others on hover" is not adopted; crown and triangle markers go on top.
- **Small screens** (collapsed standings, search panel): amend WI-05 before its build starts.

## 1. Five recognisable places

| Race progress | Setting | What the viewer sees |
|---|---|---|
| 0–20% | Village square | Starting arch, tiled roofs, shop awnings, villagers waving; houses give way to fields |
| 20–40% | Rice fields | Irrigation channels, distant waterwheel, rice moving in the breeze; a white egret occasionally lifts off beyond the fence |
| 40–60% | Riverside | Road follows a river with a fishing boat and reflections; at halfway a wooden bridge with a visible 50% banner |
| 60–80% | Bamboo grove | Bamboo frames the far side, leaves drift above the fence, a wolf silhouette briefly on a distant ridge |
| 80–100% | Lantern festival | Lanterns appear along the road, a crowd behind the fence, finish arch on the final approach; confetti only at the actual finish |

- Scenery is tied to course position: switching from the leader at 41% to a friend at 38% moves the camera back through the riverside transition into the fields.
- Adjacent settings blend over a short stretch, so runners near a boundary don't trigger abrupt changes.
- Most detail goes in the sky and the green strip above the fence. Distant hills move slowly, fence posts at track speed. The running surface stays quiet; tall props stay beyond the fence. One distinctive moving detail per setting.

## 2. Leader and followed runner unmistakable

Observed: 169 leads and 148 is followed, yet the yellow "Người chạy 148" label sits directly beneath "Dẫn đầu 15%", which is easy to misread.

| Element | Leader | Followed runner |
|---|---|---|
| On the track | Gold crown and compact gold ID, e.g. ♛ 169 | White triangle ▲ 148 and a small ground ring under the character |
| On the progress bar | Gold crown at the leader's position | White triangle at the followed runner's position |
| In the controls | "Theo dõi dẫn đầu" selects the race leader | "Đang theo dõi 148" confirms the selection |

- The followed label is anchored to its sprite with a short pointer; the ground ring shows which feet to track in a bunch.
- When the followed runner leads, one nameplate carries both symbols.
- When progress markers coincide, their labels sit on opposite sides of the bar.

## 3. Room for the pack, standings and controls

- **Race field:** persistent nameplates for the leader and followed runner only. Other names appear on hover, keyboard focus or tap. Generated names show as IDs on the track; custom display names stay in search and standings.
- **Leaderboard:** ranks 2 and 3 collided in this capture (another pair in an earlier one). Each rank gets a fixed row; changed names crossfade within the row. Rank column aligned; full text of truncated names on focus or tap. If the followed runner is outside the Top 10, pin their rank beneath a divider.
- **Header:** keep the prominent countdown; group "Thời gian còn lại" closely with the time; show the current location (e.g. Quảng trường làng), updated as the camera enters each setting.
- **Footer:** search, follow status and the leader-follow action together; the rest of the width is course progress with a halfway landmark and a finish flag. Reserve space for marker labels and the participant count, which reach the bottom edge in this capture.
- **Small screens:** keep timer, followed-runner ID and race visible; standings collapse to a tappable leader row that opens the Top 10; search moves into a "Tìm người chơi" panel so opening the keyboard is deliberate.

## 4. Continuous following

- Search accepts `148`, `Người chạy 148` or a custom name; each match shows sprite, name and current rank. Selecting closes search, highlights the runner at once and eases the camera to them, keeping them slightly behind screen centre.
- "Theo dõi dẫn đầu" is a persistent camera mode following whoever is first; on a lead change the crown updates at once and the camera eases to the new leader.
- At the finish, show the followed runner's placement and time as soon as they cross.
- Reduced motion disables parallax, drifting particles and animated camera pans.

## Build order proposed

1. Fix overlapping ranks, clipped footer and conflicting runner markers.
2. First scenery pass: rice fields → riverside → halfway bridge.
3. Test with the full 200-runner pack: a viewer can point to their runner during an overtake and recognise the halfway crossing without looking at the progress bar.

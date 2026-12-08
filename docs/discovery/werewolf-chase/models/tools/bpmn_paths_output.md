# Process path run

## Main paths (acyclic, start to end event, subprocess expanded)

P01: Game opened > Enter race clock and names > Classify name lines > Validate participant setup > Setup valid? > [yes] Confirm setup > Setup confirmed? > [yes] Create race seed > Load role registry > Check role entries > Decide registry acceptance > Registry valid? > [yes] Plan role deck > Shuffle role deck > Decide next deal step > Next deal step? > [all dealt] Reveal dealt characters > Ready to race > Start race or set up a new one > Host choice in ready? > [Start Race] Start countdown elapsed > Start race clock > Race running > Race clock started > Compute simulation steps due > Advance runners one step > Decide race winner > Winner decided? > [finisher] Declare earliest finisher > Winner decided > Record winner and stop runners > Show winner celebration > Choose restart or new race > Next race? > [host leaves] Game left
  IDs: A-06, A-11, A-14, A-16, A-34, A-53, BR-01, BR-02, BR-03, BR-04, BR-05, BR-06, D20-1, FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16, FR-17, FR-18, FR-19, FR-20, FR-21, FR-22, FR-23, FR-24, FR-28, FR-29, FR-30, FR-31, FR-33, FR-34, FR-35, FR-36, FR-37, FR-38, NFR-03, NFR-06
P02: Game opened > Enter race clock and names > Classify name lines > Validate participant setup > Setup valid? > [yes] Confirm setup > Setup confirmed? > [yes] Create race seed > Load role registry > Check role entries > Decide registry acceptance > Registry valid? > [yes] Plan role deck > Shuffle role deck > Decide next deal step > Next deal step? > [all dealt] Reveal dealt characters > Ready to race > Start race or set up a new one > Host choice in ready? > [Start Race] Start countdown elapsed > Start race clock > Race running > Race clock started > Compute simulation steps due > Advance runners one step > Decide race winner > Winner decided? > [timeout pick] Pick winner uniformly at random > Winner decided > Record winner and stop runners > Show winner celebration > Choose restart or new race > Next race? > [host leaves] Game left
  IDs: A-06, A-11, A-13, A-14, A-16, A-34, A-53, BR-01, BR-02, BR-03, BR-04, BR-05, BR-06, D20-1, D20-1 rules 3, 4, FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16, FR-17, FR-18, FR-19, FR-20, FR-21, FR-22, FR-23, FR-24, FR-28, FR-29, FR-30, FR-31, FR-33, FR-34, FR-35, FR-36, FR-37, FR-38, NFR-03, NFR-06

## Cycles

C01 (main): Ready to race > Start race or set up a new one > Host choice in ready? > Start countdown elapsed > Start race clock > Race running > Record winner and stop runners > Show winner celebration > Choose restart or new race > Next race? > Prefill setup with previous clock and names > Enter race clock and names > Classify name lines > Validate participant setup > Setup valid? > Confirm setup > Setup confirmed? > Create race seed > Load role registry > Check role entries > Decide registry acceptance > Registry valid? > Plan role deck > Shuffle role deck > Decide next deal step > Next deal step? > Reveal dealt characters
  IDs: A-06, A-14, A-34, A-53, BR-01, BR-02, BR-05, BR-06, FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-17, FR-20, FR-21, FR-22, FR-23, FR-24, FR-28, FR-29, FR-30, FR-31, FR-33, FR-35, FR-36, FR-37, FR-38, NFR-06
C02 (main): Ready to race > Start race or set up a new one > Host choice in ready? > Prefill setup with previous clock and names > Enter race clock and names > Classify name lines > Validate participant setup > Setup valid? > Confirm setup > Setup confirmed? > Create race seed > Load role registry > Check role entries > Decide registry acceptance > Registry valid? > Plan role deck > Shuffle role deck > Decide next deal step > Next deal step? > Reveal dealt characters
  IDs: A-53, BR-01, BR-05, BR-06, FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-24, FR-30, FR-31, FR-33, FR-35, FR-36, FR-37, FR-38, NFR-06
C03 (main): Start countdown elapsed > Start race clock > Race running > Record winner and stop runners > Show winner celebration > Choose restart or new race > Next race? > Draw new race seed > Start race or set up a new one > Host choice in ready?
  IDs: A-06, A-14, A-34, BR-02, FR-13, FR-14, FR-17, FR-20, FR-21, FR-22, FR-23, FR-24, FR-28, FR-29, FR-35
C04 (main): Deal role to next participant > Decide next deal step > Next deal step?
  IDs: BR-05, BR-06, FR-11
C05 (main): Deal role to next participant > Decide next deal step > Next deal step? > Reshuffle full registry
  IDs: BR-05, BR-06, FR-11
C06 (main): Registry valid? > Name faulty registry entries > Enter race clock and names > Classify name lines > Validate participant setup > Setup valid? > Confirm setup > Setup confirmed? > Create race seed > Load role registry > Check role entries > Decide registry acceptance
  IDs: A-53, BR-06, FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, FR-30, FR-33, FR-38
C07 (main): Setup confirmed? > Enter race clock and names > Classify name lines > Validate participant setup > Setup valid? > Confirm setup
  IDs: FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-38
C08 (main): Enter race clock and names > Classify name lines > Validate participant setup > Setup valid? > Mark faulty lines and disable start
  IDs: FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-38
C09 (SubProcess_Race): Next frame drawn > Compute simulation steps due > Advance runners one step > Decide race winner > Winner decided? > More steps due this frame?
  IDs: A-16, A-34, BR-01, BR-02, BR-03, BR-04, BR-06, D20-1, D20-1 rules 1, 5, FR-15, FR-16, FR-18, FR-19, FR-20, FR-34, NFR-03
C10 (SubProcess_Race): More steps due this frame? > Advance runners one step > Decide race winner > Winner decided?
  IDs: A-16, A-34, BR-01, BR-02, BR-03, BR-04, BR-06, D20-1, D20-1 rules 1, 5, FR-15, FR-16, FR-18, FR-19, FR-20, FR-34, NFR-03

## Event subprocess paths

E (SubProcess_FindRunner): Runner name searched > Scroll to lane and highlight it > Runner highlighted
  IDs: A-32, FR-26
E (SubProcess_FollowLeader): Follow leader toggled > Keep leader lane in view > Follow leader applied
  IDs: FR-27
E (SubProcess_ToggleSettings): Sound or fullscreen toggled > Apply sound or fullscreen setting > Setting applied
  IDs: FR-28, FR-29
E (SubProcess_HostCommandGuard): Host command received > Check host command against state > Command allowed in this state? > [accept] Command passed to the flow
  IDs: A-12, FR-13, FR-14, FR-23, FR-24, FR-26, FR-27, FR-28
E (SubProcess_HostCommandGuard): Host command received > Check host command against state > Command allowed in this state? > [ignore] Command ignored
  IDs: A-12, FR-14, FR-23, FR-24, FR-26, FR-27, FR-28
E (SubProcess_HostCommandGuard): Host command received > Check host command against state > Command allowed in this state? > [not stated] Command outcome not stated
  IDs: A-12, FR-14, FR-23, FR-24, FR-26, FR-27, FR-28
E (SubProcess_GameClosed): Game closed or reloaded > Race session discarded
  IDs: A-11

## Nodes with no path to an end event

- main: none
- SubProcess_Race: none
- SubProcess_FindRunner: none
- SubProcess_FollowLeader: none
- SubProcess_ToggleSettings: none
- SubProcess_HostCommandGuard: none
- SubProcess_GameClosed: none

## FR and BR coverage by paths

Register entries: 44. Touched by at least one path, cycle or event subprocess path: 42.
Not touched: FR-25, FR-32

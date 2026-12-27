# WI-20261224-01: more fireworks and Tết suite. Virgo's answers

Request (Virgo, relayed by the MaSoi Racing session, 2026-12-24): "more fireworks and Tết suite"

Clarified in the New Year session (AskUserQuestion), verbatim:

| Question | Answer |
|---|---|
| More fireworks: where and when | "Through the whole race,Bigger finish show,On the podium/results,Night race option" |
| Tết suite: which parts | "Screens décor,Tết wording,Track-side props,Sky passes" |
| When | "After 30 Dec (Recommended)" |

Builds on WI-20261223-02 (Happy New Year theme, Brief v3, M1 merge planned 30 Dec) and on WI-20261223-01 (Christmas full suite, merged at 4ed2742), whose suite pattern it mirrors.

## Clarification of "Tết suite" (2026-12-24)

Virgo (relayed by the MaSoi Racing session): "Hoa mai, hoa đào, bánh chưng, bánh tét". Clarified here (AskUserQuestion), verbatim: where: "Scene, much more,Screens,Runners' items,Finish and falling"; scope: "Add to it".

## P2 answers (2026-12-24)

Virgo, verbatim (AskUserQuestion): Q-215: "Dusk deepens along S1 (Recommended)"; Q-216: "Host switch, off by default (Recommended)"; Q-217: "Loop, with still toggle (Recommended)"; Q-218: "Rotate all three (Recommended)"; Q-220: "Extra sprites over S1 (Recommended)"; Q-221: "52 roles (Recommended)"; Q-222: "20 Jan 2027 (Recommended)"; finale hold: "Hold 4 s under New Year (Recommended)"; bánh falling (A-888): "Finish burst only (Recommended)"; P2: "Accept (Recommended)".

2026-12-25: FR-340, FR-341 and FR-342 (hand items for runners) leave this work item and move to WI-20261225-01, the Tết outfits. Virgo: "Draw them with the outfits (Recommended)". The rest of this work item stays as accepted.

### WI-20261224-01 design direction, P3 (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-directions.png` and `shots/direction-a.png`, `-b`, `-c`. Verbatim:

- Look: "C with A's fireworks (Recommended)" (red stalls with bánh chưng and bánh tét, glowing lanterns, round fireworks spread across the sky)
- Fireworks size: "Bigger (Recommended)" (radius 24 in the race and up to 40 on the podium; must still pass the flash scan)
- Night race: "Darken the track too (Recommended)" (runners and name tags keep their brightness)
- Timing: "Change both (Recommended)" (the dragon starts earlier on short races; the 4 s hold goes back to 1.5 s)

These change the accepted requirements version 16 (FR-311, FR-317, FR-319, NFR-165, NFR-172, NFR-174, NFR-175). Not an acceptance of a Brief, a merge or a release.

### WI-20261224-01 new request: Tết background for the dark blue screens (Virgo, 2026-12-26)

Verbatim: "design a new background for Tết , instead of dark blue background color only". Sent right after the direction pick. Read as: under New Year, the screens that are plain dark blue today (Podium and any others) get a Tết background. The options are shown to him in pictures before one is specified.

### WI-20261224-01 background, finish wait and dragon (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-backgrounds.png` and `shots/background-1.png`, `-2`, `-3`.

- Q-254, which Tết background (choices 1, 2, 3): "random" (typed). Read as: all three ship and the game picks one at random; this reading was told back to him.
- Q-255, may the finish wait for a running show: "Let the show finish (Recommended)"
- Q-256, the dragon on a 30 s clock: "Fly at the start (Recommended)"

### WI-20261224-01 new request: the victory stand (Virgo, 2026-12-26)

Verbatim: "redesign Victory podium / Victory stand". Read as: the three plain blocks on the Podium screen become a real drawn stand, under Happy New Year in this item. Options in pictures come first. Whether Normal and Christmas get one too is asked with the pictures.

### WI-20261224-01 new request: glass panels and moving backgrounds (Virgo, 2026-12-26)

Verbatim: "and the others, can apply glass or a small transparent, so that I can see the background with background animation". Read as: the other panels on the Tết screens (the results list, the rules card, the cancelled notice, place blocks 2 and 3, buttons where it works) become glass or slightly see-through, and the Tết background behind them moves gently. Told back to him; shown in pictures and a moving preview first.

### WI-20261224-01 victory stand picks (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-stand.png` and `shots/stand-1.png`, `-2`, `-3`. Verbatim:

- Q-257, which stand: "Random, all three" (New Year: the game picks one for each race, like the backgrounds)
- Q-258, the other themes: "All three themes" (Normal gets the plain version, and a Christmas stand is designed as well). This is his decision to change the live Normal and Christmas Podium (rule R-025).
- Second and third place: "Yes, let them celebrate (Recommended)"

### WI-20261224-01 glass, movement, final art and tests (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-glass.png` and `preview.html` (moving). Verbatim:

- Q-259, glass: "Clearer, no blur (Recommended)"
- Movement: "Good as it is (Recommended)"
- Final art drawn by the designer's code instead of Claude Design: "Yes, the same way (Recommended)" (changes FR-322, FR-323, BR-67)
- Tests before the merge: "Short set (Recommended)" (his exception to rule R-022 for this item)

Not an acceptance of the requirements or the Brief, and not a merge or release approval.

### WI-20261224-01 Christmas victory stand (Virgo, 2026-12-26)

Shown `design/wi-20261224-01/board-stand-themes.png`. Asked "Which Christmas victory stand do you want?" Verbatim: "1. Snowy porch" (Hiên gỗ phủ tuyết).

### WI-20261224-01 G0: Brief version 1 accepted (Virgo, 2026-12-26, AskUserQuestion)

Asked "Do you accept the build plan for the fireworks and Tết suite?", told that it includes the updated requirements (16.1), the code limit of 15,360 B (about 3% above today's size) and this item before the chibi characters. Verbatim: "Accept and start (Recommended)".

Asked about the details settled for him, he ticked every option; asked again "Which of these changes do you want made?" Verbatim: "Add track décor,Night comes sooner". So:

- câu đối, firecracker strings and more mai and đào trees stand along the track (reverses ruling R3 and D-4 of the design spec);
- in a 30-second night race, full night arrives at about 60% of the course (reverses ruling R5);
- the white cards become dark glass, and the roofs' fewer fireworks stay, as designed.

Not a merge or release approval; each part still needs his approval at the suite gate.

### WI-20261224-01 speed race (Virgo, 2026-12-26)

Asked "May I run the speed race on this Mac tonight, as soon as the fixes are in?" Verbatim: "Yes, tonight".

### WI-20261224-01 suite gate (Virgo, 2026-12-26)

Shown the review page with films and pictures of all 16 parts, the five victory stands and a playable build (d316d655, then faa53eaf), the test results, the flash finding (25.02% against 24.99% in today's game, limit 25%, in one extra race; the finale adds flicker around the arch where today's game is already over the limit; "approving includes it") and what is not tested. Asked "Do you approve all 16 parts of the Tết suite?" Verbatim: "Approve all 16".

Not a merge or release approval.

### WI-20261224-01 merge into local main (Virgo, 2026-12-26)

Told the test results, that no person has read the code, that the speed was measured shortly before the last small fixes, and what is not tested. Asked "May I merge the Tết suite into main on this Mac?" Verbatim: "Merge it". Merged as `a647a12f`. Not a release approval: a push of `main` needs his own yes.

### WI-20261224-01 release (Virgo, 2026-12-26)

Asked "When should the Tết suite go live?" with "Release now" and "Not yet", and advised to try it on the event machine first. Verbatim: "Release now". This covers one push of `main` (`399b8c46..a647a12f`), done at 23:50. Any later push needs Virgo's own yes.

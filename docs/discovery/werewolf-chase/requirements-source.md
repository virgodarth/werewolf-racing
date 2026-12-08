# Build a 2D Ma Sói Ultimate Deluxe Running Race Game

## 1. Project Overview

Build a fully playable, browser-based 2D character racing game inspired by the Duck Race experience:

Reference: https://www.online-stopwatch.com/duck-race/

Game concept: Participants enter their names, receive randomly assigned Ma Sói Ultimate Deluxe roles, and compete in an animated running race. A countdown timer controls the race duration. The first character to cross the finish line wins.

This is a fun multiplayer-party experience, designed for marathons, company events, parties, and social gatherings.

**Important:** This is NOT the traditional Ma Sói social deduction game. It is a randomized character racing game using Ma Sói-themed characters.

## 2. Intellectual Property and Character Assets

- Do not copy, extract, trace, or recreate the original Ultimate Deluxe card illustrations.
- Use original character sprites representing the corresponding roles.
- Use `agent-sprite-forge` as the intended sprite-generation tool.
- Preserve recognizable role themes through original costumes, silhouettes, accessories, and colors.
- Do not use publisher logos or copyrighted card artwork.
- Support replaceable sprite assets through a centralized asset manifest.

## 3. Confirmed Game Rules

### Participant Configuration

- User manually enters the countdown duration in seconds.
- User provides a list of participant names.
- One name per line.
- Maximum participants: 200.
- Support pasting a multiline participant list.
- Validate empty names and duplicate names.
- Preserve participant order for initial lane assignment.

### Role Assignment

Implement a shuffled-deck mechanism:

1. Load the available Ultimate Deluxe role pool.
2. Shuffle the role deck using a proper random shuffle.
3. Deal one role to each participant.
4. When the deck is exhausted, reshuffle and continue.
5. Duplicate roles are allowed after reshuffling.
6. Each participant receives exactly one role.

Role assignment must happen before the race begins.

### Race Rules

- All characters start at the same starting line.
- Every character runs automatically.
- Character movement uses randomized speed and animation variations.
- The race has a visible finish line.
- The first character crossing the finish line wins.
- The countdown is the maximum race duration.
- If nobody crosses the finish line before time expires, randomly select exactly one winner from all eligible participants.
- Never produce multiple winners.
- Winner selection must be unbiased and independent of role assignment.

## 4. Game Screens

### Screen A: Race Setup

Create a polished configuration screen.

Components:

- Game title: MA SÓI RACE
- Countdown input (seconds).
- Default countdown: 60 seconds.
- Countdown maximum: 900 seconds.
- Participant names textarea.
- Participant count indicator.
- Maximum participant validation: 200.
- Start Race button.

Display a live participant preview.

### Screen B: Character Reveal

Before the race:

- Shuffle the role deck.
- Assign roles.
- Display participant names and their assigned characters.
- Show character portraits/sprites.
- Provide a ready-to-race state.
- Allow the host to start the race.

### Screen C: Race Arena

This is the primary gameplay screen.

Design a colorful, energetic 2D running race arena.

Visual layout:

- Side-view running track.
- Starting line on the left.
- Finish line on the right.
- Up to 200 individual racing lanes.
- Each lane displays a character sprite and participant name.
- Race countdown displayed prominently at the top.
- Current race status.
- Leaderboard showing current positions.
- Spectator-friendly visual feedback.

Character behavior:

- Animated running cycles.
- Different running speeds.
- Random acceleration and deceleration.
- Small random movement variations.
- Character collision avoidance.
- Smooth movement using delta time.
- Character sprites should face the running direction.
- Camera or viewport should adapt to the number of lanes.

Performance requirements:

- Maintain smooth animation with 200 characters.
- Use sprite atlases.
- Use object pooling where appropriate.
- Avoid creating unnecessary DOM elements for each animation frame.
- Render the race using a performant 2D rendering engine.

### Screen D: Winner Celebration

When a winner is determined:

- Stop the race.
- Highlight the winner.
- Display their participant name.
- Display their Ma Sói role.
- Show a large character sprite.
- Play a victory animation.
- Add confetti and celebratory effects.
- Display final rankings.
- Provide Restart Race and New Race actions.

## 5. Visual Design Direction

Art direction:

- Premium cartoon fantasy aesthetic.
- Original Ma Sói-inspired characters.
- Colorful and playful marathon atmosphere.
- High-quality 2D sprites.
- Smooth running animations.
- Bright and readable race environment.
- Visually exciting finish-line celebration.

UI direction:

- Modern game-show presentation.
- Large typography.
- Clear countdown.
- High contrast.
- Rounded panels and buttons.
- Responsive layout.
- Full-screen game mode.

Do not make the game look like an enterprise dashboard.

## 6. Recommended Technology Stack

Frontend:
- TypeScript
- React
- Vite
- Phaser 3 for 2D game rendering
- Tailwind CSS for configuration and overlay UI

Game engine:
- Phaser 3
- Arcade Physics only where needed
- Custom movement simulation for large participant counts
- Sprite atlases and animation states

Architecture:

Separate the following modules:

- `ParticipantManager`
- `RoleDeckManager`
- `RoleAssignmentService`
- `RaceEngine`
- `RaceSimulation`
- `CountdownManager`
- `LeaderboardManager`
- `WinnerSelectionService`
- `SpriteManager`
- `AudioManager`
- `GameStateManager`

## 7. Game State Machine

Implement explicit game states:

SETUP
  → ROLE_SHUFFLING
  → CHARACTER_REVEAL
  → READY
  → COUNTDOWN
  → RACING
  → FINISHED
  → WINNER_CELEBRATION

Support returning to SETUP through a new-game action.

Prevent race initialization more than once.

Handle timer expiration and finish-line crossings without race-condition bugs.

## 8. Race Simulation and Fairness

The race should be entertaining but fair.

- Use a seeded random generator for reproducible testing.
- Randomize character movement independently of role.
- Do not grant advantages based on role.
- Do not use participant names to influence outcomes.
- Ensure exactly one winner.
- Ensure a participant who crosses the finish line first is declared the winner.
- Handle simultaneous finish events deterministically.
- If the timer expires with no finisher, select one participant uniformly at random.

Display race progress and current rankings in real time.

## 9. Audio and Effects

Include optional:

- Starting countdown sound.
- Race-start sound.
- Running sound effects.
- Crowd cheering.
- Finish-line sound.
- Victory fanfare.
- Confetti effects.

Provide mute/unmute controls.

## 10. Responsive and Performance Requirements

- Desktop-first spectator experience.
- Support mobile and tablet.
- Fullscreen mode.
- Handle 1–200 participants.
- Efficient sprite rendering.
- Smooth scrolling or virtualized lane rendering for large races.
- Responsive scaling of race track.
- No blocking animation loops.
- Countdown must remain accurate even when rendering frames are delayed.

## 11. Testing Requirements

Implement automated tests for:

- Participant validation.
- Maximum 200 participants.
- Role deck shuffling.
- Role assignment.
- Deck exhaustion and reshuffling.
- Randomness independence from role.
- Countdown behavior.
- Race completion.
- Timeout winner selection.
- Exactly-one-winner invariant.
- Simultaneous finish events.
- Restart behavior.
- Performance with 200 participants.

## 12. Deliverables

Produce a complete runnable project, including:

1. Application source code.
2. Phaser game implementation.
3. Original character sprite asset pipeline.
4. Role and participant configuration.
5. Race simulation.
6. Countdown and winner logic.
7. Responsive UI.
8. Sound effects integration.
9. Unit and integration tests.
10. README with setup and execution instructions.

The result must be a genuinely playable 2D game, not a static prototype or Figma design.

## 13. Acceptance Criteria

The project is complete when:

- A user can enter a countdown duration.
- A user can paste up to 200 participant names.
- The system assigns shuffled Ma Sói roles.
- Characters are revealed before the race.
- The user can start the race.
- All characters run simultaneously.
- The countdown works accurately.
- The first finisher wins, or a random fallback winner is selected at timeout.
- Exactly one winner is announced.
- The winner celebration works.
- The race can be restarted without refreshing the application.

Start by establishing the architecture, implementing the core game loop, and building a playable end-to-end MVP before polishing animations and effects.
## 14. Official Character Source (added by Virgo in chat, 2026-12-03)

The game's runner characters MUST represent roles from: BẢN MỞ RỘNG MA SÓI ULTIMATE DELUXE EDITION. This is the authoritative role source for the game.

- Build the role registry specifically for this edition.
- Do not substitute roles from other Werewolf editions.
- Preserve official Vietnamese role names.
- Include role descriptions and original visual character concepts.
- Generate original 2D sprites for each role using the `agent-sprite-forge` workflow.
- Each character must have: idle animation, running animation, victory animation, defeat animation, character portrait.
- Maintain consistent character proportions and art direction.
- Make the role registry data-driven so additional roles can be added without changing the race engine.
- Do not recreate or trace the publisher's original card illustrations.

The participant's assigned role determines their character appearance, but does not affect running speed or winning probability.

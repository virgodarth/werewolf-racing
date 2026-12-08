# Brainstorm: werewolf-chase
2026-12-03 · facilitated for Virgo

**Direction:** MA SÓI RACE, a browser lane race. The host enters a countdown in seconds and up to 200 names. Each name is dealt a Ma Sói Ultimate Deluxe role from a shuffled deck and runs as that character. The first character over the finish line wins. If the countdown expires first, one participant is picked uniformly at random.
**Source:** Virgo's written spec, `requirements-source.md`. It replaces the chase format of the earlier brainstorm.
**Next:** requirements discovery turns the spec into testable requirements and settles the four questions at the end. It also gives separate names to the two things the spec calls "countdown": the race clock and the state before RACING.

## Problem

The spec asks for "a fun multiplayer-party experience, designed for marathons, company events, parties, and social gatherings", inspired by the online duck race. In his first chat message Virgo asked for "more attraction and behavior" than that reference.

## Key ideas

- **Role is appearance only.** A role decides the sprite. It does not affect speed or the chance of winning.
- **Shuffled deck.** Roles are dealt from a shuffled deck, which is reshuffled when it runs out.
- **Four screens.** Race setup, character reveal, race arena, winner celebration.
- **Original sprites.** Each role gets an original sprite set (idle, run, victory, defeat, portrait) made with agent-sprite-forge. The publisher's card illustrations are not copied or traced.
- **Data-driven role registry.** Roles can be added without changing the race engine.
- **Seeded randomness.** A seeded generator makes races reproducible in tests.

## Strongest direction

See Chosen direction. Virgo wrote the rules as confirmed and asked for spec-driven development, so discovery formalizes the format without reopening it.

## Riskiest assumption

Up to 200 characters with name labels stay readable and smooth on one screen. The spec asks for 200 lanes, a name per lane and smooth animation together. Cheapest test: a Phaser scene with 200 placeholder runners and labels on the screen used at the event. The frame-rate pass level and that screen are not yet named, so discovery sets both.

## Parked ideas

- The chase format of the earlier brainstorm, where the last survivor wins. Parked because Virgo's spec chose the lane race.

## Chosen direction

The lane race in `requirements-source.md`. Decided by Virgo on 2026-12-03.

Open for discovery, each for Virgo:

1. Which role registry is authoritative? The attached fragment runs to N195 with roles the facilitator could not find in the Ultimate Deluxe edition, and the spec allows only that edition's roles. Only the tail of the file arrived.
2. Are the card images named in the registry Virgo's own art or the publisher's?
3. With random speeds the race can end long before the countdown, or time out with a random pick. Is that acceptable?
4. How are 200 lanes shown with a readable name each: scrolling, a camera on the leaders, or smaller groups?

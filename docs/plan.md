# Plan

Each step ends with something to try. The numbers in brackets are Strobe's own plans.

| Step | What | Done when |
|---|---|---|
| **0. Plan** | Design, numbers, six draft levels, a test for them | **Done** |
| **1. Level 1** | `logic/body.ts`, a scene that builds a level from its text, the pictures it needs | **Done** |
| **2. All tiles** | Cracked stone, planks, springs, chains, water, big and small, crates, ladders. Each with its picture and a rule test | **Done.** All six levels are finished by a script |
| **3. It looks right** | A wall behind for each level, letters, small effects | **Done.** A picture of each level was looked at |
| **4. A whole game** | Title, level list, spark count, starting again, the end. Levels changed after playing | **Built.** Somebody who has not seen it still has to play it to the end |
| **5. Sound** | The files of [[sound]], then the calls in the code | Heard in the Play tab. Needs 300 and 536 |
| **6. For others** | A version to play in the browser | The browser version needs 400 to 460 |

## What was tried first

A trial with Strobe as it is on 27 December 2026: a level read from text, 240 pixel tiles, one hero with walls and floors. Pixels stay sharp, and 3,000 steps took 1.4 seconds without a screen, about 0.5 ms each. Level 1 was then opened in the Play tab too.

## What Strobe cannot do yet, and what we do

| Missing | Here |
|---|---|
| Sound from a game (300, 536) | Steps 1 to 4 go without. The two plans were moved forward |
| Walls and touching (540) | Not needed: tiles are looked up in the level's rows |
| Maps from the side (910 is isometric) | Our own text levels |
| Play scripts as YAML (563) | `tests/*.play.json` for now. Change them to `.play.yaml` when it has landed |
| Text (200) | Letters as pixel pictures: `logic/letters.ts` |
| Saving (547) | Progress lasts until the game is closed, so every level is open from the start |
| Giving the game to others (400 to 490) | People open the folder in Strobe |

## Chosen, and easy to change now

- **The name and the dungeon.** The old test had a green blob in a desert. Ours has its style, but its own creature, place and pictures.
- **One screen for each level,** like the original. Scrolling would be a second lesson for an example.
- **Its own repository,** like `ultimate-showdown`, and not in `examples/` of Strobe.

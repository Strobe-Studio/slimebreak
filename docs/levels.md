# Levels

A level is a text file in `levels/`: the word `row`, then 17 rows of 30 signs. One sign is one tile of 16 px, so a screen is 480 by 272. The order, names and what each teaches are in `data/levels.csv`.

It is a `.csv` with one column, because that is what `table()` reads. A row must not begin with `=` and has no commas.

## Signs

| Sign | Is | Sign | Is |
|---|---|---|---|
| `.` | air | `@` | where the slime begins |
| `#` | rock, the ground | `D` | the gate |
| `%` | brick, a wall | `*` | a spark |
| `o` | cracked stone, crumbles | `G` | green potion, makes big |
| `_` | plank, from below one goes through | `J` | white potion, makes small |
| `s` | spring | `~` | water |
| `<` `>` | chain that moves | `!` | acid |
| `B` | crate to push | `^` | spikes |
| `H` | ladder | | |

**In the game now:** `.` `#` `@` `D` `*`. The others are only in the drafts.

The game picks the edges of the rock by itself, from what is beside it.

## The levels

| Level | State | The idea |
|---|---|---|
| 1-the-cell | playable | One pit, then steps up in turns to the gate. Two sparks need a way back. |
| 2-cracks | draft | Spikes under cracked stone: do not stand still. Then up through planks. |
| 3-trap-works | draft | A wall that only the spring gets over, a chain that carries the slime on, and a second spring. |
| 4-flooded-crypt | draft | The wall goes down into the water. Small floats and cannot pass. Big sinks, walks under it and climbs out. |
| 5-store-room | draft | The ledge is one tile too high. Push the crate to it. Then cracked stone over acid, and a ladder. |
| 6-acid-vault | draft | Acid from side to side: chains that push back, cracked stone, planks, a spring, a ladder. |

## Is it possible?

The gate opens only when every spark is taken. So no spark may be out of reach after a way that goes only one way.

`strobe test` checks that each file is whole, and that the door and everything to collect can be reached by a careful guess in whole tiles (`logic/reach.ts`). **That is not proof.** It does not know that cracked stone is gone afterwards, that a chain pushes, or that a crate can get stuck. A level counts as done when a play script in `tests/` finishes it and a person has played it.

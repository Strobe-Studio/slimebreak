# Levels

A level is a text file in `levels/`: the word `row`, then 17 rows of 30 signs. One sign is one tile of 16 px, so a screen is 480 by 272. The order, the names and where the torches hang are in `data/levels.csv`.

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

The game picks the edges of rock, brick, planks and chains by itself, from what is beside them. A spark between water is under water.

## The levels

| Level | State | The idea |
|---|---|---|
| 1-the-cell | done | One pit, then steps up in turns to the gate. Two sparks need a way back. |
| 2-cracks | done | Spikes under cracked stone: do not stand still. Up through planks, then back over more cracked stone. |
| 3-trap-works | done | A wall that only the spring gets over, a chain that carries on, a second spring, and a chain that carries back round. |
| 4-flooded-crypt | done | The wall goes down into the water. Small floats and cannot pass. Big sinks and walks under it, but only small jumps up to the gate. |
| 5-store-room | done | The ledge is one tile too high. Push the crate to it. Then cracked stone in acid, a ladder, and planks to and fro. |
| 6-acid-vault | done | Acid from side to side: a chain that pushes back, cracked stone, planks, a spring, a ladder, and a last way over the top. |

## Is it possible?

The gate opens only when every spark is taken. So no spark may be out of reach after a way that goes only one way.

`strobe test` checks that each file is whole, guesses in whole tiles what can be reached (`logic/reach.ts`), and plays every level to its end with real keys (`tests/level-*.play.yaml`). Those runs were found by a search that changes its keys at most ten times a second.

It was also tried that levels 3, 4 and 5 cannot be finished without their spring, potion and crate. **How hard a level is, no script can tell.** Only people can.

After changing a level, its play script has to be made again.

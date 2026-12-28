# Mechanics

The numbers of the 2004 test were read from its script. They are where we begin, not what we must end with. It ran 51 steps a second; Strobe runs 60, so ours are written per second and multiplied by `dt`.

## Moving

| | 2004, per step of 1/51 s | Comes to | Here (`logic/body.ts`) |
|---|---|---|---|
| Running | 2, times 0.8 on the ground | 82 px a second | 85, full speed after 0.1 s |
| In the air | 2, times 0.9; turning back half as fast | 92 px a second | 92, and turning takes 0.2 s |
| Jump | 8 up, 0.5 down each step, times 0.9 | 33 px high, 45 px far, 0.5 s | 36 px high, about 46 px far |
| Falling, at most | | 230 px a second | 230 |
| Spring, jump held | 16 up | 91 px high | 80 px high |
| Spring, big | 8 up | 33 px high | 36 px high |

A tile is 16 px. So a jump goes over a gap of **2 tiles**, and up onto a ledge **2 tiles higher** when there is at most 1 tile between. Levels are built for that.

**Added, because players expect it now:** a jump still counts 0.1 s after walking off an edge, one pressed 0.1 s before landing is done on landing, and letting go early makes a small jump. The old one had a pause of 0.15 s after each landing instead.

## What touches what

The slime's body is 10 px wide and 11 px high, smaller than its tile. So it does not catch on edges. Big is drawn larger and has the same body. Spikes and acid hurt from 5 px deep, so a touch of the edge is forgiven.

## Tiles


| Tile | In 2004 | Here |
|---|---|---|
| Cracked stone | goes for good, about 0.3 s after it is stood on | after 0.4 s, with a shake first |
| Spring | bounces by itself, twice as fast with jump held | the same |
| Chain | pushes left, 1 px a step | left or right, 51 px a second |
| Crate | moves one tile after 0.8 s of pushing, falls into gaps | the same, after 0.3 s. In acid or on spikes it is a step across |
| Plank | can be jumped through from below | the same, and down lets go |
| Ladder | | up and down climb, space lets go. Its upper end holds like a plank |
| Water | slows to 0.7, small floats, big sinks | the same. Big jumps lower, 26 px, and higher under water |
| Acid, spikes | ends the try, begins again after 1 s | the same |
| Green potion, white potion | big, small | the same |

## Where the rules live

`logic/body.ts` moves the slime through the rows of a level. `logic/world.ts` has everything else that changes: cracked stone, crates, potions, sparks, the gate. Neither knows a clip. The scene calls `tick()` once a step and shows what it tells. So each tile is tested in milliseconds (`tests/body.test.ts`, `tests/world.test.ts`).

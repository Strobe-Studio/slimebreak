# Art style

Pixel art of the Flash days: 16 by 16, a dark outline, strong colors, and checkerboards where one shade turns into the next. A dungeon at night, but not a gloomy one. The slime is the only pink thing, so it is always found at once.

- The screen is 480 by 272 and is shown larger. Every picture is drawn at its real size and shown with `crisp: true`, at whole pixels.
- **In front:** an outline of 1 px in #1a1423 around everything that can be touched, three shades of a color, light from the top left.
- **Behind:** dark, no outlines, never as bright as what is in front. Torches and the moon light the bricks in steps, with checkerboards.
- **What it means:** gold is good, blue-green water is slow, bright green acid and bare metal points hurt.
- The slime has one eye, and it looks where it goes. It squashes when it lands and stretches when it jumps.

## Colors

| For | Color |
|---|---|
| Outlines | #1a1423 |
| Slime, light, dark | #e0409a, #ff8fcb, #a3246f |
| Rock, light, dark | #5b6488, #7c88ae, #434a6b |
| Moss, light, dark | #4fb56f, #9be58a, #2f7d58 |
| Bricks behind, from dark to lit | #17152b, #201d3a, #2b284d, #3a3766 |
| Sparks, light, dark | #ffc93d, #fff4b8, #d9822b |
| Flames | #ff7a2e, #ffc93d, #fff4b8 |
| Metal, light, dark | #9aa3b8, #565d73 |
| Moonlight | #6fb7e8, #d8f3ff |

## Pictures

One PNG for each frame, in `library/`, numbered at the end. Strobe shows a whole PNG, not a part of a sheet.

| Thing | State |
|---|---|
| Slime: stand, run, up, down, land, melt | done, 15 |
| Rock: 16 edges and 2 more insides | done |
| Spark, gate, torch, the wall of the cell | done |
| Slime: climb, push. Big slime | done, 19 |
| Brick, cracked stone, plank, spring, chain, crate, ladder, spikes, water, acid, potions | done |
| A wall behind for each level, the hall, the night outside | done |
| Letters and numbers, 8 by 9. The knight. Dust and splashes | done |

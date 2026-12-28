# Slimebreak

You are the weakest monster in the dungeon: the slime that every hero squashes for one point of experience. Tonight you are getting out.

![The slime hops over crumbling stone, rides chains, sinks through a flooded crypt, pushes a crate and crosses a vault of acid](docs/media/slimebreak.webp)

A small pixel platformer, made with [Strobe](https://github.com/Strobe-Studio/strobe) as an example of a whole game.

Six levels, a title and an end, with sounds and music made by a small script. Your progress lasts until you close the game, because Strobe cannot save it yet: see [the plan](docs/plan.md).

## Play it

Strobe cannot make a file to give to others yet, so the game is played inside it. Follow [Strobe's own guide](https://github.com/Strobe-Studio/strobe#run-it) once, then:

```sh
bin/dev path/to/slimebreak     # in Strobe's folder
```

Open `scenes/title.scene.yaml` and press Ctrl+Enter. Take every spark and the gate opens.

| Key | Does |
|---|---|
| Left, right, or A, D | Run |
| Up, W or space | Jump. A short press is a small jump. Held on a spring, it throws higher |
| Up and down, or W, S | Climb a ladder |
| R | Begin the level again |
| Escape | Back to the list of levels |

## Change it

It is a plain folder. A level is a text file of 17 rows of 30 signs in `levels/`: move a `#` and the ground is somewhere else. [The signs](docs/levels.md) are a short list. The pictures in `library/` are ordinary PNG files.

| | |
|---|---|
| `docs/` | What the game is, how everything moves in numbers, the art style, the plan |
| `levels/` | The levels |
| `logic/` | How the slime moves, what each tile does |
| `scenes/level.ts` | Builds a level from its text and shows it |
| `audio/make.mjs` | Makes the sounds and both songs: change a number or a note and run it. [More](docs/sound.md) |
| `tests/` | `strobe test` tries the jumps, checks the levels, and plays each one to the end |

## Thanks

The idea of a small blob among tiles that each do one thing, and the look of 16 pixel tiles with dark outlines, come from [Some platform test](https://oosmoxiecode.com/archive/examples/platform_test/index.html), a Flash 5 experiment by OutsideOfSociety from 2004. The drawings, levels and code here are our own.

## Licence

[Apache-2.0](LICENSE)

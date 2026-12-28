# Slimebreak

You are the weakest monster in the dungeon: the slime that every hero squashes for one point of experience. Tonight you are getting out.

![The first level, played: the slime hops up through its cell, picks up ten sparks and leaves by the gate](docs/media/level-1.webp)

A small pixel platformer, made with [Strobe](https://github.com/Strobe-Studio/strobe) as an example of a whole game.

**An early version.** The first level can be played. Five more are drafts, and there is no sound yet: see [the plan](docs/plan.md).

## Play it

Strobe cannot make a file to give to others yet, so the game is played inside it. Follow [Strobe's own guide](https://github.com/Strobe-Studio/strobe#run-it) once, then:

```sh
bin/dev path/to/slimebreak     # in Strobe's folder
```

Open `scenes/level.scene.yaml` and press Ctrl+Enter. Take every spark and the gate opens.

| Key | Does |
|---|---|
| Left, right, or A, D | Run |
| Up, W or space | Jump. A short press is a small jump |
| R | Begin the level again |

## Change it

It is a plain folder. A level is a text file of 17 rows of 30 signs in `levels/`: move a `#` and the ground is somewhere else. [The signs](docs/levels.md) are a short list. The pictures in `library/` are ordinary PNG files.

| | |
|---|---|
| `docs/` | What the game is, how everything moves in numbers, the art style, the plan |
| `levels/` | The levels |
| `logic/body.ts` | How the slime moves |
| `scenes/level.ts` | Builds a level from its text and runs it |
| `tests/` | `strobe test` tries the jumps, checks the levels, and plays the first one to the end |

## Thanks

The idea of a small blob among tiles that each do one thing, and the look of 16 pixel tiles with dark outlines, come from [Some platform test](https://oosmoxiecode.com/archive/examples/platform_test/index.html), a Flash 5 experiment by OutsideOfSociety from 2004. The drawings, levels and code here are our own.

## Licence

[Apache-2.0](LICENSE)

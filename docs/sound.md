# Sound

Small and wet, like an old game machine in a cave. Everything is generated, nothing recorded.

## Sounds

| File in `audio/` | When | Like |
|---|---|---|
| `jump` | leaves the ground | a short slide up |
| `land` | from more than about 2 tiles | a soft plop |
| `spring` | thrown up | a boing, two notes |
| `crumble` | begins to crumble | dry noise, falling |
| `push` | a crate moves one tile | a low rub |
| `splash` | into or out of water | noise with a bubble |
| `grow`, `shrink` | a potion | three notes up, three down |
| `spark` | collected | two bright notes, a half step higher for each one |
| `grow`, at half speed | the last spark: the gate opens | the same three notes, low and slow |
| `melt` | the try is over | a slide down into bubbles |
| `gate` | level finished, and at the end | four notes, the start of the tune |
| `choose` | up and down in the list of levels | a tick |

`tell()` in `scenes/level.ts` plays them, beside what it shows.

## Songs

A thin square wave for the tune, a triangle for the bass, and noise for the drums. 16 bars, in a loop.

| Song in `music/` | Where | Mood |
|---|---|---|
| `sneak` | title, list, levels 1 to 3, the end | 100 beats, D minor, on tiptoe past the guards |
| `break` | levels 4 to 6 | 124 beats, the same tune in a hurry |

`logic/music.ts` starts them. A new try does not begin the song again.

## Changing them

`audio/make.mjs` makes all of them, with the numbers of each sound and the notes of the tune at its top:

```sh
node audio/make.mjs jump      # one, or all without a name. Songs need ffmpeg
```

A recording with the same name works too: put `jump.wav` in its place.

**Later:** when Strobe has its own songs (plan 341) and layered sounds (302), these become `music/*.song.yaml` and `audio/*.sound.yaml`, and the script goes. An example should show Strobe's own way.

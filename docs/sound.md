# Sound

Small and wet, like an old game machine in a cave. Everything is generated, nothing recorded.

**Strobe cannot play a sound from a game yet.** The Play tab leaves them out until plan 536, which was moved forward. The files can be made and listened to before that, and frames can already name them (`calls: - {at: 1, sound: squish}`).

## Sounds

| File in `audio/` | When | Like |
|---|---|---|
| `jump` | leaves the ground | a short slide up |
| `land` | from more than 2 tiles | a soft plop |
| `spring` | thrown up | a boing, two notes |
| `crumble` | begins to crumble | dry noise, falling |
| `push` | a crate moves one tile | a low rub |
| `splash` | into or out of water | noise with a bubble |
| `grow`, `shrink` | a potion | three notes up, three down |
| `spark` | collected | two bright notes; higher for each one in a row |
| `melt` | the try is over | a slide down into bubbles |
| `gate` | level finished | four notes, the start of the theme |

## Songs

Square and triangle waves with noise for drums, at most four at once.

| Song | Where | Mood |
|---|---|---|
| `sneak` | title and levels 1 to 3 | 100 beats, D minor, on tiptoe past the guards |
| `break` | levels 4 to 6 | 124 beats, the same tune in a hurry |

## How they are made

1. **Now:** WAV files from a small generator, with the settings of each sound written beside it so that it can be made again.
2. **When Strobe has them:** songs become `music/*.song.yaml` (plan 341) and sounds become layered sounds (302), and the WAVs go. An example should show Strobe's own way.

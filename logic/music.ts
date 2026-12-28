import { sounds } from "strobe";

let name = "", now: ReturnType<typeof sounds.music> | undefined;

/** Plays this song. One that plays already goes on, so a new try does not begin it again. */
export function music(song: "sneak" | "break") {
  if (song === name && now?.playing) return;
  name = song;
  now = sounds.music(song, { fade: 0.6, volume: song === "break" ? 0.35 : 0.5 });
}

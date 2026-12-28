// Makes every sound and song of the game out of simple waves. Change a number, then in the project's folder:
//   node audio/make.mjs            all of them (songs need ffmpeg, which packs them as FLAC)
//   node audio/make.mjs jump gate  only these
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

const RATE = 22050;

/**
 * A sound is a list of layers, each a simple wave:
 * wave, from and to (in Hz, sliding), time, at (when it begins), loud, and wobble [how often a second, how far].
 * Noise takes from and to as how bright it is.
 */
const SOUNDS = {
  jump: [{ wave: "square", from: 190, to: 520, time: 0.13, loud: 0.48 }],
  land: [{ wave: "sine", from: 190, to: 60, time: 0.1, loud: 0.6 }, { wave: "noise", from: 1200, to: 300, time: 0.05, loud: 0.2 }],
  spring: [{ wave: "square", from: 160, to: 420, time: 0.1, loud: 0.48 }, { wave: "square", from: 330, to: 760, time: 0.26, at: 0.08, loud: 0.48, wobble: [22, 0.12] }],
  crumble: [{ wave: "noise", from: 3200, to: 300, time: 0.38, loud: 0.45, wobble: [31, 0.6] }],
  push: [{ wave: "noise", from: 420, to: 260, time: 0.16, loud: 0.8 }, { wave: "triangle", from: 85, to: 70, time: 0.15, loud: 0.4 }],
  splash: [{ wave: "noise", from: 2600, to: 500, time: 0.3, loud: 0.4 }, { wave: "sine", from: 260, to: 720, time: 0.09, at: 0.12, loud: 0.3 }],
  grow: [262, 330, 440].map((hz, i) => ({ wave: "square", from: hz, to: hz * 1.04, time: 0.11, at: i * 0.08, loud: 0.45 })),
  shrink: [440, 330, 262].map((hz, i) => ({ wave: "square", from: hz, to: hz * 0.96, time: 0.11, at: i * 0.08, loud: 0.45 })),
  spark: [{ wave: "triangle", from: 988, to: 988, time: 0.07, loud: 0.45 }, { wave: "triangle", from: 1319, to: 1319, time: 0.24, at: 0.06, loud: 0.45 }],
  melt: [{ wave: "square", from: 420, to: 70, time: 0.42, loud: 0.48, wobble: [14, 0.08] }, ...[0.4, 0.5, 0.58].map((at, i) => ({ wave: "sine", from: 200 + i * 50, to: 480 + i * 70, time: 0.07, at, loud: 0.3 }))],
  gate: [294, 349, 440, 587].map((hz, i) => ({ wave: "square", from: hz, to: hz, time: i === 3 ? 0.5 : 0.14, at: i * 0.12, loud: 0.45 })),
  choose: [{ wave: "square", from: 440, to: 460, time: 0.05, loud: 0.35 }],
};

// One word for each eighth note, a line for each bar: "-" holds the note, "." is a rest.
const TUNE = [
  "d4 . f4 . a4 . g#4 a4", "f4 . d4 . . a3 c4 .", "g4 . a#4 . d5 - c5 a#4", "a4 . c#4 . e4 . . .",
  "d4 . f4 . a4 . g#4 a4", "f5 - e5 d5 . a#4 . .", "g4 a#4 . g4 e4 . g4 .", "a4 - - . a3 . c#4 .",
  "c5 - - a4 f4 - a4 -", "g4 - - e4 c4 - e4 -", "a#4 - - g4 d4 - g4 -", "a4 - - - . . a4 g#4",
  "f4 . a#4 . d5 . a#4 .", "c5 . a4 . f4 . a4 .", "g4 . a#4 . a4 . g4 .", "a4 . e4 . c#4 . a3 .",
];
/** The chord of each bar: its lowest note, and the steps of the two above it. */
const MINOR = [3, 7], MAJOR = [4, 7];
const CHORDS = [
  ["d2", MINOR], ["d2", MINOR], ["g2", MINOR], ["a2", MAJOR], ["d2", MINOR], ["a#1", MAJOR], ["g2", MINOR], ["a2", MAJOR],
  ["f2", MAJOR], ["c2", MAJOR], ["g2", MINOR], ["d2", MINOR], ["a#1", MAJOR], ["f2", MAJOR], ["g2", MINOR], ["a2", MAJOR],
];
/** Bass and chords: which step of the chord on each eighth, "." for none. Drums: k is low, s is the snare, h is short and high. */
const SONGS = {
  // On tiptoe past the guards.
  sneak: { beats: 100, short: 0.55, bass: "0 . . 2 . . 0 .", chords: ". . 1 . . . 2 .", drums: "k . h . s . h h" },
  // The same tune in a hurry.
  break: { beats: 124, short: 0.8, bass: "0 0 3 0 0 3 0 2", chords: "0 1 2 1 0 1 2 1", drums: "k h s h k k s h" },
};

const NAMES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const hz = (note) => 440 * 2 ** ((NAMES.indexOf(note.slice(0, -1)) + Number(note.at(-1)) * 12 - 57) / 12);

const WAVES = {
  square: (p) => (p % 1 < 0.25 ? 0.75 : -0.25),
  triangle: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
  sine: (p) => Math.sin(p * 2 * Math.PI),
};
/** Chance that is the same every time, so a sound that was not changed gives the same file. */
let seed = 1;
const chance = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;

/** Adds one wave to the samples. What goes over the end comes in again at the start, so that a song has no seam. */
function add(out, { wave, from, to = from, time, at = 0, loud, wobble: [often, far] = [0, 0], hold = false }) {
  const first = Math.round(at * RATE), many = Math.round(time * RATE);
  let phase = 0, low = 0;
  for (let i = 0; i < many; i++) {
    const part = i / many, t = i / RATE;
    const now = from * (to / from) ** part * (1 + far * Math.sin(t * often * 2 * Math.PI));
    phase += now / RATE;
    if (wave === "noise") low += (chance() - low) * Math.min(1, (now * 2 * Math.PI) / RATE);
    const value = wave === "noise" ? low * 1.6 : WAVES[wave](phase);
    const shape = Math.min(1, i / 60, (many - i) / 120) * (hold ? 1 - 0.5 * part : (1 - part) ** 1.3);
    out[(first + i) % out.length] += value * loud * shape;
  }
}

function sound(layers) {
  const out = new Float64Array(Math.round((Math.max(...layers.map((l) => (l.at ?? 0) + l.time)) + 0.02) * RATE));
  layers.forEach((l) => add(out, l));
  return out;
}

function song({ beats, short, bass, chords, drums }) {
  const eighth = 30 / beats, out = new Float64Array(Math.round(TUNE.length * 8 * eighth * RATE));
  const [low, mid, hit] = [bass, chords, drums].map((s) => s.split(" "));
  TUNE.forEach((bar, b) => {
    const notes = bar.split(" "), [root, steps] = CHORDS[b], step = [0, ...steps, 12];
    for (let i = 0; i < 8; i++) {
      const at = (b * 8 + i) * eighth;
      if (notes[i] !== "." && notes[i] !== "-") {
        let long = 1;
        while (notes[i + long] === "-") long++;
        add(out, { wave: "square", from: hz(notes[i]), time: (long - 1 + short) * eighth, at, loud: 0.2, hold: true, wobble: long > 1 ? [5.5, 0.006] : [0, 0] });
      }
      if (low[i] !== ".") add(out, { wave: "triangle", from: hz(root) * 2 ** (step[low[i]] / 12), time: eighth * 0.85, at, loud: 0.34, hold: true });
      if (mid[i] !== ".") add(out, { wave: "square", from: hz(root) * 2 ** (step[mid[i]] / 12 + 2), time: eighth * 0.5, at, loud: 0.06 });
      if (hit[i] === "k") add(out, { wave: "sine", from: 130, to: 45, time: 0.11, at, loud: 0.45 });
      if (hit[i] === "s") add(out, { wave: "noise", from: 2600, to: 1400, time: 0.1, at, loud: 0.2 });
      if (hit[i] === "h") add(out, { wave: "noise", from: 9000, time: 0.03, at, loud: 0.09 });
    }
  });
  return out;
}

function wav(path, samples) {
  const most = samples.reduce((m, s) => Math.max(m, Math.abs(s)), 0);
  if (most > 1) throw new Error(`${path} is too loud: ${most.toFixed(2)}, and 1 is the most.`);
  const file = Buffer.alloc(44 + samples.length * 2);
  file.write("RIFF", 0); file.writeUInt32LE(file.length - 8, 4); file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16); file.writeUInt16LE(1, 20); file.writeUInt16LE(1, 22);
  file.writeUInt32LE(RATE, 24); file.writeUInt32LE(RATE * 2, 28); file.writeUInt16LE(2, 32); file.writeUInt16LE(16, 34);
  file.write("data", 36); file.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => file.writeInt16LE(Math.round(s * 32767), 44 + i * 2));
  writeFileSync(path, file);
  console.log(path, (samples.length / RATE).toFixed(2) + " s", "loudest " + most.toFixed(2));
}

const here = (path) => new URL(path, import.meta.url).pathname;
const only = process.argv.slice(2), wanted = (name) => !only.length || only.includes(name);
for (const [name, layers] of Object.entries(SOUNDS)) if (wanted(name)) { seed = 1; wav(here(name + ".wav"), sound(layers)); }
mkdirSync(here("../music"), { recursive: true });
for (const [name, how] of Object.entries(SONGS)) if (wanted(name)) {
  seed = 1;
  const plain = here(`../music/${name}.wav`);
  wav(plain, song(how));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", plain, here(`../music/${name}.flac`)]);
  rmSync(plain);
}

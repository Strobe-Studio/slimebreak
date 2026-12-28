// Words from letters as small pictures. The order is that of the frames in library/Letter.clip.yaml.
import type { Clip } from "strobe";

const ORDER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?'-:/";
/** How far one letter is from the next. */
export const STEP = 7;

type Page = { add(clip: "Letter", at: { x: number; y: number; pivot: [number, number] }): Clip };

/** Writes a line and gives its letters back. With "middle" x is the middle of the line. */
export function write(page: Page, text: string, x: number, y: number, middle = false): Clip[] {
  if (middle) x = Math.round(x - (text.length * STEP) / 2);
  const all: Clip[] = [];
  [...text.toUpperCase()].forEach((sign, i) => {
    const frame = ORDER.indexOf(sign) + 1;
    if (!frame) return;
    const letter = page.add("Letter", { x: x + i * STEP, y, pivot: [0, 0] });
    letter.goto(frame);
    all.push(letter);
  });
  return all;
}

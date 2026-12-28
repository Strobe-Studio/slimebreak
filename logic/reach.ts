// A careful guess at where the slime can get to, in whole tiles. It jumps a little less far than the real one, so that a
// level that passes here has room to spare. It is no proof: only playing a level shows that it can be finished.
import { at, DEADLY, HIGH, SOLID } from "./level.ts";

const UP = 2, SPRING = 4, ACROSS = 3;

type Spot = { x: number; y: number; up: number; side: number; big: boolean };

/** The places that can be reached, as "x,y". */
export function reach(rows: readonly string[]): Set<string> {
  // A crate can be pushed along its row, so one can pass there and also stand on it.
  const steps = new Set<string>();
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c !== "B") return;
    for (const d of [-1, 1]) for (let i = x; i === x || (!SOLID.includes(at(rows, i, y)) && SOLID.includes(at(rows, i, y + 1))); i += d) steps.add(i + "," + y);
  }));
  const shut = (x: number, y: number) => SOLID.includes(at(rows, x, y)) && at(rows, x, y) !== "B";
  const holds = (x: number, y: number) => shut(x, y) || "_H".includes(at(rows, x, y)) || steps.has(x + "," + y);

  const seen = new Set<string>(), found = new Set<string>(), todo: Spot[] = [];
  const go = (x: number, y: number, up: number, side: number, big: boolean) => {
    const c = at(rows, x, y);
    if (y < 0 || y >= HIGH || shut(x, y) || DEADLY.includes(c)) return;
    if (c === "G") big = true;
    if (c === "J") big = false;
    const key = [x, y, up, side, big].join();
    if (seen.has(key)) return;
    seen.add(key);
    found.add(x + "," + y);
    todo.push({ x, y, up, side, big });
  };

  const y = rows.findIndex((r) => r.includes("@"));
  go(rows[y].indexOf("@"), y, 0, 0, false);
  while (todo.length) {
    const { x, y, up, side, big } = todo.pop()!;
    const here = at(rows, x, y), below = at(rows, x, y + 1), stands = holds(x, y + 1);
    if (here === "H") { go(x, y - 1, 0, 1, big); go(x, y + 1, 0, 0, big); }
    if (here === "~" && !big) {                       // the small one floats
      if (at(rows, x, y - 1) === "~") go(x, y - 1, 0, 0, big);
      else { go(x, y - 1, 0, 1, big); for (const d of [-1, 1]) go(x + d, y, 0, 0, big); }
      continue;
    }
    if (stands || here === "H") {
      for (const d of [-1, 1]) go(x + d, y, 0, 1, big);
      const high = below === "s" && !big ? SPRING : UP;
      go(x, y - 1, high - 1, ACROSS, big);
    }
    if (up > 0) go(x, y - 1, up - 1, side, big);
    if (side > 0) for (const d of [-1, 1]) go(x + d, y, up, side - 1, big);
    if (!stands || steps.has(x + "," + (y + 1)) || below === "H") go(x, y + 1, 0, side, big);
  }
  return found;
}

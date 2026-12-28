// A level as text: one sign for each tile, 30 across and 17 down. The signs are in docs/levels.md.

export const WIDE = 30, HIGH = 17, TILE = 16;

/** Nothing gets through these. */
export const SOLID = "#%os<>B";
/** Touching these ends the try. */
export const DEADLY = "^!";
/** Every sign that a level may have. */
export const SIGNS = "." + SOLID + DEADLY + "_~H@D*GJ";

/** The sign at a place. The sides are walls, above is air and below is nothing. */
export function at(rows: readonly string[], x: number, y: number): string {
  if (x < 0 || x >= WIDE) return "%";
  return rows[y]?.[x] ?? ".";
}

/** What is wrong with a level, in words. Empty when all is well. */
export function faults(rows: readonly string[]): string[] {
  const all: string[] = [], text = rows.join("");
  if (rows.length !== HIGH) all.push(`has ${rows.length} rows, not ${HIGH}`);
  rows.forEach((r, i) => { if (r.length !== WIDE) all.push(`row ${i + 1} is ${r.length} long, not ${WIDE}`); });
  for (const c of new Set(text)) if (!SIGNS.includes(c)) all.push(`has the unknown sign ${c}`);
  for (const [sign, what] of [["@", "start"], ["D", "door"]]) {
    const n = text.split(sign).length - 1;
    if (n !== 1) all.push(`has ${n} of the ${what} (${sign}), not 1`);
  }
  return all;
}

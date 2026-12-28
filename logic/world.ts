// One level while it is played: the slime and everything that changes. It knows no clip. The scene shows what tick() tells.
import { beside, body, lost, meets, middle, step, under, wet, type Body, type Wish } from "./body.ts";
import { at, SOLID, TILE } from "./level.ts";

/** How long cracked stone holds, how long a crate has to be pushed, and how long it falls by one tile. */
export const CRACK = 0.4, PUSH = 0.3, DROP = 0.07;

export type Place = { x: number; y: number };
export type News =
  | { what: "jump" | "splash" | "grow" | "shrink" | "open" | "out" | "lost" }
  | { what: "land"; fast: number }
  | { what: "spark"; n: number }
  | { what: "spring" | "crack" | "gone" } & Place
  | { what: "crate"; n: number; falls: boolean } & Place;
export type World = {
  /** What the slime meets. Sparks and the start are not in it. */
  rows: string[]; me: Body;
  sparks: (Place & { found: boolean })[]; found: number;
  cracks: (Place & { left: number })[];
  crates: (Place & { on: string; wait: number })[];
  /** How long it has been pushing. */
  push: number; wet: boolean; over: boolean;
};

export function begin(rows: readonly string[]): World {
  // A spark under water is in the water.
  const wet = (r: string) => r.replace(/[~*]*~[~*]*/g, (all) => "~".repeat(all.length));
  const world: World = { rows: rows.map((r) => wet(r).replace(/[@*]/g, ".")), me: body(0, 0), sparks: [], found: 0, cracks: [], crates: [], push: 0, wet: false, over: false };
  rows.forEach((row, y) => [...row].forEach((sign, x) => {
    if (sign === "@") world.me = body(x * TILE, y * TILE);
    if (sign === "*") world.sparks.push({ x, y, found: false });
    if (sign === "B") world.crates.push({ x, y, on: ".", wait: 0 });
  }));
  return world;
}

function put(w: World, x: number, y: number, sign: string) {
  w.rows[y] = w.rows[y].slice(0, x) + sign + w.rows[y].slice(x + 1);
}

/** A crate goes over air, and into what it then covers. */
const FREE = ".~!^";
function move(w: World, n: number, x: number, y: number) {
  const crate = w.crates[n];
  put(w, crate.x, crate.y, crate.on);
  crate.on = at(w.rows, x, y);
  crate.x = x;
  crate.y = y;
  put(w, x, y, "B");
}

function crates(w: World, wish: Wish, dt: number, news: News[]) {
  const way = Number(wish.right) - Number(wish.left), side = beside(w.me, way);
  const n = way && w.me.ground ? w.crates.findIndex((c) => c.x === side.x && c.y === side.y) : -1;
  w.push = n < 0 ? 0 : w.push + dt;
  if (w.push >= PUSH) {
    w.push = 0;
    const { x, y } = w.crates[n];
    if (x + way > 0 && x + way < 29 && FREE.includes(at(w.rows, x + way, y))) { move(w, n, x + way, y); news.push({ what: "crate", n, x: x + way, y, falls: false }); }
  }
  w.crates.forEach((c, i) => {
    const below = at(w.rows, c.x, c.y + 1);
    if (c.y > 15 || !FREE.includes(below) || meets(w.rows.map((r, y) => (y === c.y + 1 ? r.slice(0, c.x) + "?" + r.slice(c.x + 1) : r)), w.me.x, w.me.y, "?")) { c.wait = DROP; return; }
    c.wait -= dt;
    if (c.wait > 0) return;
    c.wait = DROP;
    move(w, i, c.x, c.y + 1);
    news.push({ what: "crate", n: i, x: c.x, y: c.y, falls: true });
  });
}

/** One step of the whole level. Says what happened. After "out" and "lost" nothing more does. */
export function tick(w: World, wish: Wish, dt: number): News[] {
  const news: News[] = [], me = w.me;
  if (w.over) return news;
  const did = step(me, w.rows, wish, dt);
  if (did.jumped) news.push({ what: "jump" });
  if (did.landed) news.push({ what: "land", fast: did.landed });
  if (did.sprung) news.push({ what: "spring", x: middle(me).x, y: Math.floor((me.y + TILE + 1) / TILE) });
  const swims = wet(me, w.rows);
  if (swims !== w.wet) { w.wet = swims; if (Math.abs(me.vy) > 60) news.push({ what: "splash" }); }

  if (me.ground) for (const x of under(me)) {
    const y = Math.floor((me.y + TILE + 1) / TILE);
    if (at(w.rows, x, y) !== "o" || w.cracks.some((c) => c.x === x && c.y === y)) continue;
    w.cracks.push({ x, y, left: CRACK });
    news.push({ what: "crack", x, y });
  }
  w.cracks = w.cracks.filter((c) => {
    c.left -= dt;
    if (c.left > 0) return true;
    // In acid or water, that flows in.
    const beside = at(w.rows, c.x - 1, c.y);
    put(w, c.x, c.y, "!~".includes(beside) ? beside : ".");
    news.push({ what: "gone", x: c.x, y: c.y });
    return false;
  });
  crates(w, wish, dt, news);

  if (!me.big && meets(w.rows, me.x, me.y, "G")) { me.big = true; news.push({ what: "grow" }); }
  else if (me.big && meets(w.rows, me.x, me.y, "J")) { me.big = false; news.push({ what: "shrink" }); }

  w.sparks.forEach((s, n) => {
    if (s.found || Math.abs(me.x - s.x * TILE) > 11 || Math.abs(me.y - s.y * TILE) > 13) return;
    s.found = true;
    w.found++;
    news.push({ what: "spark", n });
    // The gate opens with the last one, and until then nobody gets out.
    if (w.found === w.sparks.length) news.push({ what: "open" });
  });
  if (lost(me, w.rows)) { w.over = true; news.push({ what: "lost" }); }
  else if (w.found === w.sparks.length && meets(w.rows, me.x, me.y, "D")) { w.over = true; news.push({ what: "out" }); }
  return news;
}

/** Whether it is stuck against something it can push. */
export const pushes = (w: World) => w.push > 0.05;
export const solid = (sign: string) => SOLID.includes(sign);

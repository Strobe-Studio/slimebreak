// How the slime moves through the rows of a level. It knows no clip, so a jump can be tested without a picture.
// All numbers are pixels and seconds. x and y are the top left corner of the slime's tile.
import { at, DEADLY, HIGH, SOLID, TILE } from "./level.ts";

export const RUN = 85, FLY = 92, GRIP = 900, DRIFT = 900;
export const JUMP = 288, FALL = 1150, FASTEST = 230;
/** Big is heavy. */
export const BIG_JUMP = 245;
/** What a spring does by itself, and with jump held. */
export const BOUNCE = 288, SPRING = 429, BIG_BOUNCE = 200, BIG_SPRING = 288;
export const CHAIN = 51, CLIMB = 60;
/** In water: how much slower, how deep small floats, how big sinks and jumps there. */
const WET = 0.7, FLOAT = 9, SINK = 400, SINKING = 70, WET_JUMP = 215;
/** How long a jump still counts after an edge, and before landing. */
const KIND = 0.1;
/** The body within its tile: smaller than the drawing, so that it does not catch on edges. */
const LEFT = 3, RIGHT = 13, TOP = 5, FOOT = 16, HAIR = 0.001, MIDDLE = 8, HEART = 11;
/** How deep one has to be in spikes or acid before it hurts. */
const MERCY = 5;

export type Body = { x: number; y: number; vx: number; vy: number; ground: boolean; rising: boolean; late: number; early: number; big: boolean; climbs: boolean };
export type Wish = { left: boolean; right: boolean; jump: boolean; hit: boolean; up?: boolean; down?: boolean };
export type Step = { jumped: boolean; landed: number; sprung: boolean };

export function body(x: number, y: number): Body {
  return { x, y, vx: 0, vy: 0, ground: false, rising: false, late: 0, early: 0, big: false, climbs: false };
}

const tile = (n: number) => Math.floor(n / TILE);

/** Whether a sign of this kind is somewhere under the body. */
export function meets(rows: readonly string[], x: number, y: number, signs: string): boolean {
  for (let ty = tile(y + TOP); ty <= tile(y + FOOT - HAIR); ty++)
    for (let tx = tile(x + LEFT); tx <= tile(x + RIGHT - HAIR); tx++)
      if (signs.includes(at(rows, tx, ty))) return true;
  return false;
}

/** The columns that the feet are over. */
export function under(b: Body): number[] {
  const from = tile(b.x + LEFT), to = tile(b.x + RIGHT - HAIR);
  return from === to ? [from] : [from, to];
}
/** The column and row beside the body, where a push goes. */
export const beside = (b: Body, way: number) => ({ x: tile(way > 0 ? b.x + RIGHT + 1 : b.x + LEFT - 1), y: tile(b.y + HEART) });
export const middle = (b: Body) => ({ x: tile(b.x + MIDDLE), y: tile(b.y + HEART) });
export const wet = (b: Body, rows: readonly string[]) => at(rows, tile(b.x + MIDDLE), tile(b.y + FOOT - 1)) === "~";

/** Planks and the upper end of a ladder hold only what comes from above. */
const holds = (rows: readonly string[], x: number, y: number) => at(rows, x, y) === "_" || (at(rows, x, y) === "H" && at(rows, x, y - 1) !== "H");

function sideways(b: Body, rows: readonly string[], dt: number) {
  const x = b.x + b.vx * dt;
  if (!meets(rows, x, b.y, SOLID)) { b.x = x; return; }
  b.x = b.vx > 0 ? tile(x + RIGHT - HAIR) * TILE - RIGHT : (tile(x + LEFT) + 1) * TILE - LEFT;
  b.vx = 0;
}

/** On a ladder there is no falling. Says whether the slime is on one. */
function climb(b: Body, rows: readonly string[], wish: Wish, way: number, dt: number): boolean {
  const column = tile(b.x + MIDDLE);
  const inside = at(rows, column, tile(b.y + FOOT - 1)) === "H", above = at(rows, column, tile(b.y + FOOT + 1)) === "H";
  if (!b.climbs && !(wish.up && inside) && !(wish.down && above)) return false;
  if (!inside && !(wish.down && above)) return (b.climbs = false);
  if (b.climbs && wish.hit && !wish.up) { b.climbs = false; b.late = KIND; b.early = KIND; return false; }
  b.climbs = true;
  b.ground = b.rising = false;
  b.late = b.early = 0;
  b.vy = (Number(!!wish.down) - Number(!!wish.up)) * CLIMB;
  b.vx = way * CLIMB * 0.7;
  if (!way) b.x += Math.max(-1, Math.min(1, column * TILE - b.x));
  sideways(b, rows, dt);
  const y = b.y + b.vy * dt;
  if (b.vy > 0 && meets(rows, b.x, y, SOLID)) { b.y = tile(y + FOOT - HAIR) * TILE - FOOT; b.climbs = false; b.ground = true; b.vy = 0; }
  else if (b.vy < 0 && meets(rows, b.x, y, SOLID)) b.vy = 0;
  else b.y = y;
  // Over the upper end it stands.
  const foot = tile(b.y + FOOT - 1);
  if (b.vy < 0 && at(rows, column, foot) !== "H" && at(rows, column, foot + 1) === "H") { b.y = (foot + 1) * TILE - FOOT; b.climbs = false; b.ground = true; b.vy = 0; }
  return true;
}

/** One step. Says whether the slime jumped or a spring threw it, and how fast it was when it landed. */
export function step(b: Body, rows: readonly string[], wish: Wish, dt: number): Step {
  const way = Number(wish.right) - Number(wish.left);
  if (climb(b, rows, wish, way, dt)) return { jumped: false, landed: 0, sprung: false };

  const column = tile(b.x + MIDDLE), swims = wet(b, rows), below = at(rows, column, tile(b.y + FOOT + 1));
  const carry = !b.ground ? 0 : below === ">" ? CHAIN : below === "<" ? -CHAIN : 0;
  const goal = way * (b.ground ? RUN : FLY) * (swims ? WET : 1) + carry, change = (b.ground ? GRIP : DRIFT) * dt;
  b.vx += Math.max(-change, Math.min(change, goal - b.vx));

  let deep = 0;
  if (swims) { let top = tile(b.y + FOOT - 1); while (at(rows, column, top - 1) === "~") top--; deep = b.y + FOOT - top * TILE; }
  const floats = swims && !b.big;
  b.late = b.ground || (floats && deep < FLOAT + 5) ? KIND : b.late - dt;
  b.early = wish.hit ? KIND : b.early - dt;
  const jumped = b.early > 0 && b.late > 0;
  const jump = b.big ? (swims ? WET_JUMP : BIG_JUMP) : JUMP;
  if (jumped) { b.vy = -jump; b.late = b.early = 0; b.ground = false; b.rising = true; }
  // Letting go early makes a small jump.
  if (b.rising && !wish.jump && b.vy < -jump / 2) b.vy = -jump / 2;
  if (b.vy >= 0) b.rising = false;

  sideways(b, rows, dt);

  const before = b.vy;
  if (floats && !b.rising) b.vy = Math.max(-FASTEST, Math.min(FASTEST, (b.vy + Math.max(-700, FALL * (1 - deep / FLOAT)) * dt) * Math.exp(-7 * dt)));
  else if (swims && b.big) b.vy = Math.min(Math.max(SINKING, b.vy - 900 * dt), b.vy + SINK * dt);
  else b.vy = Math.min(FASTEST, b.vy + FALL * dt);
  const y = b.y + ((before + b.vy) / 2) * dt, was = b.ground, foot = b.y + FOOT;
  let landed = 0, sprung = false;
  b.ground = false;
  const stand = (at: number) => { b.y = at; b.ground = true; if (!was) landed = b.vy; b.vy = 0; };
  if (meets(rows, b.x, y, SOLID)) {
    if (b.vy >= 0) stand(tile(y + FOOT - HAIR) * TILE - FOOT);
    else { b.y = (tile(y + TOP) + 1) * TILE - TOP; b.vy = 0; }
  } else {
    const edge = tile(y + FOOT - HAIR);
    if (b.vy >= 0 && !wish.down && foot <= edge * TILE + HAIR && under(b).some((x) => holds(rows, x, edge))) stand(edge * TILE - FOOT);
    else b.y = y;
  }
  if (b.ground && at(rows, tile(b.x + MIDDLE), tile(b.y + FOOT + 1)) === "s") {
    b.vy = -(wish.jump ? (b.big ? BIG_SPRING : SPRING) : b.big ? BIG_BOUNCE : BOUNCE);
    b.ground = b.rising = false;
    b.late = b.early = 0;
    sprung = true;
  }
  return { jumped, landed, sprung };
}

/** Whether the try is over: something deadly, or out of the level. */
export function lost(b: Body, rows: readonly string[]): boolean {
  return b.y > HIGH * TILE || meets(rows, b.x, b.y - MERCY, DEADLY);
}

// How the slime moves through the rows of a level. It knows no clip, so a jump can be tested without a picture.
// All numbers are pixels and seconds. x and y are the top left corner of the slime's tile.
import { at, DEADLY, HIGH, SOLID, TILE } from "./level.ts";

export const RUN = 85, FLY = 92, GRIP = 900, DRIFT = 900;
export const JUMP = 288, FALL = 1150, FASTEST = 230;
/** How long a jump still counts after an edge, and before landing. */
const KIND = 0.1;
/** The body within its tile: smaller than the drawing, so that it does not catch on edges. */
const LEFT = 3, RIGHT = 13, TOP = 5, FOOT = 16, HAIR = 0.001;

export type Body = { x: number; y: number; vx: number; vy: number; ground: boolean; rising: boolean; late: number; early: number };
export type Wish = { left: boolean; right: boolean; jump: boolean; hit: boolean };

export function body(x: number, y: number): Body {
  return { x, y, vx: 0, vy: 0, ground: false, rising: false, late: 0, early: 0 };
}

/** Whether a sign of this kind is somewhere under the body. */
export function meets(rows: readonly string[], x: number, y: number, signs: string): boolean {
  for (let ty = Math.floor((y + TOP) / TILE); ty <= Math.floor((y + FOOT - HAIR) / TILE); ty++)
    for (let tx = Math.floor((x + LEFT) / TILE); tx <= Math.floor((x + RIGHT - HAIR) / TILE); tx++)
      if (signs.includes(at(rows, tx, ty))) return true;
  return false;
}

/** One step. Says whether the slime jumped, and how fast it was when it landed. */
export function step(b: Body, rows: readonly string[], wish: Wish, dt: number): { jumped: boolean; landed: number } {
  const way = Number(wish.right) - Number(wish.left);
  const goal = way * (b.ground ? RUN : FLY), change = (b.ground ? GRIP : DRIFT) * dt;
  b.vx += Math.max(-change, Math.min(change, goal - b.vx));

  b.late = b.ground ? KIND : b.late - dt;
  b.early = wish.hit ? KIND : b.early - dt;
  const jumped = b.early > 0 && b.late > 0;
  if (jumped) { b.vy = -JUMP; b.late = b.early = 0; b.ground = false; b.rising = true; }
  // Letting go early makes a small jump.
  if (b.rising && !wish.jump && b.vy < -JUMP / 2) b.vy = -JUMP / 2;
  if (b.vy >= 0) b.rising = false;

  const x = b.x + b.vx * dt;
  if (!meets(rows, x, b.y, SOLID)) b.x = x;
  else {
    b.x = b.vx > 0 ? Math.floor((x + RIGHT - HAIR) / TILE) * TILE - RIGHT : (Math.floor((x + LEFT) / TILE) + 1) * TILE - LEFT;
    b.vx = 0;
  }

  const before = b.vy;
  b.vy = Math.min(FASTEST, b.vy + FALL * dt);
  const y = b.y + ((before + b.vy) / 2) * dt, was = b.ground;
  let landed = 0;
  b.ground = false;
  if (!meets(rows, b.x, y, SOLID)) b.y = y;
  else {
    if (b.vy >= 0) {
      b.y = Math.floor((y + FOOT - HAIR) / TILE) * TILE - FOOT;
      b.ground = true;
      if (!was) landed = b.vy;
    } else b.y = (Math.floor((y + TOP) / TILE) + 1) * TILE - TOP;
    b.vy = 0;
  }
  return { jumped, landed };
}

/** Whether the try is over: something deadly, or out of the level. */
export function lost(b: Body, rows: readonly string[]): boolean {
  return b.y > HIGH * TILE || meets(rows, b.x, b.y, DEADLY);
}

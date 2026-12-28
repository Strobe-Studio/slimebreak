import { test } from "node:test";
import assert from "node:assert/strict";
import { body, lost, meets, step, type Body } from "../logic/body.ts";
import { HIGH, SOLID, WIDE } from "../logic/level.ts";

const dt = 1 / 60, still = { left: false, right: false, jump: false, hit: false };
/** An empty level with these signs in it: from column, to column, row. */
function room(...parts: [string, number, number, number][]) {
  const grid = Array.from({ length: HIGH }, () => Array(WIDE).fill("."));
  for (const [sign, from, to, row] of parts) for (let x = from; x <= to; x++) grid[row][x] = sign;
  return grid.map((r) => r.join(""));
}
function rest(b: Body, rows: string[]) { for (let i = 0; i < 5; i++) step(b, rows, still, dt); }
/** Holds jump and right until it lands. */
function leap(b: Body, rows: string[]) {
  let top = b.y;
  for (let i = 0; i < 200; i++) {
    step(b, rows, { ...still, right: true, jump: true, hit: i === 0 }, dt);
    top = Math.min(top, b.y);
    if (b.ground) break;
  }
  return top;
}

test("a jump clears two tiles, and not three", () => {
  const rows = room(["#", 0, 29, 15]), b = body(32, 224);
  rest(b, rows);
  const high = 224 - leap(b, rows);
  assert.ok(high > 34 && high < 40, String(high));
});

test("a short press makes a small jump", () => {
  const rows = room(["#", 0, 29, 15]), b = body(32, 224);
  rest(b, rows);
  let top = b.y;
  for (let i = 0; i < 60; i++) { step(b, rows, { ...still, jump: i < 2, hit: i === 0 }, dt); top = Math.min(top, b.y); }
  assert.ok(224 - top > 6 && 224 - top < 18, String(224 - top));
});

test("it jumps over a gap of two onto a ledge two higher", () => {
  const rows = room(["#", 0, 5, 15], ["#", 8, 12, 13]), b = body(3 * 16, 224);
  rest(b, rows);
  while (b.x < 87) step(b, rows, { ...still, right: true }, dt);
  leap(b, rows);
  assert.equal(b.y, 12 * 16);
  assert.ok(b.x > 7 * 16, String(b.x));
});

test("a jump still counts just after the edge, and not much later", () => {
  for (const [wait, counts] of [[3, true], [12, false]] as const) {
    const rows = room(["#", 0, 5, 10]), b = body(5 * 16, 144);
    rest(b, rows);
    while (b.ground) step(b, rows, { ...still, right: true }, dt);
    for (let i = 0; i < wait; i++) step(b, rows, still, dt);
    assert.equal(step(b, rows, { ...still, jump: true, hit: true }, dt).jumped, counts, "after " + wait);
  }
});

test("walls hold, whatever is pressed", () => {
  const rows = room(["#", 0, 29, 15], ["#", 9, 12, 13], ["#", 4, 7, 11], ["#", 20, 20, 14], ["#", 15, 18, 12]);
  let chance = 7;
  const flip = () => (chance = (chance * 48271) % 2147483647) % 2 === 0;
  const b = body(32, 224);
  let wish = { ...still };
  for (let i = 0; i < 20000; i++) {
    if (i % 9 === 0) wish = { left: flip(), right: flip(), jump: flip(), hit: flip() };
    step(b, rows, wish, dt);
    assert.ok(!meets(rows, b.x, b.y, SOLID), `in a wall at ${b.x}, ${b.y}, step ${i}`);
    assert.ok(!lost(b, rows), `fell out at ${b.x}, ${b.y}, step ${i}`);
  }
});

test("spikes and falling out end the try", () => {
  const b = body(32, 224);
  assert.ok(lost(b, room(["^", 0, 5, 14])));
  assert.ok(!lost(b, room(["#", 0, 5, 15])));
  assert.ok(lost(body(32, HIGH * 16 + 1), room()));
});

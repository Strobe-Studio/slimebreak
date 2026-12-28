import { test } from "node:test";
import assert from "node:assert/strict";
import { HIGH, WIDE } from "../logic/level.ts";
import { begin, tick, type News, type World } from "../logic/world.ts";

const dt = 1 / 60;
/** A level with these signs in it: sign, from column, to column, row. The ground is row 15. */
function room(...parts: [string, number, number, number][]) {
  const grid = Array.from({ length: HIGH }, (_, y) => Array(WIDE).fill(y >= 15 ? "#" : "."));
  for (const [sign, from, to, row] of parts) for (let x = from; x <= to; x++) grid[row][x] = sign;
  return begin(grid.map((r) => r.join("")));
}
/** Holds these keys for so many steps and gives what happened. */
function hold(w: World, keys: string, steps: number): News[] {
  const news: News[] = [], has = (k: string) => keys.split(" ").includes(k);
  for (let i = 0; i < steps; i++) news.push(...tick(w, { left: has("left"), right: has("right"), up: has("up"), down: has("down"), jump: has("up") || has("jump"), hit: i === 0 && (has("up") || has("jump")) }, dt));
  return news;
}
const count = (news: News[], what: string) => news.filter((n) => n.what === what).length;

test("cracked stone holds for a moment and is gone for good", () => {
  const w = room(["@", 3, 3, 10], ["o", 3, 3, 11]);
  assert.equal(count(hold(w, "", 20), "crack"), 1);
  assert.equal(w.me.y, 160);
  assert.equal(count(hold(w, "", 30), "gone"), 1);
  hold(w, "", 60);
  assert.equal(w.me.y, 224);
  assert.equal(w.rows[11][3], ".");
});

test("a spring throws by itself, and four tiles high with jump held", () => {
  const top = (keys: string) => {
    const w = room(["@", 3, 3, 14], ["s", 3, 3, 15]);
    let y = 999;
    for (let i = 0; i < 80; i++) { hold(w, keys, 1); y = Math.min(y, w.me.y); }
    return 224 - y;
  };
  assert.ok(top("") > 30 && top("") < 40, String(top("")));
  assert.ok(top("jump") > 72 && top("jump") < 85, String(top("jump")));
});

test("a chain carries, and one can walk against it", () => {
  const on = (sign: string, keys: string) => {
    const w = room(["@", 14, 14, 12], [sign, 1, 28, 13]);
    hold(w, "", 10);
    const x = w.me.x;
    hold(w, keys, 60);
    return Math.round(w.me.x - x);
  };
  assert.ok(Math.abs(on(">", "") - 51) < 4, String(on(">", "")));
  assert.ok(Math.abs(on("<", "") + 51) < 4, String(on("<", "")));
  assert.ok(on("<", "right") > 25, String(on("<", "right")));
});

test("a plank lets through from below and holds from above", () => {
  const w = room(["@", 3, 3, 14], ["_", 2, 4, 13]);
  hold(w, "", 5);
  hold(w, "jump", 70);
  assert.equal(w.me.y, 12 * 16);
  hold(w, "down", 40);
  assert.equal(w.me.y, 224);
});

test("a crate moves one tile after a push, and falls into a gap", () => {
  const w = room(["@", 3, 3, 12], ["#", 1, 6, 13], ["B", 5, 5, 12]);
  hold(w, "", 5);
  assert.equal(count(hold(w, "right", 15), "crate"), 0);
  hold(w, "right", 30);
  assert.equal(w.crates[0].x, 6);
  hold(w, "right", 50);
  hold(w, "", 30);
  assert.deepEqual([w.crates[0].x, w.crates[0].y], [7, 14]);
  assert.equal(w.rows[14][7], "B");
});

test("a crate in acid is a step across", () => {
  const w = room(["@", 3, 3, 14], ["B", 5, 5, 14], ["!", 6, 6, 15]);
  hold(w, "right", 150);
  assert.equal(w.rows[15][6], "B");
  assert.ok(!w.over);
  assert.ok(w.me.x > 6 * 16, String(w.me.x));
});

test("in water the small slime floats and the big one sinks", () => {
  const pool: [string, number, number, number][] = [10, 11, 12, 13, 14].map((y) => ["~", 2, 9, y]);
  const small = room(["@", 5, 5, 7], ...pool);
  hold(small, "", 200);
  assert.ok(small.me.y > 140 && small.me.y < 160, String(small.me.y));
  hold(small, "down right", 40);
  assert.ok(small.me.y < 165, String(small.me.y));
  const big = room(["@", 5, 5, 7], ["G", 5, 5, 8], ...pool);
  hold(big, "", 200);
  assert.ok(big.me.big);
  assert.equal(big.me.y, 224);
});

test("the white potion makes small again", () => {
  const w = room(["@", 3, 3, 14], ["G", 5, 5, 14], ["J", 8, 8, 14]);
  assert.equal(count(hold(w, "right", 30), "grow"), 1);
  assert.equal(count(hold(w, "right", 40), "shrink"), 1);
  assert.ok(!w.me.big);
});

test("a ladder is climbed, stood on and climbed down", () => {
  const w = room(["@", 5, 5, 14], ...[10, 11, 12, 13, 14].map((y): [string, number, number, number] => ["H", 5, 5, y]), ["#", 6, 9, 10]);
  [w.me.x, w.me.y] = [80, 224];
  hold(w, "up", 120);
  hold(w, "", 20);
  assert.equal(w.me.y, 9 * 16);
  assert.ok(w.me.ground);
  hold(w, "down", 120);
  assert.equal(w.me.y, 224);
});

test("nobody gets out before the last spark", () => {
  const w = room(["@", 3, 3, 14], ["D", 6, 6, 14], ["*", 9, 9, 14]);
  assert.equal(count(hold(w, "right", 60), "out"), 0);
  assert.equal(count(hold(w, "right", 30), "open"), 1);
  assert.equal(count(hold(w, "left", 60), "out"), 1);
});

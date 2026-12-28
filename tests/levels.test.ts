import { test } from "node:test";
import assert from "node:assert/strict";
import { table } from "strobe";
import { faults } from "../logic/level.ts";
import { reach } from "../logic/reach.ts";

for (const { level } of table("levels").rows) {
  const rows = table("levels/" + level).rows.map((r) => String(r.row));

  test(level + " is whole", () => assert.deepEqual(faults(rows), []));

  test(level + ": the gate and every spark can be reached", () => {
    const found = reach(rows), missed: string[] = [];
    rows.forEach((r, y) => [...r].forEach((c, x) => {
      if ("D*GJ".includes(c) && !found.has(x + "," + y)) missed.push(`${c} at column ${x + 1}, row ${y + 1}`);
    }));
    assert.deepEqual(missed, []);
  });
}

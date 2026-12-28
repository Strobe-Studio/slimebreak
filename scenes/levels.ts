import { Clip, Scene, keys, pointer, table } from "strobe";
import { write } from "../logic/letters.ts";
import { music } from "../logic/music.ts";
import { done } from "../logic/progress.ts";

const TOP = 84, HIGH = 24, LEFT = 150;

/** The list of levels. All are open, since progress is gone when the game is closed. */
export default class Levels extends Scene<"levels"> {
  names: string[] = [];
  chosen = 0;
  time = 0;
  slime!: Clip;

  start() {
    music("sneak");
    write(this, "Where to?", 240, 48, true);
    table("levels").rows.forEach((r, i) => {
      this.names.push(String(r.level));
      write(this, i + 1 + "  " + r.name, LEFT, TOP + i * HIGH);
      this.add("Pip", { x: LEFT + 168, y: TOP + i * HIGH, pivot: [0, 0] }).goto(done.has(String(r.level)) ? "full" : "empty");
    });
    write(this, "Up and down, then space", 240, 244, true);
    this.slime = this.add("Slime", { x: LEFT - 24, y: 0, pivot: [0, 0] });
    // The first one that is not done yet.
    this.choose(Math.max(0, this.names.findIndex((n) => !done.has(n))));
  }

  choose(n: number) {
    if (this.time > 0) this.sound("choose");
    this.chosen = (n + this.names.length) % this.names.length;
    this.slime.y = TOP - 6 + this.chosen * HIGH;
  }

  update(dt: number) {
    this.time += dt;
    if (keys.hit("escape")) { this.goto("title"); return; }
    if (keys.hit("down") || keys.hit("s")) this.choose(this.chosen + 1);
    if (keys.hit("up") || keys.hit("w")) this.choose(this.chosen - 1);
    const row = Math.floor((pointer.y - TOP + 8) / HIGH);
    const pressed = pointer.hit && row >= 0 && row < this.names.length;
    if (pressed) this.choose(row);
    if (pressed || keys.hit("space") || keys.hit("enter")) this.goto("level", { level: this.names[this.chosen] });
  }
}

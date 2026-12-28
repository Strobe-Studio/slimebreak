import { Clip, Scene, keys, table } from "strobe";
import { body, lost, meets, step, type Body } from "../logic/body.ts";
import { at, TILE } from "../logic/level.ts";

/** One level. Which one: this.goto("level", { level: "1-the-cell" }). */
export default class Level extends Scene<"level"> {
  rows: string[] = [];
  me: Body = body(0, 0);
  slime!: Clip;
  door!: Clip;
  sparks: { clip: Clip; x: number; y: number }[] = [];
  pips: Clip[] = [];
  found = 0;
  over = false;
  left = false;
  landing = 0;

  start(data?: { level?: string }) {
    const level = data?.level ?? "1-the-cell";
    this.rows = table("levels/" + level).rows.map((r) => String(r.row));
    let start = { x: 0, y: 0 };
    this.rows.forEach((row, y) => [...row].forEach((sign, x) => {
      const place = { x: x * TILE, y: y * TILE, pivot: [0, 0] };
      if (sign === "#") this.add("Rock", place).goto(this.edges(x, y));
      if (sign === "*") this.sparks.push({ clip: this.add("Spark", place), x: place.x, y: place.y });
      if (sign === "D") this.door = this.add("Door", { ...place, x: place.x - 4, y: place.y - TILE });
      if (sign === "@") start = place;
    }));
    this.sparks.forEach((s) => s.clip.play("shine"));
    this.sparks.forEach((_, i) => this.pips.push(this.add("Pip", { x: 8 + i * 10, y: 4, pivot: [0, 0] })));
    this.me = body(start.x, start.y);
    this.slime = this.add("Slime", { ...start, pivot: [0, 0] });
  }

  /** Which picture a rock gets: its open sides added up, 1 up, 2 right, 4 down, 8 left. Rocks inside have three. */
  edges(x: number, y: number) {
    const open = (tx: number, ty: number) => ty >= 0 && ty < this.rows.length && tx >= 0 && tx < this.rows[0].length && at(this.rows, tx, ty) !== "#";
    const sides = Number(open(x, y - 1)) + 2 * Number(open(x + 1, y)) + 4 * Number(open(x, y + 1)) + 8 * Number(open(x - 1, y));
    if (sides) return sides + 1;
    return [1, 17, 18][(x * 7 + y * 5) % 3];
  }

  update(dt: number) {
    if (keys.hit("r")) { this.restart(); return; }
    if (this.over) return;
    const wish = {
      left: keys.down("left") || keys.down("a"), right: keys.down("right") || keys.down("d"),
      jump: keys.down("up") || keys.down("space") || keys.down("w"), hit: keys.hit("up") || keys.hit("space") || keys.hit("w"),
    };
    const { landed } = step(this.me, this.rows, wish, dt);
    if (wish.left !== wish.right) this.left = wish.left;
    this.landing = landed > 120 ? 0.14 : this.landing - dt;
    this.slime.x = Math.round(this.me.x);
    this.slime.y = Math.round(this.me.y);
    this.show(!this.me.ground ? (this.me.vy < 0 ? "up" : "fall") : Math.abs(this.me.vx) > 8 ? "run" : this.landing > 0 ? "land" : "idle");
    this.collect();
    // The door opens with the last spark, and until then nobody gets out.
    if (!this.sparks.length && this.door.part === "shut") this.door.play("open", { once: true });
    if (!this.sparks.length && meets(this.rows, this.me.x, this.me.y, "D")) this.leave();
    else if (lost(this.me, this.rows)) this.melt();
  }

  show(part: string) {
    const name = this.left ? part + "-left" : part;
    if (this.slime.part !== name) this.slime.play(name);
  }

  collect() {
    this.sparks = this.sparks.filter(({ clip, x, y }) => {
      if (Math.abs(this.me.x - x) > 11 || Math.abs(this.me.y - y) > 13) return true;
      this.pop(clip);
      this.pips[this.found++].goto("full");
      return false;
    });
  }

  async pop(spark: Clip) {
    spark.play("pop", { once: true });
    await spark.ended();
    spark.remove();
  }

  /** Out of the door. The next level comes here once it can be played. */
  async leave() {
    this.over = true;
    this.show("run");
    await this.slime.to({ x: this.door.x + 4 }, 0.15, { ease: "linear" });
    await this.slime.to({ alpha: 0, y: this.slime.y - 6 }, 0.4);
    await this.wait(0.8);
    this.restart();
  }

  async melt() {
    this.over = true;
    // Below the screen there is nothing to see.
    this.slime.play(this.left ? "melt-left" : "melt", { once: true });
    await this.slime.ended();
    this.slime.visible = false;
    await this.wait(0.5);
    this.restart();
  }
}

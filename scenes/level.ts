import { Clip, Scene, keys, table } from "strobe";
import type { Body } from "../logic/body.ts";
import { write } from "../logic/letters.ts";
import { at, TILE } from "../logic/level.ts";
import { music } from "../logic/music.ts";
import { done } from "../logic/progress.ts";
import { begin, pushes, tick, type News, type World } from "../logic/world.ts";

type Tile = "Rock" | "Brick" | "Crack" | "Plank" | "Spring" | "Chain" | "Crate" | "Ladder" | "Spikes" | "Water" | "Acid" | "Potion" | "Spark" | "Door" | "Splash" | "Puff";

/** One level. Which one: this.goto("level", { level: "2-cracks" }). The rules are in logic/world.ts, this shows them. */
export default class Level extends Scene<"level"> {
  level = "";
  world!: World;
  me!: Body;
  slime!: Clip;
  door!: Clip;
  sparks: Clip[] = [];
  pips: Clip[] = [];
  crates: Clip[] = [];
  potions: { clip: Clip; big: boolean }[] = [];
  /** Cracked stone and springs, by "x,y". */
  blocks = new Map<string, Clip>();
  found = 0;
  over = false;
  left = false;
  landing = 0;

  start(data?: { level?: string }) {
    const levels = table("levels").rows, n = Math.max(0, levels.findIndex((r) => r.level === (data?.level ?? "1-the-cell")));
    this.level = String(levels[n].level);
    this.wall.goto(n + 1);
    music(n < 3 ? "sneak" : "break");
    for (const place of String(levels[n].torches).split(" ")) {
      const [x, y] = place.split(":").map(Number);
      this.add("Torch", { x, y, pivot: [0, 0] });
    }
    const rows = table("levels/" + this.level).rows.map((r) => String(r.row));
    this.world = begin(rows);
    // Without the sparks, so that water is whole.
    const ground = [...this.world.rows];
    this.me = this.world.me;
    rows.forEach((row, y) => [...row].forEach((sign, x) => this.build(ground, sign, x, y)));
    this.sparks.forEach((s, i) => {
      s.play("shine");
      this.pips.push(this.add("Pip", { x: 8 + i * 10, y: 4, pivot: [0, 0] }));
    });
    // A knight looks after the acid. He has never caught anyone.
    if (n === 5) this.add("Hero", { x: 48, y: 216, pivot: [0, 0] });
    this.slime = this.add("Slime", { x: this.me.x, y: this.me.y, pivot: [0, 0] });
    // What one sinks into is in front.
    ground.forEach((row, y) => [...row].forEach((_, x) => {
      const wet = this.liquid(ground, x, y);
      if (wet) this.tile(wet === "~" ? "Water" : "Acid", x, y).play(this.liquid(ground, x, y - 1) === wet || at(ground, x, y - 1) === "%" ? "deep" : "top");
    }));
    this.title(n + 1 + "  " + levels[n].name);
  }

  tile(clip: Tile, x: number, y: number, dx = 0, dy = 0): Clip {
    return this.add(clip, { x: x * TILE + dx, y: y * TILE + dy, pivot: [0, 0] });
  }

  build(rows: string[], sign: string, x: number, y: number) {
    const same = (dx: number) => at(rows, x + dx, y) === sign;
    if (sign === "#") this.tile("Rock", x, y).goto(this.edges(rows, x, y));
    if (sign === "%") this.tile("Brick", x, y).goto(this.sides(rows, x, y) + 1);
    if (sign === "o") this.blocks.set(x + "," + y, this.tile("Crack", x, y));
    if (sign === "s") this.blocks.set(x + "," + y, this.tile("Spring", x, y));
    if (sign === "_") this.tile("Plank", x, y).goto(1 + Number(!same(-1)) + 2 * Number(!same(1)));
    if (sign === "<" || sign === ">") this.tile("Chain", x, y).play((sign === ">" ? "right-" : "left-") + (same(-1) ? (same(1) ? "middle" : "end") : same(1) ? "start" : "single"));
    if (sign === "B") this.crates.push(this.tile("Crate", x, y));
    if (sign === "H") this.tile("Ladder", x, y).goto(at(rows, x, y - 1) === "H" ? 1 : 2);
    if (sign === "^") this.tile("Spikes", x, y);
    if (sign === "G" || sign === "J") {
      const clip = this.tile("Potion", x, y);
      clip.play(sign === "G" ? "green" : "white");
      if (sign === "J") clip.alpha = 0.35;
      this.potions.push({ clip, big: sign === "J" });
    }
    if (sign === "*") this.sparks.push(this.tile("Spark", x, y));
    if (sign === "D") this.door = this.tile("Door", x, y, -4, -TILE);
  }

  /** The open sides added up: 1 up, 2 right, 4 down, 8 left. */
  sides(rows: string[], x: number, y: number) {
    const open = (tx: number, ty: number) => ty >= 0 && ty < rows.length && tx >= 0 && tx < rows[0].length && !"#%".includes(at(rows, tx, ty)) && !this.liquid(rows, tx, ty);
    return Number(open(x, y - 1)) + 2 * Number(open(x + 1, y)) + 4 * Number(open(x, y + 1)) + 8 * Number(open(x - 1, y));
  }
  /** Which picture a rock gets. Rocks inside have three. */
  edges(rows: string[], x: number, y: number) {
    const sides = this.sides(rows, x, y);
    return sides ? sides + 1 : [1, 17, 18][(x * 7 + y * 5) % 3];
  }
  /** Water and acid. A ladder that stands in water is in it. */
  liquid(rows: string[], x: number, y: number): string {
    const sign = at(rows, x, y);
    if (sign === "~" || sign === "!") return sign;
    return sign === "H" && (at(rows, x - 1, y) === "~" || at(rows, x + 1, y) === "~") ? "~" : "";
  }

  async title(text: string) {
    const letters = write(this, text, 240, 28, true);
    await this.wait(2.2);
    letters.forEach((l) => l.to({ alpha: 0 }, 0.4));
    await this.wait(0.4);
    letters.forEach((l) => l.remove());
  }

  update(dt: number) {
    if (keys.hit("r")) { this.goto("level", { level: this.level }); return; }
    if (keys.hit("escape")) { this.goto("levels"); return; }
    if (this.over) return;
    const up = keys.down("up") || keys.down("w");
    const wish = {
      left: keys.down("left") || keys.down("a"), right: keys.down("right") || keys.down("d"), up, down: keys.down("down") || keys.down("s"),
      jump: up || keys.down("space"), hit: keys.hit("up") || keys.hit("space") || keys.hit("w"),
    };
    const news = tick(this.world, wish, dt);
    if (wish.left !== wish.right) this.left = wish.left;
    this.landing -= dt;
    this.slime.x = Math.round(this.me.x);
    this.slime.y = Math.round(this.me.y);
    news.forEach((n) => this.tell(n));
    if (!this.over) this.show(this.pose(wish.left !== wish.right));
  }

  pose(walks: boolean) {
    if (this.me.climbs) return "climb";
    if (!this.me.ground) return this.me.vy < 0 ? "up" : "fall";
    if (pushes(this.world)) return "push";
    return walks ? "run" : this.landing > 0 ? "land" : "idle";
  }
  show(part: string) {
    const name = (this.me.big ? "big-" : "") + part + (this.left ? "-left" : "");
    if (this.slime.part !== name) this.slime.play(name);
    // On a ladder it only moves when it climbs.
    if (part === "climb" && this.me.vy === 0) this.slime.stop();
    else if (part === "climb" && !this.slime.playing) this.slime.play(name);
  }

  /** Shows one thing that happened, and lets it be heard. */
  tell(n: News) {
    if (n.what === "jump") this.sound("jump");
    if (n.what === "land" && n.fast > 120) this.landing = 0.14;
    if (n.what === "land" && n.fast > 200) {
      this.puff("Puff");
      this.sound("land");
    }
    if (n.what === "splash") {
      this.puff("Splash");
      this.sound("splash");
    }
    if (n.what === "spring") {
      this.blocks.get(n.x + "," + n.y)?.play("thrown", { once: true, then: "rest" });
      this.sound("spring");
    }
    if (n.what === "crack") {
      this.blocks.get(n.x + "," + n.y)?.play("shake");
      this.sound("crumble");
    }
    if (n.what === "gone") {
      this.once(this.blocks.get(n.x + "," + n.y)!, "fall");
      if (this.liquid(this.world.rows, n.x, n.y) === "!") this.tile("Acid", n.x, n.y).play("top");
    }
    if (n.what === "crate" && !n.falls) this.sound("push");
    if (n.what === "crate") this.crates[n.n].to({ x: n.x * TILE, y: n.y * TILE }, n.falls ? 0.07 : 0.15, { ease: "linear" });
    if (n.what === "grow" || n.what === "shrink") {
      this.puff("Puff");
      this.sound(n.what === "grow" ? "grow" : "shrink");
      this.potions.forEach((p) => (p.clip.alpha = p.big === this.me.big ? 1 : 0.35));
    }
    if (n.what === "spark") {
      this.once(this.sparks[n.n], "pop");
      // Each one is a half step higher.
      this.sound("spark", { speed: 2 ** (this.found / 12) });
      this.pips[this.found++].goto("full");
    }
    if (n.what === "open") {
      this.door.play("open", { once: true });
      this.sound("grow", { speed: 0.5 });
    }
    if (n.what === "out") this.leave();
    if (n.what === "lost") this.melt();
  }

  async once(clip: Clip, part: string) {
    clip.play(part, { once: true });
    await clip.ended();
    clip.remove();
  }
  async puff(clip: "Puff" | "Splash") {
    const cloud = this.add(clip, { x: this.slime.x, y: this.slime.y, pivot: [0, 0] });
    cloud.play(1, { once: true });
    await cloud.ended();
    cloud.remove();
  }

  /** Out of the door, and into the next level. */
  async leave() {
    this.over = true;
    done.add(this.level);
    this.sound("gate");
    this.show("run");
    await this.slime.to({ x: this.door.x + 4 }, 0.15, { ease: "linear" });
    await this.slime.to({ alpha: 0, y: this.slime.y - 6 }, 0.4);
    await this.wait(0.5);
    const levels = table("levels").rows, next = levels[levels.findIndex((r) => r.level === this.level) + 1];
    if (next) this.goto("level", { level: String(next.level) });
    else this.goto("end");
  }

  async melt() {
    this.over = true;
    this.show("melt");
    this.sound("melt");
    this.slime.play(this.slime.part!, { once: true });
    await this.slime.ended();
    this.slime.visible = false;
    await this.wait(0.4);
    this.goto("level", { level: this.level });
  }
}

import { Clip, Scene, keys, pointer } from "strobe";
import { write } from "../logic/letters.ts";
import { music } from "../logic/music.ts";

/** Out at last: past the knight at the gate, and into the night. */
export default class End extends Scene<"end"> {
  time = 0;
  slime!: Clip;

  start() {
    music("sneak");
    for (let x = 0; x < 30; x++) {
      this.add("Rock", { x: x * 16, y: 240, pivot: [0, 0] }).goto(2);
      this.add("Rock", { x: x * 16, y: 256, pivot: [0, 0] }).goto([1, 17, 18][(x * 7) % 3]);
    }
    this.add("Door", { x: 60, y: 208, pivot: [0, 0] }).goto(4);
    this.add("Hero", { x: 160, y: 216, pivot: [0, 0] });
    this.slime = this.add("Slime", { x: 66, y: 224, pivot: [0, 0] });
    this.run();
  }

  async run() {
    await this.wait(0.6);
    this.slime.play("run");
    await this.slime.to({ x: 128 }, 0.8, { ease: "linear" });
    await this.hop(186);
    write(this, "He never looked down.", 300, 200, true);
    this.slime.play("idle-left");
    await this.wait(1.8);
    this.slime.play("run");
    await this.slime.to({ x: 250 }, 0.8, { ease: "linear" });
    write(this, "You are out!", 240, 118, true);
    this.sound("gate");
    for (const x of [290, 330, 370]) await this.hop(x);
    this.slime.play("idle");
    write(this, "Thanks for playing", 240, 138, true);
  }

  /** One jump to x. */
  async hop(x: number) {
    const from = this.slime.x;
    this.slime.play("up");
    this.sound("jump");
    await this.slime.to({ x: (from + x) / 2, y: 186 }, 0.25, { ease: "out" });
    this.slime.play("fall");
    await this.slime.to({ x, y: 224 }, 0.25, { ease: "in" });
    this.slime.play("land", { once: true });
    await this.wait(0.12);
  }

  update(dt: number) {
    this.time += dt;
    if (this.time > 1 && (keys.hit("space") || keys.hit("enter") || keys.hit("escape") || pointer.hit)) this.goto("title");
  }
}

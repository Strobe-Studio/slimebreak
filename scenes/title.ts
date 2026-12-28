import { Clip, Scene, keys, pointer } from "strobe";
import { write } from "../logic/letters.ts";
import { music } from "../logic/music.ts";

export default class Title extends Scene<"title"> {
  words: Clip[] = [];
  slime!: Clip;
  time = 0;

  start() {
    music("sneak");
    for (let x = 0; x < 30; x++) this.add("Rock", { x: x * 16, y: 224, pivot: [0, 0] }).goto(2);
    for (let i = 0; i < 60; i++) this.add("Rock", { x: (i % 30) * 16, y: i < 30 ? 240 : 256, pivot: [0, 0] }).goto([1, 17, 18][(i * 7) % 3]);
    write(this, "The weakest monster is getting out", 240, 136, true);
    this.words = write(this, "Press space", 240, 176, true);
    this.slime = this.add("Slime", { x: -20, y: 208, pivot: [0, 0] });
    this.stroll();
  }

  /** The slime goes back and forth and jumps now and then. */
  async stroll() {
    for (let way = 1; ; way = -way) {
      const left = way < 0 ? "-left" : "";
      this.slime.play("run" + left);
      await this.slime.to({ x: 232 }, 3, { ease: "linear" });
      this.slime.play("up" + left);
      await this.slime.to({ y: 178 }, 0.25, { ease: "out" });
      this.slime.play("fall" + left);
      await this.slime.to({ y: 208 }, 0.25, { ease: "in" });
      this.slime.play("land" + left, { once: true });
      await this.wait(0.15);
      this.slime.play("idle" + left);
      await this.wait(1.6);
      this.slime.play("run" + left);
      await this.slime.to({ x: way > 0 ? 490 : -20 }, 3, { ease: "linear" });
      await this.wait(1);
    }
  }

  update(dt: number) {
    this.time += dt;
    this.words.forEach((w) => (w.visible = this.time % 1 < 0.7));
    if (keys.hit("space") || keys.hit("enter") || pointer.hit) this.goto("levels");
  }
}

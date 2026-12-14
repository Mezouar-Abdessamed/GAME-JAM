import { resolveOverworldDirection, normalizeVector } from "./direction-controller.js";
export class CharacterStateController {
  constructor(overworldConfig, animationController) {
    this.config = overworldConfig; this.animator = animationController;
    this.mode = "overworld"; this.action = "idle"; this.direction = "south"; this.facing = "right";
    this.locked = false;
  }
  setMode(mode) {
    if (!["overworld","combat"].includes(mode)) throw new Error(`Unsupported mode: ${mode}`);
    this.mode = mode; this.action = "idle"; this.locked = false;
  }
  move(x, y, speed = 1) {
    const v = normalizeVector(x, y);
    if (this.mode !== "overworld" || this.locked) return { x: 0, y: 0, direction: this.direction };
    if (v.x || v.y) { this.direction = resolveOverworldDirection(v.x, v.y, this.direction); this.action = speed > 1 ? "run" : "walk"; }
    else this.action = "idle";
    const key = `${this.action}_${this.direction}`;
    this.animator.play(key);
    return { x: v.x * speed, y: v.y * speed, direction: this.direction };
  }
  faceOpponent(opponentX, selfX) {
    if (!this.locked) this.facing = opponentX < selfX ? "left" : "right";
    return this.facing;
  }
  beginAction(action, animationName) {
    this.locked = true; this.action = action;
    return this.animator.play(animationName);
  }
  finishAction() { this.locked = false; this.action = "idle"; }
}

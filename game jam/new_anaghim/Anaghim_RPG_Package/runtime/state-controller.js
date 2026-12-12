export class CharacterState {
  constructor(mode = "overworld") { this.mode = mode; this.action = "idle"; this.direction = "down"; this.facing = "right"; this.locked = false; }
  setMode(mode) { if (!["overworld","combat"].includes(mode)) throw new Error(`Unknown mode: ${mode}`); this.mode = mode; this.action = "idle"; }
  setDirection(direction) { this.direction = direction; }
  setFacing(facing) { if (!["left","right"].includes(facing)) throw new Error(`Invalid facing: ${facing}`); if (!this.locked) this.facing = facing; }
  setAction(action, {lockFacing = false} = {}) { this.action = action; this.locked = lockFacing; }
  finishAction() { this.action = "idle"; this.locked = false; }
}

// Small host-game state selector. It does not invent missing art or combat mechanics.
export class CharacterStateController {
  constructor(animationController) { this.anim = animationController; this.mode = "overworld"; this.state = "idle"; }
  setMode(mode) {
    if (!["overworld","combat"].includes(mode)) throw new Error(`Unknown mode: ${mode}`);
    this.mode = mode; this.anim.mode = mode; return this;
  }
  setState(state, direction = this.anim.direction) {
    this.state = state;
    if (this.mode === "overworld") {
      if (!this.anim.manifest.animations[state]) throw new Error(`No supplied overworld clip for state: ${state}`);
      this.anim.setDirection(direction).setAnimation(state);
    } else {
      throw new Error(`Combat state '${state}' has no supplied side-view art/runtime mapping. See config/combat.json.`);
    }
    return this;
  }
}

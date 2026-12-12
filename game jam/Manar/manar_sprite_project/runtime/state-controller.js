const LOCKED = new Set(["light_attack","heavy_attack","hurt","knockback","knockdown","get_up","death"]);
export class CharacterStateController {
  constructor(animationController){ this.anim=animationController; this.mode="overworld"; this.state="idle"; this.lastDirection="south"; this.facing="right"; this.attackLocked=false; }
  setMode(mode){ if(!["overworld","combat"].includes(mode)) throw new Error(`Unknown mode: ${mode}`); this.mode=mode; this.state="idle"; }
  setOverworldDirection(direction){ this.lastDirection=direction; }
  setCombatFacing(facing){ if(!["left","right"].includes(facing)) throw new Error("Facing must be left or right"); if(!this.attackLocked) this.facing=facing; }
  playState(animationName,{loop=null}={}) {
    if(this.attackLocked && !LOCKED.has(animationName)) return false;
    this.state=animationName;
    this.attackLocked=LOCKED.has(animationName) && !["hurt","knockback","knockdown","get_up","death"].includes(animationName);
    this.anim.select(animationName,{loop});
    this.anim.onComplete=()=>{ this.attackLocked=false; if(this.state===animationName) this.state="idle"; };
    return true;
  }
}

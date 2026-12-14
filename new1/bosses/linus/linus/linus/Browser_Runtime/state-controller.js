/**
 * Minimal explicit state gate. Gameplay owns physics and state decisions;
 * animation playback must not silently override locked actions.
 */
export class CharacterStateController {
  constructor(initial="idle"){this.state=initial;this.locked=false;this.facing="right";}
  enter(next,{lock=false}={}){if(this.locked && !["hurt","death"].includes(next)) return false;this.state=next;this.locked=lock;return true;}
  finish(){this.locked=false;if(this.state!=="death")this.state="idle";}
  setFacing(value){if(!this.locked && ["left","right"].includes(value))this.facing=value;}
  snapshot(){return {state:this.state,locked:this.locked,facing:this.facing};}
}

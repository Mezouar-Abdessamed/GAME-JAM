/** Three-phase encounter controller. Supply your own combat callbacks. */
export class BossPhaseController {
  constructor({maxHp, thresholds=[0.66,0.33], onPhaseChange=()=>{}, onDefeat=()=>{}}) {
    if (!(maxHp > 0)) throw new Error('maxHp must be > 0');
    this.maxHp=maxHp; this.hp=maxHp; this.phase=1; this.thresholds=thresholds;
    this.onPhaseChange=onPhaseChange; this.onDefeat=onDefeat; this.transitioning=false;
  }
  damage(amount) {
    if (this.hp <= 0 || amount <= 0) return;
    this.hp=Math.max(0,this.hp-amount);
    if (this.hp===0) { this.onDefeat({phase:this.phase}); return; }
    const ratio=this.hp/this.maxHp;
    const next=ratio<=this.thresholds[1]?3:(ratio<=this.thresholds[0]?2:1);
    if (next>this.phase && !this.transitioning) {
      const previous=this.phase; this.phase=next; this.transitioning=true;
      this.onPhaseChange({from:previous,to:next,hp:this.hp,maxHp:this.maxHp,transitionId:`phase_${previous}_to_${next}`});
    }
  }
  finishTransition(){this.transitioning=false;}
  get hpRatio(){return this.hp/this.maxHp;}
}

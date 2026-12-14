import {worldHitbox,rectsOverlap,applyHit} from "./hitbox-system.js";
export class CombatController{constructor(data){this.abilities=Object.fromEntries(data.abilities.map(a=>[a.id,a]));this.cooldowns={};}
 canUse(id){return (this.cooldowns[id]||0)<=0;}
 update(dt){for(const k of Object.keys(this.cooldowns))this.cooldowns[k]=Math.max(0,this.cooldowns[k]-dt);}
 attack(id,attacker,defender){const a=this.abilities[id];if(!a||!this.canUse(id))return null;this.cooldowns[id]=a.cooldown;const hit=worldHitbox(attacker,a.hitbox,attacker.facing||1);const hurt={x:defender.x-32,y:defender.y,w:64,h:210};return rectsOverlap(hit,hurt)?applyHit(attacker,defender,a):{miss:true,ability:id};}}

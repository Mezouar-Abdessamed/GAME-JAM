export class CombatController {
 constructor(config,abilities=[]){this.config=config;this.abilities=abilities;this.hp=config.base.health;this.maxHp=this.hp;this.energy=config.base.maxEnergy??100;this.cooldowns={};this.active=[];this.guard=config.defense?.maxGuard??100;this.combo=0;}
 canUse(id){const a=this.abilities.find(x=>x.id===id);return !!a&&this.energy>=(a.energyCost??20)&&(this.cooldowns[id]||0)<=0;}
 use(id){if(!this.canUse(id))return null;const a=this.abilities.find(x=>x.id===id);this.energy-=a.energyCost??20;this.cooldowns[id]=a.cooldownSeconds??a.cooldown??0;const move={id,frame:0,hit:false,totalFrames:a.durationFrames??a.startup+a.active+a.recovery};this.active.push(move);return a;}
 update(dt){for(const k of Object.keys(this.cooldowns))this.cooldowns[k]=Math.max(0,this.cooldowns[k]-dt);this.active=this.active.filter(x=>(x.frame+=dt*60)<x.totalFrames);this.energy=Math.min(this.config.base.maxEnergy??100,this.energy+dt*(this.config.base.energyRegenPerSecond??4));this.guard=Math.min(100,this.guard+dt*(this.config.defense?.guardRegenPerSecond??14));}
 takeDamage(amount,blocked=false){const mult=blocked?(this.config.defense?.standingBlockDamageMultiplier??.18):1;const dealt=Math.max(blocked?1:0,Math.round(amount*mult));this.hp=Math.max(0,this.hp-dealt);return dealt;}
}

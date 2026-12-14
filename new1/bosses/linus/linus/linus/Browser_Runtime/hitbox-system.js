export function rectsOverlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
export function worldHitbox(origin,box,facing=1){return {x:origin.x+(facing===1?box.x:-box.x-box.w),y:origin.y+box.y,w:box.w,h:box.h};}
export function applyHit(attacker,defender,ability){defender.hp=Math.max(0,defender.hp-ability.damage);defender.vx=(attacker.facing||1)*ability.knockback;defender.hitstun=ability.hitstun;return {damage:ability.damage,remainingHp:defender.hp};}

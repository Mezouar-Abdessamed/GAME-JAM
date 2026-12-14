export function intersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
export function worldBox(local,entity){const f=entity.facing??1;return {x:entity.x+(f===1?local.x:-local.x-local.w),y:entity.y+local.y,w:local.w,h:local.h};}
export function resolveHit(attacker,defender,box,damage){if(!intersects(attacker,box)||!intersects(defender,box))return false;defender.hp=Math.max(0,defender.hp-damage);return true;}
export function attackHits(entity,opponent,boxes,frame){return boxes.some(b=>frame>=b.active[0]&&frame<=b.active[1]&&intersects(worldBox(b,entity),opponent));}

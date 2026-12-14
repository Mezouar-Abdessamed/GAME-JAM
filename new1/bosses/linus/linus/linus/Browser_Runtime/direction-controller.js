/**
 * Eight-way overworld direction selection. Directions are data keys only;
 * this module never fabricates art or falls back to a different direction.
 */
export const DIRECTIONS = ["south","southwest","west","northwest","north","northeast","east","southeast"];
export function normalizeVector(x,y) {
  const length=Math.hypot(x,y);
  return length>0 ? {x:x/length,y:y/length} : {x:0,y:0};
}
export function directionFromVector(x,y,last="south") {
  if (!x && !y) return last;
  // Screen coordinates: negative y is north.
  const angle=(Math.atan2(y,x)*180/Math.PI+360)%360;
  const index=Math.round(angle/45)%8;
  // DIRECTIONS is ordered clockwise from east? Map explicitly.
  return ["east","southeast","south","southwest","west","northwest","north","northeast"][index];
}
export function resolveDirectionalAnimation(manifest, action, direction) {
  const entry=manifest?.[direction]?.[action];
  if (!entry || entry.status==="MISSING" || !entry.frames?.length) {
    return {status:"MISSING",frames:[],warning:`Missing ${action} animation for ${direction}`};
  }
  return entry;
}

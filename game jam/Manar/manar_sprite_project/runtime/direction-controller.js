export const OVERWORLD_DIRECTIONS = ["north","northeast","east","southeast","south","southwest","west","northwest"];
export function normalizeVector(x, y) {
  const length = Math.hypot(x, y);
  return length > 1 ? { x:x/length, y:y/length } : { x, y };
}
export function directionFromVector(x, y, previous = "south") {
  if (Math.hypot(x,y) < 1e-8) return previous;
  const angle = (Math.atan2(y,x) * 180 / Math.PI + 360) % 360;
  const sectors = ["east","southeast","south","southwest","west","northwest","north","northeast"];
  return sectors[Math.round(angle/45)%8];
}
export function combatFacingFromPositions(characterX, opponentX, previous = "right", locked = false) {
  if (locked || Math.abs(opponentX-characterX) < 1e-8) return previous;
  return opponentX < characterX ? "left" : "right";
}

// These helpers deliberately return MISSING rather than substituting another direction.
export function resolveOverworldAnimation(overworldConfig, direction, action) {
  const path = overworldConfig?.animations?.[direction];
  const animation = path?.[action] ?? null;
  return animation
    ? { status:"AVAILABLE", animation }
    : { status:"MISSING", animation:null, direction, action };
}
export function resolveCombatAnimation(combatConfig, facing, action) {
  if (!["left","right"].includes(facing)) throw new Error("Combat facing must be left or right");
  const entry = combatConfig?.facings?.[facing];
  const animation = entry?.animations?.[action] ?? null;
  return animation
    ? { status:"AVAILABLE", animation }
    : { status:"MISSING", animation:null, facing, action, mirrorFallback:false };
}

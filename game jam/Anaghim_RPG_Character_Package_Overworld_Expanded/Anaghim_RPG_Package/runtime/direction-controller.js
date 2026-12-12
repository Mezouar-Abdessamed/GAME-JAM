export const OVERWORLD_DIRECTIONS = ["up","up-right","right","down-right","down","down-left","left","up-left"];
export function getOverworldDirection(dx, dy, last = "down") {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new TypeError("dx/dy must be finite");
  if (dx === 0 && dy === 0) return last;
  const angle = Math.atan2(dy, dx);
  const index = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
  return ["right","down-right","down","down-left","left","up-left","up","up-right"][index];
}
export function normalizeMovement(dx, dy) {
  const length = Math.hypot(dx, dy);
  return length > 1 ? {x: dx / length, y: dy / length} : {x: dx, y: dy};
}
export function getCombatFacing(playerX, opponentX, current = "right", locked = false) {
  if (locked || playerX === opponentX) return current;
  return opponentX < playerX ? "left" : "right";
}

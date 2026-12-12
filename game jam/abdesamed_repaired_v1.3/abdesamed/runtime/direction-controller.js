/** Map canvas movement vectors to the eight authored top-down directions. */
export const DIRECTIONS_BY_ANGLE = ["right","down-right","down","down-left","left","up-left","up","up-right"];
export function directionFromVector(x, y, fallback = "down") {
  if (!Number.isFinite(x) || !Number.isFinite(y) || (x === 0 && y === 0)) return fallback;
  const angle = Math.atan2(y, x); // canvas coordinates: positive y points down
  const index = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
  return DIRECTIONS_BY_ANGLE[index];
}

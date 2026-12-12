/** Convert a movement vector into one of the eight manifest directions. */
export function directionFromVector(x, y, fallback = "down") {
  if (!Number.isFinite(x) || !Number.isFinite(y) || (x === 0 && y === 0)) return fallback;
  const angle = Math.atan2(y, x); // canvas coordinates: positive y is down
  const index = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
  return ["right","down-right","down","down-left","left","up-left","up","up-right"][index];
}

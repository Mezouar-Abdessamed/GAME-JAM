// Eight-way top-down facing helper; diagonal input is normalized by the caller.
export const DIRECTIONS = ["down","down-left","left","up-left","up","up-right","right","down-right"];
export function directionFromVector(x, y, previous = "down") {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError("Direction vector must be finite");
  if (x === 0 && y === 0) return previous;
  const angle = Math.atan2(y, x);
  const index = (Math.round(angle / (Math.PI / 4)) + 14) % 8;
  return DIRECTIONS[index];
}
export function normalizeVector(x, y) {
  const length = Math.hypot(x, y);
  return length > 0 ? { x:x/length, y:y/length } : { x:0, y:0 };
}

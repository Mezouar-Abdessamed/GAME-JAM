export const DIRECTIONS = ["north","northeast","east","southeast","south","southwest","west","northwest"];
export function resolveOverworldDirection(x, y, previous = "south") {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError("Movement vector must be finite.");
  if (x === 0 && y === 0) return previous;
  const angle = Math.atan2(x, -y);
  const index = Math.round(angle / (Math.PI / 4));
  return DIRECTIONS[((index % 8) + 8) % 8];
}
export function normalizeVector(x, y) {
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}

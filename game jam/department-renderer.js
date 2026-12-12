import { bounds, clamp, doorOpen } from "./department-geometry.js";
import { drawContactShadow, lightsFor } from "./department-details.js";

const masks = new WeakMap();
export function invalidateMasks(data) { masks.delete(data); }

export function depthAt(shape, x) {
  if (shape.depthPath?.length) {
    const path = shape.depthPath;
    const next = path.findIndex(point => point[0] >= x);
    if (next <= 0) return path[next === 0 ? 0 : path.length - 1][1];
    const [ax, ay] = path[next - 1], [bx, by] = path[next];
    return ay + (x - ax) / (bx - ax) * (by - ay);
  }
  if (!shape.depthLine) return shape.depth;
  const [[ax, ay], [bx, by]] = shape.depthLine;
  return ay + clamp((x - ax) / (bx - ax), 0, 1) * (by - ay);
}

export function maskApplies(mask, actor, sprite) {
  return actor.y < depthAt(mask.item, actor.x) &&
    mask.left < sprite.right && mask.right > sprite.left &&
    mask.top < sprite.bottom && mask.bottom > sprite.top;
}

function canvasOf(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function rasterize(art, {item, left, top, right, bottom}) {
  const width = right - left, height = bottom - top;
  const canvas = canvasOf(width, height);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const points = item.points;
  const intersections = [];
  // Sample the polygon at pixel centers. Every mask pixel is either fully
  // transparent or one exact, unmodified pixel of the decoded JPEG.
  for (let y = top; y < bottom; y++) {
    intersections.length = 0;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[i], [bx, by] = points[j], row = y + .5;
      if ((ay > row) !== (by > row)) intersections.push(ax + (bx - ax) * (row - ay) / (by - ay));
    }
    intersections.sort((a, b) => a - b);
    for (let i = 1; i < intersections.length; i += 2) {
      const from = Math.ceil(intersections[i - 1] - .5), to = Math.ceil(intersections[i] - .5);
      ctx.fillRect(from - left, y - top, to - from, 1);
    }
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.drawImage(art, left, top, width, height, 0, 0, width, height);
  return canvas;
}

function maskEntries(data) {
  if (!masks.has(data)) {
    masks.set(data, data.cover.map(item => {
      const {left, top, right, bottom} = bounds(item);
      return {item, left: Math.floor(left), top: Math.floor(top), right: Math.ceil(right), bottom: Math.ceil(bottom)};
    }));
  }
  return masks.get(data);
}

export function foregroundMask(map, item) {
  const mask = maskEntries(map.data).find(entry => entry.item === item);
  if (!mask) return null;
  mask.image ??= rasterize(map.artwork, mask);
  return {canvas: mask.image, x: mask.left, y: mask.top};
}

export function drawMap(ctx, map) {
  ctx.drawImage(map.artwork, 0, 0);
  for (const door of map.data.doors) {
    if (door.mode !== "hinged") continue;
    const art = map.doorArt.get(door.id);
    if (art) ctx.drawImage(art[doorOpen(map.data, door) ? 0 : 1], door.patch.x, door.patch.y);
  }
}

export function actorBounds(manifest, actor) {
  const scale = actor.scale ?? 1;
  const pad = Math.ceil(24 * scale);
  const left = Math.round(actor.x) - Math.round(manifest.anchor.x * scale) - pad;
  const top = Math.round(actor.y) - Math.round(manifest.anchor.y * scale) - pad;
  const width = Math.ceil(manifest.frameWidth * scale) + 2 * pad;
  const height = Math.ceil(manifest.frameHeight * scale) + 2 * pad;
  return {left, top, width, height, right: left + width, bottom: top + height};
}

export function createActorRenderer(pack) {
  const buffers = new WeakMap();
  const visible = [];
  return (ctx, map, actors) => {
    visible.length = 0;
    const entries = maskEntries(map.data);
    const ordered = actors.length > 1 ? [...actors].sort((a, b) => a.y - b.y) : actors;
    for (const actor of ordered) {
      const spritePack = actor.spritePack ?? pack;
      const scale = actor.scale ?? 1;
      const sprite = actorBounds(spritePack.manifest, actor);
      if (!buffers.has(spritePack)) buffers.set(spritePack, new Map());
      const sizes = buffers.get(spritePack);
      if (!sizes.has(scale)) {
        const buffer = canvasOf(sprite.width, sprite.height);
        const surface = buffer.getContext("2d");
        surface.imageSmoothingEnabled = false;
        sizes.set(scale, {buffer, surface});
      }
      const {buffer, surface} = sizes.get(scale);
      const x = Math.round(actor.x), y = Math.round(actor.y);
      const {left, top} = sprite;
      const fx = x - left, fy = y - top;
      surface.clearRect(0, 0, buffer.width, buffer.height);
      surface.save();
      surface.translate(fx, fy);
      surface.scale(scale, scale);
      surface.translate(-x, -y);
      drawContactShadow(surface, x, y, lightsFor(map.data));
      surface.restore();
      spritePack.draw(surface, {...actor, x: fx, y: fy, scale});
      surface.globalCompositeOperation = "destination-out";
      for (const mask of entries) {
        if (!maskApplies(mask, actor, sprite)) continue;
        mask.image ??= rasterize(map.artwork, mask);
        surface.drawImage(mask.image, mask.left - left, mask.top - top);
        visible.push(mask.item.id ?? mask.item.label);
      }
      surface.globalCompositeOperation = "source-over";
      ctx.drawImage(buffer, left, top);
    }
    return visible;
  };
}

/**
 * The Disciplinary Chancellor — framework-free HTML5 Canvas animator.
 * Only plays frame sequences explicitly supplied in the manifest. It never
 * fabricates missing frames or silently substitutes another direction.
 */
export const DIRECTIONS = ['down','down_left','left','up_left','up','up_right','right','down_right'];

export function directionFromVector(dx, dy, fallback='down') {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || (dx === 0 && dy === 0)) return fallback;
  // Screen coordinates: +y points down. Eight equal angular sectors.
  const angle = Math.atan2(dy, dx); // right=0, down=+PI/2
  const index = Math.round(angle / (Math.PI / 4));
  return ['right','down_right','down','down_left','left','up_left','up','up_right'][(index + 8) % 8];
}

export class BossAnimator {
  constructor(manifest, { onComplete = () => {}, onMissing = () => {} } = {}) {
    this.manifest = manifest;
    this.onComplete = onComplete;
    this.onMissing = onMissing;
    this.images = new Map();
    this.current = null;
    this.elapsed = 0;
    this.frameIndex = 0;
    this.completed = false;
  }
  async loadSequence(id, direction='down', phase=1) {
    const entry = this.manifest.animations?.[id];
    if (!entry) return this.#missing(id, direction, 'sequence_not_in_manifest');
    const frames = entry.directions?.[direction] || (entry.direction === direction ? entry.frames : null);
    if (!Array.isArray(frames) || frames.length === 0) return this.#missing(id, direction, 'no_verified_frames_for_direction');
    const loaded = await Promise.all(frames.map(async f => {
      const path = typeof f === 'string' ? f : f.file;
      if (!path) throw new Error(`Frame path missing in ${id}`);
      if (!this.images.has(path)) {
        const img = new Image();
        img.src = new URL(path, this.manifest.baseUrl || document.baseURI).href;
        await img.decode();
        this.images.set(path, img);
      }
      return { image: this.images.get(path), durationMs: typeof f === 'string' ? (entry.frameDurationMs || 100) : (f.durationMs || entry.frameDurationMs || 100), pivot: (typeof f === 'object' && f.pivot) || entry.pivot || {x:0.5,y:1} };
    }));
    this.current = { id, direction, phase, entry, frames: loaded };
    this.elapsed = 0; this.frameIndex = 0; this.completed = false;
    return true;
  }
  #missing(id, direction, reason) { this.current = null; this.onMissing({id,direction,reason}); return false; }
  update(deltaMs) {
    if (!this.current || this.completed) return;
    this.elapsed += Math.max(0, deltaMs);
    let guard = 0;
    while (this.elapsed >= this.current.frames[this.frameIndex].durationMs && guard++ < 100) {
      this.elapsed -= this.current.frames[this.frameIndex].durationMs;
      if (this.frameIndex + 1 < this.current.frames.length) this.frameIndex++;
      else if (this.current.entry.loop) this.frameIndex = 0;
      else { this.completed = true; this.onComplete({id:this.current.id, phase:this.current.phase}); break; }
    }
  }
  draw(ctx, x, y, scale=1) {
    if (!this.current) return false;
    const f = this.current.frames[this.frameIndex];
    const px = f.pivot.x * f.image.width, py = f.pivot.y * f.image.height;
    ctx.drawImage(f.image, x - px*scale, y - py*scale, f.image.width*scale, f.image.height*scale);
    return true;
  }
  get state() { return this.current ? {id:this.current.id,direction:this.current.direction,phase:this.current.phase,frame:this.frameIndex,frameCount:this.current.frames.length,completed:this.completed} : null; }
}

/**
 * Minimal HTML5 Canvas sprite-sequence player.
 * Expects an array of individual frame image URLs; composite atlases are not auto-sliced.
 */
export class SpriteSequence {
  constructor(frames, { frameDuration = 100, loop = true, onComplete = null } = {}) {
    this.frames = frames; this.frameDuration = frameDuration; this.loop = loop;
    this.onComplete = onComplete; this.index = 0; this.elapsed = 0; this.done = false;
  }
  update(dt) {
    if (this.done || !this.frames.length) return;
    this.elapsed += dt;
    while (this.elapsed >= this.frameDuration) {
      this.elapsed -= this.frameDuration; this.index++;
      if (this.index >= this.frames.length) {
        if (this.loop) this.index = 0;
        else { this.index = this.frames.length - 1; this.done = true; this.onComplete?.(); break; }
      }
    }
  }
  draw(ctx, x, y, width, height) {
    const frame = this.frames[this.index];
    if (frame?.complete) ctx.drawImage(frame, x, y, width, height);
  }
}
export async function loadFrames(paths) {
  return Promise.all(paths.map(src => new Promise((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src;
  })));
}

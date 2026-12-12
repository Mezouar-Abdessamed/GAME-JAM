// Time-based frame controller for clips in sprites.json.
export class AnimationController {
  constructor(manifest, images) {
    this.manifest = manifest; this.images = images;
    this.mode = "overworld"; this.animation = "idle"; this.direction = "down";
    this.frame = 0; this.elapsed = 0; this.speed = 1; this.playing = true;
    this.loopOverride = null; this.finished = false;
  }
  get clip() {
    const clip = this.manifest.animations?.[this.animation]?.[this.direction];
    if (!clip) throw new Error(`Clip unavailable: ${this.animation}/${this.direction}`);
    return clip;
  }
  setAnimation(name, { restart = true } = {}) {
    if (!this.manifest.animations?.[name]) throw new Error(`Unknown animation: ${name}`);
    this.animation = name;
    if (restart) { this.frame = 0; this.elapsed = 0; this.finished = false; }
    return this;
  }
  setDirection(direction) {
    if (!this.manifest.directions.includes(direction)) throw new Error(`Unknown direction: ${direction}`);
    this.direction = direction; this.frame = 0; this.elapsed = 0; this.finished = false; return this;
  }
  setSpeed(value) {
    if (!Number.isFinite(value) || value <= 0) throw new RangeError("Speed must be positive");
    this.speed = value; return this;
  }
  play() { this.playing = true; return this; }
  pause() { this.playing = false; return this; }
  setLoop(value) { this.loopOverride = Boolean(value); return this; }
  update(dt) {
    if (!this.playing || this.finished) return;
    if (!Number.isFinite(dt) || dt < 0) throw new RangeError("dt must be non-negative");
    const clip = this.clip, frames = clip.frames;
    this.elapsed += dt;
    const duration = clip.frameDurationMs / this.speed;
    const loop = this.loopOverride ?? clip.loop;
    while (this.elapsed >= duration && !this.finished) {
      this.elapsed -= duration;
      if (this.frame < frames.length - 1) this.frame++;
      else if (loop) this.frame = 0;
      else this.finished = true;
    }
  }
  step(delta) {
    const count = this.clip.frames.length;
    this.frame = Math.max(0, Math.min(count - 1, this.frame + delta));
    this.elapsed = 0; return this;
  }
  draw(ctx, x, y, width = this.manifest.frameSize.width, height = this.manifest.frameSize.height) {
    const path = this.clip.frames[this.frame], img = this.images.get(path);
    if (!img) throw new Error(`Image not loaded: ${path}`);
    ctx.drawImage(img, Math.round(x), Math.round(y), width, height);
  }
  get state() { return { animation:this.animation, direction:this.direction, frame:this.frame, frameCount:this.clip.frames.length, finished:this.finished, playing:this.playing }; }
}

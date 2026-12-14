export class AnimationController {
  constructor(registry, { onMissing = () => {} } = {}) {
    this.registry = registry; this.onMissing = onMissing;
    this.name = null; this.frame = 0; this.elapsed = 0; this.finished = false;
  }
  play(name, { restart = false } = {}) {
    const entry = this.registry.animations?.[name];
    if (!entry || !Array.isArray(entry.frames) || entry.frames.length === 0) {
      this.name = null; this.frame = 0; this.elapsed = 0; this.finished = true;
      this.onMissing(name); return false;
    }
    if (this.name !== name || restart) { this.name = name; this.frame = 0; this.elapsed = 0; this.finished = false; }
    return true;
  }
  update(deltaMs) {
    if (!this.name || this.finished || !Number.isFinite(deltaMs) || deltaMs <= 0) return;
    const a = this.registry.animations[this.name], duration = Math.max(1, a.frameDurationMs || 83);
    this.elapsed += deltaMs;
    while (this.elapsed >= duration && !this.finished) {
      this.elapsed -= duration;
      if (this.frame + 1 < a.frames.length) this.frame++;
      else if (a.loop) this.frame = 0;
      else { this.finished = true; this.elapsed = 0; }
    }
  }
  getCurrent() {
    if (!this.name) return null;
    const a = this.registry.animations[this.name];
    return { name: this.name, frame: this.frame, frameCount: a.frames.length, path: a.frames[this.frame], finished: this.finished, status: a.status };
  }
}

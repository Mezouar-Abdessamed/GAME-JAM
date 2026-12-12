/**
 * Minimal engine-agnostic sprite animation loader for Manar.
 * Usage: const manar = await ManarSprite.load('./sprites.json');
 *        manar.select('idle'); manar.update(deltaSeconds); const frame = manar.currentFrame();
 * The host engine is responsible for drawing the returned image/URL and applying combat data.
 */
export class ManarSprite {
  constructor(manifest, baseUrl = '.') {
    this.manifest = manifest;
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.animation = null;
    this.animationName = null;
    this.frameIndex = 0;
    this.elapsed = 0;
    this.playing = true;
    this.loopOverride = null;
    this.cache = new Map();
  }
  static async load(manifestUrl = './sprites.json') {
    const response = await fetch(manifestUrl);
    if (!response.ok) throw new Error(`Unable to load sprite manifest: ${response.status}`);
    const manifest = await response.json();
    const base = new URL('.', new URL(manifestUrl, window.location.href)).href.replace(/\/$/, '');
    return new ManarSprite(manifest, base);
  }
  select(name, { restart = true } = {}) {
    const animation = this.manifest.animations?.[name];
    if (!animation) throw new Error(`Unknown Manar animation: ${name}`);
    this.animationName = name;
    this.animation = animation;
    if (restart) { this.frameIndex = 0; this.elapsed = 0; }
    this.playing = true;
    return this;
  }
  play() { this.playing = true; return this; }
  pause() { this.playing = false; return this; }
  setLoop(value) { this.loopOverride = Boolean(value); return this; }
  update(deltaSeconds) {
    if (!this.playing || !this.animation || this.animation.frames.length < 2) return;
    const frameDuration = 1 / Math.max(1, this.animation.fps || 8);
    this.elapsed += Math.max(0, deltaSeconds);
    while (this.elapsed >= frameDuration) {
      this.elapsed -= frameDuration;
      if (this.frameIndex + 1 < this.animation.frames.length) this.frameIndex++;
      else if (this.loopOverride ?? this.animation.loop) this.frameIndex = 0;
      else { this.playing = false; this.elapsed = 0; break; }
    }
  }
  currentFrame() {
    if (!this.animation) return null;
    const path = this.animation.frames[this.frameIndex];
    return `${this.baseUrl}/${path}`;
  }
  getFrameIndex() { return this.frameIndex; }
  getAnimationNames() { return Object.keys(this.manifest.animations || {}); }
}

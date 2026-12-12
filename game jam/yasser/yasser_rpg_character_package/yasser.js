/**
 * Yasser sprite animation loader — ES module.
 * Frames are loaded from sprites.json and individually stored as transparent PNGs.
 */
export class Yasser {
  constructor({ basePath = "./", manifestPath = "sprites.json", onError = console.error } = {}) {
    this.basePath = basePath.endsWith("/") ? basePath : `${basePath}/`;
    this.manifestPath = manifestPath;
    this.onError = onError;
    this.manifest = null;
    this.images = new Map();
    this.direction = "down";
    this.animation = "idle";
    this.frameIndex = 0;
    this.elapsed = 0;
    this.speed = 1;
    this.playing = true;
    this.loopOverride = null;
    this.finished = false;
    this.loaded = false;
  }
  async load() {
    const response = await fetch(this.basePath + this.manifestPath);
    if (!response.ok) throw new Error(`Yasser: could not load manifest (${response.status})`);
    this.manifest = await response.json();
    const paths = new Set();
    for (const animation of Object.values(this.manifest.animations || {}))
      for (const direction of Object.values(animation))
        for (const path of direction.frames || []) paths.add(path);
    for (const effect of Object.values(this.manifest.effects || {}))
      for (const path of effect.frames || []) paths.add(path);
    const results = await Promise.all([...paths].map(path => this.#loadImage(path)));
    const failures = results.filter(result => !result.ok);
    if (failures.length) {
      const error = new Error(`Yasser: ${failures.length} asset(s) failed: ${failures.map(x => x.path).join(", ")}`);
      this.onError(error);
      throw error;
    }
    this.loaded = true;
    this.setAnimation("idle", true);
    return this;
  }
  async #loadImage(path) {
    try {
      const image = new Image();
      image.src = this.basePath + path;
      await image.decode();
      this.images.set(path, image);
      return { ok: true, path };
    } catch (cause) {
      this.onError(new Error(`Yasser: missing or unreadable PNG: ${path}`, { cause }));
      return { ok: false, path };
    }
  }
  setDirection(direction) {
    if (!this.manifest?.directions.includes(direction)) throw new Error(`Yasser: unsupported direction: ${direction}`);
    this.direction = direction;
    this.frameIndex = 0; this.elapsed = 0; this.finished = false;
    return this;
  }
  setAnimation(animation, restart = true) {
    if (!this.manifest?.animations?.[animation]) throw new Error(`Yasser: unsupported animation: ${animation}`);
    if (restart || animation !== this.animation) {
      this.animation = animation; this.frameIndex = 0; this.elapsed = 0; this.finished = false;
    }
    return this;
  }
  setSpeed(multiplier) {
    if (!Number.isFinite(multiplier) || multiplier <= 0) throw new RangeError("Yasser: speed must be > 0");
    this.speed = multiplier; return this;
  }
  setLoop(loop) { this.loopOverride = Boolean(loop); return this; }
  play() { this.playing = true; return this; }
  pause() { this.playing = false; return this; }
  update(deltaTimeMs) {
    if (!this.loaded || !this.playing || this.finished) return;
    if (!Number.isFinite(deltaTimeMs) || deltaTimeMs < 0) throw new RangeError("Yasser: deltaTimeMs must be non-negative");
    const data = this.manifest.animations[this.animation][this.direction];
    const count = data.frames.length;
    const duration = data.frameDurationMs / this.speed;
    this.elapsed += deltaTimeMs;
    const shouldLoop = this.loopOverride ?? data.loop;
    if (count <= 1) {
      if (!shouldLoop && this.elapsed >= duration) this.finished = true;
      return;
    }
    while (this.elapsed >= duration) {
      this.elapsed -= duration;
      if (this.frameIndex < count - 1) this.frameIndex++;
      else if (shouldLoop) this.frameIndex = 0;
      else { this.finished = true; break; }
    }
  }
  draw(ctx, x, y, width = this.manifest.frameSize.width, height = this.manifest.frameSize.height) {
    if (!this.loaded) throw new Error("Yasser: call await load() before draw()");
    const data = this.manifest.animations[this.animation][this.direction];
    const path = data.frames[this.frameIndex];
    const image = this.images.get(path);
    if (!image) throw new Error(`Yasser: asset not loaded: ${path}`);
    const previous = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, Math.round(x), Math.round(y), width, height);
    ctx.imageSmoothingEnabled = previous;
  }
  drawEffect(ctx, group, effectIndex, x, y, width = 128, height = 128) {
    if (!this.loaded) throw new Error("Yasser: load assets before drawing effects");
    const effect = this.manifest.effects?.[group];
    if (!effect) throw new Error(`Yasser: unknown effect group: ${group}`);
    const index = Math.max(0, Math.min(effect.frames.length - 1, effectIndex));
    const path = effect.frames[index];
    const image = this.images.get(path);
    if (!image) throw new Error(`Yasser: effect asset not loaded: ${path}`);
    const previous = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, Math.round(x), Math.round(y), width, height);
    ctx.imageSmoothingEnabled = previous;
  }
  get state() {
    return { animation: this.animation, direction: this.direction, frameIndex: this.frameIndex, frameCount: this.manifest?.animations?.[this.animation]?.[this.direction]?.frames?.length ?? 0, finished: this.finished, loaded: this.loaded };
  }
}
export default Yasser;

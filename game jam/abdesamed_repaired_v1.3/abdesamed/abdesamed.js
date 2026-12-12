/**
 * Abdesamed / Frostbound - HTML Canvas 2D sprite helper
 * Loads sprites.json and its PNG frames. No framework required.
 */
export class Abdesamed {
  constructor(manifest, frames) {
    this.manifest = manifest;
    this.frames = frames; // Map: "animation/direction" -> HTMLImageElement[]
    this.animation = "idle";
    this.direction = "down";
    this.frameIndex = 0;
    this.elapsed = 0;
    this.playbackRate = 1;
    this.finished = false;
  }

  static async load(baseUrl = "./", manifestUrl = "sprites.json") {
    const root = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
    const response = await fetch(root + manifestUrl);
    if (!response.ok) throw new Error(`Could not load ${root + manifestUrl}: HTTP ${response.status}`);
    const manifest = await response.json();
    const frames = new Map();
    const jobs = [];

    for (const [animation, byDirection] of Object.entries(manifest.animations || {})) {
      for (const [direction, config] of Object.entries(byDirection)) {
        const key = `${animation}/${direction}`;
        const images = [];
        frames.set(key, images);
        for (const [frameIndex, relativePath] of (config.frames || []).entries()) {
          jobs.push(new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => { images[frameIndex] = img; resolve(); };
            img.onerror = () => reject(new Error(`Failed to load sprite frame: ${root + relativePath}`));
            img.src = root + relativePath;
          }));
        }
      }
    }
    try {
      await Promise.all(jobs);
    } catch (error) {
      throw new Error(`Abdesamed asset loading failed. ${error.message}`);
    }
    return new Abdesamed(manifest, frames);
  }

  setAnimation(name, { restart = true } = {}) {
    if (!this.manifest.animations[name]) throw new Error(`Unknown animation: ${name}`);
    if (this.animation !== name || restart) {
      this.animation = name;
      this.frameIndex = 0;
      this.elapsed = 0;
      this.finished = false;
    }
    return this;
  }

  setDirection(direction) {
    if (!this.manifest.directions.includes(direction)) {
      throw new Error(`Unknown direction "${direction}". Expected one of: ${this.manifest.directions.join(", ")}`);
    }
    this.direction = direction;
    this.frameIndex = 0;
    this.elapsed = 0;
    this.finished = false;
    return this;
  }

  setPlaybackRate(rate = 1) {
    if (!Number.isFinite(rate) || rate <= 0) throw new Error("playback rate must be a positive number");
    this.playbackRate = rate;
    return this;
  }

  update(deltaMs) {
    if (this.finished) return;
    const config = this._config();
    const frames = this._frames();
    if (!frames.length || frames.length === 1) return;
    this.elapsed += Math.max(0, deltaMs) * this.playbackRate;
    const durationAt = index => config.frameDurations?.[index] ?? config.frameDuration ?? 150;
    while (this.elapsed >= durationAt(this.frameIndex)) {
      this.elapsed -= durationAt(this.frameIndex);
      if (this.frameIndex + 1 < frames.length) {
        this.frameIndex++;
      } else if (config.loop !== false) {
        this.frameIndex = 0;
      } else {
        this.finished = true;
        this.frameIndex = frames.length - 1;
        break;
      }
    }
  }

  draw(ctx, x, y, options = {}) {
    const frames = this._frames();
    const img = frames[this.frameIndex] || frames[0];
    if (!img) return;
    const w = options.width ?? this.manifest.frameWidth;
    const h = options.height ?? this.manifest.frameHeight;
    const anchor = options.anchor || "bottom-center";
    let dx = x, dy = y;
    if (anchor === "bottom-center") { dx -= w / 2; dy -= h; }
    else if (anchor === "center") { dx -= w / 2; dy -= h / 2; }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = options.alpha ?? 1;
    ctx.drawImage(img, Math.round(dx), Math.round(dy), w, h);
    ctx.restore();
  }

  _config() {
    return this.manifest.animations[this.animation][this.direction];
  }
  _frames() {
    return this.frames.get(`${this.animation}/${this.direction}`) || [];
  }
}

/** Abdesamed production runtime helpers. ES module; no engine dependency. */
import { directionFromVector } from "./direction-controller.js";
import { drawFrame, frameDuration } from "../abdesamed.js";

export { directionFromVector };
const DIRS = ['up','up-right','right','down-right','down','down-left','left','up-left'];
export function normalizeVector(x, y) {
  const length = Math.hypot(x, y);
  return length > 1 ? {x:x/length, y:y/length} : {x,y};
}
export class CharacterAnimator {
  constructor(manifest, imageLoader) {
    this.manifest = manifest; this.imageLoader = imageLoader;
    this.mode='overworld'; this.action='idle'; this.direction='down'; this.facing='right';
    this.frame=0; this.elapsed=0; this.playing=true; this.speed=1; this.current=null;
    this.request = 0;
  }
  setMode(mode) {
    if (!['overworld','combat'].includes(mode)) throw new Error('Unknown mode: '+mode);
    this.mode=mode; this.frame=0; this.elapsed=0; this.current=null; this.loading=null; this.request++;
  }
  setDirection(direction) {
    if (!DIRS.includes(direction)) throw new Error('Invalid overworld direction: '+direction);
    if (direction === this.direction) return;
    this.direction = direction;
    if (this.mode === 'overworld' && (this.current || this.loading)) return this.play(this.action);
  }
  setFacing(facing) { if (!['left','right'].includes(facing)) throw new Error('Invalid combat facing: '+facing); this.facing=facing; }
  async play(action) {
    if (this.mode !== 'overworld') throw new Error(`Combat artwork is not included for action "${action}" (${this.facing}).`);
    const entry=this.manifest.animations?.[action]?.[this.direction];
    if (!entry || !Array.isArray(entry.frames) || !entry.frames.length)
      throw new Error(`Missing animation: ${this.mode}/${action}/${this.direction}`);
    const request = ++this.request;
    this.action = action;
    this.current = null;
    const loading = Promise.all(entry.frames.map(p=>this.imageLoader(p)));
    this.loading = loading;
    const images = await loading.finally(() => {
      if (this.loading === loading) this.loading = null;
    });
    if (request !== this.request) return null;
    this.current={entry,images}; this.frame=0; this.elapsed=0; this.playing=true; return this.current;
  }
  update(deltaMs) {
    if (!this.playing || !this.current || !Number.isFinite(deltaMs) || deltaMs<0) return;
    if (!Number.isFinite(this.speed) || this.speed <= 0) return;
    const duration=Math.max(1,frameDuration(this.current.entry)/this.speed);
    this.elapsed+=deltaMs;
    if (this.current.entry.loop) this.elapsed %= duration * this.current.images.length;
    while (this.elapsed>=duration) {
      this.elapsed-=duration;
      if (this.frame+1<this.current.images.length) this.frame++;
      else if (this.current.entry.loop) this.frame=0;
      else { this.frame=this.current.images.length-1; this.playing=false; break; }
    }
  }
  draw(ctx, x, y, scale = 1) {
    const img = this.image;
    if (img) drawFrame(ctx, img, x, y, img.width * scale, img.height * scale, this.action, this.direction, "feet");
  }
  get image() { return this.current?.images?.[this.frame] ?? null; }
  get status() { return this.current ? 'loaded' : 'not-loaded'; }
}

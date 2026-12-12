/** Abdesamed production runtime helpers. ES module; no engine dependency. */
import { directionFromVector as resolveDirection } from "./direction-controller.js";
const DIRS = ['up','up-right','right','down-right','down','down-left','left','up-left'];
export function directionFromVector(x, y, last='down') { return resolveDirection(x,y,last); }
export function normalizeVector(x, y) {
  const length = Math.hypot(x, y);
  return length > 1 ? {x:x/length, y:y/length} : {x,y};
}
export class CharacterAnimator {
  constructor(manifest, imageLoader) {
    this.manifest = manifest; this.imageLoader = imageLoader;
    this.mode='overworld'; this.action='idle'; this.direction='down'; this.facing='right';
    this.frame=0; this.elapsed=0; this.playing=true; this.speed=1; this.current=null;
  }
  setMode(mode) { if (!['overworld','combat'].includes(mode)) throw new Error('Unknown mode: '+mode); this.mode=mode; this.frame=0; this.elapsed=0; }
  setDirection(direction) { if (!DIRS.includes(direction)) throw new Error('Invalid overworld direction: '+direction); this.direction=direction; this.frame=0; this.elapsed=0; this.playing=true; }
  setFacing(facing) { if (!['left','right'].includes(facing)) throw new Error('Invalid combat facing: '+facing); this.facing=facing; }
  async play(action) {
    this.action=action;
    const path=this.mode==='overworld' ? `frames/${action}/${this.direction}/` : null;
    if (!path) throw new Error(`Combat artwork is not included for action "${action}" (${this.facing}).`);
    const entry=this.manifest.animations?.[action]?.[this.direction];
    if (!entry || !Array.isArray(entry.frames) || !entry.frames.length)
      throw new Error(`Missing animation: ${this.mode}/${action}/${this.direction}`);
    const images=await Promise.all(entry.frames.map(p=>this.imageLoader(p)));
    this.current={entry,images}; this.frame=0; this.elapsed=0; this.playing=true; return this.current;
  }
  update(deltaMs) {
    if (!this.playing || !this.current || !Number.isFinite(deltaMs) || deltaMs<0) return;
    const entry=this.current.entry;
    const duration= i => Math.max(1,(entry.frameDurations?.[i] ?? entry.frameDurationMs ?? entry.frameDuration ?? 120)/this.speed);
    this.elapsed+=deltaMs;
    while (this.elapsed>=duration(this.frame)) {
      this.elapsed-=duration(this.frame);
      if (this.frame+1<this.current.images.length) this.frame++;
      else if (entry.loop) this.frame=0;
      else { this.frame=this.current.images.length-1; this.playing=false; break; }
    }
  }
  get image() { return this.current?.images?.[this.frame] ?? null; }
  get status() { return this.current ? 'loaded' : 'not-loaded'; }
}

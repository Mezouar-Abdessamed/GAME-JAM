export class AnimationController {
  constructor(registry, baseUrl = ".") {
    this.registry = registry.animations || registry;
    this.baseUrl = new URL(baseUrl, document.baseURI);
    this.name = null; this.index = 0; this.elapsedMs = 0; this.playing = false;
    this.loopOverride = null; this.onComplete = null;
  }
  select(name, { restart = true, loop = null } = {}) {
    const item = this.registry[name];
    if (!item) throw new Error(`Animation not found: ${name}`);
    if (!Array.isArray(item.frames) || !item.frames.length) throw new Error(`Animation has no frames: ${name}`);
    this.name = name;
    if (restart) { this.index = 0; this.elapsedMs = 0; }
    this.loopOverride = loop; this.playing = true;
    return item;
  }
  play(){ if(this.name) this.playing=true; }
  pause(){ this.playing=false; }
  setLoop(value){ this.loopOverride=Boolean(value); }
  update(deltaMs) {
    if (!this.playing || !this.name) return;
    const item=this.registry[this.name], duration=Math.max(1,item.frameDurationMs || 125);
    this.elapsedMs += Math.max(0, Math.min(deltaMs, 250));
    while(this.elapsedMs >= duration && this.playing) {
      this.elapsedMs -= duration;
      if(this.index < item.frames.length-1) this.index++;
      else if(this.loopOverride ?? item.loop) this.index=0;
      else { this.playing=false; this.elapsedMs=0; this.onComplete?.(this.name); }
    }
  }
  step(delta) {
    if(!this.name) return;
    const frames=this.registry[this.name].frames;
    this.index=Math.max(0,Math.min(frames.length-1,this.index+delta)); this.elapsedMs=0;
  }
  currentFramePath() {
    if(!this.name) return null;
    return new URL(this.registry[this.name].frames[this.index],this.baseUrl).href;
  }
  get state(){ return {name:this.name,index:this.index,playing:this.playing,frameCount:this.name?this.registry[this.name].frames.length:0}; }
}

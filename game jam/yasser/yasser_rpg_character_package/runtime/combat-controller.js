// Browser-native side-scrolling combat animation controller.
export class CombatController {
  constructor(config, imageLoader = (src) => { const i = new Image(); i.src = src; return i; }) {
    this.config = config; this.imageLoader = imageLoader;
    this.facing = 'right'; this.animation = 'idle'; this.frame = 0; this.elapsed = 0;
    this.playing = true; this.speed = 1; this.images = new Map();
  }
  setFacing(value) { if (!['left','right'].includes(value)) throw new Error(`Invalid facing: ${value}`); this.facing=value; return this; }
  setAnimation(name) {
    const clip=this.config.animations?.[name]?.[this.facing];
    if (!clip) throw new Error(`Combat animation '${name}' is not available for ${this.facing}`);
    this.animation=name; this.frame=0; this.elapsed=0; this.playing=true; return this;
  }
  getClip() { return this.config.animations?.[this.animation]?.[this.facing] ?? null; }
  async preload() {
    const urls=[...new Set(Object.values(this.config.animations||{}).flatMap(byFacing=>Object.values(byFacing).flatMap(c=>c.frames||[])))];
    await Promise.all(urls.map(src=>new Promise((resolve,reject)=>{
      const img=this.imageLoader(src); img.onload=()=>{this.images.set(src,img);resolve();};
      img.onerror=()=>reject(new Error(`Failed to load combat frame: ${src}`));
      if (img.complete && img.naturalWidth) {this.images.set(src,img);resolve();}
    })));
  }
  update(deltaMs) {
    const clip=this.getClip(); if (!clip || !this.playing || clip.frames.length<2) return;
    this.elapsed += Math.max(0,deltaMs)*this.speed;
    const duration=clip.frameDurationMs||120;
    while(this.elapsed>=duration) {
      this.elapsed-=duration;
      if(this.frame+1<clip.frames.length) this.frame++;
      else if(clip.loop) this.frame=0;
      else {this.frame=clip.frames.length-1;this.playing=false;break;}
    }
  }
  draw(ctx,x,y,width,height) {
    const clip=this.getClip(); if(!clip) return false;
    const src=clip.frames[this.frame]; const img=this.images.get(src);
    if(!img?.complete || !img.naturalWidth) return false;
    ctx.drawImage(img,x,y,width,height); return true;
  }
  getFramePath() { return this.getClip()?.frames[this.frame] ?? null; }
}

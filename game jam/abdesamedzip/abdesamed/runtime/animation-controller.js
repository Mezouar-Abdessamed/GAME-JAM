import { drawFrame, frameDuration } from "../abdesamed.js";

/** Small stateful frame player for the supplied sprites.json manifest. */
export class AnimationController {
  constructor(manifest, images) { this.manifest=manifest; this.images=images; this.animation="idle"; this.direction="down"; this.frame=0; this.elapsed=0; this.rate=1; this.done=false; this.paused=false; }
  setAnimation(name, restart=true) { if(!this.manifest.animations[name]) throw new Error(`Unknown animation: ${name}`); if(restart || name!==this.animation){this.animation=name;this.frame=0;this.elapsed=0;this.done=false;} }
  setDirection(direction) { if(!this.manifest.directions.includes(direction)) throw new Error(`Unknown direction: ${direction}`); this.direction=direction; }
  update(dt) { if(this.paused || this.done || !Number.isFinite(dt)) return; const c=this.config(); const fs=this.frames(); if(!fs.length)return; this.elapsed+=Math.max(0,dt)*this.rate; const duration=frameDuration(c); if(c.loop!==false)this.elapsed%=duration*fs.length; while(this.elapsed>=duration){this.elapsed-=duration;if(this.frame<fs.length-1)this.frame++;else if(c.loop!==false)this.frame=0;else{this.done=true;break;}} }
  draw(ctx,x,y,scale=2) {
    const img=this.frames()[this.frame] ?? this.frames()[0];
    if (img) drawFrame(ctx,img,x,y,img.width*scale,img.height*scale,this.animation,this.direction,"feet");
  }
  config(){return this.manifest.animations[this.animation][this.direction];}
  frames(){return this.images.get(`${this.animation}/${this.direction}`)||[];}
}

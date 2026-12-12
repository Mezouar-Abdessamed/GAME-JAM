/** Stateful frame player for the supplied sprites.json manifest. */
export class AnimationController {
  constructor(manifest, images) { this.manifest=manifest; this.images=images; this.animation="idle"; this.direction="down"; this.frame=0; this.elapsed=0; this.rate=1; this.done=false; this.paused=false; }
  setAnimation(name, restart=true) { if(!this.manifest.animations[name]) throw new Error(`Unknown animation: ${name}`); if(restart || name!==this.animation){this.animation=name;this.frame=0;this.elapsed=0;this.done=false;} }
  setDirection(direction) { if(!this.manifest.directions.includes(direction)) throw new Error(`Unknown direction: ${direction}`); this.direction=direction; this.frame=0; this.elapsed=0; this.done=false; }
  update(dt) {
    if(this.paused || this.done) return;
    const c=this.config(), fs=this.frames(); if(!fs.length) return;
    this.elapsed+=Math.max(0,dt)*this.rate;
    const durationAt = i => Math.max(1,(c.frameDurations?.[i] ?? c.frameDuration ?? 150));
    while(this.elapsed>=durationAt(this.frame)) {
      this.elapsed-=durationAt(this.frame);
      if(this.frame<fs.length-1) this.frame++;
      else if(c.loop!==false) this.frame=0;
      else { this.done=true; break; }
    }
  }
  draw(ctx,x,y,scale=2) { const img=this.frames()[this.frame]; if(!img)return; ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(img,Math.round(x-img.width*scale/2),Math.round(y-img.height*scale),img.width*scale,img.height*scale);ctx.restore(); }
  config(){return this.manifest.animations[this.animation][this.direction];}
  frames(){return this.images.get(`${this.animation}/${this.direction}`)||[];}
}

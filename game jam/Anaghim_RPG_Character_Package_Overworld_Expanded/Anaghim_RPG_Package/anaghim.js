export class Anaghim {
  constructor(basePath="./", manifestPath="sprites.json") {
    this.basePath=basePath.endsWith("/")?basePath:basePath+"/";
    this.manifestPath=manifestPath; this.manifest=null; this.images=new Map();
    this.direction="down"; this.animation="idle"; this.frameIndex=0; this.elapsed=0;
    this.speed=1; this.playing=true; this.loaded=false; this.error=null; this.loopOverride=undefined;
  }
  async load() {
    try {
      const r=await fetch(this.basePath+this.manifestPath);
      if(!r.ok) throw new Error(`Manifest load failed (${r.status}): ${this.manifestPath}`);
      this.manifest=await r.json(); const paths=new Set();
      for(const dirs of Object.values(this.manifest.animations||{}))
        for(const data of Object.values(dirs)) for(const p of data.frames||[]) paths.add(p);
      for(const list of Object.values(this.manifest.effects||{})) for(const p of list) paths.add(p);
      await Promise.all([...paths].map(path=>new Promise((resolve,reject)=>{
        const img=new Image(); img.onload=()=>{this.images.set(path,img);resolve();};
        img.onerror=()=>reject(new Error(`PNG failed to load: ${path}`));
        img.src=this.basePath+path;
      })));
      this.loaded=true; return this;
    } catch(e) { this.error=e; throw e; }
  }
  setAnimation(name,{loop}={}) {
    if(!this.manifest?.animations?.[name]) throw new Error(`Unknown animation: ${name}`);
    this.animation=name; this.frameIndex=0; this.elapsed=0; this.playing=true; this.loopOverride=loop;
  }
  setDirection(direction) {
    if(!this.manifest?.directions?.includes(direction)) throw new Error(`Unknown direction: ${direction}`);
    this.direction=direction;
  }
  update(deltaSeconds) {
    if(!this.loaded||!this.playing) return;
    const group=this.manifest.animations[this.animation];
    const data=group[this.direction]||group.side||Object.values(group)[0];
    if(!data||data.frames.length<2) return;
    this.elapsed+=Math.max(0,deltaSeconds)*this.speed;
    const step=(data.frameDuration||150)/1000;
    while(this.elapsed>=step) {
      this.elapsed-=step; this.frameIndex++;
      if(this.frameIndex>=data.frames.length) {
        if(this.loopOverride??data.loop) this.frameIndex=0;
        else {this.frameIndex=data.frames.length-1;this.playing=false;break;}
      }
    }
  }
  draw(ctx,x,y,width=128,height=128) {
    if(!this.loaded) {if(this.error) throw this.error; return;}
    const group=this.manifest.animations[this.animation];
    const data=group[this.direction]||group.side||Object.values(group)[0];
    if(!data?.frames?.length) throw new Error(`No frames for ${this.animation}/${this.direction}`);
    const path=data.frames[Math.min(this.frameIndex,data.frames.length-1)],img=this.images.get(path);
    if(!img) throw new Error(`Missing loaded image: ${path}`);
    ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(img,x,y,width,height); ctx.restore();
  }
}

export class AnimationPlayer {
 constructor(manifest, baseUrl="../"){this.manifest=manifest;this.baseUrl=new URL(baseUrl,import.meta.url);this.cache=new Map();this.name="idle";this.index=0;this.elapsed=0;this.fps=8;}
 async set(name){const a=this.manifest.animations[name];if(!a)throw Error(`Unknown animation: ${name}`);this.name=name;this.index=0;this.elapsed=0;this.fps=a.fps||8;await Promise.all(a.frameFiles.map(p=>this.get(p)));return a;}
 async get(path){if(!this.cache.has(path)){const im=new Image();im.src=new URL(path,this.baseUrl).href;this.cache.set(path,im.decode().then(()=>im));}return this.cache.get(path);}
 update(dt){const a=this.manifest.animations[this.name];if(!a||a.frameFiles.length<2)return;this.elapsed+=dt;const step=1/this.fps;while(this.elapsed>=step){this.elapsed-=step;this.index=a.loop?(this.index+1)%a.frameFiles.length:Math.min(this.index+1,a.frameFiles.length-1);}}
 async draw(ctx,x,y,w,h,flip=false){const a=this.manifest.animations[this.name];if(!a||!a.frameFiles.length)return;const im=await this.get(a.frameFiles[this.index]);ctx.save();if(flip){ctx.translate(x+w,y);ctx.scale(-1,1);ctx.drawImage(im,0,0,w,h);}else ctx.drawImage(im,x,y,w,h);ctx.restore();}
 get current(){return this.manifest.animations[this.name];}
}

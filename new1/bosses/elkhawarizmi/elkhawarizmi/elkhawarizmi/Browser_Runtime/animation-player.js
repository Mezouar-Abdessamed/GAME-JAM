export class AnimationPlayer {
 constructor(manifest,onFrame=()=>{}){this.manifest=manifest;this.onFrame=onFrame;this.name=null;this.index=0;this.elapsed=0;this.playing=false;this.speed=1;}
 play(name,restart=true){if(!this.manifest[name])throw new Error(`Unknown animation: ${name}`);if(restart||this.name!==name){this.name=name;this.index=0;this.elapsed=0;this.onFrame(this.current,0,name);}this.playing=true;}
 pause(){this.playing=false;}resume(){if(this.name)this.playing=true;}setSpeed(v){this.speed=Math.max(.05,Math.min(4,v));}
 update(dt){if(!this.playing||!this.name)return;const a=this.manifest[this.name],step=1/(a.fps*this.speed);this.elapsed+=dt;while(this.elapsed>=step){this.elapsed-=step;this.index++;if(this.index>=a.frames.length){if(a.loop)this.index=0;else{this.index=a.frames.length-1;this.playing=false;}}this.onFrame(this.current,this.index,this.name);}}
 get current(){return this.name?this.manifest[this.name].frames[this.index]:null;}
}

export class AnimationController {
  constructor(bundle) { this.bundle = bundle; this.mode = "overworld"; this.action = "idle"; this.direction = "down"; this.facing = "right"; this.index = 0; this.elapsed = 0; this.speed = 1; this.playing = true; this.warnings = []; }
  select({mode=this.mode, action=this.action, direction=this.direction, facing=this.facing}={}) {
    this.mode=mode; this.action=action; this.direction=direction; this.facing=facing; this.index=0; this.elapsed=0; this.playing=true;
    const data=this.getData();
    if (!data) { this.playing=false; this.warnings.push(`Missing animation: ${mode}/${action}/${mode==="combat"?facing:direction}`); return false; }
    return true;
  }
  getData() {
    const group=this.bundle.manifest.animations?.[this.action];
    if (!group) return null;
    const key=this.mode==="combat" ? (this.facing==="right" ? "side" : "__independent_left_required__") : this.direction;
    return group[key] || null;
  }
  getFramePath() { const d=this.getData(); return d?.frames?.[Math.min(this.index,d.frames.length-1)] || null; }
  getFrame() { const p=this.getFramePath(); return p ? this.bundle.images.get(p) || null : null; }
  update(dt) {
    const d=this.getData(); if (!d || !this.playing || d.frames.length < 2) return;
    this.elapsed += Math.max(0,dt) * this.speed;
    const step=(d.frameDuration || 150)/1000;
    while (this.elapsed >= step && this.playing) {
      this.elapsed -= step; this.index++;
      if (this.index >= d.frames.length) {
        if (d.loop) this.index=0;
        else { this.index=d.frames.length-1; this.playing=false; }
      }
    }
  }
  draw(ctx,x,y,w=128,h=128) {
    const img=this.getFrame();
    if (!img) return false;
    ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(img,x,y,w,h); ctx.restore(); return true;
  }
  step(delta) { const d=this.getData(); if (!d) return; this.playing=false; this.index=Math.max(0,Math.min(d.frames.length-1,this.index+delta)); }
  getStatus() { return this.getData() ? (this.getData().frames.length===1 ? "REFERENCE / STILL POSE" : "PARTIAL EXISTING SEQUENCE") : "MISSING"; }
}

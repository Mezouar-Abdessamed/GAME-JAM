import {loadCharacter} from "../runtime/character-loader.js";
import {AnimationController} from "../runtime/animation-controller.js";
const $=s=>document.querySelector(s);
const modeEl=$("#mode"),actionEl=$("#action"),directionEl=$("#direction"),canvas=$("#view"),ctx=canvas.getContext("2d");
const manifest=await fetch("../sprites.json").then(r=>{if(!r.ok)throw Error("Could not load sprites.json");return r.json()});
const bundle=await loadCharacter("../","sprites.json");
const ctl=new AnimationController(bundle); let last=0,raf=0;
const overworldActions=["idle","walk","run","turn","jump","land","interact","talk","pickup","hurt","death"];
const combatActions=["idle","walk","run","attack","sonic_break","last_echo","hurt","die","jump","rise","fall","land","heavy_attack","combo_1","combo_2","combo_3","block","dodge","roll","knockback","knockdown","get_up","victory","entrance","exit"];
function updateSelectors(){
 const mode=modeEl.value; actionEl.replaceChildren();
 const keys=mode==="overworld"?overworldActions:combatActions;
 keys.forEach(k=>actionEl.add(new Option(k,k)));
 directionEl.replaceChildren();
 (mode==="overworld"?manifest.directions:["right","left"]).forEach(k=>directionEl.add(new Option(k,k)));
 select();
}
function select(){
 const mode=modeEl.value, action=actionEl.value, dir=directionEl.value;
 ctl.select({mode,action,direction:dir,facing:dir});
 $("#current").textContent=`${mode} / ${action} / ${dir}`;
 const status=ctl.getStatus(); $("#status").textContent=status; $("#status").className=status==="MISSING"?"missing":"partial";
 $("#meta").textContent=ctl.getData()?.sourceType==="derived-horizontal-mirror"
 ? `Left-facing frames: horizontally mirrored from the original right-facing source (${ctl.getData()?.frames?.length||0} frames). Check weapon/effect orientation.`
 : ctl.getData()?.sourceType==="procedural-pixel-deformation"
 ? `Procedural pixel deformation from original directional pose: ${ctl.getData()?.frames?.length||0} frames. Subtle bob/sway; not redrawn limb animation.`
 : `Source: ${ctl.getData()?.frames?.length||0} frame(s); ${ctl.getData()?.loop?"looping":"non-looping"}`;
 $("#warning").textContent=ctl.getData()?"":"MISSING ASSET — this selection is intentionally not replaced by another direction or animation.";
}
modeEl.onchange=updateSelectors; actionEl.onchange=select; directionEl.onchange=select;
$("#speed").oninput=e=>{ctl.speed=+e.target.value;$("#speedVal").textContent=ctl.speed+"×"};
$("#play").onclick=()=>{ctl.playing=!ctl.playing;$("#play").textContent=ctl.playing?"Pause":"Play"};
$("#prev").onclick=()=>ctl.step(-1);$("#next").onclick=()=>ctl.step(1);
function draw(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;ctl.update(dt);ctx.clearRect(0,0,256,256);
 const d=ctl.getData(); if(d){ctl.draw(ctx,64,64,128,128);
 if($("#pivot").checked){ctx.strokeStyle="#00a6ff";ctx.beginPath();ctx.moveTo(120,48);ctx.lineTo(136,48);ctx.moveTo(128,40);ctx.lineTo(128,56);ctx.stroke();}
 if($("#ground").checked){ctx.strokeStyle="#00aa55";ctx.beginPath();ctx.moveTo(0,192);ctx.lineTo(256,192);ctx.stroke();}
 if($("#boxes").checked){ctx.strokeStyle="#ff3333";ctx.strokeRect(92,76,72,80);}
 } else {ctx.fillStyle="#fff";ctx.font="13px system-ui";ctx.fillText("Animation missing",70,128);}
 $("#counter").textContent=`${d?ctl.index+1:0} / ${d?.frames.length||0}`;raf=requestAnimationFrame(draw);}
updateSelectors(); requestAnimationFrame(draw);
const inv=$("#inventory");
for(const [name,dirs] of Object.entries(manifest.animations)){
 for(const [dir,data] of Object.entries(dirs)){
 const card=document.createElement("article");card.innerHTML=`<strong>${name} — ${dir}</strong><small>${data.frames.length} frames · ${data.frameDuration} ms · ${data.loop?"loop":"once"}</small><small>128×128 RGBA PNG · ${data.sourceType==="derived-horizontal-mirror"?"derived horizontal mirror":data.sourceType==="procedural-pixel-deformation"?"procedural bob/sway":"source frames"}</small>`;inv.append(card);
 }}
if(bundle.errors.length)$("#warning").textContent=bundle.errors.join(" | ");

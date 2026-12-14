import {loadCharacter} from "../Browser_Runtime/character-loader.js";
const data=await loadCharacter("../");const canvas=document.querySelector("#stage"),ctx=canvas.getContext("2d");
const select=document.querySelector("#anim");const names=Object.keys(data.animations);
for(const n of names){const o=document.createElement("option");o.value=n;o.textContent=n.replaceAll("_"," ");select.append(o);}
let name="idle",index=0,playing=true,elapsed=0,last=performance.now(),images=new Map(),fps=12;
async function frameImage(path){if(images.has(path))return images.get(path);const im=new Image();im.src="../"+path;await im.decode();images.set(path,im);return im;}
function setAnim(n){name=n;index=0;select.value=n;}
select.onchange=()=>setAnim(select.value);document.querySelector("#play").onclick=e=>{playing=!playing;e.target.textContent=playing?"Pause":"Play";};
document.querySelector("#fps").oninput=e=>fps=+e.target.value;
document.querySelector("#prev").onclick=()=>index=Math.max(0,index-1);
document.querySelector("#next").onclick=()=>index=(index+1)%data.animations[name].frames.length;
const ab=document.querySelector("#abilities");data.abilities.forEach((a,i)=>{const b=document.createElement("button");b.textContent=`${i+1}. ${a.name}`;b.onclick=()=>setAnim(a.id==="judicial_exile"?"judicial_exile_ultimate":a.id);ab.append(b);});
window.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")setAnim("walk_backward");if(e.key==="ArrowRight")setAnim("walk_forward");if(e.code==="Space")setAnim("jump_ascending");if("12345".includes(e.key)){const a=data.abilities[+e.key-1];setAnim(a.id==="judicial_exile"?"judicial_exile_ultimate":a.id);}});
async function draw(now){const dt=(now-last)/1000;last=now;const a=data.animations[name];if(playing){elapsed+=dt;if(elapsed>=1/fps){elapsed=0;index++;if(index>=a.frames.length)index=a.loop?0:a.frames.length-1;}}
ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#21151f";ctx.fillRect(0,0,canvas.width,canvas.height);
ctx.strokeStyle="#a77a51";ctx.lineWidth=2;for(let x=0;x<canvas.width;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,canvas.height);ctx.stroke();}
ctx.fillStyle="#e4c99b";ctx.font="26px Georgia";ctx.fillText("DISCIPLINARY CHAMBER",28,48);
try{const im=await frameImage(a.frames[index]);ctx.drawImage(im,canvas.width/2-110,90,220,320);}catch(e){ctx.fillStyle="white";ctx.fillText("Frame unavailable",canvas.width/2-100,260);}
ctx.fillStyle="#f0c68b";ctx.font="18px system-ui";ctx.fillText(`${name}  ·  frame ${index+1}/${a.frames.length}  ·  ${fps} FPS`,28,canvas.height-28);
requestAnimationFrame(draw);}
requestAnimationFrame(draw);
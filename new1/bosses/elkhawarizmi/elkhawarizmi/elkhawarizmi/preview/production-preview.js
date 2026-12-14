const $=id=>document.getElementById(id);
const canvas=$("canvas"),ctx=canvas.getContext("2d");
let registry=null, mode="combat", name="idle", frame=0, playing=true, elapsed=0, last=0, speed=1, currentImage=null;
const frameCache=new Map();
async function json(path){const r=await fetch(`../${path}`);if(!r.ok)throw Error(`Cannot load ${path}`);return r.json()}
function animNames(){return mode==="combat"?Object.keys(registry.animations):Object.keys(registry.overworld.animations)}
function setOptions(){const sel=$("animation");sel.innerHTML="";for(const n of animNames()){const o=document.createElement("option");o.value=n;o.textContent=n;sel.append(o)}name=sel.value;frame=0;refresh()}
function getEntry(){return mode==="combat"?registry.animations[name]:registry.overworld.animations[name]}
function setWarning(t){$("warning").textContent=t}
async function loadFrame(){
 const a=getEntry();if(!a||!a.frames?.length){currentImage=null;return}
 const path=a.frames[frame%a.frames.length];
 if(!frameCache.has(path)){const im=new Image();im.src=`../${path}`;await im.decode();frameCache.set(path,im)}
 currentImage=frameCache.get(path);
}
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if($("checker").checked){for(let y=0;y<480;y+=24)for(let x=0;x<640;x+=24){ctx.fillStyle=((x/24+y/24)%2)?"#34333d":"#282730";ctx.fillRect(x,y,24,24)}}
 const a=getEntry();
 if(mode==="overworld"||!a?.frames?.length||$("facing").value==="left"){
  $("missing").hidden=false;canvas.hidden=true;
  $("missing").textContent=mode==="overworld"?`MISSING ARTWORK: ${name}. No top-down directional frame is supplied. This is deliberately not replaced with a side-view sprite.`:"LEFT-FACING ARTWORK NOT SUPPLIED. No automatic mirror is used.";
  $("meta").textContent=`Mode: ${mode} · State: ${name} · Status: missing`;
  setWarning("Missing assets are shown as missing; no fallback sprite is substituted.");return;
 }
 $("missing").hidden=true;canvas.hidden=false;
 const im=currentImage;
 if(im){const scale=Math.min(3,Math.floor(Math.min(520/im.width,390/im.height)));const w=im.width*Math.max(1,scale),h=im.height*Math.max(1,scale);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,(640-w)/2,(480-h)/2,w,h);
 if($("guides").checked){const px=320,py=(480-h)/2+h*.82,gy=(480-h)/2+h*(157/192);ctx.strokeStyle="#7de0c1";ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,480);ctx.moveTo(0,gy);ctx.lineTo(640,gy);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#f5ce76";ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);ctx.fill()}}
 $("meta").textContent=`Mode: combat · Animation: ${name} · Facing: right source orientation unverified · Frame: ${frame+1}/${a.frames.length} · Frame size: 160×192 · Status: ${a.status}`;
 setWarning("Frames are atlas-derived pose crops; visible fragments and animation quality require an artist pass.");
}
async function refresh(){await loadFrame();draw()}
function tick(t){if(!last)last=t;const dt=t-last;last=t;if(playing&&mode==="combat"){const a=getEntry();if(a?.frames?.length){elapsed+=dt*speed;const dur=a.frameDurationMs||83;while(elapsed>=dur){elapsed-=dur;frame=(frame+1)%a.frames.length;refresh()}}}requestAnimationFrame(tick)}
$("mode").onchange=e=>{mode=e.target.value;$("facing").disabled=mode!=="combat";setOptions()};
$("animation").onchange=e=>{name=e.target.value;frame=0;elapsed=0;refresh()};
$("facing").onchange=()=>{refresh()};
$("speed").oninput=e=>{speed=Number(e.target.value);$("speedOut").textContent=`${speed}×`};
$("play").onclick=()=>{playing=!playing;$("play").textContent=playing?"Pause":"Play"};
$("prev").onclick=()=>{const a=getEntry();if(a?.frames?.length){frame=(frame-1+a.frames.length)%a.frames.length;refresh()}};
$("next").onclick=()=>{const a=getEntry();if(a?.frames?.length){frame=(frame+1)%a.frames.length;refresh()}};
$("checker").onchange=draw;$("guides").onchange=draw;
async function init(){try{const [animations,overworld,combat,character]=await Promise.all([json("config/animations.json"),json("config/overworld.json"),json("config/combat.json"),json("config/character.json")]);registry={animations:animations.animations,overworld,combat,character};$("status").innerHTML=`<span class="pill">34 combat states · partial</span><span class="pill">8 overworld directions · missing</span><span class="pill">Left combat facing · missing</span><span class="pill">199 supplied frames</span><span class="pill">Artist pass required</span>`;setOptions();requestAnimationFrame(tick)}catch(e){$("meta").textContent=e.message;setWarning("Serve the package directory over HTTP, for example: python -m http.server 8000")}}
init();

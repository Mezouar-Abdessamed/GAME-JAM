import {song,cue,sound,volume} from "./game-sound.js";
import {initDeathMenu} from "./death-menu.js";
import * as fighters from "./fighters.js";
const encounter=parent!==window && new URLSearchParams(location.search).get("encounter")==="1";
const solo=encounter || new URLSearchParams(location.search).get("mode")!=="team";
import {FightEffects} from "./fight-effects.js";
const fx=new FightEffects();
fx.muted=new URLSearchParams(location.search).get("muted")==="1";
sound(!fx.muted);
try{fx.level=Number(localStorage.getItem("department.sfxVolume")??100)/100; volume(fx.level)}catch{}
function battleMusic(){
  song({LINUS:"linus",AKASHA:"akasha","AL-KHAWARIZMI":"algorithms"}[boss.name],.26);
}

const ctx = document.querySelector("canvas").getContext("2d");
import {bosses} from "./rivals.js";
const requestedBoss=new URLSearchParams(location.search).get("boss");
let boss=bosses.find(b=>b.name===requestedBoss)||bosses[1];
const roster = [
  ["abdesamed-new","Corazon","#87edff"],
  ["manar","Manar","#ff89aa"],
  ["yasser","Yasser","#ffcf68"],
  ["anaghim","Anaghim","#ca95ff"]
].map(([id,name,color],i)=>({id,name,color,home:solo?260:120+i*188}));
const team=solo?[roster.find(p=>p.id===new URLSearchParams(location.search).get("hero"))||roster[0]]:roster;
let loaded=false;
const keys = new Set();
const bolts = [];
const floor = 598, maxHP = 1400;
let active, hp, state, time, bossTime, flash;

function leave(outcome="retreat"){
  if(encounter)parent.postMessage({type:"encounter-end",boss:boss.name,outcome},location.origin);
  else location.assign("menu/index.html");
}
function restartAfterLoss(){
  if(encounter)return leave("defeat");
  reset();
  battleMusic();
  state="";
}
function exitGame(){
  const goodbye=new URL("menu/index.html#goodbye",location.href);
  window.top.close();
  setTimeout(()=>window.top.location.replace(goodbye.href),300);
}
const death=initDeathMenu(fx,restartAfterLoss,exitGame);
function reset(){
  song("");
  death.hide();
  team.forEach((p,i)=>Object.assign(p,{x:p.home,hp:100,z:0,v:0,cool:i*.23,hit:0,walking:false,shot:0,heal:0,crown:0,dream:0}));
  active=team[0];
  hp=maxHP;
  state=encounter?"":"Ready";
  time=bossTime=flash=0;
  boss.reset();
  fx.reset();
  bolts.length=0;
  keys.clear();
}
reset();
addEventListener("keydown",e=>{
  const k=e.code;
  if(encounter && state==="Victory")return;
  if(k==="Escape" && state!=="Defeat"){leave();return;}
  if(!loaded)return;
  if(state==="Defeat"){
    if(k==="Space")e.preventDefault();
    if(e.repeat)e.preventDefault();
    else death.key(e);
    return;
  }
  if(e.repeat)return;
  if(state==="Ready" && ["ArrowLeft","ArrowRight","KeyB"].includes(k)){
    const step=k==="ArrowLeft"?-1:1;
    boss=bosses[(bosses.indexOf(boss)+step+bosses.length)%bosses.length];
    reset();
    return;
  }
  const choice=roster[Number(e.key)-1];
  if(state==="Ready" && solo && choice){
    team[0]=choice;
    reset();
    return;
  }
  if(k==="KeyT" && state==="Ready"){
    location.assign("side-fight.html?boss="+boss.name+"&hero="+active.id+(solo?"&mode=team":""));
    return;
  }
  fx.input(k);
  if(k==="KeyM")sound(!fx.muted);
  if(!encounter && k==="KeyR") reset();
  if(k==="KeyP" && (!state || state==="Paused")) state=state?"":"Paused";
  if(state==="Ready" && ["Space","Enter","KeyJ"].includes(k)){state="";battleMusic();}
  if(state) return;
  keys.add(k);
  if(k==="KeyQ" || k==="KeyE") {
    if(!(k==="KeyQ"?active.crown:active.dream)){
      const magic={"abdesamed-new":"ice",manar:k==="KeyE"?"heal":"bloom",yasser:"shock",anaghim:"spell"};
      cue(magic[active.id],.3,k==="KeyQ"?1.12:.87);
    }
    fighters.skill(active,k,team,bolts,fx,floor);
  }
  const next=team[Number(e.key)-1];
  if(next?.hp) active=next;
  if(["KeyW","ArrowUp","KeyK"].includes(k) && !active.z) active.v=790;
  if(k==="Space" || k==="KeyJ") cast(active);
});
addEventListener("keyup",e=>keys.delete(e.code));
addEventListener("blur",()=>{keys.clear(); if(!state) state="Paused";});

function cast(p){
  if(p.cool>0 || p.crown>7.5 || p.dream>5.55) return;
  p.cool=p===active?.36:1.42;
  p.shot=.36;
  const snow=p.id==="abdesamed-new";
  const origin=p.x+86;
  bolts.push({id:p.id,x:origin,origin,snow,y:floor-p.z-185,color:p.color,damage:p===active?22:8});
}
function update(dt){
  time+=dt;
  flash-=dt;
  const charging=boss.marks.length;
  for(const p of team) fighters.tick(p,dt,bolts,floor);
  const frost=team.find(p=>p.hp && p.id==="abdesamed-new");
  const speed=frost?.crown>6.6?0:frost?.dream>3?.55:1;
  boss.push=team.reduce((sum,p)=>{
    if(!p.hp)return sum;
    if(p.id==="yasser" && p.crown>7.25)return sum+52*Math.sin((8-p.crown)*Math.PI/.75);
    if(p.id==="anaghim" && p.dream>3)return sum+27*Math.min(1,(6-p.dream)*4,(p.dream-3)*4);
    return sum;
  },0);
  bossTime+=dt*speed;
  boss.update(dt*speed,active,team,hp<maxHP/2,dt);
  if(!charging && boss.marks.length) fx.tone(135,530,boss.spell.windup,.18,0,"triangle");
  for(const p of team){
    if(!p.hp) continue;
    p.cool-=dt;
    p.hit-=dt;
    const dir=p===active
      ? Number(keys.has("ArrowRight")||keys.has("KeyD"))-Number(keys.has("ArrowLeft")||keys.has("KeyA"))
      : Math.abs(p.home-p.x)>6?Math.sign(p.home-p.x):0;
    p.walking=!!dir;
    p.x=Math.max(solo?165:74,Math.min(864,p.x+dir*340*dt));
    p.v-=1750*dt;
    p.z=Math.max(0,p.z+p.v*dt);
    if(!p.z) p.v=0;
    if(p!==active || keys.has("Space") || keys.has("KeyJ")) cast(p);
    const damage=boss.damage(p);
    if(damage){
      p.hp=Math.max(0,p.hp-damage);
      p.hit=.32;
    }
  }
  if(boss.delay<=0){
    cue(boss.name==="LINUS"?"shock":"warp",.18,boss.name==="AKASHA"?.65:1.3);
    fx.strike(boss,active);
    boss.release(hp<maxHP/2);
    if(!active.hp) active=team.find(p=>p.hp) || active;
    if(!active.hp){
      state="Defeat";
      keys.clear();
      song("");cue("warp",.36,.55);
      death.show(boss);
      return;
    }
  }
  for(let i=bolts.length-1;i>=0;i--){
    const b=bolts[i];
    if(b.wait>0){b.wait-=dt;continue;}
    b.x+=920*dt;
    if(b.x>=989){
      hp=Math.max(0,hp-b.damage);
      flash=.07;
      boss.hit(b);
      bolts.splice(i,1);
      if(b.damage>8) fx.tone(320,90,.13,.23,0,"triangle");
      if(!hp){
        state="Victory";
        song("");cue("heal",.36);
        if(encounter)setTimeout(()=>leave("victory"),1500);
        fx.impact(1,"#ffdb85");
        fx.tone(330,660,.8,.35,.16);
        break;
      }
    }
  }
}
const gold="#ffe1a6";
function box(x,y,w,h,color){
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}
function label(str,x,y,size,color=gold){
  ctx.textAlign="center";
  ctx.font="bold "+size+"px Georgia";
  ctx.fillStyle=color;
  ctx.fillText(str,x,y);
}
function oval(x,y,w,h,color){
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
  ctx.fill();
}
function bar(x,y,w,value,color){
  box(x-2,y-2,w+4,16,"#ad885d");
  box(x,y,w,12,"#301c38");
  box(x,y,w*value,12,color);
}
function draw(){
  ctx.clearRect(0,0,1280,720);
  fx.begin(ctx,boss);
  box(0,0,1280,720,"#150c2938");
  const shade=ctx.createLinearGradient(0,522,0,720);
  shade.addColorStop(0,"#13072000");
  shade.addColorStop(.45,"#170c28ea");
  shade.addColorStop(1,"#090415");
  box(0,522,1280,198,shade);
  ctx.save();
  if(hp && team.some(p=>p.hp && p.id==="abdesamed-new" && p.crown>6.6)) ctx.filter="hue-rotate(-65deg) brightness(1.3)";
  boss.draw(ctx,state==="Ready" && fx.motion?fx.clock:bossTime,floor,hp/maxHP,flash);
  ctx.restore();
  if(hp) for(const p of team) if(p.hp) fighters.field(ctx,p,time,floor);
  for(const p of [...team.filter(p=>p!==active),active]){
    if(!p.hp && !solo) continue;
    oval(p.x,floor,67,14,p===active?p.color:"#070419aa");
    ctx.save();
    ctx.filter=p.hit>0?"brightness(2)":"none";
    fighters.hero(ctx,p,state==="Ready" && fx.motion?fx.clock:time,floor,fx.motion);
    ctx.restore();
    if(!solo && p===active) label("▼",p.x,floor-p.z-292,24,p.color);
  }
  for(const b of bolts) fighters.missile(ctx,b,time);
  fx.end(ctx,active.hp<=25);
  box(0,0,1280,119,"#11071de6");
  box(0,119,1280,2,gold);
  const status=n=>n>0?Math.ceil(n)+"s":"Ready";
  const [q,e]=active.skills;
  if(solo){
    label(active.name,112,48,27,active.color);
    bar(40,68,523,active.hp/100,active.color);

    label("Q   "+q+"   "+status(active.crown),305,48,17,active.crown?gold:active.color);
    label("E   "+e+"   "+status(active.dream),528,48,17,active.dream?gold:active.color);
  }else team.forEach((p,i)=>{
    const x=28+i*167;
    label((i+1)+"  "+p.name,x+72,49,21,p===active?gold:"#b9aac9");
    bar(x,68,144,p.hp/100,p.color);
  });
  label(boss.name,976,49,28);
  if(state==="Ready") label("<   LEFT / RIGHT   Change Boss   >",976,106,16);
  bar(713,68,526,hp/maxHP,"#e7446c");

  label("M  Audio "+(fx.muted?"off":"on")+"     V  Motion "+(fx.motion?"on":"off"),350,106,15);
  if(fx.rage) label("PHASE II",976,106,16,"#ff91ad");
  if(fx.notice>0 && !state){
    ctx.save();
    ctx.globalAlpha=Math.min(1,fx.notice*5);
    box(431,212,418,42,"#10091dee");
    label(fx.message,640,241,23);
    ctx.restore();
  }
  box(0,650,1280,1,"#ad885d");
  label("A/D Move    W Jump    SPACE Attack    Q "+q+" "+status(active.crown)+"    E "+e+" "+status(active.dream)+(solo?"":"    1-4 Switch")+(encounter?"    P Pause    ESC Retreat":"    P Pause    R Retry    ESC Menu"),640,692,17);
  if(state && state!=="Defeat"){
    box(0,138,1280,104,"#12091fe8");
    if(solo && state==="Ready"){
      roster.forEach((p,i)=>label((i+1)+"  "+p.name,268+i*248,181,25,active===p?p.color:"#a59ab5"));
    }else label(state,640,184,40);
    label(encounter && state==="Victory"?"Returning to the department...":state==="Ready"?"SPACE to fight     |     T for "+(solo?"Team Mode":"Solo Mode"):state==="Paused"?"P to resume":"R to retry  ·  ESC for menu",640,222,22,"white");
  }
}
let last=0;
function frame(now){
  const dt=Math.min(.04,(now-last)/1000);
  if(state!=="Paused") fx.tick(dt,!state,hp/maxHP,active.hp);
  if(state==="Victory"){
    boss.fall+=dt;
    boss.advanceHits(dt);
  }
  if(!state && !fx.stop) update(dt);
  last=now;
  draw();
  requestAnimationFrame(frame);
}
async function loadArena(b){
  const folder="bosses";
  b.backdrop=new Image();
  b.backdrop.src=folder+"/"+b.name+"_background.png";
  b.deathArt=new Image();
  const file=b.name==="AL-KHAWARIZMI"?"AL-ALKHAWARIZMI":b.name;
  b.deathArt.src="bosses/"+file+"_deathmenu.png";
  await Promise.all([b.ready,b.backdrop.decode(),b.deathArt.decode()]);
}
try{
  await Promise.all([...bosses.map(loadArena),...roster.map(async p=>{p.pack=await fighters.load(p);})]);
  campScreen.hide();
  loaded=true;
  if(encounter)battleMusic();
  document.querySelector("p").remove();
  requestAnimationFrame(frame);
}catch(error){
  campScreen.hide();
  document.querySelector("p").hidden=false;
  document.querySelector("p").textContent="Arena could not load. Press Esc for menu.";
  if(encounter)leave("error");
  console.error(error);
}

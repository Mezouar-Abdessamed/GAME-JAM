const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const panel = $('panel');
const root = 'beyond_the_blue_gate_assets/blue_gate_assets/';
const W = canvas.width, H = canvas.height;
const gate = {x:1014,y:552};
const campusStart = {x:865,y:858};
const exit = {x:528,y:734};
const arenaRooms = [[32,32,384,256],[640,32,992,256],[32,288,384,480],[640,512,992,736]];
const enemyNames = ['Algorithm Guardian','Bug King','Network Phantom','The Final Examiner','Small Bug'];
const spellNames = ['Predict Attack','Debug Strike','Firewall','Loop Strike','Speed Boost'];
const itemNames = {coffee:'Coffee',sandwich:'Sandwich',notebook:'Notebook',usb_crystal:'USB Crystal',extra_time:'Extra Time',magic_pen:'Magic Pen'};
const campusPaths = [
  [865,858,865,54,22],[865,806,1460,806,15],[865,806,26,806,15],
  [865,54,1445,54,14],[865,54,549,54,14],[1445,54,1445,568,13],
  [1445,568,1482,590,12],[1482,590,1482,806,12],[1482,806,1440,806,12],
  [865,568,1155,568,9],[1155,568,1155,321,12],[1155,571,1155,806,10],
  [1155,646,913,646,7],[1026,568,1026,710,7],[919,710,1136,710,7],
  [913,568,913,710,7],[1026,646,1112,597,6],[1026,646,937,598,6],
  [1026,646,1108,702,6],[1026,646,939,703,6],
  [865,303,1329,303,8],[1155,303,1155,208,9],
  [1014,552,1014,568,10],[865,782,1127,782,7],[942,718,942,782,8],
  [1107,716,1107,782,8],[942,749,1107,749,19]
];
const campusForeground = [
  {x:1059,y:549,w:16,h:25},{x:966,y:549,w:15,h:26},
  {x:942,y:779,w:16,h:30},{x:1106,y:781,w:14,h:29},
  {x:894,y:294,w:16,h:26}
];

function onPath(x,y,[ax,ay,bx,by,radius]) {
  const dx=bx-ax, dy=by-ay;
  const u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);
  return Math.hypot(x-ax-u*dx,y-ay-u*dy)<=radius;
}
const maps = ['campus-map.png',root+'maps/faculty_interior.png',root+'maps/faculty_corrupted.png'].map(image);
const sprites = Object.fromEntries(Object.entries({
  student:'characters/student', professor:'characters/professor', librarian:'characters/librarian',
  rival:'characters/rival', vendor:'characters/vendor', slash:'effects/slash', shield:'effects/shield',
  portal:'effects/portal', up:'effects/level_up', hit:'effects/hit'
}).map(([key,path])=>[key,image(root+path+'.png')]));
const enemySprites = ['algorithm_guardian','bug_king','network_phantom','final_examiner','small_bug']
  .map(name=>image(root+'enemies/'+name+'.png'));
const keys = new Set();
const camera = {x:0,y:0};
let p, scene, mode, arena, enemies, bolts, particles, loot, spawnReturn, nearby;
let t = 0, last = performance.now(), shake = 0, stop = 0, fade = 0, noticeTime = 0;
let audio, music, effects, noteAt = 0, noteIndex = 0;
const volume = {music:0.35,sfx:0.55};
const tracks = {
  menu:[45,52,55,59,57,52,55,52], campus:[48,55,60,64,62,60,55,52],
  faculty:[50,57,60,65,64,60,57,53], exam:[57,60,64,67,64,60,62,64],
  battle:[43,46,43,49,43,46,51,49], final:[40,47,46,52,40,43,46,55], victory:[48,52,55,60,64,67,72,67]
};

function image(url) {
  const asset = new Image();
  asset.src = url;
  return asset;
}

function enableAudio() {
  if (!audio && window.AudioContext) {
    audio = new AudioContext();
    music = audio.createGain();
    effects = audio.createGain();
    music.connect(audio.destination);
    effects.connect(audio.destination);
    music.gain.value = volume.music * .22;
    effects.gain.value = volume.sfx * .32;
  }
  if (audio?.state === 'suspended') audio.resume().catch(() => {});
}

function tone(note, duration, target, type = 'triangle', offset = 0) {
  if (!audio || audio.state !== 'running') return;
  const start = audio.currentTime + offset;
  const oscillator = audio.createOscillator(), envelope = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.value = 440 * 2 ** ((note-69)/12);
  envelope.gain.setValueAtTime(.001,start);
  envelope.gain.exponentialRampToValueAtTime(.45,start+.018);
  envelope.gain.exponentialRampToValueAtTime(.001,start+duration);
  oscillator.connect(envelope);
  envelope.connect(target);
  oscillator.start(start);
  oscillator.stop(start+duration);
}

function sound(name) {
  const notes = {click:[67],step:[40],door:[51,63],right:[65,72],wrong:[49,43],
    attack:[60,73],hurt:[44,37],death:[48,36],item:[74,81],up:[60,64,67,72],victory:[60,64,67,76]};
  notes[name].forEach((note,i)=>tone(note,name==='step'?.06:.16,effects,'triangle',i*.075));
}

function musicTick() {
  const track = mode==='menu' || mode==='controls' || mode==='menu-settings' ? 'menu'
    : mode==='victory' ? 'victory' : mode.startsWith('exam') ? 'exam'
    : arena ? (arena.index===3?'final':'battle') : scene;
  if (t < noteAt) return;
  const fast = track==='battle' || track==='final' || track==='exam';
  noteAt = t + (fast ? .22 : .38);
  const sequence = tracks[track];
  const index = noteIndex++ % sequence.length;
  tone(sequence[index],fast?.25:.55,music,'sine');
  if (index%4===0) tone(sequence[index]-12,.75,music);
}

function element(tag,className,text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function button(label, fn, disabled = false, primary = false) {
  const node = element('button',primary?'primary':'',label);
  node.type = 'button';
  node.disabled = disabled;
  node.onclick = () => { enableAudio(); sound('click'); fn(); };
  return node;
}

function actions(...entries) {
  const row = element('div','actions','');
  for (const entry of entries) row.append(button(...entry));
  panel.append(row);
}

function open(next,title,text,...entries) {
  mode = next;
  $('overlay').hidden = false;
  panel.className = next==='menu'?'title':'';
  panel.replaceChildren();
  if (next==='menu') panel.append(element('small','','CHLEF UNIVERSITY · EXAM SEASON'));
  panel.append(element(next==='menu'?'h1':'h2','',title));
  if (text) panel.append(element('p','',text));
  if (entries.length) actions(...entries);
}

function close() {
  mode = 'play';
  $('overlay').hidden = true;
}

function menu() {
  reset();
  $('hud').hidden = true;
  open('menu','Beyond the Blue Gate','A curse has turned exam stress into monsters. Cross the campus, master three subjects, and lift the curse before graduation.',
    ['Play',() => { $('hud').hidden=false; close(); },false,true],
    ['Controls',controls],['Settings',() => settings(menu)]);
}

function controls() {
  open('controls','Controls','WASD / arrows move. Hold Shift to run after the initial dash. E interacts. Space swings the Magic Pen. Q casts the selected spell. Use 1–5 to choose a spell, I for inventory, and Escape to pause.',
    ['Back',menu]);
}

function settings(back) {
  open(back===menu?'menu-settings':'pause-settings','Audio settings','');
  for (const [key,label,target] of [['music','Music',()=>music],['sfx','Sound effects',()=>effects]]) {
    const row = element('label','slider',label);
    const input = element('input','','');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = volume[key]*100;
    input.oninput = () => {
      enableAudio();
      volume[key] = input.valueAsNumber/100;
      target()?.gain.setTargetAtTime(volume[key]*(key==='music'?.22:.32),audio.currentTime,.04);
    };
    row.append(input);
    panel.append(row);
  }
  actions(['Back',back]);
}

function pause() {
  open('pause','Paused','',['Resume',close,false,true],['Settings',() => settings(pause)],
    ['Main menu',() => open('quit','End this run?','Starting again clears your current progress.',['Resume',close],['End run',menu])]);
}

function reset() {
  keys.clear();
  scene = 'campus';
  arena = null;
  enemies = [];
  bolts = [];
  particles = [];
  loot = [];
  spawnReturn = null;
  nearby = null;
  shake = stop = fade = noticeTime = 0;
  $('notice').textContent = $('prompt').textContent = '';
  p = {...campusStart,hp:100,focus:100,xp:0,stress:0,credits:0,coins:10,passed:0,score:0,
    spell:0,dir:3,fx:0,fy:-1,dash:0,dashCd:0,attack:0,cast:0,hurt:0,shield:0,predict:0,
    boost:0,loop:0,step:0,death:0,moving:false,run:false,mentor:false,lost:0,trial:false,practiceLoot:false,
    items:{coffee:1,sandwich:1,notebook:1,usb_crystal:0,extra_time:1,magic_pen:1}};
  snapCamera();
}

const level = () => 1+Math.floor(p.xp/100);
const maxHp = () => 100+(level()-1)*10;
const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));

function gainXP(amount) {
  const previous = level();
  p.xp += amount;
  if (level()>previous) {
    p.hp = maxHp();
    burst(p.x,p.y,'#ffd979',20);
    effect('up',p.x,p.y-20);
    sound('up');
  }
}

function say(text) {
  $('notice').textContent = text;
  noticeTime = 2.6;
}

function dialogue(name,text,...more) {
  open('dialogue',name,text,...more,['Close',close]);
}

function buy(key,price) {
  if (p.coins<price) return say('You need more coins.');
  p.coins -= price;
  p.items[key]++;
  sound('item');
  close();
  say(itemNames[key]+' added to inventory.');
}

function unlocked(index) {
  return index===0?p.passed>=1:index===1||index===3?p.passed>=2:p.passed>=3;
}

function chooseSpell(index) {
  if (!unlocked(index)) return say('That spell is still locked.');
  p.spell = index;
  say(spellNames[index]+' equipped');
}

function inventory() {
  open('inventory','Backpack','');
  for (const [key,label] of Object.entries(itemNames)) {
    const row = element('div','item','');
    const icon = document.createElement('img');
    icon.src = root+'items/'+key+'.png';
    icon.alt = '';
    row.append(icon,element('span','',label+' ×'+p.items[key]));
    if (key==='coffee'||key==='sandwich') {
      row.append(button('Use',() => {
        p.items[key]--;
        if (key==='coffee') p.focus = Math.min(100,p.focus+45);
        else p.hp = Math.min(maxHp(),p.hp+50);
        sound('item');
        inventory();
      },!p.items[key] || (key==='coffee'?p.focus>=100:p.hp>=maxHp())));
    } else {
      row.append(element('small','',({notebook:'Exam hint',extra_time:'Exam timer',usb_crystal:'Collectible',magic_pen:'Equipped'})[key]));
    }
    panel.append(row);
  }
  actions(...spellNames.map((name,i)=>[(i===p.spell?'✓ ':'')+name,()=>{chooseSpell(i);inventory();},!unlocked(i)]));
  actions(['Close',close,false,true]);
}

const campusNPCs = [
  {x:859,y:742,sprite:'rival',name:'Student',use:()=>dialogue('Student','Follow the path north and turn right at the garden. In the first exam, read the inputs before calculating.')},
  {x:923,y:803,sprite:'vendor',name:'Cafeteria',use:()=>dialogue('Cafeteria','Take something for the road. Coffee restores Focus and a sandwich restores Energy.',
    ['Coffee · 3 coins',()=>buy('coffee',3),p.coins<3],['Sandwich · 4 coins',()=>buy('sandwich',4),p.coins<4])}
];

const indoorNPCs = [
  {x:548,y:660,sprite:'professor',name:'Professor',use:()=>dialogue('Professor','Exam stress has taken physical form. Pass each subject to learn a spell. If a room corrupts, defeat its monster and try the remedial challenge.')},
  {x:467,y:632,sprite:'rival',name:'Lost student',use:()=>{
    if (p.lost===2) return dialogue('Lost student','Thanks! I found the Algorithms room.');
    p.lost=1;
    dialogue('Lost student','Where is Algorithms? Meet me outside its door and I’ll follow your directions.');
  }},
  {x:684,y:359,sprite:'librarian',name:'Librarian',use:()=>{
    if (!p.mentor) { p.mentor=true; p.items.notebook++; p.items.extra_time++; sound('item'); }
    dialogue('Librarian','The notebook reveals a hint during an exam. An Extra Time token adds 25 seconds. Keep both in your backpack until you need them.');
  }}
];
const guidedStudent = {x:447,y:144,sprite:'rival',name:'Lost student',use:()=>{
  p.lost=2;
  p.items.usb_crystal++;
  p.coins+=5;
  sound('item');
  dialogue('Lost student','You found it! Here’s a USB Crystal and five coins.');
}};

const doors = faculty.rooms.map(({id,doorTile:[x,y]})=>({id,x:x*32+16,y:y*32+16}));
function interactables() {
  if (arena) return [];
  if (scene==='campus') return [...campusNPCs,{...gate,name:'Enter Computer Science Faculty',use:()=>go('faculty',faculty.spawn)}];
  return [...indoorNPCs.filter(n=>n.name!=='Lost student'||p.lost===0),
    ...(p.lost===1?[guidedStudent]:[]),
    {...exit,name:'Return to campus',use:()=>go('campus',{x:gate.x,y:gate.y+13})},
    ...doors.map((door,i)=>({...door,
      name:i<3?subjects[i].name:i===3?'Computer laboratory & library':i===4?'Practice room':'Final examination',
      use:()=>useDoor(i)
    }))];
}

function useDoor(index) {
  if (index===3) return dialogue('Computer laboratory','The librarian is inside. The lab terminals show packets moving between computers and a server.');
  if (index===4) return open('dialogue','Practice room','Spar with an Algorithm Guardian. You can recover here and practice using the Magic Pen.',
    ['Begin sparring',()=>{ close(); startArena(0,'practice'); }],['Leave',close]);
  if (index===5) {
    if (p.passed<3) return dialogue('Final examination','Locked. Complete all three subject exams first.');
    if (!p.trial) return dialogue('Final examination','Clear the practice encounter first.');
    return open('dialogue','Final examination','The Final Examiner changes patterns at each phase. Bring Predict Attack, Debug Strike, and Firewall.',
      ['Enter',()=>{close();startArena(3,'final');},false,true],['Leave',close]);
  }
  if (index>p.passed) return dialogue('Room locked','Pass '+subjects[index-1].name+' to open this exam.');
  if (index<p.passed) return dialogue('Examination complete','You already passed '+subjects[index].name+'.');
  open('dialogue',subjects[index].name,'Pass at least two of three challenges. A failed exam will summon a monster.',
    ['Begin exam',()=>startExam(index),false,true],['Leave',close]);
}

function go(next,point) {
  scene=next;
  Object.assign(p,point);
  p.dash=0;
  snapCamera();
  fade=.5;
  sound('door');
}

function walkable(x,y) {
  if (scene==='campus') return campusPaths.some(path=>onPath(x,y,path)) && !campusForeground.some(o=>Math.abs(o.x-x)<4&&Math.abs(o.y-y)<4);
  if (arena) {
    const [l,t,r,b]=arena.bounds;
    return x>=l+12 && x<=r-12 && y>=t+14 && y<=b-10;
  }
  return faculty.rows[Math.floor(y/32)]?.[Math.floor(x/32)]==='0';
}

function move(entity,dx,dy,radius) {
  const free = (x,y)=>walkable(x-radius,y)&&walkable(x+radius,y)&&walkable(x,y-radius)&&walkable(x,y+radius);
  if (free(entity.x+dx,entity.y)) entity.x+=dx;
  if (free(entity.x,entity.y+dy)) entity.y+=dy;
}

function cameraTarget() {
  if (arena) {
    const [l,t,r,b]=arena.bounds;
    return [(l+r-W)/2,(t+b-H)/2];
  }
  const [w,h]=scene==='campus'?[1536,1024]:[1024,768];
  return [clamp(p.x-W/2,0,w-W),clamp(p.y-H/2,0,h-H)];
}

function snapCamera() {
  [camera.x,camera.y] = cameraTarget();
}

function goal() {
  if (scene==='campus') return gate;
  if (p.passed===3 && !p.trial) return doors[4];
  return p.passed<3?doors[p.passed]:doors[5];
}

function updateHud() {
  $('level').textContent = 'LV '+level();
  $('wallet').textContent = p.coins+' coins · '+p.credits+' credits';
  $('hp').max=maxHp();
  $('hp').value=p.hp;
  $('focus').value=p.focus;
  $('xp').value=p.xp%100;
  $('stress').value=p.stress;
  $('objective').textContent = arena ? arena.purpose==='practice'?'Defeat the practice guardian':'Defeat '+enemyNames[arena.index]
    : scene==='campus'?'Find the blue faculty entrance':p.passed<3?'Pass '+subjects[p.passed].name
    : !p.trial?'Clear the practice room before the final':'Challenge the Final Examiner';
  if (noticeTime<=0) $('notice').textContent='';
  $('prompt').textContent = nearby && !arena ? 'E · '+nearby.name : arena && unlocked(p.spell) && arena.index!==3 ? 'Q · '+spellNames[p.spell] : '';
  const main = arena && enemies.find(e=>e.type===arena.index);
  $('boss').hidden = !main || arena.index!==3;
  if (main && arena.index===3) {
    $('bossName').textContent = `The Final Examiner · ${['Sequence','Bug swarm','Packet storm'][phase(main)]}`;
    $('bossHp').max=main.max;
    $('bossHp').value=main.hp;
  }
}


function startArena(index,purpose) {
  spawnReturn = {x:p.x,y:p.y};
  const bounds = purpose==='practice'?[32,512,384,736]:arenaRooms[index];
  arena = {index,purpose,bounds,ending:0,ward:purpose==='final'?0:-1};
  const [l,t,r,b] = bounds;
  p.x=(l+r)/2;
  p.y=b-38;
  p.hp=maxHp();
  p.focus=100;
  p.dash=p.dashCd=p.hurt=p.shield=p.cast=p.attack=p.predict=p.loop=p.boost=0;
  p.fx=0;
  p.fy=-1;
  p.dir=3;
  enemies=[enemy(index,p.x,t+52)];
  bolts=[];
  loot=[];
  particles=[];
  snapCamera();
  fade=.5;
  shake=.3;
  effect('portal',p.x,t+52);
}

function clearArena() {
  if (!arena) return;
  arena=null;
  enemies=[];
  bolts=[];
  loot=[];
  particles=[];
  Object.assign(p,spawnReturn);
  p.dash=0;
  snapCamera();
  fade=.4;
}

function enemy(type,x,y) {
  const max = [105,140,145,288,28][type];
  return {type,x,y,hp:max,max,wait:.95,wind:0,radius:0,flash:0,dead:0,turn:0,kx:0,ky:0,moving:false};
}

function phase(e) {
  return e.type!==3 ? e.type : e.hp>192?0:e.hp>96?1:2;
}

function warnWard(main) {
  const messages = ['Cast Predict Attack to expose the sequence.',
    'Hit the Examiner with Debug Strike to break its ward.',
    'Cast Firewall and absorb a packet to cancel its ward.'];
  if (arena.ward===phase(main)) say(messages[arena.ward]);
}

function hit(e,amount) {
  if (e.hp<=0) return;
  if (e.type===3 && arena.ward===phase(e)) return warnWard(e);
  const nextHp = Math.max(0,e.hp-amount);
  const nextWard = e.type===3 ? e.hp>192 && nextHp<=192 ? 1 : e.hp>96 && nextHp<=96 ? 2 : -1 : -1;
  e.hp = nextWard===1?192:nextWard===2?96:nextHp;
  if (nextWard!==-1) {
    arena.ward=nextWard;
    e.wind=0;
    e.wait=.55;
    bolts=[];
    warnWard(e);
  }
  const distance = gap(e,p)||1;
  e.kx=(e.x-p.x)/distance*125;
  e.ky=(e.y-p.y)/distance*125;
  e.flash=.16;
  stop=.044;
  shake=.1;
  float(e.x,e.y-45,String(amount),'#ffdf8d');
  burst(e.x,e.y-24,'#ff9cc6',8);
  if (e.hp<=0) {
    e.dead=.46;
    shake=.23;
    sound('death');
    if (e.type!==4) {
      bolts=[];
      for (const bug of enemies.filter(other=>other.type===4)) { bug.hp=0; bug.dead=.46; }
      loot.push({x:e.x,y:e.y});
      arena.ending=1.25;
    }
  }
}

function hurt(amount,x,y,packet = false) {
  if (p.shield>0) {
    const main = enemies.find(e=>e.type===3 && e.hp>0);
    if (packet && main && arena.ward===2) { arena.ward=-1; say('Firewall cancelled the packet storm ward.'); }
    burst(p.x,p.y-18,'#a3e9f9',5);
    return;
  }
  if (p.hurt>0 || p.dash>0 || p.hp<=0) return;
  p.hp=Math.max(0,p.hp-amount);
  p.hurt=.62;
  const distance = Math.hypot(p.x-x,p.y-y)||1;
  move(p,(p.x-x)/distance*14,(p.y-y)/distance*14,6);
  shake=.23;
  float(p.x,p.y-42,'−'+amount,'#ff8b9f');
  effect('hit',p.x,p.y-20);
  sound('hurt');
  if (p.hp===0) {
    p.death=.7;
    sound('death');
  }
}

function melee(loop = false) {
  if (!loop && p.attack>0) return;
  if (!loop) p.attack=.32;
  const x=p.x+p.fx*22, y=p.y+p.fy*22;
  effect('slash',x,y-15);
  sound('attack');
  for (const e of enemies) {
    if (Math.hypot(e.x-x,e.y-y)<(e.type===4?34:49)) hit(e,(loop?14:20)+level()*4);
  }
}

function cast() {
  if (!unlocked(p.spell)) return say('Pass an exam to unlock magic.');
  if (p.cast>0) return;
  const cost = [14,22,24,25,16][p.spell];
  if (p.focus<cost) return say('You need more Focus.');
  p.cast=.55;
  p.focus-=cost;
  const main = enemies.find(e=>e.type===3 && e.hp>0);
  if (p.spell===0) {
    p.predict=8;
    if (main && arena.ward===0) { arena.ward=-1; say('Sequence exposed.'); }
    else say('Predict Attack · incoming strikes revealed');
  } else if (p.spell===1) {
    const target = enemies.filter(e=>e.hp>0 && gap(p,e)<220).sort((a,b)=>gap(p,a)-gap(p,b))[0];
    const angle = target?Math.atan2(target.y-p.y,target.x-p.x):Math.atan2(p.fy,p.fx);
    shots(p.x,p.y,angle,1,0,380,true);
  } else if (p.spell===2) {
    p.shield=4;
    effect('shield',p.x,p.y-18);
  } else if (p.spell===3) {
    p.loop=1.2;
    p.loopBeat=0;
  } else {
    p.boost=5;
  }
  burst(p.x,p.y-18,'#9fe9ff',10);
  sound('attack');
}

function shots(x,y,angle,count,spread,speed,friendly = false) {
  for (let i=0;i<count;i++) {
    const a=angle+(i-(count-1)/2)*spread;
    bolts.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:friendly?.85:2.45,friendly});
  }
}

function enemyAttack(e) {
  const pattern=phase(e);
  const angle=Math.atan2(p.y-e.y,p.x-e.x);
  e.turn++;
  if (pattern===2) {
    shots(e.x,e.y,angle,e.type===3?7:3,.28,125+(e.type===3?48:0));
    const [l,t,r,b]=arena.bounds;
    const spots=[[l+60,t+54],[r-60,b-42],[r-60,t+54],[l+60,b-42]];
    effect('portal',e.x,e.y);
    [e.x,e.y]=spots[e.turn%spots.length];
    effect('portal',e.x,e.y);
  } else {
    if (gap(p,e)<e.radius+4) hurt(e.type===3?20:e.type===4?9:14,e.x,e.y);
    if (pattern===1 && enemies.filter(unit=>unit.type===4&&unit.hp>0).length<3) {
      const [l,t,r,b]=arena.bounds;
      for (const side of [-1,1]) enemies.push(enemy(4,clamp(e.x+36*side,l+24,r-24),clamp(e.y+20,t+24,b-24)));
    }
  }
  burst(e.x,e.y,'#f18fb5',8);
  e.wait=pattern===2?1.15:e.type===4?.85:1.35;
}

function updateArena(dt) {
  if (arena.ending) {
    arena.ending = Math.max(0,arena.ending-dt);
    if (arena.ending===0) return arenaWon();
  }
  for (const e of enemies) {
    if (e.hp<=0) { e.dead=Math.max(0,e.dead-dt); continue; }
    e.flash=Math.max(0,e.flash-dt);
    move(e,e.kx*dt,e.ky*dt,9);
    e.kx*=Math.max(0,1-10*dt);
    e.ky*=Math.max(0,1-10*dt);
    e.moving=false;
    if (e.wind>0) {
      e.wind=Math.max(0,e.wind-dt);
      if (e.wind===0) enemyAttack(e);
      continue;
    }
    e.wait -= dt;
    const pattern=phase(e), distance=gap(p,e)||1;
    const radius=pattern===2?140:e.type===4?24:pattern===0?(e.turn%2?79:55):58;
    if (e.wait<=0 && (distance<radius+15 || pattern===2)) {
      e.radius=radius;
      e.wind=pattern===2?.62:e.type===4?.34:.66;
    } else if (distance>(pattern===2?95:19)) {
      const speed=pattern===0?68:e.type===4?98:83;
      move(e,(p.x-e.x)/distance*speed*dt,(p.y-e.y)/distance*speed*dt,9);
      e.moving=true;
    }
  }
  enemies=enemies.filter(e=>e.hp>0||e.dead>0);
  for (const bolt of bolts) {
    if (bolt.life<=0) continue;
    bolt.x+=bolt.vx*dt;
    bolt.y+=bolt.vy*dt;
    bolt.life-=dt;
    if (!walkable(bolt.x,bolt.y)) { bolt.life=0; continue; }
    if (bolt.friendly) {
      const bot=enemies.find(e=>e.hp>0&&gap(e,bolt)<20);
      if (bot) {
        if (bot.type===3 && arena.ward===1) { arena.ward=-1; say('Debug Strike broke the bug ward.'); }
        hit(bot,32+level()*4);
        bolt.life=0;
      }
    } else if (gap(p,bolt)<14) {
      hurt(16,bolt.x,bolt.y,true);
      bolt.life=0;
    }
  }
  bolts=bolts.filter(b=>b.life>0);
  if (loot.some(drop=>gap(p,drop)<32)) collectLoot();
}

function collectLoot() {
  if (!loot.length) return;
  if (arena.purpose === "final" || (arena.purpose === "practice" && !p.practiceLoot)) p.items.usb_crystal++;
  if (arena.purpose === "practice") p.practiceLoot=true;
  loot=[];
  sound('item');
}

function arenaWon() {
  const {index,purpose}=arena;
  collectLoot();
  if (purpose==='final') {
    clearArena();
    sound('victory');
    return open('victory','You graduated!','The curse has lifted and the university is restored. '
      + `Final score ${p.score+300} · Level ${level()} · ${p.credits} credits · ${p.passed}/3 exams complete.`,
      ['Return to title',menu,false,true]);
  }
  if (purpose==='remedial') p.trial=true;
  if (purpose==='remedial') return open('result','Corruption cleared','Pass one remedial challenge to finish this subject.',
    ['Start remedial exam',()=>startExam(index,true),false,true]);
  p.trial=true;
  clearArena();
  say('Practice cleared. The Final Examiner awaits.');
}

function gameOver() {
  open('gameover','Energy depleted','Your exam progress is safe. You can retry the encounter with full Energy and Focus.',
    ['Retry encounter',()=>{
      const {index,purpose}=arena;
      clearArena();
      p.death=0;
      startArena(index,purpose);
      close();
    },false,true],['Main menu',menu]);
}

function effect(kind,x,y) {
  particles.push({kind,x,y,life:.32,max:.32});
}

function burst(x,y,color,count) {
  for (let i=0;i<count;i++) {
    const angle=Math.random()*Math.PI*2, speed=18+Math.random()*92;
    particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,color,life:.48,max:.48});
  }
}

function float(x,y,text,color) {
  particles.push({x,y,vx:0,vy:-35,text,color,life:.7,max:.7});
}

function updateParticles(dt) {
  for (const particle of particles) {
    particle.life-=dt;
    particle.x+=(particle.vx||0)*dt;
    particle.y+=(particle.vy||0)*dt;
  }
  particles=particles.filter(particle=>particle.life>0);
}

function updatePlayer(dt) {
  if (p.hp<=0) {
    p.death=Math.max(0,p.death-dt);
    if (p.death===0) gameOver();
    return;
  }
  for (const key of ['dash','dashCd','attack','cast','hurt','shield','predict','boost','loop','step']) {
    p[key]=Math.max(0,p[key]-dt);
  }
  p.focus=Math.min(100,p.focus+dt*(arena?9:17));
  const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  const magnitude=Math.hypot(dx,dy);
  p.moving=!!magnitude || p.dash>0;
  p.run=keys.has('shift') || p.boost>0;
  if (magnitude && !p.dash) {
    p.fx=dx/magnitude;
    p.fy=dy/magnitude;
    p.dir=dx<0?1:dx>0?2:dy<0?3:0;
  }
  if (p.moving) {
    const speed=p.dash?425:p.run?232:155;
    const steps=Math.ceil(speed*dt/6)||1;
    for (let i=0;i<steps;i++) move(p,p.fx*speed*dt/steps,p.fy*speed*dt/steps,6);
    if (!p.step) { p.step=p.run?.19:.28; sound('step'); }
  }
  if (keys.has(' ')) melee();
  if (p.loop>0) {
    p.loopBeat-=dt;
    if (p.loopBeat<=0) { p.loopBeat=.27; melee(true); }
  }
  nearby=interactables().filter(item=>gap(item,p)<=35).sort((a,b)=>gap(a,p)-gap(b,p))[0];
}


const arenaFloor = image(root+'tiles/corrupt_floor.png');

function frame(img,sizeX,sizeY,column,row,x,y,scale=1) {
  if (!img.complete||!img.naturalWidth) return;
  ctx.drawImage(img,column*sizeX,row*sizeY,sizeX,sizeY,Math.round(x),Math.round(y),sizeX*scale,sizeY*scale);
}

function rect(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}

function circle(x,y,r,color,fill=false) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  if (fill) { ctx.fillStyle=color; ctx.fill(); }
  else { ctx.strokeStyle=color; ctx.stroke(); }
}

function titleBackdrop() {
  if (maps[0].complete && maps[0].naturalWidth) ctx.drawImage(maps[0],0,130,1536,960,0,0,W,H);
}

function mapBackdrop() {
  const map=maps[arena?2:scene==='campus'?0:1];
  const [width,height]=scene==='campus'?[1536,1024]:[1024,768];
  if (map.complete && map.naturalWidth) ctx.drawImage(map,0,0,width,height);
  if (arena) {
    const [l,top,r,b]=arena.bounds;
    rect(l,top,r-l,b-top,'#211228');
    if (arenaFloor.complete && arenaFloor.naturalWidth) {
      for (let y=top;y<b;y+=32) for (let x=l;x<r;x+=32) ctx.drawImage(arenaFloor,x,y,32,Math.min(32,b-y));
    }
    ctx.lineWidth=3;
    ctx.strokeStyle='#975182';
    ctx.strokeRect(l,top,r-l,b-top);
    ctx.lineWidth=1;
    for (let i=0;i<26;i++) {
      const x=l+9+(i*77)%(r-l-18), y=top+10+(i*47)%(b-top-20);
      rect(x,y,2,2,'#b15b8c');
      rect(x+1,y+2,5,1,'#69365e');
    }
    ctx.save();
    ctx.globalAlpha=.3+.12*Math.sin(t);
    frame(sprites.portal,64,64,Math.floor(t*9)%6,0,(l+r)/2-32,top-18);
    ctx.restore();
  }
}

function drawGoal() {
  const target=goal();
  const y=target.y-9;
  const h=18+Math.sin(t*4)*4;
  ctx.lineWidth=2;
  circle(target.x,target.y,10+Math.sin(t*4)*2,'#ffe0a4');
  ctx.beginPath();
  ctx.moveTo(target.x,y-h);
  ctx.lineTo(target.x-6,y-h-7);
  ctx.lineTo(target.x,y-h-14);
  ctx.lineTo(target.x+6,y-h-7);
  ctx.closePath();
  ctx.fillStyle='#ffe0a4';
  ctx.fill();
}

function drawActor(n) {
  const img=sprites[n.sprite||'student'];
  let row=0, column=Math.floor(t*3)%4;
  if (n===p) {
    row=p.dir;
    if (p.hp<=0) { row+=16; column=clamp(Math.floor((.7-p.death)*6),0,3); }
    else if (p.hurt>.42) row+=12;
    else if (p.attack) { row+=8; column=clamp(Math.floor((.32-p.attack)*13),0,3); }
    else if (p.moving) { row+=4; column=Math.floor(t*(p.run?18:10))%4; }
  }
  ctx.save();
  if (n===p && p.hurt>0 && Math.floor(p.hurt*19)%2) ctx.globalAlpha=.55;
  rect(n.x-12,n.y-3,24,5,'#12112775');
  frame(img,32,48,column,row,n.x-16,n.y-43);
  if (n===p && p.shield>0) {
    frame(sprites.shield,64,64,Math.floor(t*13)%6,0,p.x-32,p.y-49);
    circle(p.x,p.y-17,24,'#9cf9ea');
  }
  if (n===p && p.boost>0) rect(p.x-p.fx*22-2,p.y-p.fy*22-3,4,4,'#b4eeb9');
  ctx.restore();
}

function drawEnemy(e) {
  const size=e.type===3?1.35:e.type===4?.68:1;
  const row=e.hp<=0?4:e.flash?3:e.wind?2:e.moving?1:0;
  const step=e.hp<=0?clamp(Math.floor((.46-e.dead)*9),0,3):Math.floor(t*(e.wind?15:8))%4;
  ctx.save();
  if (e.hp<=0) ctx.globalAlpha=e.dead/.46;
  if (e.flash) ctx.filter='brightness(1.75)';
  frame(enemySprites[e.type],64,64,step,row,e.x-32*size,e.y-54*size,size);
  ctx.restore();
  if (e.hp<=0) return;
  const y=e.y-57*size;
  rect(e.x-22,y,44,5,'#1c1020');
  rect(e.x-21,y+1,42*e.hp/e.max,3,'#ef789c');
  if (e.wind || p.predict>0) {
    ctx.font='bold 11px monospace';
    ctx.textAlign='center';
    ctx.fillStyle='#ffda8d';
    if (e.wind) ctx.fillText(p.predict>0?(phase(e)===2?'PACKETS':phase(e)===1?'SWARM':'SLAM'):'!',e.x,y-5);
    if (e.type===3 && arena.ward===phase(e)) circle(e.x,e.y-26,31,'#c5a5ff');
  }
}

function drawAtmosphere() {
  if (arena) {
    const gradient=ctx.createRadialGradient(W/2,H/2,68,W/2,H/2,410);
    gradient.addColorStop(0,'#3a183008');
    gradient.addColorStop(1,'#160919e6');
    rect(0,0,W,H,gradient);
    for (let i=0;i<35;i++) {
      const x=((i*173+t*(7+i%4))%W), y=(i*47-t*(9+i%5))%H;
      rect(x,(y+H)%H,2+i%2,2,i%3?'#f17cb86c':'#a190ff90');
    }
    const fog=ctx.createLinearGradient(0,H,0,H-100);
    fog.addColorStop(0,'#49203a8a');
    fog.addColorStop(1,'#49203a00');
    rect(0,H-100,W,100,fog);
  } else if (scene==='campus') {
    const sun=ctx.createLinearGradient(0,0,W,H);
    sun.addColorStop(0,'#ffca6822');
    sun.addColorStop(1,'#f3cd7510');
    rect(0,0,W,H,sun);
    for (let i=0;i<18;i++) {
      rect((i*107+t*13)%W,(i*53+Math.sin(t+i)*12+H)%H,2,2,'#fff2bf80');
    }
  }
}

function draw() {
  ctx.imageSmoothingEnabled=false;
  rect(0,0,W,H,'#112123');
  if (['menu','controls','menu-settings'].includes(mode)) return titleBackdrop();
  ctx.save();
  const jitter=shake*13;
  ctx.translate(-Math.round(camera.x)+Math.round(Math.sin(t*132)*jitter),
    -Math.round(camera.y)+Math.round(Math.cos(t*109)*jitter));
  mapBackdrop();
  if (!arena) drawGoal();
  for (const e of enemies) {
    if (e.wind>0 && phase(e)!==2) {
      circle(e.x,e.y,e.radius,'#f4558062',true);
      ctx.lineWidth=2;
      circle(e.x,e.y,e.radius,p.predict>0?'#ffe59e':'#f76887');
    }
  }
  const scenery = scene==='campus' ? campusForeground : [];
  const actors=[p,...enemies,...scenery,...interactables().filter(n=>n.sprite)].sort((a,b)=>a.y-b.y);
  for (const n of actors) {
    if (n.w && maps[0].complete && maps[0].naturalWidth) {
      ctx.drawImage(maps[0],n.x-n.w/2,n.y-n.h,n.w,n.h,n.x-n.w/2,n.y-n.h,n.w,n.h);
    } else if (n===p || n.sprite) drawActor(n);
    else drawEnemy(n);
  }
  for (const bolt of bolts) {
    circle(bolt.x,bolt.y,bolt.friendly?6:5,bolt.friendly?'#9cf7e6':'#ff92d3',true);
    rect(bolt.x-2,bolt.y-2,4,4,'#fff3f7');
  }
  for (const drop of loot) {
    ctx.save();
    ctx.translate(drop.x,drop.y-8+Math.sin(t*12)*3);
    ctx.rotate(Math.PI/4);
    rect(-5,-5,10,10,'#98fadf');
    ctx.restore();
  }
  for (const particle of particles) {
    ctx.globalAlpha=particle.life/particle.max;
    if (particle.kind) {
      frame(sprites[particle.kind],64,64,clamp(Math.floor((1-ctx.globalAlpha)*6),0,5),0,particle.x-32,particle.y-32);
    } else if (particle.text) {
      ctx.font='bold 15px monospace';
      ctx.textAlign='center';
      ctx.fillStyle=particle.color;
      ctx.fillText(particle.text,particle.x,particle.y);
    } else rect(particle.x,particle.y,3,3,particle.color);
  }
  ctx.restore();
  drawAtmosphere();
  if (fade>0) rect(0,0,W,H,`rgba(8,12,24,${fade*1.7})`);
}

function tick(now) {
  const elapsed=Math.max(0,(now-last)/1000);
  const dt=Math.min(elapsed,.045);
  last=now;
  t+=dt;
  if (mode==='exam') {
    exam.time-=elapsed;
    if (exam.time<=0) finishExam(true);
    else updateTimer();
  }
  if (mode==='play') {
    fade=Math.max(0,fade-dt);
    shake=Math.max(0,shake-dt);
    stop=Math.max(0,stop-dt);
    noticeTime-=dt;
    if (!stop) {
      updatePlayer(dt);
      if (arena && mode==='play' && p.hp>0) updateArena(dt);
      updateParticles(dt);
      const [x,y]=cameraTarget();
      camera.x+=(x-camera.x)*Math.min(1,dt*7);
      camera.y+=(y-camera.y)*Math.min(1,dt*7);
    }
  }
  if (!$('hud').hidden) updateHud();
  musicTick();
  draw();
  requestAnimationFrame(tick);
}

const gameKeys=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright',' ','shift','e','q','i','escape','1','2','3','4','5'];
addEventListener('keydown',event=>{
  const key=event.key.toLowerCase();
  if (!gameKeys.includes(key)) return;
  if (key!=='escape' && mode!=='play' && mode!=='pause' && mode!=='inventory') return;
  if (key!=='escape' && event.target instanceof HTMLInputElement) return;
  event.preventDefault();
  enableAudio();
  if (key==='escape' && !event.repeat) {
    if (mode==='play') pause();
    else if (['inventory','pause','dialogue','quit'].includes(mode)) close();
    else if (mode==='pause-settings') pause();
    else if (mode==='controls'||mode==='menu-settings') menu();
    else if (mode==='exam-confirm') renderExam();
    return;
  }
  if (key==='i' && !event.repeat) {
    if (mode==='inventory') close();
    else if (mode==='play' && p.hp>0) inventory();
    return;
  }
  if (mode!=='play' || p.hp<=0) return;
  keys.add(key);
  if (event.repeat) return;
  if (key==='e') {
    nearby=interactables().filter(n=>gap(p,n)<=35).sort((a,b)=>gap(p,a)-gap(p,b))[0];
    nearby?.use();
  } else if (key==='q') cast();
  else if (key==='shift'&&!p.dashCd) {
    p.dash=.17;
    p.dashCd=.62;
    burst(p.x,p.y,'#bbeaca',7);
  } else if (key>='1'&&key<='5') chooseSpell(Number(key)-1);
});
addEventListener('keyup',event=>keys.delete(event.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());
document.addEventListener('visibilitychange',()=>{ if (document.hidden && mode==='play') pause(); });
$('pause').onclick=()=>{ if (mode==='play') pause(); else if (mode==='pause') close(); };
$('bag').onclick=()=>{ if (mode==='play' && p.hp>0) inventory(); else if (mode==='inventory') close(); };

menu();
requestAnimationFrame(tick);

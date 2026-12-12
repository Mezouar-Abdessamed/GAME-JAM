'use strict';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const locationLabel = document.querySelector('#location');
const hint = document.querySelector('#hint');
const interact = document.querySelector('#interact');
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(canvas.clientWidth*ratio));
  canvas.height = Math.max(1, Math.round(canvas.clientHeight*ratio));
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const controls = 'WASD or arrows to walk. E to use doors and stairs.';

// Coordinates follow the artwork scaled to 520 units wide.
const floors = [
  {
    name: 'Campus', file: 'the main map.jpg', height: 347, zoom: 1.48, speed: 53, sprite: 14,
    spawn: [296, 224],
    paths: [
      [8,[296,22],[296,272]], [5,[22,273],[511,273]], [4,[25,21],[490,21]],
      [5,[490,21],[496,269]], [6,[25,23],[26,161],[38,179],[65,192],[84,211]],
      [6,[184,22],[140,42],[94,75],[62,109],[66,140],[84,167],[84,211]],
      [5,[84,211],[100,225],[125,225],[146,206],[183,196],[190,144],[190,22]],
      [5,[190,80],[201,94],[236,96],[270,96],[296,96]],
      [5,[190,146],[203,185],[296,185],[329,194],[391,191],[474,190],[495,190]],
      [7,[296,187],[329,191]], [4,[329,194],[330,188]],
      [5,[296,102],[329,101],[358,104],[370,121],[392,131],[414,120],[434,102],[474,102],[493,102]],
      [4,[391,22],[392,87]], [4,[359,195],[359,246],[359,272]],
      [5,[186,273],[208,252],[250,268],[296,272]], [5,[296,272],[296,338]],
      [5,[359,272],[393,285],[394,341]], [5,[126,273],[129,334],[295,332]],
      [5,[295,332],[396,331],[493,332],[496,269]]
    ], areas: []
  },
  {
    name: 'Department · Ground floor', file: 'department-ground-floor-polished.png', height: 260, zoom: 1, speed: 46, sprite: 14,
    spawn: [135, 218],
    areas: [
      [[69,176],[82,151],[117,146],[158,146],[176,154],[181,177],[187,180],[172,194],[169,206],[150,213],[111,214],[80,202],[69,190]]
    ],
    paths: [
      [8,[135,242],[135,190],[135,28]], [5,[164,179],[181,179],[196,178],[207,169]], [10,[207,170],[478,170]],
      [8,[101,178],[105,157],[115,148]]
    ],
    rooms: [
      ['Classroom G1',93,52,20,12, [118,49], [135,49]],
      ['Classroom G2',161,53,15,12, [151,50], [135,50]],
      ['Classroom G3',89,104,22,14, [116,104], [135,104]],
      ['Classroom G4',170,105,19,14, [155,105], [135,105]],
      ['Computer lab',290,146,49,13, [343,150], [343,170]],
      ['Electronics lab',414,146,48,13, [365,151], [365,170]],
      ['Classroom G5',298,199,48,11, [340,189], [340,170]],
      ['Classroom G6',420,199,50,11, [368,190], [368,170]]
    ]
  },
  {
    name: 'Department · First floor', file: 'university-level-1-L.png', height: 293, zoom: 1, plaque:[208,265,110,28], speed: 46, sprite: 14,
    paths: [
      [8,[114,36],[135,142],[137,163]],
      [7,[103,191],[104,174],[116,162],[172,162],[190,168],[205,188],[207,213],[190,230],[158,236],[130,227],[108,208],[103,191]],
      [8,[191,168],[218,177],[479,177]]
    ], areas: [],
    rooms: [
      ['Classroom 101',72,55,20,15,[109,60],[120,60]],
      ['Classroom 102',163,56,21,13,[131,60],[120,60]],
      ['Classroom 103',91,115,20,15,[120,112],[129,112]],
      ['Classroom 104',173,114,22,15,[145,114],[130,114]],
      ['Computer lab',298,152,45,8,[345,158],[346,177]],
      ['Workshop',412,152,46,8,[368,156],[368,177]],
      ['Classroom 105',304,213,45,11,[264,196],[263,177]],
      ['Classroom 106',423,213,47,11,[382,196],[382,177]]
    ]
  },
  {
    name: 'Department · Second floor', file: 'university-level-2-L.png', height: 293, zoom: 1, plaque:[99,267,82,26], speed: 46, sprite: 14,
    paths: [
      [8,[115,181],[116,158],[129,144],[188,144],[218,158],[229,195],[476,195]],
      [6,[115,181],[118,205],[139,229],[182,238],[209,223],[229,195]],
      [7,[129,144],[135,131],[133,111]]
    ], areas: [],
    rooms: [
      ['Study room',116,81,27,34,[133,111],[135,131]],
      ['Faculty office',251,170,12,11,[260,183],[260,195]],
      ['Classroom 201',323,170,41,11,[284,184],[284,195]],
      ['Classroom 202',421,170,40,11,[381,184],[381,195]]
    ]
  }
];

// Artwork coordinates in the ground floor's 520-unit space.
const groundProps = [
  // Conference tables and the corridor columns. The last pair is the solid footprint.
  [275,143,42,13,145,154], [391,143,42,13,145,154],
  [284,187,42,16,190,200], [394,187,38,16,190,200],
  [284,160,9,20,172,179], [414,160,9,20,172,179]
];
for (const [xs,ys] of [
  [[82,93,104],[47,55,62]], [[164,175,187],[47,55,62]],
  [[77,88,100],[102,110,116]], [[168,180,192],[102,110,116]]
]) {
  for (const x of xs) for (const y of ys) groundProps.push([x-3.7,y-2.7,7.4,5.6,y-1.5,y+2.6]);
}
floors[1].props = groundProps;
// Trace solid artwork in map coordinates, including the raised pillar tops.
floors[1].solidAreas = [
  [[184,181],[195,181],[202,185],[205,190],[205,224],[198,239],
   [176,239],[172,226],[172,198],[174,189],[178,184]],
  [[181,122],[196,121],[204,127],[204,139],[198,149],[196,157],
   [190,172],[181,175],[176,170],[174,146],[174,130]],
  [[187,158],[193,159],[195,166],[194,176],[188,177],[185,173]],
  [[45,169],[60,168],[67,173],[70,179],[70,188],[66,199],[44,200]],
  [[102,204],[113,201],[115,212],[114,223],[103,224]],
  [[153,202],[162,201],[164,212],[162,223],[152,224]]
];

const labBanks = [
  {x:303,y:140, screens:[266,280,293,306,319], on:true},
  {x:418,y:140, screens:[395,408,422,435,448], on:true}
];
function nearbyLabBank() {
  if (player.floor !== 1) return undefined;
  return labBanks.find(bank => Math.hypot(player.x-bank.x,player.y-bank.y)<8);
}

function loadImage(path) {
  const image = new Image();
  image.src = path;
  return image;
}
for (const floor of floors) {
  floor.image = loadImage(floor.file);
  floor.rooms ??= [];
}
const directions = ['right','down_right','down','down_left','left','up_left','up','up_right'];
const sprites = {};
for (const [animation, count] of [['idle', 4], ['walk', 8]]) {
  sprites[animation] = Object.fromEntries(directions.map(direction => [
    direction, Array.from({length: count}, (_, i) =>
      loadImage(`../Manarsprit/manar_js_sprite_pack/frames/${animation}_${direction}_${i}.png`))
  ]));
}

const portals = [
  [{x:330,y:190,radius:10,label:'Enter the college',target:1,arrival:[135,218],facing:'up'}],
  [
    {x:135,y:237,label:'Exit to campus',target:0,arrival:[329,197],facing:'down'},
    {x:103,y:168,label:'Go to first floor',target:2,arrival:[124,163]}
  ],
  [
    {x:104,y:190,label:'Go to ground floor',target:1,arrival:[107,178]},
    {x:108,y:174,label:'Go to second floor',target:3,arrival:[130,147]}
  ],
  [{x:115,y:172,label:'Go to first floor',target:2,arrival:[123,162]}]
];

const [startX, startY] = floors[0].spawn;
const player = {floor:0, x:startX, y:startY, direction:'up', distance:0};
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const camera = {x:startX,y:startY-12,zoom:floors[0].zoom-(reducedMotion ? 0 : 0.12)};
const fadeTime = 0.22;
let transition = null;
const keys = new Set();
const pointers = new Map();
const movement = ['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'];
function pressed(...names) {
  return names.some(name => keys.has(name) || Array.from(pointers.values()).includes(name));
}
window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (movement.includes(key)) {
    event.preventDefault();
    keys.add(key);
  }
  if (key === 'e' && !event.repeat) usePortal();
});
window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => { keys.clear(); pointers.clear(); });
for (const button of document.querySelectorAll('[data-key]')) {
  button.addEventListener('pointerdown', event => {
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.key);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    button.addEventListener(type, event => pointers.delete(event.pointerId));
  }
}

function changeFloor(floor, [x, y]) {
  Object.assign(player, {floor, x, y, distance:0});
  Object.assign(camera, {x, y:y-12, zoom:floors[floor].zoom});
}
function nearestPortal() {
  return portals[player.floor]
    .map(portal => ({portal, distance:Math.hypot(player.x-portal.x, player.y-portal.y)}))
    .filter(({portal,distance}) => distance < (portal.radius ?? 12))
    .sort((a,b) => a.distance-b.distance)[0]?.portal;
}
function arrive(portal) {
  changeFloor(portal.target, portal.arrival);
  if (portal.facing) player.direction = portal.facing;
}
function usePortal() {
  if (transition) return;
  const portal = nearestPortal();
  if (!portal) {
    const bank = nearbyLabBank();
    if (bank) bank.on = !bank.on;
    return;
  }
  if (!floors[portal.target].image.naturalWidth) return;
  if (reducedMotion) arrive(portal);
  else transition = {portal, elapsed:0, arrived:false};
}
function advanceTransition(dt) {
  if (!transition) return 0;
  transition.elapsed += dt;
  if (transition.elapsed >= fadeTime && !transition.arrived) {
    arrive(transition.portal);
    transition.arrived = true;
  }
  if (transition.elapsed >= fadeTime*2) {
    transition = null;
    return 0;
  }
  const opacity = 1-Math.abs(transition.elapsed/fadeTime-1);
  return opacity*opacity*(3-2*opacity);
}
interact.addEventListener('click', usePortal);
document.querySelector('#reset').addEventListener('click', () => {
  transition = null;
  for (const bank of labBanks) bank.on = true;
  changeFloor(0, floors[0].spawn);
  player.direction = 'up';
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
function nearSegment(x, y, [ax,ay], [bx,by], width) {
  const dx = bx-ax, dy = by-ay;
  const t = clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy), 0, 1);
  return Math.hypot(x-ax-dx*t, y-ay-dy*t) < width;
}
function inPolygon(x,y,points) {
  let inside = false;
  for (let i=0,j=points.length-1; i<points.length; j=i++) {
    const [ax,ay] = points[i], [bx,by] = points[j];
    if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) inside = !inside;
  }
  return inside;
}
function inRoom(x,y,[,cx,cy,rx,ry]) {
  return Math.abs(x-cx)<rx && Math.abs(y-cy)<ry;
}
function walkable(floor,x,y) {
  if (floor.solidAreas?.some(area => inPolygon(x,y,area))) return false;
  if (floor.props?.some(([left,,width,,top,bottom]) =>
    x>left-0.55 && x<left+width+0.55 && y>top && y<bottom)) return false;
  return floor.areas.some(area => inPolygon(x,y,area))
    || floor.paths.some(([width,...points]) => points.slice(1).some((point,i) =>
      nearSegment(x,y,points[i],point,width)))
    || floor.rooms.some(room => {
      const [,cx,cy,,,door,hall] = room;
      return inRoom(x,y,room) || nearSegment(x,y,[cx,cy],door,4)
        || nearSegment(x,y,door,hall,4);
    });
}


// Details are positioned in the original floor artwork's coordinates.
const deskDetails = [
  [],
  [],
  [[278,154],[296,154],[313,154],[397,154],[414,154],[430,154]],
  [[418,177],[433,177]]
];

function drawInteriorDetails(time) {
  if (player.floor === 1) {
    for (const [x,y] of [[70,155],[155,135],[203,155],[236,145],[352,144]]) {
      const alpha = reducedMotion ? 0.15 : 0.15+0.035*Math.sin(time/280+x);
      const light = ctx.createRadialGradient(x,y,0,x,y,6);
      light.addColorStop(0,'rgba(255,194,87,'+alpha+')');
      light.addColorStop(1,'rgba(255,194,87,0)');
      ctx.fillStyle = light;
      ctx.fillRect(x-6,y-6,12,12);
    }
    for (const bank of labBanks) {
      bank.screens.forEach((x,index) => {
        ctx.fillStyle = bank.on ? '#356bb0' : '#182b3b';
        ctx.fillRect(x-2.55,130.4,5.1,2.6);
        if (!bank.on) return;
        const row = reducedMotion ? 1 : (Math.floor(time/350)+index)%3;
        ctx.fillStyle = '#9ee9e4';
        ctx.fillRect(x-1.7,130.7+row*0.55,2.6,0.45);
      });
    }
  }
  for (const [x,y] of deskDetails[player.floor]) {
    ctx.fillStyle = '#243d45';
    ctx.fillRect(x-1.6,y-1.5,3.2,2);
    ctx.fillStyle = '#8edbd2';
    ctx.fillRect(x-1.3,y-1.25,2.6,1.1);
    ctx.fillStyle = '#bca582';
    ctx.fillRect(x-1,y+0.7,2,0.6);
  }
  for (const [,,,,,door,hall] of floors[player.floor].rooms) {
    const [x,y] = door;
    if (Math.hypot(player.x-x,player.y-y)>=12) continue;
    const centerX = x+(hall[0]-x)*0.22;
    const centerY = y+(hall[1]-y)*0.22;
    ctx.beginPath();
    ctx.ellipse(centerX,centerY,2.7,1.4,0,0,Math.PI*2);
    ctx.fillStyle = '#f9d788aa';
    ctx.fill();
  }
}

function drawForeground(floor) {
  if (!floor.props || !floor.image.naturalWidth) return;
  const sx = floor.image.naturalWidth/520;
  const sy = floor.image.naturalHeight/floor.height;
  for (const [x,y,w,h,,bottom] of floor.props) {
    // Repaint only the cropped prop where it overlaps the upper part of Manar.
    if (player.y>=bottom || player.y<=y || player.x<x-7 || player.x>x+w+7) continue;
    ctx.drawImage(floor.image,x*sx,y*sy,w*sx,h*sy,x,y,w,h);
  }
}

function drawMarker(portal, active) {
  const {x,y,label} = portal;
  ctx.beginPath();
  ctx.ellipse(x,y,active ? 5 : 3.5,active ? 2.8 : 2,0,0,Math.PI*2);
  ctx.fillStyle = active ? '#fff2b4' : '#e6b663';
  ctx.fill();
  ctx.strokeStyle = '#312619';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (!active && player.floor !== 0) return;
  const prompt = active ? 'E \u00b7 '+label : label;
  ctx.font = '600 8px system-ui';
  ctx.textAlign = 'center';
  const width = ctx.measureText(prompt).width+10;
  ctx.fillStyle = '#181e1bf2';
  ctx.fillRect(x-width/2,y-19,width,12);
  ctx.fillStyle = '#fff0cf';
  ctx.fillText(prompt,x,y-10);
}
function drawPlayer(floor, time, moving) {
  const bank = sprites[moving ? 'walk' : 'idle'][player.direction];
  const index = moving ? Math.floor(player.distance/4) : Math.floor(time/200);
  const image = bank[index%bank.length];
  if (!image.naturalWidth) return;
  const scale = floor.sprite/112;
  ctx.beginPath();
  ctx.ellipse(player.x,player.y,floor.sprite/5.4,floor.sprite/12,0,0,2*Math.PI);
  ctx.fillStyle = '#20191770';
  ctx.fill();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image,player.x-48*scale,player.y-112*scale,96*scale,128*scale);
  ctx.imageSmoothingEnabled = true;
}

let previous;
function frame(time) {
  const dt = Math.min((time-(previous ?? time))/1000,0.04);
  previous = time;
  const opacity = advanceTransition(dt);
  const floor = floors[player.floor];
  const dx = Number(pressed('d','arrowright'))-Number(pressed('a','arrowleft'));
  const dy = Number(pressed('s','arrowdown'))-Number(pressed('w','arrowup'));
  const oldX = player.x, oldY = player.y;
  if (!transition && (dx || dy)) {
    player.direction = directions[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
    const step = dt*floor.speed/Math.hypot(dx,dy);
    const nextX = player.x+dx*step, nextY = player.y+dy*step;
    if (walkable(floor,nextX,nextY)) {
      player.x = nextX;
      player.y = nextY;
    } else {
      if (walkable(floor,nextX,player.y)) player.x = nextX;
      if (walkable(floor,player.x,nextY)) player.y = nextY;
    }
  }
  const distance = Math.hypot(player.x-oldX,player.y-oldY);
  player.distance += distance;

  const portal = nearestPortal();
  const room = floor.rooms.find(candidate => inRoom(player.x,player.y,candidate));
  const title = room ? `${floor.name} · ${room[0]}` : floor.name;
  if (locationLabel.textContent !== title) locationLabel.textContent = title;
  const destination = portal && floors[portal.target].image;
  const bank = !portal && nearbyLabBank();
  let message = player.floor === 0 ? 'Follow the path to the gold entrance marker.' : controls;
  if (floor.image.complete && !floor.image.naturalWidth) message = 'Map could not load.';
  else if (transition) message = transition.portal.label + '...';
  else if (destination) {
    message = destination.naturalWidth ? 'E \u00b7 '+portal.label
      : destination.complete ? 'Destination map could not load.' : 'Loading destination...';
  }
  else if (bank) message = bank.on ? 'E: Switch off lab screens' : 'E: Switch on lab screens';
  if (hint.textContent !== message) hint.textContent = message;
  interact.disabled = Boolean(transition) || (!destination?.naturalWidth && !bank);

  ctx.fillStyle = '#080c0b';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const indoors = player.floor > 0;
  const ease = reducedMotion ? 1 : 1-Math.exp(-dt*9);
  const lead = indoors && distance && !reducedMotion ? 17/Math.hypot(dx,dy) : 0;
  camera.x += (player.x+dx*lead-camera.x)*ease;
  camera.y += (player.y-8+dy*lead-camera.y)*ease;
  camera.zoom += (floor.zoom-camera.zoom)*(reducedMotion ? 1 : 1-Math.exp(-dt*3));
  const baseScale = indoors
    ? Math.max(canvas.width/190, canvas.height/120)
    : Math.max(canvas.width/520, canvas.height/floor.height);
  const scale = baseScale*camera.zoom;
  const halfWidth = canvas.width/(2*scale), halfHeight = canvas.height/(2*scale);
  const viewX = halfWidth>=260 ? 260 : clamp(camera.x,halfWidth,520-halfWidth);
  const viewY = halfHeight>=floor.height/2 ? floor.height/2
    : clamp(camera.y,halfHeight,floor.height-halfHeight);
  ctx.save();
  ctx.translate(canvas.width/2,canvas.height/2);
  ctx.scale(scale,scale);
  ctx.translate(-viewX,-viewY);
  if (floor.image.naturalWidth) {
    ctx.save();
    if (floor.plaque) {
      ctx.beginPath();
      ctx.rect(0,0,520,floor.height);
      ctx.rect(...floor.plaque);
      ctx.clip('evenodd');
    }
    ctx.drawImage(floor.image,0,0,520,floor.height);
    ctx.restore();
    if (indoors) drawInteriorDetails(time);
  }
  for (const marker of portals[player.floor]) drawMarker(marker, marker===portal);
  drawPlayer(floor,time,distance>0);
  drawForeground(floor);
  ctx.restore();
  if (opacity > 0) {
    ctx.fillStyle = 'rgba(8,12,11,'+opacity+')';
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

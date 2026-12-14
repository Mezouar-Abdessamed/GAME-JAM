import { loadCharacter } from '../Browser_Runtime/character-loader.js';
import { AudioController } from '../Browser_Runtime/audio-controller.js';
import { intersects, worldBox } from '../Browser_Runtime/hitbox-system.js';

const root = '../';
const data = await loadCharacter(root);
const canvas = document.querySelector('#arena');
const ctx = canvas.getContext('2d');
const audio = new AudioController();
const $ = (id) => document.getElementById(id);
const W = canvas.width, FLOOR = 482, TICK = 1 / 60;
const imageCache = new Map();
async function image(path) {
  if (imageCache.has(path)) return imageCache.get(path);
  const img = new Image(); img.src = root + path; await img.decode(); imageCache.set(path, img); return img;
}
const player = makeFighter(255, 1, true);
const enemy = makeFighter(930, -1, false);
function makeFighter(x, facing, human) {
  return { x, y: 0, vx: 0, vy: 0, hp: data.combat.base.health, energy: 100, guard: 100, facing, ground: true, stun: 0, attack: null, state: 'idle', frame: 0, frameClock: 0, combo: 0, penalty: 0, penaltyTime: 0, human, aiClock: 0, aiGuard: false, flash: 0 };
}
let keys = Object.create(null), cooldowns = {}, gameOver = false, paused = false, accumulator = 0, last = performance.now(), hitstop = 0, liveEffects = [];
const status = $('status');
const abilities = data.abilities;
const abilityKeys = { u: 'disciplinary_verdict', i: 'grade_of_shame', o: 'paper_cage', p: 'student_record_curse', t: 'judicial_exile' };
const normalKeys = { j: 'light', k: 'medium', l: 'heavy' };
function say(message) { status.textContent = message; }
function state(f, next, restart = false) {
  if (!data.animations[next]) return;
  if (f.state !== next || restart) { f.state = next; f.frame = 0; f.frameClock = 0; }
}
function setCooldown(id, seconds) { cooldowns[id] = seconds; }
function startAttack(f, kind, special = false) {
  if (gameOver || paused || f.stun > 0 || f.attack || f.hp <= 0) return;
  const def = special ? abilities.find(a => a.id === kind) : data.combat.attacks[kind];
  if (!def) return;
  if (special && ((cooldowns[kind] || 0) > 0 || f.energy < def.energyCost)) {
    if (f.human) say(`Unavailable: ${cooldowns[kind] > 0 ? `cooldown ${cooldowns[kind].toFixed(1)}s` : 'not enough energy'}.`);
    return;
  }
  if (special) { f.energy -= def.energyCost; setCooldown(kind, def.cooldownSeconds); }
  const anim = special ? ({ disciplinary_verdict: 'disciplinary_verdict', grade_of_shame: 'grade_of_shame', paper_cage: 'paper_cage', student_record_curse: 'student_record_curse', judicial_exile: 'judicial_exile_ultimate' })[kind] : ({ light: 'attack_light', medium: 'attack_medium', heavy: 'attack_heavy', aerial: 'attack_aerial', crouching: 'attack_crouching', launcher: 'attack_heavy' })[kind];
  f.attack = { kind, special, frame: 0, hit: false, def };
  if (special && def.vfx) liveEffects.push({ id: def.vfx, x: f.x + f.facing * 95, y: FLOOR - 190, age: 0, duration: Math.max(0.8, (def.durationFrames || 60) / 60) });
  state(f, anim || 'attack_light', true);
  const sound = special ? ({ disciplinary_verdict: 'verdict', grade_of_shame: 'curse', paper_cage: 'cage', student_record_curse: 'curse', judicial_exile: 'ultimate' })[kind] : (kind === 'heavy' ? 'gavel_hit' : 'paper_swipe');
  audio.play(root + `audio/${sound}.wav`, special ? .8 : .45);
  if (f.human) say(`${def.name || kind}: ${special ? def.description : 'Attack committed.'}`);
}
function overlapAttack(attacker, defender, attack) {
  const def = attack.def;
  const frame = attack.frame;
  if (attack.special) {
    const start = def.startup, end = start + def.active;
    if (frame < start || frame > end) return false;
    const dist = Math.abs(defender.x - attacker.x);
    const inFront = (defender.x - attacker.x) * attacker.facing > -35;
    return dist <= def.range && inFront;
  }
  const boxes = data.combat.hitboxes[attack.kind] || [];
  const hurt = { x: defender.x - 42, y: FLOOR - defender.y - 155, w: 84, h: 132 };
  return boxes.some(b => frame >= b.active[0] && frame <= b.active[1] && intersects(worldBox(b, { x: attacker.x - 80, y: FLOOR - attacker.y - 192, facing: attacker.facing }), hurt));
}
function receiveHit(attacker, defender, attack) {
  const def = attack.def;
  const blocking = defender.human ? (keys.q || keys.s) && defender.ground : defender.aiGuard && defender.ground;
  const facingAttacker = Math.sign(attacker.x - defender.x) === defender.facing;
  const blocked = blocking && facingAttacker;
  let amount = def.damage;
  if (blocked) {
    const mult = keys.s ? data.combat.defense.crouchingBlockDamageMultiplier : data.combat.defense.standingBlockDamageMultiplier;
    amount = Math.max(data.combat.defense.chipDamageMinimum, Math.round(amount * mult));
    defender.guard = Math.max(0, defender.guard - (def.special ? 28 : 16));
    defender.stun = blocked ? (def.blockstun || 10) : 0;
    audio.play(root + 'audio/block.wav', .55);
    if (defender.guard <= 0) { defender.stun = 75; defender.guard = 0; if (defender.human) state(defender, 'guard_break', true); }
  } else {
    const defense = defender.penalty > 0 ? .85 : 1;
    amount = Math.round(amount * defense);
    defender.stun = def.hitstun || (def.special ? 28 : 14);
    defender.flash = .16;
    defender.vx = attacker.facing * (def.knockback || 180);
    if (def.launchY) { defender.vy = def.launchY; defender.ground = false; }
    if (def.status === 'penalty_mark' || attack.kind === 'grade_of_shame' || attack.kind === 'student_record_curse') {
      defender.penalty = Math.min(3, defender.penalty + 1); defender.penaltyTime = 5;
    }
    attacker.combo++;
    audio.play(root + 'audio/hurt.wav', .65);
  }
  defender.hp = Math.max(0, defender.hp - amount);
  hitstop = .055;
  if (defender.human) say(`${blocked ? 'Blocked' : 'Hit'}: ${amount} damage${defender.penalty ? ` · penalty stacks ${defender.penalty}` : ''}.`);
  else say(`Training dummy ${blocked ? 'blocked' : 'was hit'} for ${amount}.`);
}
function updateFighter(f, dt) {
  f.energy = Math.min(100, f.energy + data.combat.base.energyRegenPerSecond * dt);
  f.guard = Math.min(100, f.guard + data.combat.base.guardRegenPerSecond * dt);
  if (f.penaltyTime > 0) { f.penaltyTime -= dt; f.energy = Math.max(0, f.energy - 3 * f.penalty * dt); if (f.penaltyTime <= 0) f.penalty = Math.max(0, f.penalty - 1); }
  f.stun = Math.max(0, f.stun - dt * 60); f.flash = Math.max(0, f.flash - dt);
  if (f.attack) {
    f.attack.frame += dt * 60;
    const a = f.attack;
    if (!a.hit && overlapAttack(f, f === player ? enemy : player, a)) { a.hit = true; receiveHit(f, f === player ? enemy : player, a); }
    if (a.frame >= a.def.startup + a.def.active + a.def.recovery) { f.attack = null; f.combo = 0; state(f, 'idle'); }
  }
  if (!f.ground) {
    f.vy += data.combat.simulation.gravity * dt; f.y += f.vy * dt;
    if (f.y >= 0) { f.y = 0; f.vy = 0; f.ground = true; state(f, 'landing', true); }
  }
  f.x += f.vx * dt; f.vx *= Math.pow(.0008, dt); f.x = Math.max(65, Math.min(W - 65, f.x));
  if (!f.attack && f.stun <= 0) {
    let desired = 'idle';
    if (f === player) {
      const dir = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
      if (keys.q && f.ground) desired = 'block_standing';
      else if (dir) { f.vx = dir * (keys.shift ? data.combat.movement.runSpeed : data.combat.movement.walkSpeed); desired = keys.shift ? 'run' : (dir * f.facing < 0 ? 'walk_backward' : 'walk_forward'); }
      if (keys[' '] && f.ground) { f.vy = data.combat.movement.jumpVelocity; f.ground = false; desired = 'jump_ascending'; audio.play(root + 'audio/jump.wav', .5); }
      if (keys.s && f.ground && !dir) desired = 'block_crouching';
    } else {
      const dx = player.x - f.x, dist = Math.abs(dx); f.facing = dx < 0 ? -1 : 1; f.aiClock -= dt;
      if (dist > 235) { f.vx = Math.sign(dx) * 88; desired = 'walk_forward'; f.aiGuard = false; }
      else if (dist < 135 && f.aiClock <= 0) {
        if (Math.random() < .35) { f.aiGuard = true; desired = 'block_standing'; f.aiClock = .8; }
        else { f.aiGuard = false; startAttack(f, Math.random() < .65 ? 'light' : 'medium'); f.aiClock = 1.3 + Math.random() * .7; }
      } else { f.vx = 0; desired = f.aiGuard ? 'block_standing' : 'idle'; }
    }
    if (f.ground && !f.attack) state(f, desired);
  }
  const anim = data.animations[f.state] || data.animations.idle;
  f.frameClock += dt;
  const step = 1 / (anim.fps || 12);
  while (f.frameClock >= step) { f.frameClock -= step; f.frame++; if (f.frame >= anim.frames.length) f.frame = anim.loop ? 0 : anim.frames.length - 1; }
}
function update(dt) {
  for (const id of Object.keys(cooldowns)) cooldowns[id] = Math.max(0, cooldowns[id] - dt);
  liveEffects = liveEffects.filter(v => (v.age += dt) < v.duration);
  if (paused || gameOver) return;
  player.facing = player.x <= enemy.x ? 1 : -1;
  if (!enemy.attack) enemy.facing = enemy.x <= player.x ? 1 : -1;
  updateFighter(player, dt); updateFighter(enemy, dt);
  if (enemy.hp <= 0 || player.hp <= 0) {
    gameOver = true; const won = enemy.hp <= 0;
    say(won ? 'VICTORY — Tahraoui has been defeated. Press R to rematch.' : 'DEFEAT — the disciplinary chamber has claimed you. Press R to retry.');
    audio.play(root + `audio/${won ? 'victory' : 'defeat'}.wav`, .8);
  }
  $('php').style.width = `${player.hp / data.combat.base.health * 100}%`;
  $('ehp').style.width = `${enemy.hp / data.combat.base.health * 100}%`;
  $('ptext').textContent = `${Math.ceil(player.hp)} / ${data.combat.base.health} · Energy ${Math.floor(player.energy)} · Guard ${Math.floor(player.guard)}`;
  $('etext').textContent = `${Math.ceil(enemy.hp)} / ${data.combat.base.health} · Guard ${Math.floor(enemy.guard)}`;
  $('penergy').style.width = `${player.energy}%`; $('pguard').style.width = `${player.guard}%`;
  $('eenergy').style.width = `${enemy.energy}%`; $('eguard').style.width = `${enemy.guard}%`;
  $('penalty').textContent = player.penalty ? `PENALTY MARK ×${player.penalty}` : '';
  document.querySelectorAll('[data-ability]').forEach(b => { const id = b.dataset.ability, a = abilities.find(x => x.id === id); b.disabled = !!cooldowns[id] || player.energy < a.energyCost || !!player.attack || gameOver; b.title = `${a.name} · ${Math.ceil(cooldowns[id] || 0)}s cooldown · ${a.energyCost} energy`; });
}
async function drawFighter(f) {
  const anim = data.animations[f.state] || data.animations.idle;
  const frame = Math.min(anim.frames.length - 1, Math.floor(f.frame));
  const img = await image(anim.frames[frame]);
  ctx.save(); ctx.translate(f.x, FLOOR - f.y); ctx.scale(f.facing, 1);
  if (f.flash > 0) ctx.filter = 'brightness(2.2) saturate(.4)';
  ctx.drawImage(img, -80, -192, 160, 192); ctx.restore();
  if (f.penalty > 0) { ctx.save(); ctx.fillStyle = '#d95a77'; ctx.font = 'bold 18px system-ui'; ctx.fillText(`F ×${f.penalty}`, f.x - 15, FLOOR - 210); ctx.restore(); }
}
async function render() {
  ctx.clearRect(0, 0, W, canvas.height);
  const g = ctx.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, '#241b32'); g.addColorStop(1, '#0b0910'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 620);
  ctx.fillStyle = '#34263d'; for (let x = 0; x < W; x += 80) { ctx.fillRect(x, 0, 2, FLOOR); ctx.fillRect(0, FLOOR, W, 3); }
  ctx.fillStyle = '#c99aaa'; ctx.font = 'bold 23px Georgia'; ctx.textAlign = 'center'; ctx.fillText('THE DISCIPLINARY CHAMBER', W / 2, 48); ctx.textAlign = 'left';
  ctx.fillStyle = '#211827'; ctx.fillRect(0, FLOOR + 3, W, 138);
  // Tribunal sigil in the background
  ctx.strokeStyle = 'rgba(192,89,126,.28)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, 300, 120, 0, Math.PI * 2); ctx.stroke();
  for (const fx of liveEffects) { const spec = data.effects[fx.id]; if (!spec) continue; try { const im = await image(spec.file); const alpha = Math.max(0, 1 - fx.age / fx.duration); ctx.save(); ctx.globalAlpha = .72 * alpha; ctx.drawImage(im, fx.x - 145, fx.y - 110, 290, 220); ctx.restore(); } catch {} }
  await Promise.all([drawFighter(player), drawFighter(enemy)]);
  requestAnimationFrame(loop);
}
function reset() {
  Object.assign(player, makeFighter(255, 1, true)); Object.assign(enemy, makeFighter(930, -1, false));
  cooldowns = {}; liveEffects = []; gameOver = false; paused = false; $('pause').textContent = 'Pause'; state(player, 'idle', true); say('The disciplinary session begins.');
}
function togglePause() { paused = !paused; $('pause').textContent = paused ? 'Resume' : 'Pause'; say(paused ? 'Paused.' : 'Combat resumed.'); }
function loop(now) {
  const elapsed = Math.min(.1, (now - last) / 1000); last = now; accumulator += elapsed;
  if (hitstop > 0) hitstop -= elapsed; else while (accumulator >= TICK) { update(TICK); accumulator -= TICK; }
  render();
}
function pressAction(action) { if (normalKeys[action]) startAttack(player, normalKeys[action]); else if (abilityKeys[action]) startAttack(player, abilityKeys[action], true); else if (action === 'jump') keys[' '] = true; else if (action === 'block') keys.q = true; else if (action === 'left') keys.a = true; else if (action === 'right') keys.d = true; }
function releaseAction(action) { if (action === 'jump') keys[' '] = false; else if (action === 'block') keys.q = false; else if (action === 'left') keys.a = false; else if (action === 'right') keys.d = false; }
window.addEventListener('keydown', e => { const k = e.key.toLowerCase(); if ([' ', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); keys[k] = true; if (e.repeat) return; if (normalKeys[k]) startAttack(player, normalKeys[k]); if (abilityKeys[k]) startAttack(player, abilityKeys[k], true); if (k === 'r') reset(); if (k === 'escape') togglePause(); });
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
window.addEventListener('blur', () => { keys = Object.create(null); });
$('pause').addEventListener('click', togglePause); $('reset').addEventListener('click', reset);
$('abilitybar').addEventListener('click', e => { const b = e.target.closest('[data-ability]'); if (b) startAttack(player, b.dataset.ability, true); });
document.querySelectorAll('[data-action]').forEach(b => {
  const action = b.dataset.action;
  b.addEventListener('pointerdown', e => { e.preventDefault(); pressAction(action); });
  b.addEventListener('pointerup', () => releaseAction(action)); b.addEventListener('pointerleave', () => releaseAction(action)); b.addEventListener('pointercancel', () => releaseAction(action));
});
for (const a of abilities) { const b = document.createElement('button'); b.dataset.ability = a.id; b.textContent = `${a.name} · ${a.energyCost}E`; $('abilitybar').append(b); }
say('The disciplinary session begins. Move, defend, and survive the tribunal.');
requestAnimationFrame(loop);

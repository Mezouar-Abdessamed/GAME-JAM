import {song,cue,sound,volume,approach} from "./game-sound.js";
import {takeExam} from "./department-exams.js";
import {loadBoss, nearbyBoss, openEncounter} from "./department-bosses.js";
import { installBookOptions } from "./department-book-options.js";
import { loadDepartmentCharacter } from "./department-characters.js";
import { clamp, resetDoors, doorOpen, shapeAt, toggleDoor } from "./department-geometry.js";
import { drawLights, footSurface, lightsFor } from "./department-details.js";
import { createFootsteps } from "./department-audio.js";
import { loadCampus, loadMap, floors, resolveSpawn } from "./department-map.js";
import { CAMPUS, CAMPUS_START, campusGuide } from "./department-campus.js";
import { createInteriorCamera } from "./department-camera.js";
import { createActorRenderer, drawMap, removeExteriorBackdrop } from "./department-renderer.js";
import { findInteraction, interactionLabel } from "./department-interactions.js";
import { createMovement, keyName, moveKeys, playerScale } from "./department-movement.js";

const $ = id => document.getElementById(id);
const canvas = document.querySelector(".scene > canvas");
const ctx = canvas.getContext("2d", {alpha: false});
const maps = [];
const player = {x: 0, y: 0, direction: "down", animation: "idle", elapsed: 0, stride: 0};
let fighting=false;
const guide = {...campusGuide, direction: "down", animation: "idle", elapsed: 0};
const campusActors = [guide, player];
const camera = {x: 0, y: 0};
const steps = createFootsteps();
let started=false;
function exploreMusic(){
  if(started)song(floor===CAMPUS?"campus":"hall",.21);
}
function beginSound(){
  if(started || !maps[floor])return;
  started=true;
  steps.setEnabled(true).catch(()=>{});
  exploreMusic();
}

const keys = new Set();
const movement = createMovement();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let floor = 0;
let renderActors, previous, snap = true;
let note = "", noteUntil = 0;
let transition = null;
let zoom = 1, stairCooldown = 0, stairLatch = false;
let activeInteraction = null;
let inspected = null;
let overviewMap = null;

function report(message) {
  note = message;
  noteUntil = performance.now() + 1700;
}

function closeInspection() {
  inspected = null;
  $("inspection").hidden = true;
}

function place(index, name = "entry", facing = "down") {
  const spawn = resolveSpawn(maps, index, name);
  if (!spawn) {
    report(`Missing or blocked spawn: ${name}`);
    return false;
  }
  floor = index;
  exploreMusic();
  [player.x, player.y] = spawn.points[0];
  player.direction = facing;
  player.scale = playerScale(maps[index].data);
  player.collision = "clear";
  player.animation = "idle";
  player.elapsed = 0;
  player.stride = 0;
  movement.reset();
  stairLatch = Boolean(transitionAt(maps[index].data));
  stairCooldown = 0;
  snap = true;
  activeInteraction = null;
  closeInspection();
  return true;
}

function transitionAt(data) {
  return shapeAt(data.stairs, player.x, player.y) || shapeAt(data.portals ?? [], player.x, player.y);
}

function land(stair) {
  if (!place(stair.destination, stair.spawn, stair.facing)) return;

  stairCooldown = stair.cooldown;
  noteUntil = 0;
}

function restartAdventure(){
  for(const map of maps){
    if(map.boss)Object.assign(map.boss,{dead:false,failed:false,fall:0,elapsed:0});
    resetDoors(map.data);
  }
  overviewMap=null;
  noteUntil=0;
  travelTo({destination:CAMPUS,spawn:CAMPUS_START,facing:"up",cooldown:0});
}

async function challenge(item){
  fighting=true;
  keys.clear();
  movement.reset();
  expandOverview(false);
  $("prompt").hidden=true;
  activeInteraction=null;
  try{
    song(floor===CAMPUS?"campus":"hall",.07);
    cue("spell",.23);
    const result=item.failed?"fight":await takeExam(item.name);
    if(result==="cancel")return;
    if(result==="fight"){
      item.failed=true;
      song("");
      const outcome=await new Promise(resolve=>openEncounter(item,player.hero,resolve));
      if(outcome==="defeat"){
        restartAdventure();
        report("Defeated - Back at the campus entrance");
        return;
      }
      if(outcome==="error")report("Could not load the arena");
      if(outcome!=="victory")return;
    }
    cue("heal",.37);
    item.dead=true;
    item.fall=reducedMotion.matches?1:0;
    overviewMap=null;
    report(maps.slice(0,3).every(m=>m.boss.dead)?"All three professors defeated!":item.name+" defeated");
  }finally{
    fighting=false;
    exploreMusic();
    previous=undefined;
    keys.clear();
    canvas.focus();
  }
}

function interact() {
  if (fighting || transition || $("pause-menu").open) return;
  if (inspected) {
    closeInspection();
    return;
  }
  if (!activeInteraction) return;
  const {type, item} = activeInteraction;
  if(type==="boss"){
    if(item.dead || !nearbyBoss(maps[floor],player))return;
    challenge(item);
    return;
  }
  if (type === "stairs" || type === "portal") {
    travelTo(item);
  } else if (type === "inspect") {
    inspected = item;
    $("inspection-title").textContent = item.label;
    $("inspection-detail").textContent = item.detail;
    $("inspection").hidden = false;
    $("prompt").hidden = true;
  } else {
    const {data} = maps[floor];
    if (item.locked || item.mode === "sealed") report(item.locked ? "This door is locked" : "This door stays closed");
    else if (toggleDoor(data, item, player)) report(doorOpen(data, item) ? "Door opened" : "Door closed");
    else report("Step clear of the door to close it");
  }
}

function travelTo(item) {
  if (transition) return;
  if (!resolveSpawn(maps, item.destination, item.spawn)) {
    report("This passage is unavailable.");
    return;
  }
  keys.clear();
  closeInspection();
  activeInteraction = null;
  campScreen.show();
  transition = {item, elapsed: 0, changed: false};
}

function advanceTransition(delta) {
  if (!transition) return;
  const half = .38;
  transition.elapsed += delta;
  if (transition.elapsed >= half && !transition.changed) {
    land(transition.item);
    transition.changed = true;
  }
  if (transition.elapsed >= 2 * half) {transition=null;campScreen.hide();}
}

function viewport(delta) {
  const width = Math.max(1, canvas.clientWidth);
  const height = Math.max(1, canvas.clientHeight);
  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  const pixelsX = Math.round(width * ratio), pixelsY = Math.round(height * ratio);
  if (canvas.width !== pixelsX || canvas.height !== pixelsY) {
    canvas.width = pixelsX;
    canvas.height = pixelsY;
  }
  const {data, fitCamera} = maps[floor];
  const scale = zoom * (data.player?.zoom ?? 1);
  const blend = snap ? 1 : 1 - Math.exp(-delta * 10);
  if (fitCamera) {
    const screen = {width: pixelsX / ratio, height: pixelsY / ratio, scale};
    const view = fitCamera(screen, player, movement, blend);
    snap = false;
    return {...screen, ...view, deviceScale: view.scale * ratio};
  }
  const maxX = data.width - width / scale;
  const maxY = data.height - height / scale;
  const targetX = maxX < 0 ? maxX / 2 : clamp(player.x + movement.leadX - width / scale / 2, 0, maxX);
  const targetY = maxY < 0 ? maxY / 2 : clamp(player.y + movement.leadY - height / scale / 2, 0, maxY);
  camera.x += (targetX - camera.x) * blend;
  camera.y += (targetY - camera.y) * blend;
  snap = false;
  camera.x = maxX < 0 ? maxX / 2 : clamp(camera.x, 0, maxX);
  camera.y = maxY < 0 ? maxY / 2 : clamp(camera.y, 0, maxY);
  const deviceScale = scale * ratio;
  return {scale, deviceScale, width, height,
    x: Math.round(camera.x * deviceScale) / deviceScale,
    y: Math.round(camera.y * deviceScale) / deviceScale};
}

function update(delta) {
  const {data} = maps[floor];
  movement.update(data, player, keys, delta, reducedMotion.matches);
  if (movement.moved && inspected) closeInspection();
  if (movement.step) steps.step(floor === CAMPUS ? "stone" : footSurface(floor, areaAt(data), player.x, player.y), keys.has("shift"));
}

function areaAt(data) {
  return shapeAt(data.walk, player.x, player.y)?.label ?? "";
}

function setMapPoint(element, data, x, y) {
  element.style.left = `${100 * x / data.width}%`;
  element.style.top = `${100 * y / data.height}%`;
}

function updateOverview(map) {
  const {data, artwork} = map;
  if (overviewMap !== map) {
    $("overview-title").textContent = data.name;
    const preview = $("overview-image");
    const scale = Math.min(1, 720 / artwork.width);
    preview.width = Math.round(artwork.width * scale);
    preview.height = Math.round(artwork.height * scale);
    const previewCtx = preview.getContext("2d");
    previewCtx.imageSmoothingQuality = "high";
    previewCtx.drawImage(artwork, 0, 0, preview.width, preview.height);
    const destinations = [...data.stairs, ...(data.portals ?? [])];
    $("map-stairs").replaceChildren(...destinations.map(({points, label}) => {
      const marker = document.createElement("i");
      const [x, y] = points.reduce(([sx, sy], [px, py]) => [sx + px, sy + py], [0, 0]);
      setMapPoint(marker, data, x / points.length, y / points.length);
      marker.title = label;
      return marker;
    }));
    if(map.boss && !map.boss.dead){
      const marker=document.createElement("i");
      marker.className="boss-marker";
      marker.title=map.boss.name;
      setMapPoint(marker,data,map.boss.x,map.boss.y);
      $("map-stairs").append(marker);
    }
    overviewMap = map;
    $("overview").hidden = false;
  }
  setMapPoint($("map-player"), data, player.x, player.y);
}

function updateInterface(map, time) {
  const {data} = map;
  const area = time < noteUntil ? note : areaAt(data);
  if ($("status").textContent !== data.name) $("status").textContent = data.name;
  if ($("area").textContent !== area) $("area").textContent = area;
  $("area").hidden = !area;
  activeInteraction = null;
  if (!transition && !inspected && !$("pause-menu").open) {
    const ready = !stairLatch && stairCooldown <= 0;
    activeInteraction = nearbyBoss(map,player) ?? findInteraction(data, player, ready);
  }
  $("prompt").hidden = !activeInteraction;
  if (activeInteraction) {
    const label = activeInteraction.type==="boss" ? (activeInteraction.item.failed?"Fight ":"Take exam - ")+activeInteraction.item.name : activeInteraction.type === "portal" ? activeInteraction.item.label :
      interactionLabel(data, activeInteraction);
    if ($("prompt-label").textContent !== label) $("prompt-label").textContent = label;
  }
  updateOverview(map);
}

function frame(time) {
  if(fighting){ requestAnimationFrame(frame); return; }
  const elapsed = (time - (previous ?? time)) / 1000;
  const delta = Math.min(.05, elapsed);
  previous = time;
  if (!$("pause-menu").open) {
    if (transition) advanceTransition(delta);
    else {
      stairCooldown = Math.max(0, stairCooldown - delta);
      update(delta);
      if (stairLatch && !transitionAt(maps[floor].data)) stairLatch = false;
    }
  }
  const view = viewport(delta);
  const map = maps[floor];
  if (floor === CAMPUS && !$("pause-menu").open && !reducedMotion.matches) guide.elapsed += delta * 1000;
  if (!map.fitCamera || view.needsBackdrop) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = map.fitCamera ? "#000" : "#080e29";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.setTransform(view.deviceScale, 0, 0, view.deviceScale, -view.x * view.deviceScale, -view.y * view.deviceScale);
  ctx.imageSmoothingEnabled = false;
  drawMap(ctx, map);
  if(map.boss?.dead && !$("pause-menu").open)map.boss.fall=Math.min(1,map.boss.fall+delta);
  if(map.boss && !$("pause-menu").open && !reducedMotion.matches)map.boss.elapsed+=delta*1000;
  renderActors(ctx, map, floor === CAMPUS ? campusActors : map.actors, time);
  drawLights(ctx, lightsFor(map.data), view, time / 1000, reducedMotion.matches);
  const professor=map.boss;
  approach(professor && !professor.dead && !transition && !$("pause-menu").open
    ? Math.hypot(player.x-professor.x,player.y-professor.y) : Infinity);
  updateInterface(map, time);
  requestAnimationFrame(frame);
}

function expandOverview(expanded) {
  $("overview").classList.toggle("expanded", expanded);
  $("map").setAttribute("aria-expanded", expanded);
}

async function main() {
  const picker = $("character");
  const requestedCharacter = new URLSearchParams(location.search).get("character");
  const initialCharacter = Array.from(picker.options).find(option => option.value === requestedCharacter)
    ?? picker.options[0];
  const [initialPack, loaded, campus, guidePack, npcs] = await Promise.all([
    loadDepartmentCharacter(initialCharacter.value),
    Promise.all(floors.map(loadMap)), loadCampus(), loadDepartmentCharacter("guide"), Promise.all(floors.map((_,i)=>loadBoss(i)))
  ]);
  player.hero=initialCharacter.value;
  player.spritePack = initialPack;
  guide.spritePack = guidePack;
  guide.scale = playerScale(campus.data);
  renderActors = createActorRenderer(initialPack);
  for (const map of loaded) {
    map.artwork = removeExteriorBackdrop(map.artwork);
    map.fitCamera = createInteriorCamera(map.artwork, map.data);
    map.boss=npcs[maps.length];
    map.actors=[map.boss,player];
    maps.push(map);
  }
  maps[CAMPUS] = campus;
  if (!place(CAMPUS, CAMPUS_START, "up")) throw Error("The campus entrance is unavailable.");
  let currentCharacter = initialCharacter.value;
  let characterRequest = 0;
  picker.value = currentCharacter;
  $("map-character").textContent = initialCharacter.textContent;
  picker.disabled = false;
  picker.onchange = async () => {
    if(transition || fighting)return;
    const request = ++characterRequest;
    const id = picker.value;
    const name = picker.selectedOptions[0].textContent;
    keys.clear();
    canvas.focus();
    try {
      campScreen.show();
      const pack = await loadDepartmentCharacter(id);
      if (request !== characterRequest) return;
      if(fighting){picker.value=currentCharacter;return;}
      player.hero=id;
      player.spritePack = pack;
      player.elapsed = player.stride = 0;
      currentCharacter = id;
      $("map-character").textContent = name;
    } catch (error) {
      if (request !== characterRequest) return;
      picker.value = currentCharacter;
      report(`Could not load ${name}`);
      console.error(error);
    }finally{
      if(request===characterRequest)campScreen.hide();
    }
  };
  $("zoom").onchange = event => { zoom = Number(event.target.value); snap = true; };
  const pause = $("pause-menu");
  installBookOptions(pause, {setVolume(v){steps.setVolume(v);volume(v)}});
  window.addEventListener("keydown",beginSound);
  window.addEventListener("pointerdown",beginSound);
  function togglePause() {
    if (pause.open) { pause.close(); return; }
    keys.clear();
    expandOverview(false);
    pause.showModal();
  }
  $("pause").onclick = togglePause;
  $("resume").onclick = togglePause;
  pause.addEventListener("close", () => { keys.clear(); canvas.focus(); });
  $("restart").onclick = () => {
    pause.close();
    restartAdventure();
  };
  $("fullscreen").disabled = !document.fullscreenEnabled;
  $("fullscreen").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { $("fullscreen").disabled = true; }
  };
  $("map").onclick = () => expandOverview(!$("overview").classList.contains("expanded"));
  $("prompt").onclick = () => { interact(); if(!fighting)canvas.focus(); };
  $("close-inspection").onclick = () => { closeInspection(); canvas.focus(); };
  $("sound").disabled = !steps.available;
  $("sound").onclick = async event => {
    const button = event.currentTarget;
    const enable = button.getAttribute("aria-pressed") === "false";
    button.disabled = true;
    try {
      const enabled = await steps.setEnabled(enable);
      sound(enabled);
      button.setAttribute("aria-pressed", enabled);
      button.textContent = enabled ? "Sound on" : "Sound off";
    } catch {
      report("Sound is unavailable");
    } finally {
      button.disabled = false;
    }
  };
  window.addEventListener("keydown", event => {
    const key = keyName(event);
    if(fighting || pause.open || campScreen.visible) return;
    if (event.target.matches("input, select, textarea")) return;
    if (key === "escape") {
      if (inspected) closeInspection();
      else if ($("overview").classList.contains("expanded")) expandOverview(false);
      else if (!event.repeat) togglePause();
    }
    if (key === "m" && !event.repeat) $("map").click();
    if (moveKeys.has(key)) {
      event.preventDefault();
      if (!transition) keys.add(key);
    }
    if (key === "e" && !event.repeat) interact();
  });
  window.addEventListener("keyup", event => keys.delete(keyName(event)));
  window.addEventListener("blur", () => keys.clear());
  document.addEventListener("visibilitychange", () => keys.clear());
  requestAnimationFrame(frame);
  campScreen.hide();
}
main().catch(error => { campScreen.hide(); $("status").textContent = error.message; console.error(error); });

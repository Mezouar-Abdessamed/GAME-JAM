import { drawManar, loadManarSprites } from "../../Manarsprit/manar_js_sprite_pack/manar-sprites.js";

const canvas = document.querySelector("#scene");
const ctx = canvas.getContext("2d");
const animationPicker = document.querySelector("#animation");
const directionPicker = document.querySelector("#direction");
const resetButton = document.querySelector("#reset");
const status = document.querySelector("#status");
const controls = {
  a: "left", arrowleft: "left", d: "right", arrowright: "right",
  w: "up", arrowup: "up", s: "down", arrowdown: "down", shift: "sprint"
};
const actions = { j: "attack", k: "skill", l: "hurt", x: "die" };
const speed = document.querySelector("#speed");
const speedValue = document.querySelector("#speed-value");
const debug = Object.fromEntries(["state", "facing", "frame", "fps"]
  .map(key => [key, document.querySelector(`#debug-${key}`)]));
const gait = new Set(["walk", "run"]);
let playbackRate = Number(speed.value);
speed.addEventListener("input", () => {
  playbackRate = Number(speed.value);
  speedValue.value = `${playbackRate.toFixed(2)}×`;
});
const held = new Set();
const spawn = { x: 543, y: 465 };
const player = { ...spawn, animation: "idle", direction: "down", elapsed: 0, action: null };
let map;

async function setMap(url) {
  const nextMap = new Image();
  nextMap.src = url;
  await nextMap.decode();
  map = nextMap;
}

document.querySelector("#map").addEventListener("change", async event => {
  const input = event.currentTarget;
  const file = input.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  input.disabled = true;
  try {
    await setMap(url);
    status.textContent = "Map loaded.";
  } catch {
    status.textContent = "This map could not be opened. Choose another image.";
  } finally {
    URL.revokeObjectURL(url);
    input.value = "";
    input.disabled = false;
  }
});

function fillPicker(picker, choices) {
  for (const key of choices) {
    const label = key.replaceAll("_", " ");
    picker.add(new Option(label[0].toUpperCase() + label.slice(1), key));
  }
}

function play(animation, action = null) {
  player.animation = animation;
  player.action = action;
  player.elapsed = 0;
  animationPicker.value = animation;
}

function reset() {
  held.clear();
  Object.assign(player, spawn, { direction: "down" });
  directionPicker.value = player.direction;
  play("idle");
  canvas.focus({ preventScroll: true });
}

async function start() {
  const [spriteResult, mapResult] = await Promise.allSettled([
    loadManarSprites(),
    setMap("../the%20main%20map.jpg")
  ]);
  if (spriteResult.status === "rejected") throw spriteResult.reason;
  const pack = spriteResult.value;
  const { manifest } = pack;
  const { timing } = manifest;

  fillPicker(animationPicker, Object.keys(manifest.animations));
  fillPicker(directionPicker, manifest.directions);
  animationPicker.onchange = () => {
    play(animationPicker.value, "preview");
    canvas.focus({ preventScroll: true });
  };
  directionPicker.onchange = () => {
    player.direction = directionPicker.value;
    player.elapsed = 0;
    canvas.focus({ preventScroll: true });
  };
  resetButton.onclick = reset;
  for (const control of [animationPicker, directionPicker, resetButton, speed]) control.disabled = false;

  addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest("input, select, button")) return;
    const key = event.key.toLowerCase();
    if (Object.hasOwn(controls, key)) {
      event.preventDefault();
      held.add(key);
    } else if (!event.repeat && key === "r") {
      reset();
    } else if (!event.repeat && Object.hasOwn(actions, key) && player.action !== "defeated") {
      play(actions[key], "once");
    }
  });
  addEventListener("keyup", event => held.delete(event.key.toLowerCase()));
  addEventListener("blur", () => held.clear());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) held.clear();
  });

  const scale = 0.46;
  const pressed = (...keys) => keys.some(key => held.has(key));
  let previousTime;
  let fps = 0;
  let debugTime = -Infinity;
  function render(time) {
    const rawDelta = time - (previousTime ?? time);
    const delta = Math.min(50, rawDelta);
    if (rawDelta > 0) fps = fps ? fps * 0.9 + 100 / rawDelta : 1000 / rawDelta;
    previousTime = time;
    const dx = Number(pressed("d", "arrowright")) - Number(pressed("a", "arrowleft"));
    const dy = Number(pressed("s", "arrowdown")) - Number(pressed("w", "arrowup"));
    const moving = dx !== 0 || dy !== 0;
    if (moving && player.action === "preview") play("idle");
    if (!player.action) {
      const sprinting = held.has("shift");
      const next = moving ? (sprinting ? "run" : "walk") : "idle";
      if (moving) {
        const direction = [dy < 0 ? "up" : dy > 0 ? "down" : "", dx < 0 ? "left" : dx > 0 ? "right" : ""]
          .filter(Boolean).join("_");
        if (direction !== player.direction) {
          player.direction = direction;
          directionPicker.value = direction;
        }
        const step = delta * (sprinting ? 0.21 : 0.12) / Math.hypot(dx, dy);
        player.x = Math.min(canvas.width - 24, Math.max(24, player.x + dx * step));
        player.y = Math.min(canvas.height - 8, Math.max(60, player.y + dy * step));
      }
      if (next !== player.animation) {
        const previous = player.animation;
        const phase = player.elapsed / timing[previous].frameDurationMs;
        play(next);
        if (gait.has(previous) && gait.has(next)) {
          player.elapsed = phase / timing[previous].frameCount * timing[next].frameCount * timing[next].frameDurationMs;
        }
      }
    }

    player.elapsed += delta * playbackRate;
    let frame = Math.floor(player.elapsed / timing[player.animation].frameDurationMs);
    let count = manifest.animations[player.animation][player.direction].length;
    if (player.action === "once" && frame >= count) {
      if (player.animation === "die") player.action = "defeated";
      else {
        play("idle");
        frame = 0;
        count = timing.idle.frameCount;
      }
    }
    if (player.action === "defeated") frame = count - 1;
    frame %= count;

    debug.state.textContent = player.animation;
    debug.facing.textContent = player.direction.replaceAll("_", " ");
    debug.frame.textContent = `${frame + 1} / ${count}`;
    if (time - debugTime >= 250) {
      debug.fps.textContent = String(Math.round(fps));
      debugTime = time;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (map) ctx.drawImage(map, 0, 0, canvas.width, canvas.height);
    drawManar(ctx, pack, {
      x: Math.round(player.x),
      y: Math.round(player.y),
      anchor: "feet",
      animation: player.animation,
      direction: player.direction,
      frame,
      scale
    });
    requestAnimationFrame(render);
  }

  status.textContent = mapResult.status === "fulfilled"
    ? "Manar is ready. This preview allows movement across the whole map."
    : "Manar is ready. Choose a campus map to load the background.";
  requestAnimationFrame(render);
}

start().catch(error => {
  status.textContent = error.message;
});


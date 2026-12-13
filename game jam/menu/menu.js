const GAME_URL = "../department-walk.html";
const MUSIC_URL = "assets/Sea_of_Sorrow.mp3";
const MUSIC_VOLUME = 0.5;      // 0 to 1
const MUSIC_FADE_MS = 600;     // fade-out once the map is ready
const LOAD_TIMEOUT_MS = 45000; // show the game anyway after this long

const stage = document.querySelector(".stage");
const goodbye = document.getElementById("goodbye");
const loading = document.getElementById("loading");
const loadingVideo = document.getElementById("loading-video");
const buttons = [...document.querySelectorAll("nav button")];
let audio;
let starting = false;

// ---------- Menu music ----------
const music = new Audio(MUSIC_URL);
music.loop = true;
music.volume = MUSIC_VOLUME;
music.preload = "auto";

// Browsers block sound until the first click or key press, so if autoplay
// is refused we start the music on the player's first interaction.
const unlockEvents = ["pointerdown", "keydown", "touchstart"];
function removeUnlock() {
  unlockEvents.forEach(name => window.removeEventListener(name, startMusic, true));
}
function startMusic() {
  if (!music.paused) return;
  music.play().then(removeUnlock, () => {});
}
unlockEvents.forEach(name => window.addEventListener(name, startMusic, true));
startMusic();

function stopMusic() {
  removeUnlock();
  const from = music.volume;
  const began = performance.now();
  const fade = setInterval(() => {
    const k = Math.min(1, (performance.now() - began) / MUSIC_FADE_MS);
    music.volume = from * (1 - k);
    if (k === 1) {
      clearInterval(fade);
      music.pause();
      music.currentTime = 0;
    }
  }, 30);
}

// ---------- Short synth blip for the buttons ----------
function blip(frequency) {
  audio ??= new AudioContext();
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "square";
  tone.frequency.value = frequency;
  volume.gain.setValueAtTime(0.04, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.1);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.1);
}

buttons.forEach(button => {
  button.addEventListener("pointerenter", () => {
    button.focus();
    // Browsers only allow sound after the first click or key press
    if (navigator.userActivation?.hasBeenActive) blip(440);
  });
  button.addEventListener("click", () => blip(880));
});

// ---------- Start: play the loading video while the map loads ----------
function isMapReady(frame) {
  try {
    const doc = frame.contentDocument;
    const picker = doc?.getElementById("character");
    const status = doc?.getElementById("status")?.textContent;
    if (picker && !picker.disabled) return true;      // maps and character loaded
    return Boolean(status) && !/^Loading/.test(status); // the game reported an error
  } catch {
    return false;
  }
}

function showGame(frame) {
  loading.hidden = true;
  frame.inert = false;
  frame.classList.add("ready");
  document.body.classList.add("in-game");
  try {
    frame.focus();
    frame.contentWindow.focus();
    frame.contentDocument.querySelector("canvas")?.focus();
  } catch {}
  stopMusic();
}

function playLoadingVideo() {
  return new Promise(resolve => {
    const events = new AbortController();
    const options = { once: true, signal: events.signal };
    const timeout = setTimeout(finish, LOAD_TIMEOUT_MS);

    function finish() {
      clearTimeout(timeout);
      events.abort();
      loadingVideo.pause();
      resolve();
    }

    loadingVideo.addEventListener("ended", finish, options);
    loadingVideo.addEventListener("error", finish, options);
    loadingVideo.play().catch(finish);
  });
}

function waitForGame(frame) {
  return new Promise(resolve => {
    const began = performance.now();
    const poll = setInterval(() => {
      if (isMapReady(frame) || performance.now() - began > LOAD_TIMEOUT_MS) {
        clearInterval(poll);
        setTimeout(resolve, 300); // let the first frame paint
      }
    }, 100);
  });
}

async function startGame(character) {
  loading.hidden = false;
  const videoFinished = playLoadingVideo();

  const frame = document.createElement("iframe");
  frame.id = "game";
  frame.title = "Pass or Perish";
  frame.allow = "fullscreen; autoplay";
  frame.allowFullscreen = true;
  frame.inert = true;
  frame.src = `${GAME_URL}?character=${encodeURIComponent(character)}`;
  document.body.append(frame);

  await Promise.all([videoFinished, waitForGame(frame)]);
  showGame(frame);
}

document.getElementById("start").addEventListener("click", () => {
  if (starting) return;
  starting = true;
  stage.inert = true;
  stage.classList.add("leaving");
  openCharacterSelect({
    sound: blip,
    onConfirm: startGame,
    onBack() {
      starting = false;
      stage.inert = false;
      stage.classList.remove("leaving");
      document.getElementById("start").focus();
    }
  });
});

// Options has no action on purpose

document.getElementById("exit").addEventListener("click", () => {
  window.close();
  // Still here: the browser refused to close a tab the player opened
  setTimeout(() => goodbye.hidden = false, 300);
});

document.getElementById("back").addEventListener("click", () => {
  goodbye.hidden = true;
});

document.addEventListener("keydown", event => {
  const step = { ArrowUp: -1, ArrowDown: 1, KeyW: -1, KeyS: 1 }[event.code];
  if (!step || !goodbye.hidden || starting) return;
  event.preventDefault();
  const current = buttons.indexOf(document.activeElement);
  const next = current < 0 ? 0 : (current + step + buttons.length) % buttons.length;
  buttons[next].focus();
  blip(440);
});

// Undo the fade when the player returns with the Back button
window.addEventListener("pageshow", () => stage.classList.remove("leaving"));

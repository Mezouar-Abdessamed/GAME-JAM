export function installBookOptions(pause, steps) {
  const menu = pause.querySelector(".pause-screen");
  const book = pause.querySelector(".options-book");
  const cover = book.querySelector(".book-cover");
  const leaf = book.querySelector(".book-leaf");
  const panels = [...book.querySelectorAll(".book-panel")];
  const opener = menu.querySelector("#book-options");
  const slider = book.querySelector("#book-sfx");
  const value = book.querySelector("#book-sfx-value");
  const storageKey = "department.sfxVolume";
  let screen = "pause";

  function updateVolume() {
    value.textContent = slider.value + "%";
    steps.setVolume(Number(slider.value) / 100);
  }

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) slider.value = saved;
  } catch {}
  updateVolume();
  slider.addEventListener("input", () => {
    updateVolume();
    try { localStorage.setItem(storageKey, slider.value); } catch {}
  });

  async function move(target, part, from, to, duration) {
    if (screen === "transition") return;
    screen = "transition";
    pause.focus();
    menu.hidden = true;
    if (part === cover) book.dataset.coverMoving = target === "pause" ? "closing" : "opening";
    book.hidden = false;
    for (const panel of panels) panel.hidden = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation = part.animate(
      [{transform: from}, {transform: to}],
      {duration: reduced ? 0 : duration, easing: "ease-in-out", fill: "forwards"}
    );
    await animation.finished;
    part.style.transform = to;
    animation.cancel();
    delete book.dataset.coverMoving;
    screen = target;
    if (screen === "pause") {
      book.hidden = true;
      menu.hidden = false;
      opener.focus();
    } else {
      const panel = panels.find(panel => panel.dataset.screen === screen);
      panel.hidden = false;
      panel.querySelector("button").focus();
    }
  }

  const closed = "rotateY(0deg)";
  const open = "rotateY(-180deg)";
  const flat = "rotateY(0deg)";
  const turned = "rotateY(-180deg)";
  const back = {
    options: () => move("pause", cover, open, closed, 920),
    sounds: () => move("options", leaf, turned, flat, 500),
    controls: () => {
      panels.find(panel => panel.dataset.screen === "controls").hidden = true;
      panels.find(panel => panel.dataset.screen === "options").hidden = false;
      screen = "options";
      book.querySelector("#book-controls").focus();
    }
  };

  opener.onclick = () => move("options", cover, closed, open, 920);
  book.querySelector("#book-sounds").onclick = () => move("sounds", leaf, flat, turned, 500);
  book.querySelector("#book-controls").onclick = () => {
    panels.find(panel => panel.dataset.screen === "options").hidden = true;
    const controls = panels.find(panel => panel.dataset.screen === "controls");
    controls.hidden = false;
    screen = "controls";
    controls.querySelector("button").focus();
  };
  for (const button of book.querySelectorAll("[data-back]")) {
    button.onclick = () => back[screen]?.();
  }
  pause.addEventListener("cancel", event => {
    if (screen === "pause") return;
    event.preventDefault();
    back[screen]?.();
  });
}

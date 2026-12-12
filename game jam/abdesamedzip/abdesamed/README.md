# Abdesamed / Frostbound — browser RPG character package

## Honest production status

This archive is a **partial top-down character asset pack**, not a complete dual-mode RPG character. The supplied artwork and existing files are preserved. Supplemental JSON configuration, browser runtime helpers, a visual preview page, and inspection reports have been added.

### What is present in the source pack

- 376 transparent RGBA frame PNGs, all 160×160.
- Eight top-down directions: down, down-left, left, up-left, up, up-right, right, down-right.
- Eight animation families in all eight directions:
  - `idle` (4 frames/direction)
  - `walk` (6)
  - `run` (6)
  - `attack` (6)
  - `skill1_ice_crown` (8)
  - `skill2_hollow_dream` (8)
  - `hurt` (3)
  - `die` (6)
- Existing portrait, key-pose atlas, manifest, Canvas helper, demo and styles.

**Animation caveat:** the original README states that multi-frame sequences were expanded from key poses using deterministic integer-pixel offsets/bobs. They are usable for integration/prototyping but are not equivalent to fully hand-authored animation. The inspection also found exact duplicate frames within some sequences.

## Added files

- `config/character.json`, `stats.json`, `abilities.json`, `overworld.json`, `combat.json`, `animations.json`, `hitboxes.json`
- `runtime/character-loader.js`: loads manifest and preloads all frame images.
- `runtime/animation-controller.js`: frame playback, looping, pause state, direction and draw.
- `runtime/direction-controller.js`: maps a movement vector to eight directions.
- `runtime/state-controller.js`: maps supported overworld states and explicitly lists unsupported combat states.
- `preview/index.html`: interactive animation/direction/frame preview.
- `reports/inspection-report.json` and `.md`.

Unknown stats, hitboxes and balance values are left null/empty. No fictional values are inserted.

## Run the preview

From this folder, run a local HTTP server:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/preview/` (or `/preview/index.html`). ES modules and `fetch()` generally require HTTP; opening the page directly as `file://` may fail.

Open `http://localhost:8000/demo.html` to walk in all eight directions with WASD or the arrow keys. Hold Shift to run. The animation buttons preview every supplied action.

## Basic integration

```js
import { loadCharacter } from "./runtime/character-loader.js";
import { AnimationController } from "./runtime/animation-controller.js";
import { directionFromVector } from "./runtime/direction-controller.js";

const { manifest, images } = await loadCharacter("./");
const actor = new AnimationController(manifest, images);

actor.setAnimation("walk");
actor.setDirection(directionFromVector(inputX, inputY, "down"));

function update(deltaMs) {
  actor.update(deltaMs);
}

function render(ctx, x, groundY) {
  actor.draw(ctx, x, groundY, 2);
}
```

The supplied source helper `abdesamed.js` remains intact as well.

## Missing before production

### Top-down
Missing directional `turn`, `jump`, `land`, `interact`, `talk`, and `pickup` animation families.

### Side-scrolling combat
No dedicated side-view art is supplied. The package still needs side-view left/right idle, walk/run, jump/rise/fall/land, light/heavy attacks, combos, special moves, block, dodge/roll, hurt/knockback/knockdown/get-up, death, victory, combat entrance and exit. Top-down art is not substituted for these.

### Other production work
- Author and verify actual collision/hurt/attack hitboxes and activation frames.
- Set game-balanced HP, mana, attack, defense, movement, jump and ability costs/cooldowns.
- Create separate VFX, equipment/weapon, UI icon and audio assets as applicable.
- Visually review all animation transitions, pivots, foot placement and consistency.
- Run the browser preview in the target browsers and integrate/test inside the actual game.

See `reports/inspection-report.md` for the detailed audit and validation status.
\n\n## v1.2 production pass\n\n- Added `config/production-manifest.json` and exhaustive `reports/completion-matrix.json`.\n- Added `runtime/production-character.js` with normalized movement, eight-way direction selection, frame timing and explicit missing-combat errors.\n- Added `preview/production-status.html` and a detailed artwork handoff guide.\n- No fake combat or interaction frames were generated. Missing visual work remains explicitly marked missing.\n

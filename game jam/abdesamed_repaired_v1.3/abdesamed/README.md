# Abdesamed / Frostbound — browser RPG character package

## v1.3.0 animation repair

This package now contains expanded top-down animation sequences for all eight supplied actions and all eight directions. The repaired sequences add signed-distance shape-interpolated in-betweens between the supplied directional key poses, improve timing with per-frame durations, and correct one-shot/loop behavior.

**Important accuracy note:** the new in-betweens are computed from the source key poses. They make transitions denser and reduce large visual jumps, but they are not individually hand-drawn animation cels. The original 376 source frames are preserved under `source_frames_v1/`.

### Current top-down coverage

- Eight directions: `up`, `up-right`, `right`, `down-right`, `down`, `down-left`, `left`, `up-left`.
- `idle`: 8 frames/direction.
- `walk`: 13 frames/direction.
- `run`: 8 frames/direction at 68 ms per frame. The [run sheet](reports/run-stride-contact.png) shows the replacement loops.
- `attack`: 13 frames/direction.
- `hurt`: 11 frames/direction.
- `die`: 10 frames/direction.
- `skill1_ice_crown`: 17 frames/direction.
- `skill2_hollow_dream`: 17 frames/direction.
- Total active animation frames: 776 transparent 160×160 RGBA PNGs.

The generated sequences use the key poses assigned to each direction. Active left-facing clips and affected up-right clips were horizontally reflected to match their labels. The runtime can draw the corrected PNGs directly. See the [direction sheet](reports/direction-contact.png) for a sample from each clip.

### Still missing artwork

Top-down `turn`, `jump`, `land`, `interact`, `talk` and `pickup` remain missing in all eight directions. There is still no dedicated side-view combat artwork for left/right facings. The runtime intentionally rejects those unsupported combat actions instead of pretending top-down artwork is side-view art.

Unknown stats, hitboxes, ability costs, damage, cooldowns, VFX layers and audio remain unspecified.

## Run the preview

From this folder, run:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/preview/`. The preview uses per-frame durations and lets you inspect all eight directions.

## Basic integration

```js
import { loadCharacter } from "./runtime/character-loader.js";
import { AnimationController } from "./runtime/animation-controller.js";
import { directionFromVector } from "./runtime/direction-controller.js";

const { manifest, images } = await loadCharacter("./");
const actor = new AnimationController(manifest, images);
actor.setAnimation("walk");
actor.setDirection(directionFromVector(inputX, inputY, "down"));

function update(deltaMs) { actor.update(deltaMs); }
function render(ctx, x, groundY) { actor.draw(ctx, x, groundY, 2); }
```

The `frameDurations` array is optional for consumers of older manifests; `frameDuration` remains as a backward-compatible fallback.

## Run validation

```bash
python tools/validate_package.py
node --experimental-default-type=module tests/direction-check.mjs
node --experimental-default-type=module tests/runtime-timing-check.mjs
```

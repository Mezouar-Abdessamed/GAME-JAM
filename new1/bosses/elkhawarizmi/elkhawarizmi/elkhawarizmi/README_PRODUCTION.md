# Tahraoui — Character Asset Package (v2.2.0)

This package preserves the supplied Tahraoui artwork and combat data, and adds a production-audit layer, explicit missing-art manifests, a small browser runtime scaffold, and an expanded inspection preview.

## Quick start

1. Extract the ZIP.
2. Open a terminal in this directory.
3. Run `python -m http.server 8000`.
4. Open `http://localhost:8000/preview/production-preview.html`.

Do not open the preview with `file://`; browser module and fetch restrictions will prevent loading the JSON and images.

## Run automated checks

- `python tests/validate_assets.py`
- `node --test tests/*.mjs`

The tests cover the original combat helper suite and the added direction/animation/state runtime helpers. These are code-level checks, not a substitute for visual review or browser/device QA.

## New files

- `config/character.json`, `stats.json`, `abilities.json`, `animations.json`, `overworld.json`, `combat.json`, `hitboxes.json`: editable configuration split out from the supplied source data. Existing source files remain in place.
- `runtime/character-loader.js`: loads the editable configuration set.
- `runtime/direction-controller.js`: eight-way direction selection and normalized movement vectors.
- `runtime/animation-controller.js`: frame timing, looping, non-looping completion and explicit missing-animation reporting.
- `runtime/state-controller.js`: basic overworld state selection and combat facing lock.
- `preview/production-preview.html`: inspection preview for supplied combat frames and missing top-down/left-facing assets.
- `reports/validation-report.json` and `reports/validation-report.html`: detailed inspection results and animation status.

## Important production status

This package is **not production-ready character art**. The supplied archive contains 34 side-view animation states and 199 individual frame PNGs, but its own animation manifest says the frames are derived from a concept atlas and require an artist pass. Some sampled frames visibly contain detached fragments. There are no genuine eight-direction top-down animations and no separately illustrated left-facing combat sequences. Those are deliberately marked missing/partial rather than fabricated.

The added eight-direction runtime is a controller scaffold. It reports missing directional animations; it does not synthesize artwork. The combat-facing selector similarly does not silently mirror the source.

## Character identity and source data

The original `data/character.json`, `combat/`, `animations/`, `frames/`, `atlases/`, `portraits/`, `effects/`, `audio/`, game harness, and docs are preserved. The new `config/` files provide convenient editable copies/normalized views; update them deliberately if the original source values change.

## Integration example

```js
import { loadCharacter } from "./runtime/character-loader.js";
import { AnimationController } from "./runtime/animation-controller.js";
import { CharacterStateController } from "./runtime/state-controller.js";

const data = await loadCharacter("./");
const animator = new AnimationController(data.animations, {
  onMissing: (name) => console.warn(`Missing character animation: ${name}`)
});
const state = new CharacterStateController(data.overworld, animator);

// Overworld movement: input vector and speed multiplier.
const velocity = state.move(inputX, inputY, isRunning ? 1.5 : 1);
animator.update(deltaTimeMs);

// Combat: set facing from opponent position, then lock it during an attack.
state.setMode("combat");
state.faceOpponent(opponent.x, player.x);
state.beginAction("attack", "attack_heavy");
```

The supplied animation registry contains only the currently supplied side-view animation frame sequences. `overworld.json` intentionally has empty frame lists and `MISSING` status until real top-down art is supplied.


## v2.3.0 continuation work

- Added `artwork/tahraoui_8_direction_turnaround_REFERENCE.png` as a visual direction guide only.
- Added `config/overworld-production-register.json` (88 action/direction records) and `config/combat-facing-production-register.json` (52 action/facing records).
- Added `reports/final-production-gap-audit.json` and `.html`.
- No missing animation was fabricated from duplicated, shifted, rotated or mirrored frames. All original art and source files remain intact.
- Overall status remains **NOT PRODUCTION READY** until the missing art, game integration and browser/device QA are completed.

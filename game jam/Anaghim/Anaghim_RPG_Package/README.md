# Anaghim — browser RPG character asset package

**Status: PARTIAL / NOT PRODUCTION READY.** This package preserves the supplied artwork, adds structured configuration, a modular HTML/CSS/JavaScript runtime scaffold, an asset-inspection preview, and detailed validation reports. It does not invent missing animation frames.

## Quick start

From this directory, run:

```bash
python -m http.server 8000
```

Open:

- Original lightweight demo: `http://localhost:8000/demo.html`
- Expanded asset inspector: `http://localhost:8000/preview/index.html`
- HTML validation report: `http://localhost:8000/reports/validation-report.html`

ES modules and `fetch()` require HTTP; opening the HTML files directly with `file://` is not supported.

## Included

- Original source atlas, preview, portrait, PNG frame assets, effect assets, source manifest, original demo, loader and CSS preserved.
- `config/`: editable character, stats, abilities, overworld, combat, animation and hitbox JSON.
- `runtime/`: modular character loader, animation controller, direction helpers and state controller.
- `preview/`: mode/action/direction selector, playback controls, speed, frame stepping, frame count, pivot/ground overlays, provisional hitbox overlay and original atlas.
- `reports/validation-report.json` and `.html`: asset-level and animation/direction validation.
- `original_source/`: untouched copies of the original manifest and README.

## Important asset coverage

### Overworld
Eight distinct directional idle *poses* are present (`up`, `up-right`, `right`, `down-right`, `down`, `down-left`, `left`, `up-left`). Each is a single still frame, not a 6–8 frame idle animation. Walk/run and all other requested top-down action/direction sequences are missing.

### Combat
Existing side-view sequences are available for walk (9), run (9), attack (10), Sonic Break (4), Last Echo (4), hurt (4) and die (4). These are not a complete left/right combat system. The package does not contain verified independently illustrated left-facing counterparts. The two special sequences include effect/reference poses and should be visually reviewed before being used as character-only cycles.

### Effects
The source includes 11 `void_lightning` effect frames and 12 `eternal_wind` effect frames. The package does not include the full requested set of impact, dodge, landing, footsteps, death, buff/debuff, UI or equipment assets.

## Configuration notes

- `config/stats.json`, `abilities.json` and `hitboxes.json` contain **provisional editable examples** because no gameplay statistics, damage values, cooldowns or hitboxes were supplied.
- `config/animations.json` records source frame paths and actual counts. The original `sprites.json` remains preserved and is still used by the preview.
- The runtime deliberately does not mirror missing combat artwork or substitute an unrelated animation.
- The `side` source direction is treated as a provisional right-facing convention only; verify it against the game's actual orientation before production.
- The pivot `(64,120)` and ground line `y=127` are provisional integration anchors, not artist-approved values.

## Runtime API

```js
import { loadCharacter } from "./runtime/character-loader.js";
import { AnimationController } from "./runtime/animation-controller.js";
import { getOverworldDirection, normalizeMovement, getCombatFacing } from "./runtime/direction-controller.js";
import { CharacterState } from "./runtime/state-controller.js";

const bundle = await loadCharacter("./", "sprites.json");
const animation = new AnimationController(bundle);
animation.select({ mode: "overworld", action: "idle", direction: "down" });
// In your requestAnimationFrame loop:
animation.update(deltaSeconds);
animation.draw(ctx, x, y, 128, 128);
```

`AnimationController.select()` returns `false` for a missing animation. Missing combat-left assets remain missing; they are not silently mirrored. `normalizeMovement()` normalizes diagonal input. `getOverworldDirection()` quantizes movement into eight directions and preserves the last direction when the input is zero. `getCombatFacing()` can lock facing during an attack.

## Validation

See `reports/validation-report.html` for a readable matrix, and `reports/validation-report.json` for machine-readable details. The archive was inspected and image metadata/alpha/reference integrity was checked. Runtime JavaScript syntax checks are reported separately from real browser testing. A real browser session was not available, so browser execution is **not claimed as tested**.

## Remaining artistic work required for production

1. Create genuine 6–8 frame idle loops for all eight overworld directions.
2. Create 8–12 frame walk and run cycles for all eight directions.
3. Create remaining overworld actions and transitions in all required directions.
4. Create independently illustrated left/right combat movement, attacks, combos, specials, defense, hurt, knockdown, recovery, death and victory.
5. Verify weapon/effect orientation, hitbox timing, pivots, ground contact and frame consistency.
6. Create portraits/icons/equipment/effects that are not already present.
7. Supply canon gameplay stats and balance the provisional examples.
8. Run the preview and game integration in target browsers and visually sign off every animation.

**This is an honest technical foundation and preservation pass, not a claim of production acceptance.**

## Runtime smoke tests

Node.js 22 smoke tests are included. Run `npm test` (or `node tests/runtime-smoke.test.mjs`) from this directory. These tests cover direction quantization, diagonal normalization, facing selection, explicit missing-asset handling and frame playback; they do not replace browser or game integration tests.

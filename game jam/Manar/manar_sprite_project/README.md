# Manar — Crimson Bloom (browser RPG character package)

## What is included
- Original source artwork, sprite sheets, atlases, 159 PNGs, 3 WebP references, 18 extracted animation sequences, 22 plant/magic effect crops, portrait, existing preview, and original manifests.
- New editable configuration in `config/`: `character.json`, `stats.json`, `abilities.json`, `animations.json`, `overworld.json`, `combat.json`, and `hitboxes.json`.
- New engine-agnostic browser runtime in `runtime/`: package loader, animation controller, direction controller, state controller, and barrel exports.
- `validation-report.json` and `validation-report.html` document what is present and what remains incomplete.

## Preview
Open `index.html` in a modern browser. It provides the existing animation/frame preview, playback controls, sprite-sheet preview and effect thumbnails. If browser security blocks local asset loading, serve the extracted folder from a local static server.

## Important production status
**This package is not a complete or production-ready RPG character.** The supplied art is a composite reference atlas and contains one/limited character view. It does not provide independently illustrated eight-direction top-down animation families or independent left- and right-facing combat sets. The added configs explicitly mark those requirements as missing; no mirrored art is silently presented as authored.

The existing 18 animation sequences are usable single-view material, not proof of directional coverage. Some supplemental jump/attack/recovery frames were AI-generated. Some rose-ability crops visibly include adjacent art or fragments and need manual cleanup. The generated source strip itself is retained unchanged.

## Runtime quick start
Serve the package directory over HTTP (ES modules and `fetch()` require a web origin in many browsers):

```js
import {
  loadCharacterPackage, preloadCharacterAssets, AnimationController,
  normalizeVector, directionFromVector, combatFacingFromPositions,
  resolveOverworldAnimation, resolveCombatAnimation
} from "./runtime/index.js";

const pkg = await loadCharacterPackage(".");
const preload = await preloadCharacterAssets(pkg); // inspect preload.failed before starting
const animator = new AnimationController(pkg.animations, ".");
animator.select("idle");

// In your game loop; deltaMs is elapsed milliseconds:
function update(deltaMs) {
  animator.update(deltaMs);
  const frameUrl = animator.currentFramePath();
  // Draw frameUrl in your own Canvas 2D renderer.
}

// Normalize diagonal movement:
const velocity = normalizeVector(inputX, inputY);
// Preserve the last direction when input stops:
const direction = directionFromVector(inputX, inputY, lastDirection);
// Direction lookup returns an explicit MISSING result; it never swaps in another direction.\nconst northIdle = resolveOverworldAnimation(pkg.overworld, "north", "idle");\n// Combat facing based on opponent location:
const facing = combatFacingFromPositions(playerX, enemyX, "right");\nconst rightIdle = resolveCombatAnimation(pkg.combat, facing, "idle");
```

This is a renderer-agnostic asset/runtime layer. Your game remains responsible for drawing, physics, collision resolution, input, combat balance and game-specific hitbox calibration.

## Configuration notes
- Null values in `config/stats.json` and `config/abilities.json` are intentional: no canonical stats or ability balance values were supplied.
- `combat_data.template.json` is an original starter template only; its sample timing and hitboxes are not production-tested.
- Pivots and ground-line values in `config/animations.json` are provisional reference coordinates, not artistically verified anchors.
- `config/overworld.json` and `config/combat.json` expose missing directional art instead of inventing fallback animation assets.

## Validation
See `validation-report.html` for a readable summary and `validation-report.json` for machine-readable detail. Technical validation passed for image decoding, frame dimensions, manifest paths, JSON parsing, JavaScript syntax and a Node runtime smoke test. Browser preview execution could not be independently repeated in this run because the environment blocked Chromium navigation to the extracted local file. Visual identity, crop edges, pivots, hitboxes and actual game integration still require manual review.

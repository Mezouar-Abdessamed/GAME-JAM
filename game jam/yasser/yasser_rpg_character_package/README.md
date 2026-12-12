# Yasser RPG Character Package

Browser-native HTML/CSS/JavaScript character assets. No game engine required.

## Quick start
Run a local web server from this directory (ES modules and fetch require HTTP):

```bash
python -m http.server 8000
```

Open `http://localhost:8000/preview/` for the animation inspector or `http://localhost:8000/demo.html` for the original demo.

## Package layout
- `frames/`: original top-down character frames, organized by animation and eight directions.
- `combat/`: generated side-view key-pose prototype frames, plus `pose_library/` reference poses.
- `effects/`: original resonance/magic effects.
- `portraits/`, `atlases/`: character presentation artwork and source atlases.
- `config/`: editable character, stats, ability, animation, hitbox, combat, overworld and pose-library JSON.
- `runtime/`: engine-independent JavaScript loading, animation, direction and state helpers.
- `preview/`: browser frame inspector for top-down and current combat prototype clips.

## Runtime example
```js
import { loadCharacter } from './runtime/character-loader.js';
import { AnimationController } from './runtime/animation-controller.js';
const { manifest, images } = await loadCharacter({ baseUrl: './' });
const character = new AnimationController(manifest, images);
character.setDirection('down-right').setAnimation('walk');
// In your game loop: character.update(deltaMs); character.draw(ctx, x, y, 128, 128);
```

For side-scroll combat, load `config/combat.json` and use `runtime/combat-controller.js`. It only plays clips actually present in that config; do not assume every listed design state has art.

## Important production status
This package is a usable asset/runtime prototype, **not a finished production character**. The supplied source artwork is primarily top-down and many clips contain only 1–4 genuine frames. Generated side-view artwork is a key-pose prototype; it does not provide polished, complete frame-by-frame animation. Left-facing combat artwork is mirrored from right-facing and requires visual review for asymmetrical details. The 16 images in `combat/pose_library/` are static reference poses, not animation frames.

### Still requiring original artistic work
- Top-down: turn, jump, land, interact, talk and pickup cycles; longer genuine idle/walk/run/attack/die cycles.
- Combat: proper rise/fall/land cycles; distinct combo 1–3; three designed special abilities; roll, knockback, full death/victory, combat entrance/exit; complete anticipation/impact/recovery timing.
- Review asymmetric clothing and accessories in left-facing versions.
- Measure collision boxes, hurtboxes and attack hitboxes at the final in-game scale.

### Data that must be supplied by game design
`config/stats.json` intentionally keeps unknown numeric values as `null`. Set HP, mana, damage, defense, speeds, jump physics, critical chance and multiplier from your game's balance design. `config/hitboxes.json` does not invent measured collision data. Ability damage, mana costs and cooldowns should likewise be balanced in the host game.

## Validation
See `validation_report.json` for automated checks and exact missing/partial features. A successful JSON/PNG/JavaScript check does not certify visual animation quality or browser automation.


## Directional positioning update (v1.3.0)
- Added independently illustrated left/right combat key-pose references in `combat/directional_reference/`.
- Added `config/combat-directional-poses.json` and `preview/directional-poses.html`.
- The new references use a shared 192×256 transparent canvas and are not horizontally mirrored.
- Existing left-facing animation clips are still legacy mirrored placeholders; these references do not magically complete their missing in-between frames.
- The overworld configuration declares eight directions. The directional atlas is a pose grid, not proof of full eight-direction animation cycles.

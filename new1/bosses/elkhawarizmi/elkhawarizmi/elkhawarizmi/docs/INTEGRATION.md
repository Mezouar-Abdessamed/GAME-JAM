# Integration guide

## Load the package
Serve the extracted package over HTTP. Import `loadCharacter()` from `Browser_Runtime/character-loader.js` and load the package data:

```js
import { loadCharacter } from './Browser_Runtime/character-loader.js';
import { BossAI } from './Browser_Runtime/boss-ai.js';
import { resolveExamResult } from './Browser_Runtime/exam-failure-trigger.js';

const tahraoui = await loadCharacter('/assets/Tahraoui_COMPLETE/');
const bossAI = new BossAI(tahraoui.encounter, tahraoui.abilities);
```

`loadCharacter()` currently returns character, animation, combat, abilities, effects and audio manifests. Load `combat/boss_encounter.json` separately for the encounter configuration.

## Trigger the boss after a failed exam

```js
const decision = resolveExamResult(finalExamResult);
if (decision.spawnBoss) {
  // Play the ordered entrance sequence, then create the boss entity.
  gameEvents.emit(decision.event, decision);
}
```

Pass a result with `status: 'failed'`, or numeric `score` and `passMark` values where score is below pass mark. Passing results do not spawn Tahraoui.

## Boss decision loop

`BossAI.update(dt, boss, target)` returns one of:
- `approach`: move toward the target until within engage range.
- `pressure`: hold combat position and let the shared combat controller choose close-range pressure.
- `telegraph`: show the ability's warning cue for the returned remaining time.
- `cast`: start the ability after the warning expires.

The AI advances from The Hearing to The Sham Council at 60% health, then to Permanent Expulsion at 25% health. The shared game engine must still perform collision, damage, target selection, interrupts and seal-node counterplay.

## Coordinate and timing conventions
- 60 simulation ticks per second.
- Pixel world coordinates, +X right and +Y down.
- Facing `1` means right; `-1` means left.
- Attack startup, active and recovery are frame counts.
- Cooldowns and telegraph durations are seconds.
- Hitboxes are local to the character origin and mirrored by `hitbox-system.js`.

## Required integration work
The package does not own the global game loop. Connect `AnimationPlayer`, `CharacterController`, `CombatController`, `EffectsPlayer`, `AudioController`, `BossAI` and the exam trigger to the shared game state. Keep server authority for damage and cooldown validation in online play. Implement the encounter arena hazards and seal-node destruction in the shared collision system.

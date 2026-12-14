# Asset status — version 2.1.0

- Character concept atlas: included.
- Portrait variants: five PNGs included (selection, gameplay, icon, victory, defeat); they are concept-derived variants, not five separately illustrated production portraits.
- Character frames: 199 transparent PNGs across 34 animation states; atlas-derived crops/pose variants, not individually hand-drawn final frames.
- Sprite sheets: 34 packed sheets with frame rectangles and metadata.
- Directional coverage: side-view only; true 8-direction animation is not included.
- VFX: five separate extracted concept-sheet images with manifest.
- Audio: 14 synthesized placeholder WAVs; replace with recorded/designed final audio.
- Combat: initial tuning values, attack data, hitboxes, hurtboxes, status effects and resource rules.
- Boss encounter: failed-exam trigger, three phases, telegraph logic, counterplay and retry/win event schema.
- Runtime: ES modules, local animation preview and combat test harness. It is not the complete RPG or multiplayer service.
- QA: static asset validation, JS syntax checks and seven Node runtime tests pass. Browser automation not run because Chromium was unavailable in the build environment.

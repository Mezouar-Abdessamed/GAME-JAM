# Tahraoui COMPLETE — cursed-school boss package

**Tahraoui, The Disciplinary Chancellor** is a long-range control/punishment boss themed around sham disciplinary councils, fabricated evidence, cursed student records, paper restraints and unjust expulsion.

This package is a reusable character/boss asset package plus a local browser combat test harness. It is not the complete school RPG or a production multiplayer server.

## Quick start (Windows)
1. Extract `Tahraoui_COMPLETE.zip`.
2. Double-click `run_preview.bat` for the animation preview, or `run_combat_test.bat` for the combat sandbox.
3. If the browser does not open automatically, visit `http://localhost:8000/preview/` or `http://localhost:8000/game/`.

## Quick start (any OS)
From this folder run:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000/preview/` or `http://localhost:8000/game/`.
Do not open the HTML files directly with `file://`; ES modules and fetch require an HTTP server.

## Included package contents
- **34 animation states / 199 transparent PNG frames** with individual frame folders, packed RGBA sheets, frame rectangles, FPS, loop flags and anchor metadata.
- Character concept atlas and five portrait variants (selection, gameplay, icon, victory, defeat).
- Five independent VFX images with effect manifest.
- Five boss abilities: Disciplinary Verdict, Grade of Shame, Paper Cage, Student Record Curse and Judicial Exile.
- Combat data: attacks, frame timings, hitboxes, hurtboxes, pushbox, damage, knockback, hitstun/blockstun, energy, guard, cooldown and status-effect schema.
- **Boss encounter specification**: failed-exam trigger, arena hazards, three health phases, telegraphs, counterplay, victory and retry events.
- **Exam failure trigger module** to request Tahraoui when an exam result is failed.
- Boss AI decision module with phase selection, ability cooldowns and telegraph-before-cast behavior.
- 14 synthesized WAV placeholder sound effects and event manifest.
- Browser ES modules for loading, animation, movement, combat, hitboxes, effects, audio, boss AI and exam-result encounter dispatch.
- Functional local combat sandbox with keyboard and touch controls, AI opponent, health/energy/guard meters, ability buttons, cooldown gating, hit reactions and pause/reset.
- Animation preview, documentation, asset manifest, Python validator and Node runtime tests.

## Validation
Run:
```bash
python tests/validate_assets.py
node --test tests/test_runtime.mjs
```
The validation script checks PNG decoding, alpha transparency, frame and sheet references, JSON manifests, and duplicate frames within each animation. Node tests cover collision geometry, facing mirroring, animation playback, energy/cooldown rules, boss phase telegraphs, failed-exam encounter triggering and animation metadata. JavaScript syntax can be checked with `node --check` on the runtime, preview and game modules.

## Important production limits — read before shipping
1. The current animation frames are derived crops/pose variants from the generated concept atlas. They are **not** individually hand-drawn, production-clean animation poses.
2. Art is side-view only. True 8-direction walk/run/idle/attack sets, unique front/back views, and hand-reviewed pivots are not supplied.
3. Audio is synthesized placeholder SFX, not recorded voice acting, final sound design or a finished soundtrack.
4. Hitboxes, damage, frame timing and boss difficulty are initial values. They require playtesting with the actual hero roster and game engine.
5. The local combat sandbox is a development harness, not the final school RPG. It does not include the complete exam gameplay, story scenes, progression/save system, all hero packages, online matchmaking, authoritative multiplayer server or anti-cheat.
6. A real browser run was not certified in this build environment because a Chromium executable was unavailable. Static validation and Node runtime tests passed; run the included preview and sandbox in your target browsers before integration.

The package intentionally reports these limits rather than claiming that placeholder art or a local test harness is production-finished.

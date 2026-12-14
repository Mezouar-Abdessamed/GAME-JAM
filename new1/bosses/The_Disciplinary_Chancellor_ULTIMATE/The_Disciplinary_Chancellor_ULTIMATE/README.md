# The Disciplinary Chancellor — production batch 0.2

This archive collects generated visual asset atlases and a small set of pose-study panels for the boss, based on the two supplied design references. It is an expanded visual-art batch, **not yet a complete game-ready animation library**.

## Contents
- `character/source_atlases/`: original generated composite PNG atlases (1536×1024).
- `character/pose_panels/`: 16 crops from the initial 4×4 pose exploration sheet. These are static pose studies, not consecutive animation frames.
- `manifest.json`: file inventory and honest completion statuses.
- `integration/sprite-sequence.js`: small Canvas sequence player for future arrays of actual frame images.

## Important production status
The composite atlases contain many small depictions arranged in irregular grids and editorial layouts. They are preserved intact because automatically slicing them would create unreliable crops, mixed assets, and false animation frames. They are **not** represented as 10,000 frames. The package currently contains 0 verified sequential animation frames and 0 verified animation sequences. Audio is not generated.

The three phases and four skills have visual concepts represented within the composite atlases, but they do not yet have complete independently exported animation sequences. The eight directional movement cycles, hitbox/offset data, per-frame timing, and complete phase-specific sequences remain outstanding.

## Canvas integration
Provide a list of individual PNG frame paths to `loadFrames(paths)`, then construct `new SpriteSequence(images, { frameDuration: 90, loop: true })`. Call `sequence.update(deltaMilliseconds)` each update and `sequence.draw(ctx, x, y, width, height)` when rendering. Composite atlases must first be manually/artistically segmented and validated before use as frame sequences.

## Counts
See `manifest.json` and `PRODUCTION_REPORT.json`. Counts include only files that exist and are verified.


## Expanded directional and micro-action atlas batch

This update adds three composite visual atlases under `expanded_atlases/`: an eight-direction/action coverage atlas, a micro-movement and battle atlas, and a top-down-oriented boss action atlas. They are visual source atlases, not verified individual frame sequences. The RGBA top-down-oriented atlas has an alpha channel; the other two are RGB images with their displayed checkerboard/background baked in.

See `metadata/EXPANDED_ANIMATION_COVERAGE_PLAN.json` for the intended per-direction animation matrix and recommended frame targets. Those targets are a production plan, not a claim that the frames have already been extracted or completed. Each animation still needs manual frame-boundary inspection, frame ordering, pivot alignment, timing, and in-engine validation.


## Latest expansion — top-down micro-movement and integration
See `expanded_atlases/topdown_micro_movement_action_atlas_02.png` for the newest generated pose atlas. It is a composite source atlas, not a sliced animation sheet.

New integration files: `integration/BossAnimator.js`, `integration/BossPhaseController.js`. New coverage and integration metadata: `metadata/topdown_animation_coverage.json`, `metadata/integration_defaults.json`. See `PRODUCTION_GAP_REPORT.md` for what is genuinely complete and what remains outstanding.

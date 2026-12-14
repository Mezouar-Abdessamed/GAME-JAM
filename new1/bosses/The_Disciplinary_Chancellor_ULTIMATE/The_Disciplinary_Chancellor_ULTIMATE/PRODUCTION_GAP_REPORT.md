# Production gap report — The Disciplinary Chancellor

## What this update adds
- One new 1536×1024 RGBA composite pose atlas: `expanded_atlases/topdown_micro_movement_action_atlas_02.png`.
- An exhaustive 8-direction animation coverage map with per-sequence targets and honest status fields.
- A framework-free Canvas animator that loads only explicitly supplied frame paths and reports missing direction/sequence data instead of inventing fallback frames.
- A three-phase HP controller with transition callbacks.
- Integration defaults for direction conventions, pivots, hitbox policy, and suggested phase thresholds.

## Verified current state
- Composite artwork atlases are concept/pose references, not guaranteed sequential sprite frames.
- The package contains one 16-PNG gavel-slam crop set. Its own metadata says it was cut from a 4×4 generated sheet and still requires alignment/continuity review.
- There are no complete verified eight-direction animation cycles.
- The three phases and four signature skills have concept artwork only; their complete frame sequences are not present.
- No audio files are present.

## Still required before production-ready sign-off
1. Generate and register all eight directions for idle, walk, run, turn, short-step, dash, attack, hurt, knockdown, get-up, victory, and death.
2. Create separate phase-specific animation sets for all three phases.
3. Produce full frame sequences for Disciplinary Verdict, False Accusation, Suspension Chains, and Final Judgment, including anticipation, active frames, impact, and recovery.
4. Manually slice/clean generated atlases, validate transparent edges, unify canvas dimensions, pivots, and frame timing.
5. Add per-frame hitboxes, hurtboxes, attack timing, VFX anchors, and event markers.
6. Build separated arena layers and phase variants; add UI and original audio if supported.
7. Run in-browser playback review and automated checks for missing paths, frame dimensions, alpha, and sequence timing.

**Counts are not inflated:** a pose visible in a composite atlas is not counted as an animation frame. This report intentionally distinguishes reference artwork from verified playable animation.

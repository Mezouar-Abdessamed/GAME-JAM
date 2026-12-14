# Kadri — browser RPG character package

This package preserves the supplied Kadri artwork and adds explicit configuration, runtime helpers, an asset inspector and validation reports.

## Quick start

Serve this directory over HTTP (not `file://`), then open `preview/` for the original keyboard prototype or `preview/audit.html` for the frame inspector.

## Existing artwork

- 4 idle poses
- 4 forward-walk poses
- 4 run poses
- 4 single special/action poses
- 5 portrait/icon images derived from character artwork
- 2 atlases and 5 SVG effects

All 16 individual animation frames are 384×384 RGBA PNGs. The original character identity is documented in `config/character.json`.

## New additions in this audit pass

- `config/overworld.json`: explicit eight-direction coverage; all absent directional actions are marked MISSING.
- `config/combat.json`: combat action/facing coverage; independently illustrated left/right art is not claimed.
- `config/hitboxes.json`: ability hitbox values copied from the existing ability definitions and flagged as prototype/unverified.
- `Browser_Runtime/direction-controller.js` and `state-controller.js`: reusable helpers; no art fallback is fabricated.
- `preview/audit.html` and `preview/audit.js`: inspect the actual source frames and proposed pivot/ground line.
- `validation-report.json` and `validation-report.html`: detailed audit, file metadata and frame-level findings.

## Important limitations

This is **not production-ready**. The supplied archive contains only three four-pose sequences (idle, forward walk, run) plus four special pose images. Attack manifest entries reference still images, not multi-frame attack animations. No verified top-down directions, no independently illustrated combat left/right sequences, and most requested action animations are missing.

The proposed pivot `(192,354)` is a convention for integration and has not been artist-verified. Existing preview horizontal flipping is only a mirror fallback. The preview was not successfully opened in the available headless browser environment (navigation was blocked by the environment), so actual browser interaction remains unverified.

Do not count folders, still poses, concept atlases or mirrored images as completed animation sequences.

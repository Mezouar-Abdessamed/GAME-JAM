# Beyond the Blue Gate — Prototype Asset Pack

This is a starter pack of original, programmatically drawn pixel-art PNG assets and the two campus images supplied/generated earlier in the conversation. The new artwork is deliberately simple and intended for a playable prototype, not final production artwork. No third-party assets are included beyond the supplied campus images. Keep the existing project's maps and working code.

## Contents
- `maps/campus_original.png`: original campus image; prefer the existing project's copy if already integrated.
- `maps/campus_pixel_variant.png`: alternate campus appearance; do not change the existing collision coordinates without checking the map dimensions and alignment.
- `maps/faculty_interior.png`, `maps/faculty_corrupted.png`: proposed fictional interior, both 1024x768, with identical geometry.
- `maps/faculty_map.json`: 32x24 map, 32 px tiles, ground/object arrays, collision grid (1 = solid, 0 = walkable), entrance and room door locations. It describes the generated interior only, not the outdoor campus.
- `characters/`: student sheet, professor, librarian, rival student, vendor.
- `enemies/`: Algorithm Guardian, Bug King, Network Phantom, Final Examiner, Small Bug.
- `items/`: 16 individual icons and one combined sheet.
- `tiles/`: 16 individual interior tiles and a combined sheet.
- `effects/`: slash, portal, shield, level up, hit animation sheets.
- `ui/`: panels, buttons and stat bar images.
- `docs/manifest.json`: frame dimensions, anchors, sprite rows and column order.
- `preview.png`: visual index.

## Sprite slicing
All small sprite assets have transparent backgrounds. Use nearest-neighbor scaling: `ctx.imageSmoothingEnabled = false`.
Player frame size: 32x48; 4 columns and 20 rows. Rows are grouped by action: idle, walk, attack, hurt, death; within each action directions are down, left, right, up. NPCs have only idle and walk (8 rows). Enemy sheets: 64x64, 4 columns, 5 rows: idle, move, attack, hurt, death. Some frames repeat, especially idle and death. The attack animations are simple placeholder poses, not full directional motion. VFX sheets: 64x64, 6 frames horizontally.

```js
function drawFrame(ctx, img, frameW, frameH, frame, row, x, y, scale = 1) {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, frame * frameW, row * frameH, frameW, frameH,
    Math.round(x), Math.round(y), frameW * scale, frameH * scale);
}
// Example: walking left, frame 2, bottom-center anchor at player.x/y
// walk action index = 1; left direction index = 1; row = 5
// drawFrame(ctx, studentImage, 32, 48, 2, 5, player.x-16, player.y-43);
```

## Integration notes for Codex
1. Extract into your project, e.g. `assets/blue_gate/`. Inspect `docs/manifest.json` before loading images.
2. Reuse the existing campus world, collisions and entrance if available. The campus PNGs are flat background images, not segmented assets or walkability maps; outdoor collision and depth/foreground masks must be implemented in the project.
3. Load the proposed faculty map and JSON. The supplied interior design is not based on an actual floor plan. Render ground then objects; doors are walkable tiles with interaction triggers. Use `rooms[].doorTile` to trigger exams and unlock them in order. Use the supplied spawn coordinate in pixels. If rendering from tiles rather than the flattened image, use the zero-based tile IDs in the manifest. Object ID -1 is empty.
4. On exam failure, switch the interior background to the corrupted variant, keeping world coordinates; place enemies and use VFX. Use the existing collision map. Restore normal appearance after recovery.
5. Use the sprite anchor for position/depth ordering and define smaller foot-based collision boxes separately.
6. UI images are blank backgrounds; render text, actual bar fill and interactive controls in code. Panels have a suggested 9px nine-slice border.
7. Audio, fonts, code, exam questions, and game logic are not included. These are image assets and data only. No integration with the existing game has been tested.

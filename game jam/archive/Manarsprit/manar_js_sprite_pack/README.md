# Manar sprite pack

Manar's original face, hair, costume, and palette come from the supplied pixel-art reference. The exported poses reuse that artwork with joint motion and cleanup. The attack arc, skill particles, and hurt flash are drawn on the corresponding frames.

## Files

- `frames/` contains 400 transparent 96 × 128 PNGs.
- `sprites.json` lists every frame in playback order. It includes timing, looping flags, and the shared ground anchor at `(48, 112)`.
- `manar-sprites.js` loads and draws the sprites with Canvas 2D.
- `source_reference.png` is the original reference sheet.

| Animation | Frames per direction | Default frame time | Playback |
| --- | ---: | ---: | --- |
| Idle | 4 | 200 ms | Loop |
| Walk | 8 | 90 ms | Loop |
| Run | 8 | 64 ms | Loop |
| Attack | 8 | 70 ms | One shot |
| Skill | 12 | 82 ms | One shot |
| Hurt | 4 | 88 ms | One shot |
| Die | 6 | 125 ms | One shot, hold last frame |

Each animation supports `down`, `down_left`, `left`, `up_left`, `up`, `up_right`, `right`, and `down_right`. Left-facing poses use reflected pixel art. The final collapse uses the available fallen source pose in a facing-appropriate mirror where applicable. The ground anchor represents the world position. A raised foot, stride, or falling pose can move relative to it.

## Canvas example

Serve the project over HTTP and load this code from a JavaScript module beside this README.

```js
import { drawManar, loadManarSprites } from "./manar-sprites.js";

const pack = await loadManarSprites();

function drawPlayer(ctx, player, elapsedMs) {
  const { frameCount, frameDurationMs, loop } = pack.manifest.timing[player.animation];
  const tick = Math.floor(elapsedMs / frameDurationMs);
  drawManar(ctx, pack, {
    x: player.x,
    y: player.y,
    anchor: "feet",
    animation: player.animation,
    direction: player.direction,
    frame: loop ? tick % frameCount : Math.min(tick, frameCount - 1),
    scale: 1
  });
}
```

Existing calls without an `anchor` option continue to draw from the frame's top-left corner. Reset elapsed time at the start of a one-shot action. To preserve foot phase when switching between walk and run, transfer the fractional progress through the old loop to the new loop.

See [HOW-TO-USE.md](../HOW-TO-USE.md) for demo controls and backup details.

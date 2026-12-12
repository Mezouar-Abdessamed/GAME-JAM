# Play and use Manar

## Run the preview

From the `game jam` folder, run:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open [Manar's campus preview](http://127.0.0.1:8765/archive/Manarsprit/preview.html). Leave PowerShell open while you play. Press Ctrl+C there to stop the server.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Walk in eight directions |
| Shift + movement | Run |
| J | Attack |
| K | Cast skill |
| L | Play hurt |
| X | Play defeat and hold its last frame |
| R or Reset | Return to the start |

Use the **Animation** and **Direction** menus to inspect a pose sequence. Use **Animation speed** to slow playback without changing movement speed. The debug panel shows the displayed animation, direction, frame, and FPS. Click the canvas to return keyboard focus to the character after using a control. **Choose a campus map** swaps the background. This demo uses free movement inside the canvas boundaries.

## Import the pack

From a JavaScript module in the `game jam` folder, import the helper from `./Manarsprit/manar_js_sprite_pack/manar-sprites.js`. The [pack README](manar_js_sprite_pack/README.md) provides the Canvas example, frame timings, and anchor conventions. Use the manifest arrays as the source of truth for PNG paths and order.

`manar-original-assets.zip` contains the pre-rebuild pack and preview files. The original `source_reference.png` is also still in the sprite pack.

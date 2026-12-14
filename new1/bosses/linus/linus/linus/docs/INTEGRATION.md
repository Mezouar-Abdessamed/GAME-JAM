# Integration guide

1. Copy `Kadri_COMPLETE/` into your game's `characters/kadri/` directory.
2. Serve the project over HTTP (ES modules and fetch do not work reliably from `file://`).
3. Import `loadCharacter` from `Browser_Runtime/character-loader.js`.
4. Create `AnimationPlayer(manifest, baseUrl)` and call `await set("idle")`.
5. Call `update(deltaSeconds)` each frame and `draw(ctx,x,y,w,h,flip)` when rendering.
6. Use `CombatController` and `rectsOverlap` for prototype combat. Integrate with your shared authoritative combat loop rather than running a second engine.

## Controls in preview
A/D or arrows move; W/Space jumps; J blade; K heavy; L laser; U firewall; I ultimate.

## Coordinate conventions
384×384 transparent frame canvases. Character origin should be aligned by your engine; current preview draws at 200×250. Hitboxes use pixel offsets from the fighter origin.

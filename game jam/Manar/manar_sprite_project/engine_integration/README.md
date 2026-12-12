# Engine integration helper

`manar-loader.js` is an engine-agnostic ES module that loads `sprites.json`, selects animation names, advances frames using the manifest FPS, and returns the current frame URL. It is a starting point for an engine adapter, not a complete Unity/Godot/Unreal integration.

Combat examples are in `../combat_data.template.json`; tune collision boxes and frame timing in your target engine.

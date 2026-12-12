# Manar Sprite Pack — Validation Report

- PNG files: 158
- PNG decoding: PASS
- Transparent RGBA PNGs: 156
- Exact duplicate check: PASS
- Manifest paths: PASS
- 192×192 frame canvases: PASS
- HTML local references: PASS
- HTML parsing: PASS
- JavaScript syntax: PASS (preview.js and engine_integration/manar-loader.js)

## Animation frame counts
- **idle:** 6 frames; 6 unique
- **walking:** 8 frames; 8 unique
- **running:** 8 frames; 8 unique
- **jump:** 8 frames; 8 unique
- **land:** 3 frames; 3 unique
- **turn:** 3 frames; 3 unique
- **light_attack:** 6 frames; 6 unique
- **heavy_attack:** 8 frames; 8 unique
- **hurt:** 3 frames; 3 unique
- **knockback:** 4 frames; 4 unique
- **knockdown:** 3 frames; 3 unique
- **get_up:** 3 frames; 3 unique
- **victory:** 4 frames; 4 unique
- **crimson_petals:** 8 frames; 8 unique
- **roses_embrace:** 8 frames; 8 unique
- **thorn_prison:** 8 frames; 8 unique
- **rose_vine_attack_generated:** 8 frames; 8 unique
- **damage_recovery_generated:** 8 frames; 8 unique

## Browser interaction test
- Method: Chromium headless with preview HTML/CSS/JS and PNG assets embedded as data URLs; direct file/localhost navigation is blocked in this environment.
- **animation_selector:** PASS (18 options)
- **initial_frame_load:** PASS
- **next_frame:** PASS (frame index advances)
- **previous_frame:** PASS (frame index reverses)
- **play_pause:** PASS (button toggles playback state)
- **speed_control:** PASS (speed selector accepts 2x)
- **loop_toggle:** PASS (checkbox toggles)
- **sprite_sheet_preview:** PASS (1536px sheet loaded for heavy_attack)
- **individual_effect_thumbnails:** PASS (22)
- **individual_effect_preview:** PASS (192px PNG loaded)
- **page_javascript_errors:** PASS (0)

## Not certified / limitations
- The original source images are composite reference sheets, not native frame exports.
- Jump, light attack, heavy attack, and supplemental recovery strips include generated artwork guided by the supplied Manar reference.
- Rose ability sequences are divided into source cells from a composite board; inspect crop boundaries for any neighboring artwork.
- Character identity, glasses/hair/outfit consistency, and exact proportions have not been manually certified frame by frame.
- Combat timing and hitboxes are starter examples, not tested or balanced in a target game engine.
- This is a substantially expanded development pack, not a certified shipping-ready fighter.

- ZIP entries: 174
- ZIP size: 22,639,386 bytes

# Manar — Crimson Bloom 2D Fighter Asset Pack

## Included
Individual 192×192 transparent PNGs and separate sprite sheets for idle, walk, run, jump, landing, turn, light attack, heavy attack, hurt, knockback, knockdown, get-up, victory, Crimson Petals, Rose’s Embrace, Thorn Prison, generated rose-vine attack, and a generated damage/recovery strip. Includes 22 individual plant/magic effects, combined character/effect atlases, portrait, JSON manifests, combat starter data, and an interactive HTML preview.

## Preview
Open `index.html` in a modern browser. Select animations, play/pause, step frames, change playback speed, toggle looping, inspect sheets, and click individual effect thumbnails.

## Provenance and limits
Idle/walk/run and several damage/ability sequences are extracted from the supplied composite atlas/reference board. Jump/light/heavy and supplemental recovery frames are generated artwork guided by the supplied Manar reference. Because the supplied originals are composite presentation sheets rather than native frame exports, some special-ability crops may contain adjacent artwork; inspect those crop edges before shipping. `frame_provenance.json` and each sequence's `provenance` field describe source origin.

`combat_data.template.json` contains generic 60 FPS starter timing and sample hitboxes. These are not engine-specific or balance-tested. Tune and play-test in the target engine.

## Runtime layout
- `frames/`: individual animation PNGs.
- `effects/`: individual magic and plant effect crops.
- `sheets/`: per-animation sprite sheets.
- `atlases/`: combined character and effects atlases.
- `portraits/`: portrait crop.
- `animation_data.json`, `sprites.json`: manifests.
- `index.html`, `styles.css`, `preview.js`: interactive preview.

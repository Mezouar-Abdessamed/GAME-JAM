# VEYRATH — Sprite Pack (development build)

## Character reference
The original supplied character image is preserved in `reference/veyrath_original_character.webp`.
The ability reference is preserved in `reference/character_abilities_reference.webp`.

## Usable frame assets currently included
- `sheets/veyrath_idle_8dir_4frames.png`: 8 directional rows × 4 idle frames.
- `sprites/idle/frames/`: 32 individual RGBA PNG frames.
- `metadata/veyrath_atlas.json`: frame size, direction order, frame paths, and suggested timing.

Direction order: S, SE, E, NE, N, NW, W, SW.
In the idle sheet, each direction is one row; frames advance left to right.
Frame cell size: 192 × 256 px. Suggested idle playback: 6 FPS, looping.

## Concept references (not production sprite sheets)
`sheets/concept_atlases/` contains four generated overview boards. They help plan movement and combat coverage, but their panels are not clean, uniform, transparent frame grids and must not be imported as animation sheets without manual cleanup.

## Ability names grounded in the supplied character sheet
1. **Exam Domination** — controls the battlefield with floating examination papers and traps the opponent.
2. **Algorithm Judgment** — launches a massive wave of algorithmic calculations for heavy damage.
The supplied reference also identifies **Technical Distractions** as Veyrath's weakness; it is not a third skill.

## Important production status
This is a starter/development pack, **not a complete production-ready animation library**. Only the 8-direction idle animation has been extracted as individual frames. The generated overview boards are concept art, not verified animation frames. Walk/run, side-view combat, individual skill frame sequences in all directions, hurt/death, jump, dodge, block, cast/recovery, and clean standalone VFX still require frame-by-frame cleanup or drawing.

This limitation is stated explicitly so the pack is not mistaken for a finished, engine-ready set. All included generated images are provided as PNG references; the original supplied references are preserved unchanged.

## Suggested next production pass
Use a consistent 128×128 or 192×256 cell grid, shared foot pivot, transparent RGBA, and separate character / paper / aura effect layers. Make each action a separate sheet with direction rows and frames in columns. Include timing tags and non-looping start/end markers for attacks.

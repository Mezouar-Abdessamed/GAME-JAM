# Remaining artwork production — Abdesamed / Frostbound

## Important limitation
The source archive contains top-down key-pose-derived sequences only. There is no dedicated side-view combat artwork. A code-only transformation cannot create genuine perspective changes, anticipation, contact poses, cloth motion, or independently illustrated left/right asymmetry. Reusing top-down sprites or mirroring them would be deceptive and has not been done.

## Required source art
- Overworld: turn, jump, land, interact, talk, pickup × 8 directions = 48 animation-direction sets.
- Combat: 26 actions × 2 facings = 52 animation-direction sets.

## Per-sequence handoff specification
- Transparent RGBA PNG frames, numbered `frame_000.png` onward.
- Keep source pixel scale and consistent frame canvas.
- Supply action, direction/facing, frame duration, loop flag, pivot and ground line.
- Draw left and right combat versions independently where cloak, hair, hands, and ice effects are asymmetric.
- Provide anticipation, contact/impact, follow-through and recovery for attacks.
- Special effects should be separate layers where practical.
- Do not count a contact sheet or pose board as playable animation.

## Game-specific data still needed
The supplied files do not establish balanced numeric stats, damage, mana costs, cooldowns, hitbox dimensions or activation frames. These must be decided and tested in the actual combat loop; the package leaves them unset rather than inventing values.

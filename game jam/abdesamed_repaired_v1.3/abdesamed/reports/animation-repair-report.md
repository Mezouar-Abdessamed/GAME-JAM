# Animation repair and direction audit — Abdesamed / Frostbound

**Version:** 1.3.0  
**Result:** expanded top-down prototype; still not complete game art.

## Active frame inventory

| Action | Frames per direction | Loop | Duration model |
|---|---:|---|---|
| `idle` | 8 | yes | per-frame milliseconds |
| `walk` | 13 | yes | per-frame milliseconds |
| `run` | 8 | yes | per-frame milliseconds |
| `attack` | 13 | no | per-frame milliseconds |
| `hurt` | 11 | no | per-frame milliseconds |
| `die` | 10 | no | per-frame milliseconds |
| `skill1_ice_crown` | 17 | no | per-frame milliseconds |
| `skill2_hollow_dream` | 17 | no | per-frame milliseconds |

- Directions per action: 8.
- Total active frames: 776.
- Canvas: 160×160 RGBA.
- Original supplied frames preserved: 376 under `source_frames_v1/`.

## What was repaired

- Rebuilt the sparse sequences using in-betweens between existing key poses for the same direction.
- Added a denser walking and running cycle from their matching directional poses.
- Added anticipation/contact/recovery transitions for attack, hurt, and both skills.
- Added a hurt-to-prone collapse transition for death.
- Added per-frame durations and changed attack, hurt, death, and skills to one-shot playback.
- Updated both manifest copies and runtime controllers to read `frameDurations`.
- Consolidated direction conversion so the production runtime and regular controller share the same vector mapping.

## Direction audit

Every one of the eight actions has all eight directions: down, down-left, left, up-left, up, up-right, right and down-right. Each in-between is generated from the two key poses with the identical direction label. No mirroring or cross-direction substitution is used.

## Limits still present

Top-down `turn`, `jump`, `land`, `interact`, `talk` and `pickup` remain missing. Dedicated side-view left/right combat artwork is still absent. The added frames are shape-interpolated in-betweens, not newly hand-illustrated cels; art review in the game is still required. Stats, hitboxes, costs, damage and cooldowns remain unspecified.

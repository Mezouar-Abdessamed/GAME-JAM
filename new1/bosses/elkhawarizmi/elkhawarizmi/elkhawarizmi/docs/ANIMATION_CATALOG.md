# Tahraoui animation catalog

All animations are side-view, 160x192 logical frames unless noted. Every state has individual transparent PNG frames and a packed RGBA sprite sheet under `atlases/animations/`. `animations/animations.json` contains frame paths, frame rate, loop behavior, dimensions, sheet path, grid coordinates and anchor.

States: idle, walk forward/backward, run, dash, jump startup/ascending/descending, landing, standing/crouching block, guard break, light/medium/heavy/aerial/crouching attacks, light/heavy/air hurt, knockback, wall impact, knockdown, grounded recovery, get up, recovery, Disciplinary Verdict, Grade of Shame, Paper Cage, Student Record Curse, Judicial Exile ultimate, victory, defeat, death.

Important art note: the current animation frames are derived crops/pose variants from the supplied concept atlas, not independently hand-animated production frames. Eight-way directions and hand-cleaned motion arcs are not supplied.

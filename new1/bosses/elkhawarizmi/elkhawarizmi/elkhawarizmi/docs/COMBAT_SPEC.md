# Combat integration specification

Coordinate system: pixels, origin at character top-left, +X right, +Y down. Frame data uses 60 Hz simulation frames. All attacks are cancellable only where `cancelInto` lists a legal target. Cooldowns and durations are seconds. Hitboxes are relative to the character origin and mirrored when facing left. Hurtbox/pushbox are character-local.

Tahraoui is a long-range control boss: telegraphed summons, paper traps, penalty debuffs and a multi-seal ultimate. Counterplay is to interrupt casts, destroy seal anchors or pressure him at close range.

/** Gameplay intent -> available source animation mapping. Missing states remain explicit. */
export const OVERWORLD_STATE_MAP = { idle:"idle", walk:"walk", run:"run", attack:"attack", hurt:"hurt", death:"die", iceCrown:"skill1_ice_crown", hollowDream:"skill2_hollow_dream" };
export function resolveOverworldAnimation(state) { return OVERWORLD_STATE_MAP[state] || "idle"; }
export const UNSUPPORTED_COMBAT_STATES = ["jump","rise","fall","land","heavyAttack","combo1","combo2","combo3","special3","block","dodge","roll","knockback","knockdown","getUp","victory","combatEntrance","combatExit"];

export async function loadCharacter(base = "../") {
  const files = [
    ["character", "data/character.json"],
    ["animations", "animations/animations.json"],
    ["combat", "combat/combat_config.json"],
    ["abilities", "combat/abilities.json"],
    ["encounter", "combat/boss_encounter.json"],
    ["effects", "effects/effects.json"],
    ["audio", "audio/audio_manifest.json"]
  ];
  const entries = await Promise.all(files.map(async ([key, path]) => {
    const response = await fetch(`${base}${path}`);
    if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
    return [key, await response.json()];
  }));
  return Object.fromEntries(entries);
}

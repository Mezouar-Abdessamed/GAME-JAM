export async function loadCharacter(baseUrl = "./", fetchImpl = fetch) {
  const read = async (path) => {
    const response = await fetchImpl(new URL(path, baseUrl));
    if (!response.ok) throw new Error(`Failed to load ${path}: HTTP ${response.status}`);
    return response.json();
  };
  const [character, stats, abilities, animations, overworld, combat, hitboxes] = await Promise.all([
    read("config/character.json"), read("config/stats.json"), read("config/abilities.json"),
    read("config/animations.json"), read("config/overworld.json"), read("config/combat.json"),
    read("config/hitboxes.json")
  ]);
  return { character, stats, abilities, animations, overworld, combat, hitboxes, baseUrl };
}

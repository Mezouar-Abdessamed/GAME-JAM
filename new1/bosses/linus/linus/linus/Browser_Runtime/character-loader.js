export async function loadCharacter(baseUrl = "../") {
  const root = new URL(baseUrl, import.meta.url);
  const [character, animations, combat, abilities] = await Promise.all([
    fetch(new URL("config/character.json", root)).then(r=>{if(!r.ok)throw Error("character.json missing");return r.json()}),
    fetch(new URL("animations/animations.json", root)).then(r=>r.json()),
    fetch(new URL("combat/combat_config.json", root)).then(r=>r.json()),
    fetch(new URL("combat/abilities.json", root)).then(r=>r.json())
  ]);
  return {character, animations, combat, abilities};
}
export async function loadImage(url){const img=new Image();img.src=url;await img.decode();return img;}

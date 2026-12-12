export async function loadCharacterPackage(baseUrl = ".", options = {}) {
  const base = new URL(baseUrl, document.baseURI);
  const configDir = new URL("config/", base);
  const [character, animations, overworld, combat, stats, abilities, hitboxes] = await Promise.all(
    ["character.json","animations.json","overworld.json","combat.json","stats.json","abilities.json","hitboxes.json"]
      .map(async name => {
        const response = await fetch(new URL(name, configDir));
        if (!response.ok) throw new Error(`Failed to load ${name}: HTTP ${response.status}`);
        return response.json();
      })
  );
  const errors = [];
  const paths = new Set();
  for (const [name, animation] of Object.entries(animations.animations || {})) {
    if (!Array.isArray(animation.frames) || animation.frames.length === 0) {
      errors.push(`${name}: no frame paths`); continue;
    }
    for (const path of animation.frames) paths.add(path);
  }
  if (errors.length && options.strict) throw new Error(errors.join("\n"));
  return { base, character, animations, overworld, combat, stats, abilities, hitboxes, assetPaths:[...paths], errors };
}

export async function preloadCharacterAssets(pkg) {
  if (typeof Image === "undefined") throw new Error("Image preloading requires a browser environment");
  const results = await Promise.all(pkg.assetPaths.map(path => new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve({ path, status:"loaded", image });
    image.onerror = () => resolve({ path, status:"error", image:null });
    image.src = new URL(path, pkg.base).href;
  })));
  return { loaded:results.filter(x=>x.status==="loaded"), failed:results.filter(x=>x.status==="error") };
}

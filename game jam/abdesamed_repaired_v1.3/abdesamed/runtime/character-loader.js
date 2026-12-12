/** Browser-native JSON + image preloader. No engine/dependencies. */
export async function loadCharacter(baseUrl = "../") {
  const root = new URL(baseUrl, import.meta.url);
  const response = await fetch(new URL("sprites.json", root));
  if (!response.ok) throw new Error(`Manifest load failed: HTTP ${response.status}`);
  const manifest = await response.json();
  const entries = Object.entries(manifest.animations || {});
  const images = new Map();
  const errors = [];
  await Promise.all(entries.flatMap(([animation, directions]) =>
    Object.entries(directions).flatMap(([direction, config]) =>
      config.frames.map((path, index) => new Promise(resolve => {
        const img = new Image();
        img.onload = () => { const key = `${animation}/${direction}`; if (!images.has(key)) images.set(key, []); images.get(key)[index] = img; resolve(); };
        img.onerror = () => { errors.push(path); resolve(); };
        img.src = new URL(path, root).href;
      }))
    )
  ));
  if (errors.length) throw new Error(`Failed to load ${errors.length} frame(s): ${errors.slice(0,5).join(", ")}`);
  return { manifest, images };
}

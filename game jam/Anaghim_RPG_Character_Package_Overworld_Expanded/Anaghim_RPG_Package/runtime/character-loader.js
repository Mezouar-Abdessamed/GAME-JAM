export async function loadCharacter(baseUrl = "../", manifestUrl = "sprites.json") {
  const base = new URL(baseUrl, import.meta.url);
  const response = await fetch(new URL(manifestUrl, base));
  if (!response.ok) throw new Error(`Manifest request failed: ${response.status} ${manifestUrl}`);
  const manifest = await response.json();
  if (!manifest.animations || !manifest.directions) throw new Error("Invalid sprite manifest: animations/directions missing");
  const paths = new Set();
  for (const group of Object.values(manifest.animations))
    for (const data of Object.values(group)) for (const path of data.frames || []) paths.add(path);
  for (const list of Object.values(manifest.effects || {})) for (const path of list) paths.add(path);
  const images = new Map(), errors = [];
  await Promise.all([...paths].map(path => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { images.set(path, img); resolve(); };
    img.onerror = () => { errors.push(`Failed to load ${path}`); resolve(); };
    img.src = new URL(path, base).href;
  })));
  return { manifest, images, errors, baseUrl: base.href };
}

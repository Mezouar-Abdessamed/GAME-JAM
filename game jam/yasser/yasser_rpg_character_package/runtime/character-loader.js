// Browser-native character package loader. No engine dependency.
export async function loadCharacter({ baseUrl = "../", manifestUrl = "sprites.json" } = {}) {
  const base = new URL(baseUrl, import.meta.url);
  const response = await fetch(new URL(manifestUrl, base));
  if (!response.ok) throw new Error(`Character manifest load failed: ${response.status}`);
  const manifest = await response.json();
  const paths = new Set();
  for (const group of Object.values(manifest.animations ?? {}))
    for (const clip of Object.values(group)) for (const path of clip.frames ?? []) paths.add(path);
  for (const effect of Object.values(manifest.effects ?? {})) for (const path of effect.frames ?? []) paths.add(path);
  const images = new Map();
  const failures = [];
  await Promise.all([...paths].map(async path => {
    try {
      const img = new Image(); img.src = new URL(path, base).href; await img.decode(); images.set(path, img);
    } catch { failures.push(path); }
  }));
  if (failures.length) throw new Error(`Missing/unreadable assets: ${failures.join(", ")}`);
  return { manifest, images, baseUrl: base.href };
}

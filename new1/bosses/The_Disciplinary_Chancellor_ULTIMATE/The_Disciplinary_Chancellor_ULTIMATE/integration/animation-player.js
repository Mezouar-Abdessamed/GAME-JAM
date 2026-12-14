/** Minimal HTML5 Canvas sprite animation helper. No game engine required. */
export async function loadAnimation(metaUrl) {
  const meta = await (await fetch(metaUrl)).json();
  const frames = await Promise.all(meta.frames.map(f => new Promise((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve({ img, duration: f.duration_ms });
    img.onerror = reject; img.src = new URL('../../' + f.file, metaUrl).href;
  })));
  return { meta, frames };
}
export function createPlayer(animation) {
  let index = 0, elapsed = 0, done = false;
  return {
    update(dt) { if (done) return; elapsed += dt; while (elapsed >= animation.frames[index].duration) {
      elapsed -= animation.frames[index].duration; index++;
      if (index >= animation.frames.length) { if (animation.meta.loop) index = 0; else { index = animation.frames.length - 1; done = true; break; } }
    } },
    draw(ctx, x, y, scale = 1) { const f = animation.frames[index]; const m = animation.meta;
      ctx.drawImage(f.img, x - m.origin.x * scale, y - m.origin.y * scale, m.frame_width * scale, m.frame_height * scale); },
    get finished() { return done; }, get frameIndex() { return index; }, reset() { index = 0; elapsed = 0; done = false; }
  };
}

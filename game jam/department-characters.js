import { Abdesamed, feet, frameDuration } from "./abdesamedzip/abdesamed/abdesamed.js";

// Visible height of Manar's neutral down-facing pose, measured from the PNG alpha.
const manarHeight = 103;
const characters = {
  abdesamed: {
    folder: "./abdesamed_repaired_v1.3/abdesamed/",
    manifestFile: "map-walk-run.json", ground: feet.y, visibleHeight: 137
  },
  manar: {folder: "./Manar/directional/", ground: 112, visibleHeight: manarHeight},
  yasser: {
    folder: "./yasser/yasser_rpg_character_package/", ground: 120, visibleHeight: 110,
    flip: (_, direction) => direction.endsWith("left")
  },
  "abdesamed-new": {
    folder: "./abdesamed_repaired_v1.3/abdesamed/new-character/",
    ground: 156, visibleHeight: 142
  },
  anaghim: {
    folder: "./Anaghim_RPG_Character_Package_Overworld_Expanded/Anaghim_RPG_Package/",
    manifestFile: "map-gait.json", ground: 124, visibleHeight: 115
  }
};
const packs = new Map();
const movement = ["idle", "walk", "run"];

// One movement cycle spans nine stride samples, based on Anaghim's original gait.
const gaitSamples = 9;

export function loadDepartmentCharacter(id) {
  if (!packs.has(id)) {
    packs.set(id, loadPack(id).catch(error => {
      packs.delete(id);
      throw error;
    }));
  }
  return packs.get(id);
}

async function loadPack(id) {
  const character = characters[id];
  const root = new URL(character.folder, import.meta.url);
  const {manifest, frames} = await Abdesamed.load(root.href, character.manifestFile ?? "sprites.json", movement);
  const spriteScale = manarHeight / character.visibleHeight;
  const width = (manifest.frameWidth ?? manifest.frameSize.width) * spriteScale;
  const height = (manifest.frameHeight ?? manifest.frameSize.height) * spriteScale;
  const anchor = {x: width / 2, y: character.ground * spriteScale};
  const poses = Object.fromEntries(movement.map(animation => [
    animation, Object.fromEntries(manifest.directions.map(direction => {
      const images = frames.get(`${animation}/${direction}`);
      if (!images?.length) throw new Error(`Missing ${id} pose: ${animation}/${direction}`);
      return [direction, {images, flip: character.flip?.(animation, direction)}];
    }))
  ]));
  return {
    manifest: {frameWidth: width, frameHeight: height, anchor},
    draw(ctx, {x, y, animation, direction, elapsed, stride, scale}) {
      direction = direction.replace("_", "-");
      const {images, flip} = poses[animation][direction];
      const tick = animation === "idle"
        ? elapsed / frameDuration(manifest.animations.idle[direction])
        : (stride % gaitSamples) / gaitSamples * images.length;
      const frame = images[Math.floor(tick) % images.length];
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(x, y);
      ctx.scale(flip ? -scale : scale, scale);
      ctx.drawImage(frame, -anchor.x, -anchor.y, width, height);
      ctx.restore();
    }
  };
}

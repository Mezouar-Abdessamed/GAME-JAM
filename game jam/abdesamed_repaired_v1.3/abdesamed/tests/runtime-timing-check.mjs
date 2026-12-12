import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Abdesamed } from '../abdesamed.js';
const manifest = JSON.parse(fs.readFileSync(new URL('../sprites.json', import.meta.url), 'utf8'));
const frameMap = new Map();
for (const [action, dirs] of Object.entries(manifest.animations)) {
  for (const [direction, cfg] of Object.entries(dirs)) frameMap.set(`${action}/${direction}`, cfg.frames.map(() => ({})));
}
const actor = new Abdesamed(manifest, frameMap);
actor.setAnimation('attack');
const attack = actor._config();
actor.update(attack.frameDurations[0]);
assert.equal(actor.frameIndex, 1, 'per-frame duration advances exactly one frame');
actor.update(100000);
assert.equal(actor.finished, true, 'one-shot attack finishes');
assert.equal(actor.frameIndex, attack.frames.length-1, 'one-shot attack holds its last frame');
actor.setAnimation('walk');
const walk = actor._config();
actor.update(walk.frameDurations.reduce((a,b)=>a+b,0)+1);
assert.equal(actor.finished, false, 'walk remains looping');
assert.ok(actor.frameIndex >= 0 && actor.frameIndex < walk.frames.length);
console.log('PASS: per-frame timing and loop/one-shot behavior.');

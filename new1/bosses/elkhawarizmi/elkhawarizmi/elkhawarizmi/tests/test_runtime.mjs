import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { intersects, worldBox, attackHits } from '../Browser_Runtime/hitbox-system.js';
import { AnimationPlayer } from '../Browser_Runtime/animation-player.js';
import { CombatController } from '../Browser_Runtime/combat-controller.js';
import { BossAI } from '../Browser_Runtime/boss-ai.js';
import { resolveExamResult } from '../Browser_Runtime/exam-failure-trigger.js';

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const config = read('../combat/combat_config.json');
const abilities = read('../combat/abilities.json');
const anims = read('../animations/animations.json');
const encounter = read('../combat/boss_encounter.json');

test('hitbox geometry intersects and mirrors for left-facing fighters', () => {
  assert.equal(intersects({x:0,y:0,w:10,h:10},{x:9,y:9,w:10,h:10}), true);
  assert.equal(intersects({x:0,y:0,w:10,h:10},{x:10,y:10,w:2,h:2}), false);
  assert.deepEqual(worldBox({x:20,y:10,w:30,h:15},{x:100,y:50,facing:-1}),{x:50,y:60,w:30,h:15});
});

test('animation player loops and stops non-looping states', () => {
  const p = new AnimationPlayer({loop:{frames:['a','b'],fps:2,loop:true},once:{frames:['x','y'],fps:2,loop:false}});
  p.play('loop'); p.update(1.1); assert.equal(p.index,0);
  p.play('once'); p.update(1.1); assert.equal(p.index,1); assert.equal(p.playing,false);
});

test('combat controller enforces energy and cooldowns', () => {
  const c = new CombatController(config, abilities);
  assert.equal(c.canUse('disciplinary_verdict'),true);
  assert.ok(c.use('disciplinary_verdict'));
  assert.equal(c.canUse('disciplinary_verdict'),false);
  c.update(9); assert.equal(c.canUse('disciplinary_verdict'),true);
});

test('boss AI advances phases and telegraphs before casting', () => {
  const ai = new BossAI(encounter, abilities);
  const boss = {x:0,hp:1000,maxHp:1800,energy:100};
  const target = {x:300};
  const first = ai.update(0,boss,target);
  assert.equal(first.type,'telegraph'); assert.equal(first.phase,2); assert.equal(first.id,'paper_cage');
  const cast = ai.update(1,boss,target);
  assert.equal(cast.type,'cast'); assert.equal(cast.id,'paper_cage');
  boss.hp = 400;
  assert.equal(ai.update(0,boss,target).phase,3);
});

test('every configured animation has frame metadata and valid references', () => {
  for (const [name,a] of Object.entries(anims)) {
    assert.equal(a.frames.length,a.frameCount,name);
    assert.ok(a.fps > 0,name);
    assert.equal(a.rects.length,a.frameCount,name);
    assert.ok(a.spriteSheet.startsWith('atlases/animations/'),name);
  }
});

test('encounter trigger is explicitly tied to a failed exam', () => {
  assert.equal(encounter.trigger.event,'exam_result_finalized');
  assert.match(encounter.trigger.condition,/failed/);
  assert.equal(Object.keys(encounter.phases).length,3);
});

test('only a failed exam requests the Tahraoui boss encounter', () => {
  assert.equal(resolveExamResult({status:'passed',score:14,passMark:10}).spawnBoss,false);
  const result = resolveExamResult({status:'failed',score:4,passMark:10,subject:'Algorithms'});
  assert.equal(result.spawnBoss,true); assert.equal(result.boss,'tahraoui');
  assert.ok(result.sequence.includes('disciplinary_bell_rings'));
});

import test from "node:test";
import assert from "node:assert/strict";
import { resolveOverworldDirection, normalizeVector } from "../runtime/direction-controller.js";
import { AnimationController } from "../runtime/animation-controller.js";
import { CharacterStateController } from "../runtime/state-controller.js";

test("eight-way direction mapping and preserved idle direction",()=>{
 assert.equal(resolveOverworldDirection(0,-1),"north");
 assert.equal(resolveOverworldDirection(1,0),"east");
 assert.equal(resolveOverworldDirection(0,1),"south");
 assert.equal(resolveOverworldDirection(-1,0),"west");
 assert.equal(resolveOverworldDirection(0,0,"northwest"),"northwest");
});
test("diagonal movement is normalized",()=>{
 const v=normalizeVector(1,1); assert.ok(Math.abs(Math.hypot(v.x,v.y)-1)<1e-9);
});
test("animation controller handles loop, non-loop, and missing assets",()=>{
 const missing=[];const c=new AnimationController({animations:{walk:{frames:["a","b"],frameDurationMs:100,loop:true},die:{frames:["x"],frameDurationMs:50,loop:false}}},{onMissing:n=>missing.push(n)});
 assert.equal(c.play("walk"),true);c.update(250);assert.equal(c.getCurrent().frame,0);
 c.play("die");c.update(60);assert.equal(c.getCurrent().finished,true);
 assert.equal(c.play("absent"),false);assert.equal(c.getCurrent(),null);assert.deepEqual(missing,["absent"]);
});
test("overworld state controller does not substitute unavailable directional art",()=>{
 const misses=[];const animator=new AnimationController({animations:{}},{onMissing:n=>misses.push(n)});
 const s=new CharacterStateController({directions:[]},animator);
 const movement=s.move(1,-1,2);assert.equal(movement.direction,"northeast");assert.ok(Math.abs(movement.x-Math.SQRT1_2*2)<1e-9);
 assert.equal(misses[0],"run_northeast");
 s.move(0,0);assert.equal(s.direction,"northeast");assert.equal(misses[1],"idle_northeast");
});
test("combat facing lock prevents opponent-side auto-turn during action",()=>{
 const animator=new AnimationController({animations:{attack:{frames:["f"],loop:false}}});
 const s=new CharacterStateController({},animator);s.setMode("combat");s.faceOpponent(0,100);
 assert.equal(s.facing,"left");s.beginAction("attack","attack");s.faceOpponent(200,100);assert.equal(s.facing,"left");
 s.finishAction();s.faceOpponent(200,100);assert.equal(s.facing,"right");
});

import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { bounds, canInspect, canReach, canStand, contains, doorOpen, invalidateGeometry, moveFeet, toggleDoor, validPolygon } from "./department-geometry.js";
import { floors, mapWarnings, rectangle, resolveSpawn, upgradeMap, validateMap } from "./department-map.js";
import { actorBounds, depthAt, maskApplies } from "./department-renderer.js";
import { createMovement } from "./department-movement.js";

const assets = floors.map((path, floor) => {
  const base = new URL(`./departement%20map/${path}`, import.meta.url);
  const data = JSON.parse(readFileSync(new URL(base.href + ".json"), "utf8"));
  return {data, floor, base};
});

function reachable(data, ids = ["entry", "east-wing"]) {
  const visited = [];
  for (const spawn of data.spawns.filter(item => ids.includes(item.id))) {
    const queue = [spawn.points[0]], seen = new Set([spawn.points[0].join()]);
    for (let i = 0; i < queue.length; i++) {
      const [x, y] = queue[i];
      for (const [dx, dy] of [[4,0], [-4,0], [0,4], [0,-4]]) {
        const destination = [x + dx, y + dy], key = destination.join();
        if (!seen.has(key) && canReach(data, x, y, ...destination)) {
          seen.add(key);
          queue.push(destination);
        }
      }
    }
    visited.push(...queue);
  }
  return visited;
}

test("The painted partitions keep the indoor wings separate", () => {
  for (const {data} of assets) {
    const [[ex,ey]] = data.spawns.find(item => item.id === "east-wing").points;
    assert(!reachable(data, ["entry"]).some(([x,y]) => Math.hypot(ex-x, ey-y) < 12), data.name);
  }
});

const originalHashes = ["3e28b523197bc642d833c86998180e6818bf1a07d604a91da071f73f07a889cf",
  "acaee60193365df683899ff361371f98c5b559d3e2bdfd38d8f62c165fb2d747",
  "f54a4f5ea43b5634ba2482a017b9dec69730746f100ea288042ac4eb8d470d63"];

for (const {data, floor, base} of assets) {
  test(`${data.name}: unchanged artwork, valid map and safe landings`, () => {
    const hash = createHash("sha256").update(readFileSync(new URL(base.href + ".jpeg"))).digest("hex");
    assert.equal(hash, originalHashes[floor]);
    const [width, height] = [[2688,1516], [2688,1512], [2630,1472]][floor];
    validateMap(data, width, height, floor);
    assert.deepEqual(mapWarnings(data, assets), []);
    for (const {points: [[x,y]]} of data.spawns) assert(canStand(data, x, y));
  });

  test(`${data.name}: walk areas, thresholds, stairs and inspection points reachable`, () => {
    const cells = reachable(data);
    for (const item of [...data.walk, ...data.doors, ...data.stairs, ...data.interactions]) {
      assert(cells.some(([x,y]) => contains(item, x, y)), `${item.id}: ${item.label}`);
    }
    const corridors = data.doors.filter(door => door.mode === "passage" && door.label !== "Main entrance");
    for (const door of corridors) {
      const {left, top, right, bottom} = bounds(door);
      const horizontal = /classroom doorway|librarian office/i.test(door.label);
      const starts = cells.filter(([x,y]) => contains(door,x,y) && (horizontal ? x <= (left + right)/2 - 4 : y <= (top + bottom)/2 - 4));
      const exits = cells.filter(([x,y]) => contains(door,x,y) && (horizontal ? x >= (left + right)/2 + 4 : y >= (top + bottom)/2 + 4));
      assert(starts.some(([x,y]) => exits.some(([ex,ey]) => Math.hypot(x-ex,y-ey) < 45 && canReach(data,x,y,ex,ey))),
        `Could not cross ${door.label} (${door.id})`);
    }
  });
}

test("Foot circle slides down the classroom wall and clears a narrow gap", () => {
  const map = assets[0].data;
  assert(!canStand(map,419,251), "chair");
  assert(!canStand(map,1497,713), "computer station");
  assert(!canStand(map,2490,1065), "bookshelf");
  assert(!canStand(map,280,927), "lobby tree");
  const foot = {x:646,y:600};
  moveFeet(map,foot,-20,-20);
  assert(foot.y < 590 && foot.x >= 641);
  assert.equal(foot.collision,"sliding");
  assert(canReach(map,578,305,652,305), "classroom threshold");
});

test("Large movement cannot tunnel through either atrium railing or the curved outer edge", () => {
  for (const [{data}, x, y] of [[assets[1],1000,979],[assets[2],991,947]]) {
    assert(canStand(data,x,y));
    const foot = {x,y};
    moveFeet(data,foot,-420,0);
    assert(foot.x > x - 70 && canStand(data,foot.x,foot.y));
    assert(!canStand(data,688,1010));
  }
  const foot = {x:439,y:1040};
  moveFeet(assets[0].data,foot,-460,0);
  assert(foot.x > 240 && canStand(assets[0].data,foot.x,foot.y));
});

test("Swept hitbox blocks diagonal gaps and supports polygon and circular obstacles", () => {
  const area = {points:rectangle(0,0,120,120)};
  const map = {width:120,height:120,walk:[area],nonwalk:[{points:[[90,10],[100,10],[100,40],[110,40],[110,50],[90,50]]}],
    solid:[{points:[[50,50]],radius:6}, {points:rectangle(72,72,1,31)}]};
  assert(!canReach(map,20,20,70,70));
  assert(!canReach(map,74,67,67,74));
  assert(canReach(map,62,92,62,15));
  assert(!canStand(map,96,47));
  assert(validPolygon(map.nonwalk[0].points));
  assert(!validPolygon([[0,0],[10,10],[0,10],[10,0]]));
});

test("Passage, sealed and hinged door roles synchronize with physical colliders", () => {
  const door = {id:"door",mode:"hinged",blocker:"panel",points:rectangle(36,20,27,35)};
  const map = {width:100,height:80,walk:[{points:rectangle(0,0,100,80)}],
    solid:[{id:"panel",points:rectangle(48,16,4,52)}],doors:[door]};
  const player = {x:42,y:36};
  assert(!canReach(map,42,36,60,36));
  door.locked = true;
  assert(!toggleDoor(map,door,player));
  door.locked = false;
  assert(toggleDoor(map,door,player));
  assert(doorOpen(map,door));
  assert(canReach(map,42,36,60,36));
  assert(!toggleDoor(map,door,{x:50,y:36}));
  assert(toggleDoor(map,door,player));
  door.mode = "sealed";
  assert(!toggleDoor(map,door,player));
  assert(!canReach(map,42,36,60,36));
});

test("Occlusion uses native mask intersection and both ends of an angled depth anchor", () => {
  const mask = {item:{depthLine:[[12,20],[24,30]]},left:12,right:24,top:10,bottom:26};
  const sprite = {left:8,right:20,top:4,bottom:28};
  assert.equal(depthAt(mask.item,18),25);
  assert(maskApplies(mask,{x:18,y:23},sprite));
  assert(!maskApplies(mask,{x:18,y:26},sprite));
  assert(!maskApplies(mask,{x:30,y:24},{...sprite,left:25,right:30}));
});

test("Version-one drafts migrate stairs, stable IDs and atrium exclusions", () => {
  const old = {width:100,height:80,walk:[],solid:[{label:"Atrium opening and railing",points:rectangle(15,15,40,40)}],
    cover:[],doors:[],stairs:[{label:"Stair",destination:0,spawn:"entry",points:rectangle(20,20,30,30)}],
    spawns:[{label:"entry",points:[[12,14]]}]};
  const map = upgradeMap(old,1);
  assert.equal(map.solid.length,0);
  assert.equal(map.nonwalk.length,1);
  assert.equal(map.stairs[0].source,1);
  assert.equal(map.spawns[0].id,"entry");
});

test("20, 30, 60 and 120 FPS produce equivalent normalized movement", () => {
  const data = {width:1000,height:1000,walk:[{points:rectangle(0,0,1000,1000)}],solid:[]};
  function simulate(fps, keys) {
    const player = {x:300,y:300,elapsed:0,stride:0,animation:"idle",direction:"down"};
    const movement = createMovement();
    for (let i=0; i<fps*2; i++) movement.update(data,player,keys,1/fps,false);
    return Math.hypot(player.x-300,player.y-300);
  }
  const reference = simulate(60,new Set(["d"]));
  for (const fps of [20,30,60,120]) {
    assert(Math.abs(simulate(fps,new Set(["d","w"])) - reference) < .01);
  }
});

test("Head-on wall contact stops without sideways drift and edits refresh the collision grid", () => {
  const map = {width:100,height:100,walk:[{points:rectangle(0,0,100,100)}],
    solid:[{id:"wall",points:rectangle(48,10,5,80)}]};
  const player = {x:25,y:45};
  moveFeet(map,player,100,0);
  assert(player.x >= 42 && player.x <= 44);
  assert.equal(player.y,45);
  assert.equal(moveFeet(map,player,15,0),false);
  map.solid.length = 0;
  invalidateGeometry(map);
  assert(moveFeet(map,player,15,0));
});

test("Sight can end at a solid inspection target but cannot cross a different wall", () => {
  const table = {id:"table",points:rectangle(40,30,18,27)};
  const map = {width:100,height:100,walk:[{points:rectangle(0,0,100,100)}],solid:[table]};
  assert(canInspect(map,25,42,47,42,"table"));
  assert(!canReach(map,25,42,47,42));
  map.solid.push({id:"wall",points:rectangle(30,31,4,22)});
  invalidateGeometry(map);
  assert(!canInspect(map,25,42,47,42,"table"));
});

test("Scene travel refuses missing and obstructed spawns", () => {
  assert(resolveSpawn(assets,0,"entry"));
  assert.equal(resolveSpawn(assets,0,"missing"),null);
  assert.equal(resolveSpawn(assets,77,"entry"),null);
  const blocked = structuredClone(assets[0].data);
  blocked.spawns.push({id:"failed",points:[[5,5]]});
  assert.equal(resolveSpawn([{data:blocked}],0,"failed"),null);
});

test("All declared idle, walk and run sprite frames exist at a common native size", () => {
  const folder = new URL("./Manar/directional/", import.meta.url);
  const manifest = JSON.parse(readFileSync(new URL("sprites.json",folder)));
  assert.equal(manifest.directions.length,8);
  for (const animation of ["idle","walk","run"]) {
    for (const direction of manifest.directions) {
      const {frames} = manifest.animations[animation][direction];
      assert(frames.length > 1);
      assert.equal(new Set(frames).size,frames.length);
      for (const frame of frames) {
        const png = readFileSync(new URL(frame, folder));
        assert.equal(png.readUInt32BE(16),manifest.frameWidth);
        assert.equal(png.readUInt32BE(20),manifest.frameHeight);
      }
    }
  }
  const manar = {...manifest, anchor: {x: 48, y: 112}};
  const small = actorBounds(manar,{x:200,y:300,scale:.5});
  const large = actorBounds(manar,{x:200,y:300,scale:2});
  assert.equal(large.width,4*small.width);
  assert.equal(large.height,4*small.height);
  assert(small.left < 200 && small.bottom > 300 && large.left < 200 && large.bottom > 300);
  assert.equal(depthAt({depthPath:[[0,90],[25,40],[50,80]]},12.5),65);
});

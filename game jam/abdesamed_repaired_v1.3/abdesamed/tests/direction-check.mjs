import assert from 'node:assert/strict';
import { directionFromVector } from '../runtime/direction-controller.js';
import { directionFromVector as productionDirection } from '../runtime/production-character.js';
const vectors = [
  [0,-1,'up'],[1,-1,'up-right'],[1,0,'right'],[1,1,'down-right'],
  [0,1,'down'],[-1,1,'down-left'],[-1,0,'left'],[-1,-1,'up-left']
];
for (const [x,y,expected] of vectors) {
  assert.equal(directionFromVector(x,y), expected, `regular controller ${x},${y}`);
  assert.equal(productionDirection(x,y), expected, `production controller ${x},${y}`);
}
assert.equal(directionFromVector(0,0,'left'),'left');
console.log('PASS: all 8 directions map to their matching authored facing.');

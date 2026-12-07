import test from 'node:test';
import assert from 'node:assert/strict';
import {map,explore,rotate,puzzleHint,nav} from '../src/games/engines.js';

test('exploration blocks walls and preserves state on an invalid move',()=>{
 const s={x:2,y:0,pearls:new Set(),moves:0};
 assert.equal(explore(s,1,0),s);
 assert.equal(map.length,6);
});
test('puzzle hint reaches the solved network without skipping tile rotations',()=>{
 let s={tiles:[0,1,2,3,0,1,2,3,0],turns:0};
 for(let i=0;i<20;i++){const hint=puzzleHint(s);if(hint<0)break;assert.notEqual(s.tiles[hint],hint%3);s=rotate(s,hint);}
 assert.equal(s.won,true);
 assert.equal(s.turns,9);
});
test('navigation clamps lanes and advances a checkpoint',()=>{
 const next=nav({lane:1,step:0,energy:0},-1);
 assert.equal(next.step,1);assert.equal(next.lane,0);
 assert.equal(nav({lane:0,step:0,energy:0},-1).lane,0);
 assert.equal(nav({lane:2,step:0,energy:0},1).lane,2);
});

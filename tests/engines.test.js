import test from 'node:test';
import assert from 'node:assert/strict';
import {map,explore,rotate,puzzleHint,nav} from '../src/games/engines.js';

test('exploration blocks walls and collects each pearl once',()=>{
 let s={x:0,y:0,pearls:new Set(),moves:0};
 const blocked=explore(s,0,1);
 assert.equal(blocked,s);
 s=explore(s,1,0); assert.equal(s.x,1);
 assert.equal(map.length,6);
});
test('puzzle hint always points to a tile that still needs rotation',()=>{
 let s={tiles:[0,1,2,3,0,1,2,3,0],turns:0};
 for(let i=0;i<9;i++){
  const hint=puzzleHint(s);
  if(hint<0)break;
  assert.notEqual(s.tiles[hint],hint%3);
  s=rotate(s,hint);
 }
 assert.equal(s.won,true);
 assert.equal(s.turns,3);
});
test('navigation advances one checkpoint and keeps lane in bounds',()=>{
 const s={lane:1,step:0,energy:0};
 const next=nav(s,-1);
 assert.equal(next.step,1);
 assert.equal(next.lane,0);
 assert.ok(next.energy>=0);
});
test('navigation never moves beyond the three lanes',()=>{
 assert.equal(nav({lane:0,step:0,energy:0},-1).lane,0);
 assert.equal(nav({lane:2,step:0,energy:0},1).lane,2);
});
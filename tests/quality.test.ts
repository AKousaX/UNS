import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,move,escapeCoop,escapeSharedAnswer,winningLine,top} from '../src/game.ts';
import {newEscape,puzzle,stages,type Difficulty} from '../src/escape.ts';
import {toolLocation} from '../src/inventory.ts';
test('complete cooperative adventures across all difficulties and 100 seeds',()=>{
 for(const difficulty of ['easy','medium','hard'] as Difficulty[])for(let seed=0;seed<100;seed++){
  let g={...fresh('escape'),escape:newEscape(difficulty,seed)};
  for(let stage=0;stage<stages[difficulty];stage++){
   const p=puzzle(g.escape!);assert.equal(escapeSharedAnswer(g,p.answer),null);
   for(const role of [0,1]){g=escapeCoop(g,role,{kind:'find',index:toolLocation(p.locations[role])})! as typeof g;g=escapeCoop(g,role,{kind:'send'})! as typeof g;}
   for(const role of [0,1])g=escapeCoop(g,role,{kind:'open',index:p.locations[role]})! as typeof g;
   g=escapeSharedAnswer(JSON.parse(JSON.stringify(g)),p.answer)! as typeof g;
   assert.equal(g.escape!.stage,stage+1);
  }
  assert.equal(g.escape!.complete,true);assert.deepEqual(g.scores,[1,1]);assert.equal(escapeSharedAnswer(g,'1'),null);
 }
});
test('invalid board moves preserve original state',()=>{
 for(const mode of ['classic','infinite','gobblet','connect4'] as const){const g=fresh(mode);const before=JSON.stringify(g);for(const i of [-1,NaN,0.5,42])assert.equal(move(g,i),null);assert.equal(JSON.stringify(g),before);assert.equal(top(g,-1),undefined);}
});
test('non-board games have no winning line',()=>{for(const mode of ['words','escape'] as const)assert.deepEqual(winningLine(fresh(mode),0),[]);});

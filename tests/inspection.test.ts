import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectionStatus} from '../src/inspection.ts';
test('inspection reflects confirmed cooperative state',()=>{
 for(let l=0;l<3;l++){
 const g=(l+1)%3;
 assert.equal(inspectionStatus(g,l,false,false,false,false),'empty');
 assert.equal(inspectionStatus(g,l,true,false,false,false),'gift');
 assert.equal(inspectionStatus(g,l,true,true,false,false),'sent');
 assert.equal(inspectionStatus(l,l,false,false,false,false),'locked');
 assert.equal(inspectionStatus(l,l,false,false,true,false),'ready');
 assert.equal(inspectionStatus(l,l,false,false,true,true),'opened');
 assert.equal(inspectionStatus((l+2)%3,l,true,true,true,true),'empty');
 }
});

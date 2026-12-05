import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHeartbeatGate} from '../src/heartbeatGate.ts';
test('heartbeat ignores hidden or offline events and throttles rapid visibility changes',async()=>{
 let time=0,calls=0;const gate=createHeartbeatGate();const write=async()=>{calls++;};const now=()=>time;
 assert.equal(await gate(false,write,now),false);assert.equal(await gate(true,write,now),true);
 time=5000;assert.equal(await gate(true,write,now),false);time=60000;assert.equal(await gate(true,write,now),true);assert.equal(calls,2);
});
test('heartbeat never overlaps pending writes',async()=>{
 const gate=createHeartbeatGate();let finish!:()=>void;const first=gate(true,()=>new Promise<void>(r=>{finish=r;}));
 assert.equal(await gate(true,async()=>{throw Error('unexpected');}),false);finish();assert.equal(await first,true);
});
test('heartbeat retries after failure',async()=>{
 const gate=createHeartbeatGate();assert.equal(await gate(true,async()=>{throw Error('offline');}),false);assert.equal(await gate(true,async()=>{}),true);
});

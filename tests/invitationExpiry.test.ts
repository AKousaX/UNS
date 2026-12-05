import {test} from 'node:test';
import assert from 'node:assert/strict';
import {invitationDelay} from '../src/invitationExpiry.ts';
import {INVITE_MS,type Invitation} from '../src/invitations.ts';
const invite:Invitation={roomId:'room',sender:'a',mode:'classic',status:'pending',created:1000};
test('invitation timer is absent for idle or terminal invitations',()=>{
 assert.equal(invitationDelay(null,1000),null);
 for(const status of ['declined','cancelled'] as const)assert.equal(invitationDelay({...invite,status},1000),null);
});
test('pending and accepted invitations schedule their exact expiry',()=>{
 for(const status of ['pending','accepted'] as const){
 assert.equal(invitationDelay({...invite,status},1001),INVITE_MS-1);
 assert.equal(invitationDelay({...invite,status},1000+INVITE_MS-1),1);
 assert.equal(invitationDelay({...invite,status},1000+INVITE_MS),null);
 }
});
test('invitation timer handles invalid and future timestamps safely',()=>{
 assert.equal(invitationDelay({...invite,created:NaN},1000),null);
 assert.equal(invitationDelay(invite,0),INVITE_MS);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
test('generated worker retains open-client shells and only evicts its own old scope when idle',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'uns-pwa-'));
 try{
 mkdirSync(join(dir,'dist'));writeFileSync(join(dir,'dist/index.html'),'test');
 execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/build-pwa.mjs',import.meta.url))],{cwd:dir});
 const source=readFileSync(join(dir,'dist/sw.js'),'utf8');
 const handlers=new Map<string,(event:any)=>void>();const deleted:string[]=[];let windows=[{url:'https://example.test/UNS/'}];
 const old='uns-shell:/UNS/:old';const foreign='uns-shell:/other/:old';const legacy='uns-shell-1234567890123456';
 runInNewContext(source,{URL,self:{location:{href:'https://example.test/UNS/sw.js'},addEventListener:(name:string,fn:any)=>handlers.set(name,fn),clients:{matchAll:async()=>windows,claim:async()=>{}}},caches:{keys:async()=>[old,foreign,legacy],delete:async(key:string)=>{deleted.push(key);}}});
 async function activate(){let work:Promise<void>|undefined;handlers.get('activate')!({waitUntil:(p:Promise<void>)=>{work=p;}});await work;}
 await activate();assert.deepEqual(deleted,[]);windows=[];await activate();assert.deepEqual(deleted,[old]);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('license documents remain published but are excluded from PWA precache',()=>{
 const dir=mkdtempSync(join(tmpdir(),'uns-pwa-notices-'));
 try {
  mkdirSync(join(dir,'dist/licenses'),{recursive:true});
  writeFileSync(join(dir,'dist/index.html'),'app');
  writeFileSync(join(dir,'dist/licenses/INDEX.txt'),'notice');
  writeFileSync(join(dir,'dist/THIRD-PARTY-NOTICES.md'),'notice');
  execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/build-pwa.mjs',import.meta.url))],{cwd:dir});
  const source=readFileSync(join(dir,'dist/sw.js'),'utf8');
  assert.match(source,/const ASSETS=\["\.\/index\.html"\]/);
  assert.equal(readFileSync(join(dir,'dist/licenses/INDEX.txt'),'utf8'),'notice');
  assert.equal(readFileSync(join(dir,'dist/THIRD-PARTY-NOTICES.md'),'utf8'),'notice');
 } finally {rmSync(dir,{recursive:true,force:true});}
});

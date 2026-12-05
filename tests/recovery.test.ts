import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
function noticeFixture(root:string,modern:string){
 const oldLock=join(root,'old.json'),newLock=join(root,'new.json');
 const lock=JSON.stringify({packages:{'':{},'node_modules/example':{version:'1.0.0',integrity:'sha512-example'}}});
 writeFileSync(oldLock,lock);writeFileSync(newLock,lock);
 mkdirSync(join(modern,'licenses'));
 for(const name of ['INDEX.txt','node_modules__tslib__CopyrightNotice.txt'])writeFileSync(join(modern,'licenses',name),'notice');
 writeFileSync(join(modern,'licenses','Firebase-UPSTREAM-LICENSE.txt'),readFileSync(new URL('../licenses/Firebase-UPSTREAM-LICENSE.txt',import.meta.url)));
 writeFileSync(join(modern,'THIRD-PARTY-NOTICES.md'),'notice');
 return [oldLock,newLock];
}
const worker=new URL('../recovery/sw.js',import.meta.url);
test('recovery claims clients, skips waiting, deletes only scoped shells and never intercepts fetch',async()=>{
 const handlers=new Map<string,any>(), deleted:string[]=[];let skipped=0,claimed=0;
 runInNewContext(readFileSync(worker,'utf8'),{URL,self:{location:{href:'https://example.test/UNS/sw.js'},addEventListener:(n:string,f:any)=>handlers.set(n,f),skipWaiting:async()=>{skipped++},clients:{claim:async()=>{claimed++}}},caches:{keys:async()=>['uns-shell:/UNS/:a','uns-shell:/other/:a','uns-shell-1234567890123456','unrelated'],delete:async(k:string)=>deleted.push(k)}});
 for(const name of ['install','activate']){let p;handlers.get(name)({waitUntil:(v:any)=>{p=v}});await p;}
 assert.equal(skipped,1);assert.equal(claimed,1);assert.deepEqual(deleted,['uns-shell:/UNS/:a']);assert.equal(handlers.has('fetch'),false);
});
test('rollback packaging preserves baseline and refuses overwrite',()=>{
 const root=mkdtempSync(join(tmpdir(),'uns-recovery-'));try{const src=join(root,'baseline'),dst=join(root,'output');mkdirSync(src);writeFileSync(join(src,'index.html'),'baseline');mkdirSync(join(src,'assets'));writeFileSync(join(src,'assets','app.js'),'baseline asset');const modern=join(root,'modern');mkdirSync(modern);mkdirSync(join(modern,'assets'));writeFileSync(join(modern,'index.html'),'modern');writeFileSync(join(modern,'sw.js'),'modern worker');writeFileSync(join(modern,'assets','late.js'),'modern chunk');const args=[fileURLToPath(new URL('../scripts/prepare-rollback.mjs',import.meta.url)),src,dst,modern,...noticeFixture(root,modern)];execFileSync(process.execPath,args);assert.equal(readFileSync(join(dst,'assets','late.js'),'utf8'),'modern chunk');assert.match(readFileSync(dst+'.sha256','utf8'),/assets\/late\.js/);assert.equal(readFileSync(join(dst,'index.html'),'utf8'),'baseline');assert.equal(readFileSync(join(dst,'sw.js'),'utf8'),readFileSync(worker,'utf8'));assert.match(readFileSync(dst+'.sha256','utf8'),/sw\.js/);assert.match(readFileSync(dst+'.sha256','utf8'),/licenses\/Firebase-UPSTREAM-LICENSE.txt/);assert.equal(readFileSync(join(dst,'assets','app.js'),'utf8'),'baseline asset');assert.throws(()=>execFileSync(process.execPath,args,{stdio:'pipe'}));assert.equal(readFileSync(join(dst,'index.html'),'utf8'),'baseline');}finally{rmSync(root,{recursive:true,force:true});}
});

test('rollback rejects conflicting versioned assets before creating output',()=>{
 const root=mkdtempSync(join(tmpdir(),'uns-collision-'));try{const src=join(root,'base'),modern=join(root,'modern'),dst=join(root,'out');for(const dir of [src,modern]){mkdirSync(dir);mkdirSync(join(dir,'assets'));writeFileSync(join(dir,'index.html'),'shell');}writeFileSync(join(modern,'sw.js'),'worker');writeFileSync(join(src,'assets','same.js'),'old');writeFileSync(join(modern,'assets','same.js'),'new');assert.throws(()=>execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/prepare-rollback.mjs',import.meta.url)),src,dst,modern,...noticeFixture(root,modern)],{stdio:'pipe'}));assert.throws(()=>readFileSync(join(dst,'index.html')));}finally{rmSync(root,{recursive:true,force:true});}
});

test('rollback rejects missing notices and mismatched baseline dependencies',()=>{
 const root=mkdtempSync(join(tmpdir(),'uns-notices-'));try{
 const src=join(root,'base'),modern=join(root,'modern'),dst=join(root,'out');
 for(const dir of [src,modern]){mkdirSync(dir);writeFileSync(join(dir,'index.html'),'shell');}
 writeFileSync(join(modern,'sw.js'),'worker');
 const locks=noticeFixture(root,modern),args=[fileURLToPath(new URL('../scripts/prepare-rollback.mjs',import.meta.url)),src,dst,modern,...locks];
 const original=readFileSync(locks[0]);writeFileSync(locks[0],JSON.stringify({packages:{'node_modules/example':{version:'2.0.0',integrity:'different'}}}));
 assert.throws(()=>execFileSync(process.execPath,args,{stdio:'pipe'}),/Baseline dependency mismatch/);
 writeFileSync(locks[0],original);rmSync(join(modern,'licenses','INDEX.txt'));
 assert.throws(()=>execFileSync(process.execPath,args,{stdio:'pipe'}),/Missing recovery notice/);
 assert.throws(()=>readFileSync(join(dst,'index.html')));
 }finally{rmSync(root,{recursive:true,force:true});}
});

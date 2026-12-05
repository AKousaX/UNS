import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]))).flat();}
const files=(await walk('dist')).filter(f=>{
 const path=f.replaceAll('\\','/').slice(5);
 return !path.endsWith('sw.js')&&!path.endsWith('.map')&&!path.startsWith('licenses/')&&path!=='THIRD-PARTY-NOTICES.md';
}).sort();
const hash=createHash('sha256');for(const f of files){hash.update(f);hash.update(await readFile(f));}
hash.update(await readFile(new URL(import.meta.url)));
const version=hash.digest('hex').slice(0,16);
const paths=files.map(f=> './'+f.slice(5).replaceAll('\\','/'));
const source=`const ROOT=new URL('./',self.location.href);
const PREFIX='uns-shell:'+ROOT.pathname+':';
const CACHE=PREFIX+'${version}';
const ASSETS=${JSON.stringify(paths)}.map(p=>new URL(p,ROOT).href);
const ALLOWED=new Set(ASSETS);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'}))))));
// Retain older shells: open clients may still request their hashed chunks.
// Evict only when no window (including uncontrolled windows) is in this scope.
// A forced update with open windows retains all old shells.
async function activate(){
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 if(!windows.some(client=>client.url.startsWith(ROOT.href))){
  for(const key of await caches.keys()){
   if(key!==CACHE&&key.startsWith(PREFIX))await caches.delete(key);
  }
 }
 await self.clients.claim();
}
self.addEventListener('activate',event=>event.waitUntil(activate()));
self.addEventListener('message',event=>{if(event.data==='UNS_ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());});
async function asset(request){
 const current=await caches.open(CACHE);
 const hit=await current.match(request);if(hit)return hit;
 // Only look up exact hashed asset URLs within this app's scope.
 for(const key of await caches.keys()){
  if(key===CACHE||(!key.startsWith(PREFIX)&&!/^uns-shell-[a-f0-9]{16}$/.test(key)))continue;
  const old=await (await caches.open(key)).match(request);if(old)return old;
 }
 return fetch(request);
}
self.addEventListener('fetch',event=>{
 const r=event.request;const u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
 if(r.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===new URL('index.html',ROOT).pathname)){
  event.respondWith(caches.open(CACHE).then(c=>c.match(new URL('index.html',ROOT).href)).then(v=>v||fetch(r)));return;
 }
 if(ALLOWED.has(u.href)|| (u.pathname.startsWith(new URL('assets/',ROOT).pathname)&&/-[A-Za-z0-9_-]{8,}\\.(?:js|css|woff2?|png|svg|webp)$/.test(u.pathname)))event.respondWith(asset(r));
});`;
await writeFile('dist/sw.js',source);console.log('PWA shell:',version,paths.length,'assets');

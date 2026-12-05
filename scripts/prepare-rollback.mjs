import {mkdir, readFile, readdir, writeFile, lstat} from 'node:fs/promises';
import {resolve, join, relative, isAbsolute, sep, dirname} from 'node:path';
import {createHash} from 'node:crypto';
const [input, output, modern, baselineLock, modernLock] = process.argv.slice(2);
if (!input || !output || !modern || !baselineLock || !modernLock) throw Error('Usage: node scripts/prepare-rollback.mjs <baseline-dist> <new-output-directory> <modern-dist> <baseline-lock> <modern-lock>');
const src=resolve(input), dst=resolve(output), current=resolve(modern);
const inside=(a,b)=>{const r=relative(a,b);return !r||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep));};
for(const [a,b] of [[src,dst],[current,dst],[src,current]]) if(inside(a,b)||inside(b,a)) throw Error('Use separate directories');
async function walk(root,dir=root){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await walk(root,p));else if(e.isFile())out.push(relative(root,p).split(sep).join('/'));else throw Error('Unexpected nonregular file: '+p);}return out;}
for(const root of [src,current]) if(!(await lstat(root)).isDirectory()) throw Error('Expected directory');
const base=await walk(src), newer=await walk(current);
if(!base.includes('index.html')||base.includes('sw.js')||!newer.includes('index.html')||!newer.includes('sw.js')) throw Error('Invalid baseline or modern build');
// Reuse modern notices only when every baseline runtime package is identical.
const oldPackages=JSON.parse(await readFile(baselineLock,'utf8')).packages;
const newPackages=JSON.parse(await readFile(modernLock,'utf8')).packages;
for(const [name,entry] of Object.entries(oldPackages)){
 if(!name || entry.dev) continue;
 const other=newPackages[name];
 if(!other || other.dev || !entry.integrity || entry.integrity!==other.integrity || entry.version!==other.version) throw Error('Baseline dependency mismatch: '+name);
}
const required=['THIRD-PARTY-NOTICES.md','licenses/INDEX.txt','licenses/Firebase-UPSTREAM-LICENSE.txt','licenses/node_modules__tslib__CopyrightNotice.txt'];
for(const name of required) if(!newer.includes(name)) throw Error('Missing recovery notice: '+name);
const pinned=await readFile(join(current,required[2]));
if(createHash('sha256').update(pinned).digest('hex')!=='065e45b5674f9bf76670496e5472611b3fbd87fbeaf99336725430a9909cb687') throw Error('Firebase notice hash mismatch');
const files=new Map();
const add=async(name,data)=>{const key=name.toLowerCase();const prior=files.get(key);if(prior){if(prior.name!==name||!prior.data.equals(data))throw Error('Asset collision: '+name);return;}files.set(key,{name,data});};
for(const name of base) await add(name,await readFile(join(src,name)));
// Keep modern runtime resources, not its entry point, manifest or worker.
for(const name of newer.filter(n=>n.startsWith('assets/')||n.startsWith('escape/')||n.startsWith('icons/')||n.startsWith('licenses/')||n==='THIRD-PARTY-NOTICES.md')) await add(name,await readFile(join(current,name)));
await add('sw.js',await readFile(new URL('../recovery/sw.js',import.meta.url)));
await mkdir(dst);
for(const {name,data} of files.values()){const path=join(dst,name);await mkdir(dirname(path),{recursive:true});await writeFile(path,data,{flag:'wx'});}
const lines=[...files.values()].sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0).map(({name,data})=>createHash('sha256').update(data).digest('hex')+'  '+name);
await writeFile(dst+'.sha256',lines.join('\n')+'\n',{flag:'wx'});
console.log('Recovery artifact prepared:',lines.length,'files (notices included; independent audit required)');

import type {Difficulty,CoopAction} from './escape';
import {initializeApp} from 'firebase/app';
import {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged,type User} from 'firebase/auth';
import {getFirestore,doc,onSnapshot,runTransaction,serverTimestamp} from 'firebase/firestore';
import {fresh,move,guess,escapeSharedAnswer,escapeCoop,type Game,type Mode,type Player} from './game';
import {validRoomId} from './roomSession';
import {configured} from './onlineConfig';
const env=import.meta.env;
const app=configured?initializeApp({apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,appId:env.VITE_FIREBASE_APP_ID}):null;
export const auth=app?getAuth(app):null;
const db=app?getFirestore(app):null;
export const observeAuth=(cb:(user:User|null)=>void)=>auth?onAuthStateChanged(auth,cb):undefined;
export const login=(email:string,password:string)=>signInWithEmailAndPassword(auth!,email,password);
export const logout=()=>signOut(auth!);
export type Room={players:string[];game:Game;revision:number};
const ref=(id:string)=>{if(!validRoomId(id))throw Error('رمز الغرفة غير صالح');return doc(db!,'rooms',id);};
// Firestore does not support nested arrays; encode game as JSON.
function decode(d:any):Room{return {players:d.players,game:JSON.parse(d.state),revision:d.revision};}
export async function createRoom(mode:Mode,difficulty:Difficulty='medium'){const id=crypto.randomUUID();await runTransaction(db!,async tx=>{tx.set(ref(id),{players:[auth!.currentUser!.uid],state:JSON.stringify(fresh(mode,[0,0],1,difficulty)),revision:0,updated:serverTimestamp()});});return id;}
export async function joinRoom(id:string){await runTransaction(db!,async tx=>{const snap=await tx.get(ref(id));if(!snap.exists())throw Error('الغرفة غير موجودة');const r=decode(snap.data());const uid=auth!.currentUser!.uid;if(r.players.includes(uid))return;if(r.players.length>=2)throw Error('الغرفة ممتلئة');tx.update(ref(id),{players:[...r.players,uid],updated:serverTimestamp()});});}
export function watch(id:string,cb:(r:Room)=>void,err:(e:Error)=>void,status:(confirmed:boolean)=>void){return onSnapshot(ref(id),{includeMetadataChanges:true},s=>{status(!s.metadata.fromCache&&!s.metadata.hasPendingWrites);if(s.exists()){try{cb(decode(s.data()));}catch{err(Error('بيانات الغرفة غير صالحة'));}}else if(!s.metadata.fromCache)err(Error('الغرفة غير موجودة'));},e=>{status(false);err(e);});}
export async function play(id:string,revision:number,to:number,size:number,from:number|null){await runTransaction(db!,async tx=>{const s=await tx.get(ref(id));const r=decode(s.data());const p=r.players.indexOf(auth!.currentUser!.uid);if(r.players.length!==2||p!==r.game.turn||r.revision!==revision)throw Error('انتظر تحديث المباراة');const next=move(r.game,to,size,from);if(!next)throw Error('حركة غير مسموحة');tx.update(ref(id),{state:JSON.stringify(next),revision:r.revision+1,updated:serverTimestamp()});});}
export async function restart(id:string,revision:number){await runTransaction(db!,async tx=>{const s=await tx.get(ref(id));const r=decode(s.data());if(!r.players.includes(auth!.currentUser!.uid)||r.revision!==revision||r.game.winner===null&&!r.game.escape?.complete)throw Error('لا يمكن بدء الجولة');tx.update(ref(id),{state:JSON.stringify(fresh(r.game.mode,r.game.scores,r.game.round+1,r.game.escape?.difficulty)),revision:r.revision+1,updated:serverTimestamp()});});}

export async function playLetter(id:string,revision:number,letter:string){await runTransaction(db!,async tx=>{const s=await tx.get(ref(id));const r=decode(s.data());if(r.players.length!==2||r.players.indexOf(auth!.currentUser!.uid)!==r.game.turn||r.revision!==revision)throw Error('انتظر دورك');const next=guess(r.game,letter);if(!next)throw Error('حرف غير مسموح');tx.update(ref(id),{state:JSON.stringify(next),revision:r.revision+1,updated:serverTimestamp()});});}

export async function playEscape(id:string,revision:number,answer:string|null){await runTransaction(db!,async tx=>{const snap=await tx.get(ref(id));const r=decode(snap.data());if(r.players.length!==2||!r.players.includes(auth!.currentUser!.uid)||r.revision!==revision)throw Error("انتظر تحديث الغرفة");const next=escapeSharedAnswer(r.game,answer);if(!next)throw Error("إجراء غير مسموح");tx.update(ref(id),{state:JSON.stringify(next),revision:r.revision+1,updated:serverTimestamp()});});}

export async function playCoop(id:string,revision:number,action:CoopAction){await runTransaction(db!,async tx=>{const snap=await tx.get(ref(id));const r=decode(snap.data());const role=r.players.indexOf(auth!.currentUser!.uid);if(r.players.length!==2||role<0||r.revision!==revision)throw Error('انتظر تحديث الغرفة');const next=escapeCoop(r.game,role,action);if(!next)throw Error('إجراء غير مسموح');tx.update(ref(id),{state:JSON.stringify(next),revision:r.revision+1,updated:serverTimestamp()});});}

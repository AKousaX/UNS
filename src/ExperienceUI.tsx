import {useEffect,useRef,useState} from 'react';
import {defaults,parsePreferences,feedback,type Preferences} from './experience';
import type {Game} from './game';
const key='schatzi-experience-v1';
export function useExperience(game:Game|undefined){
 const [prefs,setPrefs]=useState<Preferences>(()=>{try{return parsePreferences(localStorage.getItem(key));}catch{return defaults;}});
 const audio=useRef<AudioContext|null>(null);
 const previous=useRef<{round:number;mode:string;ply:number;winner:unknown;stage:number}|null>(null);
 function play(kind:'win'|'step'|'move'){
  const ctx=audio.current;if(!ctx||ctx.state!=='running')return;
  try{const notes=kind==='win'?[523,659,784]:kind==='step'?[440,660]:[440];notes.forEach((hz,i)=>{const t=ctx.currentTime+i*.11,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(ctx.destination);o.onended=()=>{o.disconnect();g.disconnect();o.onended=null;};o.start(t);o.stop(t+.16);});}catch{/* optional audio */}
 }
 function update(next:Preferences){setPrefs(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{/* storage unavailable */}if(next.sound){try{const ctx=audio.current??(audio.current=new AudioContext());void ctx.resume().then(()=>play('step')).catch(()=>{});}catch{/* audio unavailable */}}else if(audio.current){void audio.current.suspend().catch(()=>{});}}
 useEffect(()=>{if(!prefs.sound)return;const unlock=()=>{try{const ctx=audio.current??(audio.current=new AudioContext());void ctx.resume().catch(()=>{});}catch{/* optional */}};window.addEventListener('pointerdown',unlock);window.addEventListener('keydown',unlock);return()=>{window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock);};},[prefs.sound]);
 useEffect(()=>()=>{const ctx=audio.current;audio.current=null;void ctx?.close().catch(()=>{});},[]);
 useEffect(()=>{if(!game){previous.current=null;return;}const next={round:game.round,mode:game.mode,ply:game.ply,winner:game.winner,stage:game.escape?.stage??0};const old=previous.current;previous.current=next;if(!prefs.sound||!old||old.round!==next.round||old.mode!==next.mode)return;const event=feedback(old,next);if(event)play(event);},[game,prefs.sound]);
 return {prefs,update};
}
export function ExperienceSettings({prefs,update}:{prefs:Preferences;update:(p:Preferences)=>void}){return <details className="experience-settings"><summary>إعدادات الصوت والحركة</summary><label><input type="checkbox" checked={prefs.sound} onChange={e=>update({...prefs,sound:e.target.checked})}/> المؤثرات الصوتية</label><label><input type="checkbox" checked={prefs.motion} onChange={e=>update({...prefs,motion:e.target.checked})}/> الحركات والاحتفالات</label></details>}
export function Celebration(){return <div className="celebration" role="status"><span aria-hidden="true">♡ ✦ ♡ ✦ ♡</span><strong>لحظة جميلة تستحق الاحتفال!</strong></div>}

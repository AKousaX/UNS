import {ConnectionBanner} from './ConnectionBanner';
import {connectionError} from './connection';
import {useEffect,useState} from 'react';
import {invitationDelay} from './invitationExpiry';
import {INVITE_MS,invitationAction,type Invitation} from './invitations';
import type {Mode} from './game';
import type {Difficulty} from './escape';
export function InvitationPanel({net,uid,mode,difficulty,connected,onJoin}:{net:typeof import('./online');uid:string;mode:Mode;difficulty:Difficulty;connected:boolean;onJoin:(id:string)=>void}){
 const [invite,setInvite]=useState<Invitation|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[now,setNow]=useState(Date.now),[ready,setReady]=useState(false);
 useEffect(()=>{setReady(false);if(!connected)return;let active=true;const stop=net.watchInvitation(i=>{if(active){setNow(Date.now());setInvite(i);setError('');}},()=>{if(active){setReady(false);setError('الدعوات غير متاحة — تحقق من الاتصال وصلاحيات Firebase');}},v=>{if(active)setReady(v);});return()=>{active=false;stop();};},[net,uid,connected]);
 useEffect(()=>{
  if(!connected)return;
  let timer:ReturnType<typeof setTimeout>|undefined;
  const refresh=()=>{clearTimeout(timer);const time=Date.now();setNow(time);const delay=invitationDelay(invite,time);if(delay!==null)timer=setTimeout(refresh,delay);};
  refresh();document.addEventListener('visibilitychange',refresh);
  return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',refresh);};
 },[invite,connected]);
 async function act(fn:()=>Promise<unknown>){setBusy(true);setError('');try{await fn();}catch(e){setError(connectionError(e));}finally{setBusy(false);}}
 const action=invite?invitationAction(invite,uid,now):'none';
 return <section className="panel invitation-panel"><h2>دعوة للعب معاً</h2><ConnectionBanner connected={connected} confirmed={ready}/>{error&&<p role="alert">{error}</p>}{invite?.status==='accepted'&&now-invite.created<INVITE_MS&&<button className="primary" disabled={!connected||!ready||busy} onClick={()=>onJoin(invite.roomId)}>الدخول إلى المباراة المقبولة</button>}{action==='respond'&&invite?<><p role="status">شريكك يدعوك للعب: {invite.mode}</p><button className="primary" disabled={busy||!connected||!ready} onClick={()=>void act(async()=>{await net.respondInvitation(invite,'accepted');onJoin(invite.roomId);})}>قبول الدعوة</button><button disabled={busy||!connected||!ready} onClick={()=>void act(()=>net.respondInvitation(invite,'declined'))}>رفض</button></>:action==='cancel'&&invite?<><p role="status">بانتظار قبول الشريك…</p><button disabled={busy||!connected||!ready} onClick={()=>void act(()=>net.respondInvitation(invite,'cancelled'))}>إلغاء الدعوة</button></>:<button className="primary" disabled={!ready||busy||!connected} onClick={()=>void act(()=>net.sendInvitation(mode,difficulty))}>إرسال دعوة مباشرة ♡</button>}{invite?.sender===uid&&invite.status==='declined'&&<p>لم يقبل الشريك الدعوة.</p>}</section>;
}

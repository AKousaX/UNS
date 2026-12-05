import {useEffect,useState} from 'react';
import {HEARTBEAT_MS,presenceStatus} from './presence';
import {createHeartbeatGate} from './heartbeatGate';
import {AppIcon} from './AppIcon';
export function SharedHome({uid,net,connected}:{uid:string|undefined;net:typeof import('./online')|null;connected:boolean}){
 const [seen,setSeen]=useState<{uid:string;time:number|null;confirmed:boolean}|null>(null);
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{
  if(!uid||!net||!connected)return;
  let alive=true;
  const stop=net.watchPartner(uid,(time,confirmed)=>{if(alive)setSeen({uid,time,confirmed});});
  const send=createHeartbeatGate(HEARTBEAT_MS);
  const beat=()=>{setNow(Date.now());void send(alive&&document.visibilityState==='visible'&&navigator.onLine,()=>net.heartbeat(uid));};
  beat();const timer=window.setInterval(beat,5000);
  document.addEventListener('visibilitychange',beat);
  return ()=>{alive=false;stop();clearInterval(timer);document.removeEventListener('visibilitychange',beat);setSeen(null);};
 },[uid,net,connected]);
 const status=presenceStatus(seen?.time??null,now,!!uid&&connected&&seen?.uid===uid&&seen.confirmed===true);
 return <section className="partner-card" aria-label="حالة الشريك"><div className="partner-avatar"><AppIcon name="heart"/></div><div className="partner-copy"><strong>شريك حياتك</strong><span role="status"><i className={'presence-dot '+status}/>{!uid?'سجّل الدخول للعب معاً':!connected?'اتصالك بالإنترنت منقطع':status==='active'?'نشط مؤخراً':status==='inactive'?'لا يوجد نشاط حديث':'حالة الاتصال غير متاحة'}</span></div><AppIcon name="heart"/></section>;
}

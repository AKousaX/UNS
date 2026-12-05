import {useEffect,useState} from 'react';
type InstallEvent=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
let promptEvent:InstallEvent|null=null;
let registration:ServiceWorkerRegistration|undefined;
let installed=false;
const changed=()=>window.dispatchEvent(new Event('uns-pwa-change'));
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event as InstallEvent;changed();});
window.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;changed();});
const display=matchMedia('(display-mode: standalone)');
const standalone=()=>display.matches||!!(navigator as Navigator & {standalone?:boolean}).standalone;
if(import.meta.env.PROD&&'serviceWorker' in navigator){
 const register=async()=>{try{registration=await navigator.serviceWorker.register(new URL('sw.js',document.baseURI));const watch=()=>registration?.installing?.addEventListener('statechange',changed);registration.addEventListener('updatefound',watch);watch();changed();}catch{changed();}};
 if(document.readyState==='complete')void register();else window.addEventListener('load',()=>void register(),{once:true});
}
export function PwaSettings(){
 const [,refresh]=useState(0);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 useEffect(()=>{const update=()=>refresh(n=>n+1);const events=['uns-pwa-change','online','offline'];events.forEach(e=>window.addEventListener(e,update));display.addEventListener('change',update);return()=>{events.forEach(e=>window.removeEventListener(e,update));display.removeEventListener('change',update);};},[]);
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 async function install(){const event=promptEvent;if(!event)return;setBusy(true);try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted'){installed=true;setMessage('تم قبول التثبيت.');}else setMessage('يمكنك التثبيت لاحقاً من قائمة المتصفح.');}catch{setMessage('تعذر فتح نافذة التثبيت.');}finally{promptEvent=null;setBusy(false);changed();}}
 async function check(){if(!registration)return;setBusy(true);try{await registration.update();setMessage(registration.waiting?'يتوفر تحديث جديد.':'تم طلب التحقق من التحديثات.');}catch{setMessage('تعذر التحقق من التحديثات. حاول لاحقاً.');}finally{setBusy(false);changed();}}
 function activate(){const worker=registration?.waiting;if(!worker)return;if(!window.confirm('هل انتهيتما من اللعب؟ قد تؤدي إعادة التحميل إلى فقدان الجولة المحلية غير المحفوظة.'))return;setBusy(true);setMessage('جارٍ تطبيق التحديث…');const reload=()=>location.reload();navigator.serviceWorker.addEventListener('controllerchange',reload,{once:true});worker.postMessage('UNS_ACTIVATE_UPDATE');window.setTimeout(()=>{navigator.serviceWorker.removeEventListener('controllerchange',reload);setBusy(false);setMessage('إذا لم يكتمل التحديث، أغلق التطبيق وافتحه مجدداً.');},15000);}
 return <section className="pwa-settings" aria-label="تطبيق أُنس"><h3>تطبيق أُنس</h3><p role="status">{navigator.onLine?'متصل بالإنترنت':'دون اتصال — يمكنك اللعب محلياً'}</p>{standalone()||installed?<p>التطبيق مثبت على جهازك.</p>:promptEvent?<button disabled={busy} onClick={()=>void install()}>تثبيت أُنس</button>:<p>{ios?'على Safari: اضغط مشاركة ثم إضافة إلى الشاشة الرئيسية.':'من قائمة المتصفح اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.'}</p>}{registration?.waiting?<><p>يتوفر إصدار جديد. يمكنك تحديثه عندما تنتهيان من اللعب.</p><button disabled={busy} onClick={activate}>تحديث التطبيق الآن</button></>:registration&&<button disabled={busy||!navigator.onLine} onClick={()=>void check()}>التحقق من التحديثات</button>}{message&&<p role="status">{message}</p>}</section>;
}

import {connectionState} from './connection';
export function ConnectionBanner({connected,confirmed}:{connected:boolean;confirmed:boolean}){
 const state=connectionState(connected,confirmed);
 return <div className={'connection-banner connection-'+state} role="status"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0M9 17a4 4 0 0 1 6 0M12 21h.01"/>{state==='offline'&&<path d="M3 3l18 18"/>}</svg><span>{state==='offline'?'انقطع اتصال الإنترنت':state==='ready'?'الدعوات متزامنة':'جارٍ التحقق من الاتصال بالخدمة…'}</span></div>;
}

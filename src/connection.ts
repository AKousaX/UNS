export function connectionState(connected:boolean,confirmed:boolean){return !connected?'offline':confirmed?'ready':'reconnecting';}
export function connectionError(error:unknown):string{
 const code=typeof error==='object'&&error!==null&&'code' in error?String(error.code):'';
 if(code==='unavailable'||code==='deadline-exceeded'||code==='auth/network-request-failed')return 'تعذر الاتصال بالخدمة. تحقق من الإنترنت وحاول مجدداً.';
 if(code==='permission-denied')return 'لا توجد صلاحية لهذه العملية. تحقق من الحساب وإعدادات Firebase.';
 return error instanceof Error?error.message:'تعذر إكمال العملية. حاول مجدداً.';
}

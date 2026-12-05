import {useState,type FormEvent} from 'react';
import {BrandMark} from './Brand';
export function AuthScreen({email,password,busy,error,onEmail,onPassword,onLogin,onLocal}:{email:string;password:string;busy:boolean;error:string;onEmail:(v:string)=>void;onPassword:(v:string)=>void;onLogin:()=>void;onLocal:()=>void}){
 const [visible,setVisible]=useState(false);
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();onLogin();}
 return <section className="auth-screen"><div className="auth-emblem"><BrandMark/></div><h1>أهلاً بك في أُنس</h1><p>مساحتكما الخاصة، مهما كانت المسافة.</p><form onSubmit={submit}><label>البريد الإلكتروني<input type="email" autoComplete="email" dir="ltr" value={email} onChange={e=>onEmail(e.target.value)} required/></label><label>كلمة المرور<input type={visible?'text':'password'} autoComplete="current-password" dir="ltr" value={password} onChange={e=>onPassword(e.target.value)} required/></label><button type="button" className="auth-text" aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?'إخفاء كلمة المرور':'إظهار كلمة المرور'}</button>{error&&<p role="alert" className="error">تعذر تسجيل الدخول. تحقق من بياناتك واتصالك.</p>}<button className="primary" disabled={busy}>{busy?'جارٍ تسجيل الدخول…':'تسجيل الدخول'}</button></form><button className="auth-text" onClick={onLocal}>المتابعة للعب على جهاز واحد</button></section>;
}

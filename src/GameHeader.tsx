import {useState} from 'react';
import {BottomSheet} from './BottomSheet';
import {themes} from './themes';
import type {Preferences} from './experience';
import type {Theme} from './themes';
import type {Mode} from './game';
import {AppIcon} from './AppIcon';
export function GameHeader({title,subtitle,local,connected,confirmed,joined,onLeave,mode,prefs,update,theme,setTheme}:{title:string;subtitle:string;local:boolean;connected:boolean;confirmed:boolean;joined:boolean;onLeave:()=>void;mode:Mode;prefs:Preferences;update:(p:Preferences)=>void;theme:Theme;setTheme:(t:Theme)=>void}) {
 const [options,setOptions]=useState(false);
 const rules:Record<Mode,string>={classic:"كوّن ثلاثة رموز متتالية.",infinite:"كوّن ثلاثة رموز؛ تختفي أقدم قطعة عند تجاوز ثلاث قطع.",gobblet:"ضع قطعة أو حرّكها؛ يمكن تغطية القطع الأصغر.",connect4:"أسقط أربع قطع متتالية أفقياً أو عمودياً أو قطرياً.",words:"خمّن الحروف قبل نفاد المحاولات الست.",escape:"ابحث عن أداة شريكك وأرسلها، ثم اجمعا الدليلين وافتحا القفل."};
 const status=local?'لعب محلي':!connected?'انقطع الاتصال':!confirmed?'جارٍ المزامنة…':joined?'متصلان':'بانتظار الشريك';
 return <header className="game-header"><div className="game-toolbar"><button onClick={onLeave} aria-label="العودة إلى الرئيسية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m9 5 7 7-7 7"/></svg></button><span role="status" className={'game-status '+(local||connected&&confirmed&&joined?'ready':'waiting')}><i aria-hidden="true"/>{status}</span><button aria-label="خيارات اللعبة" onClick={()=>setOptions(true)}><AppIcon name="more"/></button></div><BottomSheet title="خيارات اللعبة" open={options} onClose={()=>setOptions(false)}><div className="rc-settings"><label><span>المؤثرات الصوتية</span><input type="checkbox" role="switch" checked={prefs.sound} onChange={e=>update({...prefs,sound:e.target.checked})}/></label><label><span>الحركات البصرية</span><input type="checkbox" role="switch" checked={prefs.motion} onChange={e=>update({...prefs,motion:e.target.checked})}/></label><label><span>المظهر</span><select aria-label="المظهر" value={theme} onChange={e=>{const next=themes.find(t=>t.id===e.target.value);if(next)setTheme(next.id);}}>{themes.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label></div><details className="option-rules"><summary>طريقة اللعب</summary><p>{rules[mode]}</p></details><button className="sheet-resume" onClick={()=>setOptions(false)}>متابعة اللعب</button><button className="sheet-leave" onClick={()=>{setOptions(false);onLeave();}}>مغادرة اللعبة</button></BottomSheet><h1 lang={mode==='escape'?'en':'ar'}>{title}</h1><p className="game-subtitle" lang={mode==='escape'?'ar':'en'}>{subtitle}</p></header>;
}
export function RoomWaiting({copied,onCopy}:{copied:boolean;onCopy:()=>void}) {
 return <section className="room-waiting"><p>بانتظار انضمام الشريك…</p><button onClick={onCopy}>{copied?'تم النسخ ♡':'نسخ رابط الدعوة'}</button></section>;
}

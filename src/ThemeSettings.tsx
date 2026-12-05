import {useEffect,useState} from 'react';
import {themes,parseTheme,themeKey,type Theme} from './themes';
export function useTheme(){
 const [theme,setTheme]=useState<Theme>(()=>{try{return parseTheme(localStorage.getItem(themeKey));}catch{return 'rose';}});
 useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem(themeKey,theme);}catch{/* storage optional */}},[theme]);
 return {theme,setTheme};
}
export function ThemeSettings({theme,setTheme}:{theme:Theme;setTheme:(theme:Theme)=>void}){
 return <details className="experience-settings theme-settings"><summary>المظهر والألوان</summary><fieldset><legend>اختر سمتك الخاصة</legend>{themes.map(t=><label className="theme-option" key={t.id}><input type="radio" name="uns-theme" checked={theme===t.id} onChange={()=>setTheme(t.id)}/><span lang="en" dir="ltr">{t.name}</span><span className="theme-swatches" aria-hidden="true">{t.colors.map(c=><i key={c} style={{background:c}}/>)}</span></label>)}</fieldset><small>يُحفظ اختيارك على هذا الجهاز فقط.</small></details>;
}

export const themes = [
 {id:'rose',name:'Rose & Pearl',colors:['#F8F5F2','#FFFFFF','#82465D','#DCC4CC','#748D80','#29262B']},
 {id:'iris',name:'Iris & Silk',colors:['#F5F4F9','#FFFFFF','#75629B','#DAD2EB','#A4B5AE','#292633']},
 {id:'olive',name:'Olive & Champagne',colors:['#F7F5EF','#FFFFFF','#566D5C','#D7DFD1','#BA9A6E','#292D29']},
] as const;
export type Theme = typeof themes[number]['id'];
export const themeKey = 'uns-theme-v1';
export function parseTheme(value: string|null): Theme {
 return themes.find(t=>t.id===value)?.id ?? 'rose';
}

import {roomIndex,puzzleKind} from './generator.ts';
import {toolLocation} from './inventory.ts';
export type Difficulty='easy'|'medium'|'hard';
export type EscapeState={seed:number;difficulty:Difficulty;stage:number;attempts:number;hints:number;complete:boolean;puzzleVersion?:2;adventureVersion?:1;gear?:CoopGear};
export type CoopGear={found:boolean[];sent:boolean[];opened:boolean[]};
export type CoopAction={kind:"find"|"send"|"open";index?:number};
export const emptyGear=():CoopGear=>({found:[false,false],sent:[false,false],opened:[false,false]});
export const stages={easy:3,medium:5,hard:7};
export const rooms=[{name:'المكتبة الغامضة',objects:['📚 رف الكتب','🕯️ المصباح','🗝️ الدرج']},{name:'غرفة الأسرار',objects:['🖼️ اللوحة','🧰 الصندوق','🪞 المرآة']},{name:'الحديقة المسحورة',objects:['🌷 الزهور','⛲ النافورة','🪴 الأصيص']}];
export function newEscape(difficulty:Difficulty='medium',seed=Math.floor(Math.random()*4294967296)):EscapeState{return {seed,difficulty,stage:0,attempts:0,hints:0,complete:false,puzzleVersion:2,adventureVersion:1,gear:emptyGear()};}
export function puzzle(s:EscapeState){
 let x=(s.seed+Math.imul(s.stage+1,2654435761))>>>0;
 const next=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x%9+1;};
 const a=next(),b=next(),c=next(),kind=puzzleKind(s.seed,s.stage,s.puzzleVersion===2?8:5,s.adventureVersion);
 const roomId=roomIndex(s.seed,s.stage,s.adventureVersion);
 const room=rooms[roomId];
 const locations=[next()%3,next()%3];
 const colors=['🔴 أحمر','🟢 أخضر','🔵 أزرق'];
 const order=[0,1,2].sort((i,j)=>((i+s.seed)%3)-((j+s.seed)%3));
 const codes=[a,b,c];
 const variants=[
 {answer:String(a+b+c),clues:[`الرقمان: ${a} و ${b}`,`أضف الرقم ${c} إلى مجموع الرقمين.`],hint:'اجمع الأرقام الثلاثة.'},
 {answer:String(a*b+c),clues:[`الرقمان: ${a} و ${b}`,`اضرب الرقمين ثم أضف ${c}.`],hint:'الضرب قبل الجمع.'},
 {answer:`${c}${a}${b}`,clues:[`رمز الصندوق: ${a} ${b} ${c}`,'الترتيب: الثالث ثم الأول ثم الثاني.'],hint:'انقل آخر رقم إلى البداية.'},
 {answer:order.map(i=>codes[i]).join(''),clues:[colors.map((v,i)=>`${v} = ${codes[i]}`).join(' · '),`ترتيب الألوان: ${order.map(i=>colors[i]).join(' ← ')}`],hint:'استبدل كل لون برقمه حسب الترتيب المذكور.'},
 {answer:`${b}${c}${a}`,clues:[`☀️ = ${a} · 🌙 = ${b} · ⭐ = ${c}`,'تسلسل الرموز بالترتيب: القمر، النجمة، الشمس.'],hint:'استخدم رقم كل رمز بالترتيب.'}
 ];
 const tiles=['◆','●','▲','■'];
 const sequence=[a%4,b%4,c%4];
 const start=a%4, steps=[b%2,c%2];
 const end=(start+steps.reduce((sum,v)=>sum+(v?1:3),0))%4;
 const extra=[
 {answer:sequence.map(i=>i+1).join(''),clues:[`احفظ تسلسل الأشكال: ${sequence.map(i=>tiles[i]).join(' ')}`,'أعد ترتيب الأشكال كما وصفها شريكك.'],hint:'اختر الأشكال بالترتيب، ويمكن تكرار الشكل.'},
 {answer:String(end+1),clues:[`ابدأ من الخانة ${start+1} في الحلقة 1، 2، 3، 4.`,`تحرك ${steps.map(v=>v?'خطوة للأمام':'خطوة للخلف').join(' ثم ')}. الحلقة تلتف عند نهايتها.`],hint:'بعد 4 تأتي 1، وقبل 1 تأتي 4.'},
 {answer:String((a%4)+1),clues:[`العلامة المطلوبة: ${tiles[a%4]}`,'اختر العلامة المطابقة من لوحة القفل.'],hint:'طابق الشكل وليس اللون.'}
 ];
 return {...[...variants,...extra][kind],room,roomId,locations,kind};
}
export function submitEscape(s:EscapeState,answer:string):EscapeState|null{if(s.complete||!/^\d{1,3}$/.test(answer))return null;const correct=answer===puzzle(s).answer;const stage=s.stage+Number(correct);return {...s,stage,attempts:s.attempts+Number(!correct),gear:correct?emptyGear():s.gear,complete:stage===stages[s.difficulty]};}
export function hintEscape(s:EscapeState):EscapeState|null{return s.complete||s.hints>=3?null:{...s,hints:s.hints+1};}

export function cooperate(s:EscapeState,role:number,action:CoopAction):EscapeState|null {
 if(s.complete||(role!==0&&role!==1))return null;
 const old=s.gear??emptyGear(), gear={found:[...old.found],sent:[...old.sent],opened:[...old.opened]};
 const location=puzzle(s).locations[role];
 if(action.kind==='find'&&action.index===toolLocation(location)&&!gear.found[role])gear.found[role]=true;
 else if(action.kind==='send'&&gear.found[role]&&!gear.sent[role])gear.sent[role]=true;
 else if(action.kind==='open'&&action.index===location&&gear.sent[1-role]&&!gear.opened[role])gear.opened[role]=true;
 else return null;
 return {...s,gear};
}

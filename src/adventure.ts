import {rooms,stages,type EscapeState} from './escape.ts';
const stories=[{title:'رسالة تحت ضوء القمر',intro:'رسالة غامضة تقودكما إلى سر قديم. افتحا الأقفال معاً.',ending:'وجدتما الرسالة: أجمل مغامرة هي التي تجمعكما.'},{title:'حديقة الأمنيات',intro:'اختفت أمنية من الحديقة. اجمعا الأدلة لاستعادتها.',ending:'عادت الأمنية إلى مكانها، وبقيت ذكرى جميلة لكما.'},{title:'سر النجمة الذهبية',intro:'تتبعا أثر النجمة بين الغرف وافتحا الأبواب.',ending:'أضاءت النجمة طريقكما إلى مغامرة جديدة.'}];
export function adventure(s:EscapeState){return stories[s.seed%stories.length];}
export function route(s:EscapeState){return Array.from({length:stages[s.difficulty]},(_,i)=>({name:rooms[i%rooms.length].name,status:i<s.stage?'done':i===s.stage?'current':'locked'}));}
export function achievements(s:EscapeState){return [ ...(s.complete?['قلبان وفريق واحد']:[]), ...(s.complete&&s.attempts===0?['دقة مثالية']:[]), ...(s.complete&&s.hints===0?['بلا تلميحات']:[]) ];}

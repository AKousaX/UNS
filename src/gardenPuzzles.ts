// The numbers belong to generated inspection cards, not the original photograph.
export function gardenPuzzle(kind:number,a:number,b:number,c:number,order:number[]){
 const plants=['الأزهار البنفسجية','الورود الوردية','النبات الأخضر'];
 const digits=[a,b,c];
 const table=plants.map((p,i)=>`${p}: ${digits[i]}`).join(' · ');
 return [
 {answer:String(a+b+c),clues:[`بطاقة جرد النباتات: ${table}`, 'تعليمات البستاني: اجمع أعداد النباتات المسجلة في البطاقة.'],hint:'اجمع القيم الثلاث في بطاقة الجرد.'},
 {answer:String(a*b+c),clues:[`بطاقة الري: ${a} صفوف، ${b} أصص في كل صف، ${c} أصص قرب الحوض.`, 'احسب عدد الأصص في الصفوف ثم أضف أصص الحوض.'],hint:'اضرب عدد الصفوف في عدد الأصص ثم اجمع.'},
 {answer:`${c}${b}${a}`,clues:[`بطاقة قرب الماء: ${a} ${b} ${c}`, 'انعكاس الحوض يعكس ترتيب الأرقام: اقرأ من الأخير إلى الأول.'],hint:'اعكس ترتيب الأرقام، لا أشكالها.'},
 {answer:order.map(i=>digits[i]).join(''),clues:[`جدول السبورة: ${table}`,`مسار البستاني بالترتيب: ${order.map(i=>plants[i]).join('، ثم ')}`],hint:'استبدل أسماء النباتات بأرقامها حسب المسار.'},
 {answer:`${b}${c}${a}`,clues:[`بطاقة الأصيص: ورقة = ${a} · زهرة = ${b} · قطرة = ${c}`, 'ختم البستاني الصحيح: زهرة، قطرة، ورقة. الختم القديم يبدأ بالورقة؛ تجاهله.'],hint:'استخدم الختم الصحيح وليس القديم.'}
 ][kind];
}

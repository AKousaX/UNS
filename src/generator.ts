// Versioned, deterministic generation; never use Math.random during play.
export function shuffled(count:number,seed:number,salt:number):number[]{
 let x=(seed^Math.imul(salt,0x9e3779b9))>>>0;
 x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);x=(x^(x>>>15))>>>0;
 const values=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=Math.floor(x/4294967296*(i+1));[values[i],values[j]]=[values[j],values[i]];}
 return values;
}
export function roomIndex(seed:number,stage:number,version?:number):number{
 if(version!==1)return stage%3;
 const order=shuffled(3,seed,11);return order[stage%3];
}
export function puzzleKind(seed:number,stage:number,count:number,version?:number):number{
 return version===1?shuffled(count,seed,23)[stage%count]:(stage+seed%count)%count;
}

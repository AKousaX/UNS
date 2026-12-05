import {newEscape,submitEscape,hintEscape,cooperate,type CoopAction,type EscapeState,type Difficulty} from './escape.ts';
import {alphabet,newWord,mistakes,solved,type WordState} from './words.ts';
export type Player = 0|1;
export type Mode = 'classic'|'infinite'|'gobblet'|'connect4'|'words'|'escape';
export type Piece = {owner:Player;size:number;id:number};
export type Game = {mode:Mode;board:Piece[][];turn:Player;winner:Player|'draw'|null;stock:number[][];scores:number[];serial:number;round:number;ply:number;word?:WordState;escape?:EscapeState};
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export function fresh(mode:Mode,scores=[0,0],round=1,difficulty:Difficulty='medium'):Game{return {mode,board:Array.from({length:mode==='connect4'?42:9},()=>[]),turn:((round-1)%2) as Player,winner:null,stock:[[2,2,2],[2,2,2]],scores:[...scores],serial:0,round,ply:0,...(mode==='words'?{word:newWord(round)}:{}),...(mode==='escape'?{escape:newEscape(difficulty)}:{})};}
export function top(g:Game,i:number){return g.board[i]?.at(-1);}
export function move(g:Game,to:number,size=1,from:number|null=null):Game|null{
 if(g.mode==='escape'||g.mode==='words'||g.winner!==null||!Number.isInteger(to)||to<0||to>=(g.mode==='connect4'?42:9)||from===to)return null;
 const n:Game=JSON.parse(JSON.stringify(g));const p=g.turn;let piece:Piece;
 if(g.mode==='connect4'){
  if(from!==null)return null;
  const col=to%7;to=-1;
  for(let row=5;row>=0;row--){if(!top(n,row*7+col)){to=row*7+col;break;}}
  if(to<0)return null;
  piece={owner:p,size:1,id:n.serial++};
 }else if(g.mode==='gobblet'){
  if(from!==null){if(!Number.isInteger(from)||from<0||from>8)return null;const t=top(n,from);if(!t||t.owner!==p)return null;piece=t;}
  else{if(!Number.isInteger(size)||size<1||size>3||!n.stock[p][size-1])return null;piece={owner:p,size,id:n.serial++};}
  if((top(n,to)?.size??0)>=piece.size)return null;
  if(from!==null)n.board[from].pop();else n.stock[p][size-1]--;
 }else{
  if(from!==null||top(n,to))return null;
  if(g.mode==='infinite'){const own=n.board.flat().filter(x=>x.owner===p).sort((a,b)=>a.id-b.id);if(own.length===3){const i=n.board.findIndex(s=>s[0]?.id===own[0].id);n.board[i]=[];}}
  piece={owner:p,size:1,id:n.serial++};
 }
 n.board[to].push(piece);n.ply++;
 const won=(q:Player)=>winningLine(n,q).length>0;const other=(1-p) as Player;
 if(won(other))n.winner=other;else if(won(p))n.winner=p;else if(((n.mode==='classic'||n.mode==='connect4')&&n.board.every(s=>s.length))||n.ply>=200)n.winner='draw';
 if(typeof n.winner==='number')n.scores[n.winner]++;
 n.turn=other;return n;
}

export function winningLine(g:Game,q:Player):number[]{
 if(g.mode==='escape'||g.mode==='words')return [];
 if(g.mode!=='connect4')return lines.find(l=>l.every(i=>top(g,i)?.owner===q))??[];
 for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
  const rr=r+3*dr,cc=c+3*dc;if(rr>=6||cc<0||cc>=7)continue;
  const line=Array.from({length:4},(_,k)=>(r+k*dr)*7+c+k*dc);
  if(line.every(i=>top(g,i)?.owner===q))return line;
 }
 return [];
}

export function guess(g:Game,letter:string):Game|null {
 if(g.mode!=='words'||!g.word||g.winner!==null||letter.length!==1||!alphabet.includes(letter)||g.word.guesses.includes(letter))return null;
 const n:Game=JSON.parse(JSON.stringify(g));const w=n.word!;w.guesses.push(letter);n.ply++;
 if(solved(w))n.winner=g.turn;else if(mistakes(w)>=6)n.winner=(1-g.turn) as Player;
 if(typeof n.winner==='number')n.scores[n.winner]++;
 return n;
}

export function escapeAction(g:Game,answer:string|null):Game|null{if(g.mode!=='escape'||!g.escape||g.escape.complete)return null;const escape=answer===null?hintEscape(g.escape):submitEscape(g.escape,answer);return escape?{...g,escape,ply:g.ply+1,scores:escape.complete?g.scores.map(n=>n+1):g.scores}:null;}

export function escapeCoop(g:Game,role:number,action:CoopAction):Game|null {if(g.mode!=='escape'||!g.escape)return null;const escape=cooperate(g.escape,role,action);return escape?{...g,escape,ply:g.ply+1}:null;}
export function escapeSharedAnswer(g:Game,answer:string|null):Game|null {if(answer!==null&&!g.escape?.gear?.opened.every(Boolean))return null;return escapeAction(g,answer);}

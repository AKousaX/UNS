import type {CSSProperties} from "react";
import {useEffect,useRef,useState} from 'react';
import {top,winningLine,type Game} from './game';
import './connect-four.css';

/** Presentation only: all moves are submitted through the existing game handler. */
export function ConnectFour({game,enabled,onMove}:{game:Game;enabled:boolean;onMove:(column:number)=>void}) {
  const [hover,setHover]=useState<number|null>(null);
  const previous=useRef({round:game.round,ply:game.ply});
  const animate=previous.current.round===game.round&&game.ply===previous.current.ply+1;
  useEffect(()=>{previous.current={round:game.round,ply:game.ply};},[game.round,game.ply]);
  const wins=typeof game.winner==='number'?winningLine(game,game.winner):[];
  const playable=enabled&&game.winner===null;
  return <section className="four-table" aria-label="لوحة أربعة متتالية">
    <p className="four-hint">{game.winner!==null?'انتهت الجولة':playable?'المس أي عمود لإسقاط قطعتك':'بانتظار دورك أو المزامنة…'}</p>
    <div className="four-frame" dir="ltr">
      {Array.from({length:7},(_,column)=>{
        const full=!!top(game,column);
        return <button key={column} className={`four-column${hover===column&&playable&&!full?' four-highlight':''}`} disabled={!playable||full}
          aria-label={`العمود ${column+1}، ${Array.from({length:6},(_,row)=>{const piece=top(game,row*7+column);return piece?piece.owner===0?'قلب':'وردة':'فارغ';}).join('، ')}${full?'، ممتلئ':''}`} onPointerEnter={()=>setHover(column)} onPointerLeave={()=>setHover(null)} onFocus={()=>setHover(column)} onBlur={()=>setHover(null)} onClick={()=>onMove(column)}>
          <span className="four-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m7 9 5 5 5-5"/></svg></span>
          {Array.from({length:6},(_,row)=>{
            const index=row*7+column,piece=top(game,index);
            return <span key={index} aria-hidden="true" className={`four-hole${wins.includes(index)?' four-win':''}`}>
              {piece&&<span key={`${game.round}-${piece.id}`} className={`four-disc owner-${piece.owner}${animate&&piece.id===game.serial-1?' four-drop':''}`} style={{'--drop-distance':`${(row+1)*-115}%`} as CSSProperties}><svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">{piece.owner===0?<path d="M20 31C8 23 5 16 10 11C14 7 19 10 20 14C21 10 26 7 30 11C35 16 32 23 20 31Z" fill="currentColor"/>:<g fill="currentColor">{[0,72,144,216,288].map(a=><ellipse key={a} cx="20" cy="12" rx="4.5" ry="8" transform={`rotate(${a} 20 20)`}/>)}<circle cx="20" cy="20" r="3" fill="var(--gold)"/></g>}</svg></span>}
            </span>;
          })}
        </button>;
      })}
    </div>
    <div className="four-stand" aria-hidden="true"/>
    <p className="four-hint"><bdi dir="ltr">{game.ply} / 42</bdi> قطعة · الجولة {game.round}</p>
  </section>;
}

import {AppIcon} from './AppIcon';
export function GameScores({scores,turn,player,finished}:{scores:number[];turn:number;player:number;finished:boolean}){
 return <div className="scores fidelity-scores">{scores.map((score,i)=><div key={i} className={!finished&&turn===i?'active':''} aria-current={!finished&&turn===i?'true':undefined}><span className={'score-icon owner-'+i}>{i===0?<AppIcon name="heart"/>:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 12v10m0-4c-6 0-7-5-7-5s6 0 7 5m0 0c6 0 7-5 7-5s-6 0-7 5"/><circle cx="12" cy="7" r="3"/><path d="M9 5C4 0 1 9 9 9m6-4c5-5 8 4 0 4"/></svg>}</span><span>{i===0?'القلب':'الوردة'}{player===i?' · أنت':''}</span><strong>{score}</strong></div>)}</div>;
}
export function GameActions({onLeave,onRestart,canRestart}:{onLeave:()=>void;onRestart:()=>void;canRestart:boolean}){
 return <div className="game-actions"><button onClick={onRestart} disabled={!canRestart}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/></svg>جولة جديدة</button><button onClick={onLeave}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M10 4H5v16h5m4-13 5 5-5 5m-6-5h11"/></svg>مغادرة اللعبة</button></div>;
}

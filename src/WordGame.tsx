import {alphabet,mistakes,type WordState} from './words';
import './word-game.css';

type Props={state:WordState; round:number; finished:boolean; enabled:boolean; onGuess:(letter:string)=>void};

/** Presentation only: the parent owns local and remote game mutations. */
export function WordGame({state,round,finished,enabled,onGuess}:Props){
  const letters=[...state.word];
  const remaining=Math.max(0,6-mistakes(state));
  const discovered=letters.filter(letter=>state.guesses.includes(letter)).length;
  return <section className="panel wordgame word-experience" dir="rtl" aria-label="كلمات الحب">
    <header className="word-meta"><span>الجولة {round}</span><span>{letters.length} حروف</span></header>
    <div className="word-lives" role="status" aria-label={`المحاولات المتبقية ${remaining} من 6`}>
      {Array.from({length:6},(_,i)=><svg key={i} viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27C5 20 1 13 6 7C10 3 14 5 16 10C18 5 22 3 26 7C31 13 27 20 16 27Z" fill={i<remaining?'currentColor':'none'} stroke="currentColor" strokeWidth="1.5" opacity={i<remaining?1:.35}/></svg>)}

    </div><p className="lives-caption">{remaining} محاولات متبقية</p>
    <div className="word-clue"><small>✦ تلميح الكلمة</small><p>{state.hint}</p></div>
    <div className="wordslots" dir="rtl" aria-label="حروف الكلمة">
      {letters.map((letter,i)=>{const found=state.guesses.includes(letter);return <span key={i} className={found?'found':finished?'revealed':'hidden-letter'} aria-label={found||finished?letter:'حرف مخفي'}>{found||finished?letter:'ـ'}</span>})}
    </div>
    <div className="word-progress"><span>الحروف المكتشفة</span><span dir="ltr">{discovered} / {letters.length}</span><progress max={letters.length} value={discovered}/></div>
    <p className="word-instruction">{finished?(discovered===letters.length?'أحسنتما! اكتملت الكلمة':'انتهت المحاولات · هذه هي الكلمة'):enabled?'اختر حرفاً من لوحة المفاتيح':'انتظر دورك'}</p>
    <div className="arabicKeys" dir="rtl" role="group" aria-label="لوحة المفاتيح العربية">{[...alphabet].map(letter=>{const used=state.guesses.includes(letter);const correct=used&&state.word.includes(letter);return <button key={letter} type="button" className={used?(correct?'correct':'incorrect'):''} aria-label={`${letter}${used?(correct?'، صحيح':'، غير صحيح'):''}`} disabled={!enabled||finished||used} onClick={()=>onGuess(letter)}>{letter}{used&&<small aria-hidden="true">{correct?'✓':'×'}</small>}</button>})}</div>
    <small className="word-footer">يتبادل اللاعبان دور التخمين كل جولة.</small>
  </section>;
}

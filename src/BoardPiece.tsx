/** Decorative vector token. The surrounding button supplies accessible game state. */
export function BoardPiece({owner,size,fading=false}:{owner:number;size:number;fading?:boolean}) {
  const rose=owner===0;
  return <span className={`board-token token-owner-${owner} token-${size}${fading?' token-fading':''}`} aria-hidden="true">
    <svg viewBox="0 0 80 80" focusable="false">
      <circle cx="40" cy="43" r="32" fill="currentColor" opacity=".22"/>
      <circle cx="40" cy="37" r="32" fill="currentColor"/>
      <circle cx="40" cy="37" r="27" fill="none" stroke="#fff" strokeOpacity=".18"/>
      {rose?<path d="M40 54C25 44 18 35 25 26C30 20 38 23 40 30C42 23 50 20 55 26C62 35 55 44 40 54Z" fill="#faf7f2"/>:<g fill="#faf7f2">{[0,72,144,216,288].map(a=><ellipse key={a} cx="40" cy="26" rx="7" ry="12" transform={`rotate(${a} 40 37)`}/>)}<circle cx="40" cy="37" r="5" fill="var(--gold)"/></g>}
    </svg>
  </span>;
}

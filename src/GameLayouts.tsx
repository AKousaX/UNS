import type {ReactNode} from 'react';
import type {Mode} from './game';
type Props={children:ReactNode};
export function BoardLayout({children}:Props){return <div className="game-layout board-layout">{children}</div>}
export function WordLayout({children}:Props){return <div className="game-layout word-layout">{children}</div>}
export function AdventureLayout({children}:Props){return <div className="game-layout adventure-layout">{children}</div>}
export function GameLayout({mode,children}:Props & {mode:Mode}){const Layout=mode==='words'?WordLayout:mode==='escape'?AdventureLayout:BoardLayout;return <Layout>{children}</Layout>}

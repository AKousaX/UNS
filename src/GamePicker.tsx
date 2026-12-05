import type { Mode } from './game';

const games: { id: Mode; name: string; subtitle: string; mark: string }[] = [
  { id: 'classic', name: 'ثلاثة على التوالي', subtitle: 'Classic XO', mark: '♡ ×' },
  { id: 'infinite', name: 'بلا نهاية', subtitle: 'Infinite XO', mark: '∞' },
  { id: 'gobblet', name: 'تحدي الأحجام', subtitle: 'Gobblet XO', mark: '◎' },
  { id: 'connect4', name: 'أربعة متتالية', subtitle: 'Connect Four', mark: '⠿' },
  { id: 'words', name: 'كلمات الحب', subtitle: 'Love Words', mark: 'أ ب' },
  { id: 'escape', name: 'الهروب معاً', subtitle: 'Escape Together', mark: '⚿' },
];

export function GamePicker({ value, onChange }: { value: Mode; onChange: (mode: Mode) => void }) {
  return <div className="game-picker" aria-label="اختيار اللعبة">
    {games.map(game => <button key={game.id} type="button" className={`game-card game-${game.id}`} aria-pressed={value === game.id} onClick={() => onChange(game.id)}>
      <span className="game-mark" aria-hidden="true">{game.mark}</span>
      <span className="game-name">{game.name}</span>
      <small lang="en" dir="ltr">{game.subtitle}</small>
      <span className="game-check" aria-hidden="true">{value === game.id ? '✓' : '○'}</span>
    </button>)}
  </div>;
}

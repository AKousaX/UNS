import { move, type Game } from './game.ts';
export function localMove(game: Game, index: number, size: number, from: number | null) {
  const next = move(game, index, size, from);
  return { next, error: next ? '' : 'حركة غير مسموحة' };
}

// Pencilbox Puzzles, the game itself: Linesweeper, Mines and Picture Cross.
import { frame } from './frame.js';
export const mount = (host) => frame(host, 'media/pencilbox/index.html', { title: 'Pencilbox Puzzles' });

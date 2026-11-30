// Ultimate Tic Tac Toe, the game itself: two players on one screen, or against the computer.
import { frame } from './frame.js';
export const mount = (host) => frame(host, 'media/uttt/index.html', { title: 'Ultimate Tic Tac Toe' });

// Brick or cathedral. Getting out of the maze behind the portal swaps the building's style,
// and going through again swaps it back. It lasts until the page is reloaded: every visit
// starts as brick.
import { paintGothic } from './interior.js';

// an older version kept the choice in the browser; forget it, so a reload is always brick
try { localStorage.removeItem('sm-style'); } catch {}

export let style = 'brick';

export function applyStyle() {
  if (style === 'gothic') paintGothic();
  document.documentElement.classList.toggle('is-gothic', style === 'gothic');
}
export function setStyle(s) {
  style = s;
  applyStyle();
}
applyStyle();

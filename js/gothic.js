// Brick or cathedral. Getting out of the maze behind the portal swaps the building's style;
// the choice is kept in this browser, and going through the portal again swaps it back.
import { paintGothic } from './interior.js';

const KEY = 'sm-style';
export let style = (() => { try { return localStorage.getItem(KEY) === 'gothic' ? 'gothic' : 'brick'; } catch { return 'brick'; } })();

export function applyStyle() {
  if (style === 'gothic') paintGothic();
  document.documentElement.classList.toggle('is-gothic', style === 'gothic');
}
export function setStyle(s) {
  style = s;
  try { localStorage.setItem(KEY, s); } catch {}
  applyStyle();
}
applyStyle();

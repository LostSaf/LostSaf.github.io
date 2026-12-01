// A portal in the side of the building, halfway up. It opens the first time you scroll past
// it. Click it and the whole building is pulled in, little Me with it, and you land in the
// maze (js/maze.js). When you come back the building is gone: little Me climbs out of the
// portal and paints it back in with the big gun, then fills each room again as you reach it.
// Get out of the maze and it comes back in the other style (brick becomes a gothic cathedral,
// the cathedral goes back to brick); give up and it comes back as it was.

import { sfx } from './sfx.js';
import { me, say, show, hop, interrupt, loadGun, muzzle, blast, holster, reduced } from './stage.js';
import { carAnchor, watchFloors, stopWatching, buildAll } from './director.js';
import { playMaze } from './maze.js';
import { style, setStyle } from './gothic.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 16, H = 24;

export function mountPortal(root) {
  const tower = root.querySelector('.tower');
  const page = root.querySelector('.page--home') || root;
  if (!tower) return () => {};

  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'portal';
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  el.appendChild(cv);
  const label = () => {
    el.setAttribute('aria-label', style === 'gothic' ? 'A portal in the wall. Go through it to bring the brick back' : 'A portal in the wall. Go through it');
    el.title = style === 'gothic' ? 'Back through' : 'Go through';
  };
  label();
  tower.appendChild(el);
  const place = () => { el.style.top = `${Math.round(tower.offsetHeight * 0.5 - 36)}px`; };
  place();
  const ro = new ResizeObserver(place);
  ro.observe(tower);

  // the vortex: pixel rings turning inward, faster when it is hungry
  const g = cv.getContext('2d');
  let raf = 0, spin = 0, last = performance.now(), hungry = 0;
  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    spin += dt * (reduce ? 0.6 : 2.2 + hungry * 7);
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x + 0.5 - W / 2) / 7, v = (y + 0.5 - H / 2) / 11, q = Math.hypot(u, v);
      if (q > 1.13) continue;
      let col;
      if (q > 1) col = '#120e1e';
      else if (q > 0.84) col = Math.floor((Math.atan2(v, u) + spin * 0.5) * 3) % 2 ? '#c9a6ff' : '#8e5bd6';
      else if (q < 0.22) col = Math.floor(spin * 3) % 2 ? '#fff6c9' : '#ffffff';
      else {
        const s = Math.sin(Math.atan2(v, u) * 3 + q * 9 - spin * 3);
        col = s > 0.45 ? '#7fe0ff' : s > -0.2 ? '#5a3fa0' : '#1b1230';
      }
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); }
      if (!el.classList.contains('is-open')) { el.classList.add('is-open'); sfx.blip(); }
    } else if (raf && !busy) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: 0.5 });
  io.observe(el);

  // a scatter of pixels pulled in from all round the screen
  const debris = (cx, cy) => {
    if (reduce) return;
    const cols = style === 'gothic' ? ['#4d4855', '#d6cfbf', '#c8202f', '#2b44e0', '#ffcf3f'] : ['#b8462f', '#96361f', '#f3d991', '#2b44e0', '#ff4fa3'];
    for (let i = 0; i < 36; i++) {
      const d = document.createElement('i');
      d.className = 'portal-bit';
      const x = Math.random() * innerWidth, y = Math.random() * innerHeight;
      d.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]}`;
      document.body.appendChild(d);
      d.animate([{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${cx - x}px, ${cy - y}px) scale(.2) rotate(${Math.random() * 720}deg)` }],
        { duration: 700 + Math.random() * 700, delay: Math.random() * 400, easing: 'cubic-bezier(.6, 0, .9, .5)', fill: 'forwards' }).finished.then(() => d.remove());
    }
  };

  let busy = false;
  async function go() {
    if (busy) return;
    busy = true;
    hungry = 1;
    sfx.charge();
    el.classList.add('is-hungry');
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    // the portal stays put on screen while the building goes into it
    const hold = document.createElement('div');
    hold.className = 'portal-hold';
    hold.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.appendChild(hold);
    hold.appendChild(el);
    const pr = page.getBoundingClientRect();
    page.style.transformOrigin = `${cx - pr.left}px ${cy - pr.top}px`;
    document.documentElement.classList.add('is-portal');
    if (me.visible) say('whoa!', 0.8);
    setTimeout(() => { me.visible = false; }, reduce ? 0 : 380);
    debris(cx, cy);
    const suck = page.animate([
      { transform: 'none', filter: 'none' },
      { transform: 'rotate(-10deg) scale(.72)', offset: 0.35 },
      { transform: 'rotate(-220deg) scale(0)', filter: 'brightness(1.6)' },
    ], { duration: reduce ? 200 : 1500, easing: 'cubic-bezier(.55, 0, .85, .35)', fill: 'forwards' });
    await suck.finished;
    sfx.boom();
    await hold.animate([{ transform: 'scale(1)' }, { transform: 'scale(45)' }], { duration: reduce ? 100 : 650, easing: 'cubic-bezier(.7, 0, 1, .6)', fill: 'forwards' }).finished;

    const { result, overlay } = await playMaze();
    const won = result === 'win';
    if (won) setStyle(style === 'gothic' ? 'brick' : 'gothic');

    // the building comes back empty: the tower and every room in it wait to be painted in
    // again. The page is put back to its size behind the maze, and the view kept on the spot
    // where the portal was, since the cathedral's roof is taller than the brick one.
    interrupt();
    stopWatching();
    const view = document.getElementById('view');
    const spotTop = parseFloat(el.style.top) + 36;
    tower.dataset.s = 'wait';
    tower.querySelectorAll('[data-s]').forEach((n) => { n.dataset.s = 'wait'; });
    tower.querySelectorAll('.floor').forEach((f) => f.classList.add('is-bare'));
    suck.cancel();
    page.style.transformOrigin = '';
    scrollBy(0, tower.getBoundingClientRect().top + spotTop - cy);
    hold.getAnimations().forEach((a) => a.cancel());
    el.classList.remove('is-hungry');
    hungry = 0;
    label();
    document.documentElement.classList.remove('is-portal');
    overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished.then(() => overlay.remove());

    if (reduce || reduced) {
      tower.dataset.s = 'done';
      buildAll(view);
    } else {
      // out of the portal he comes, the big gun loaded, and the building goes back up in one shot
      await new Promise((r) => setTimeout(r, 380));
      show({ x: cx, y: cy + 20 });
      await hop({ x: Math.min(innerWidth - 60, cx + 90), y: Math.min(innerHeight - 40, cy + 110) }, { dur: 0.5, height: 70 });
      say(won ? 'new plan' : 'let me fix that', 1.1);
      me.aimTarget = () => ({ x: innerWidth * 0.55, y: innerHeight * 0.45 });
      await loadGun(0.7);
      const m = muzzle(), tr = tower.getBoundingClientRect();
      const ox = m.x - tr.left, oy = m.y - tr.top;
      const reach = Math.hypot(Math.max(ox, tr.width - ox), Math.max(innerHeight, tr.height)) + 40;
      tower.dataset.s = 'done';
      const ink = style === 'gothic' ? ['#4d4855', '#d6cfbf', '#c8202f', '#2b44e0', '#ffcf3f'] : ['#b8462f', '#f3d991', '#2b44e0', '#ff4fa3'];
      sfx.boom();
      await Promise.all([
        blast(() => ({ left: 0, top: 0, width: innerWidth, height: innerHeight }), 0.6, ink),
        tower.animate([{ clipPath: `circle(0px at ${ox}px ${oy}px)` }, { clipPath: `circle(${reach}px at ${ox}px ${oy}px)` }], { duration: 1300, easing: 'steps(14, end)' }).finished.catch(() => {}),
      ]);
      holster();
      me.aimTarget = null;
    }
    // back in the wall, and he goes back to his lift to fill the rooms in as you reach them
    tower.appendChild(el);
    hold.remove();
    place();
    if (!(reduce || reduced)) await hop(carAnchor(), { height: 90 });
    else show(carAnchor());
    if (won) say(style === 'gothic' ? 'is this a cathedral?' : 'back to brick', 2);
    watchFloors(view);
    el.focus({ preventScroll: true });
    busy = false;
  }
  el.addEventListener('click', go);

  return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); el.remove(); };
}

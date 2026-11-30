// The maze on the other side of the portal.
//
// A new maze every time: carved with a depth first search, then opened up in a few places
// so there is always another way round. Little Me lands where the portal dropped him, and
// the door out is the spot farthest away. Things I have made wander the corridors; some of
// them come for you when they see you down a straight corridor. Touch one and you are sent
// back to the start, three times and the maze is lost. Arrow keys or WASD, a swipe, or the
// pad on a touch screen. Only the corridors near you are lit; the ones you have seen stay dim.

import { sfx } from './sfx.js';
import { colours } from './sprite.js';

const T = 8;                 // art pixels per tile
const INK = '#120e1e';
const SPEED = 5.2;           // tiles a second, for little Me
const R_LIGHT = 3.6;         // how far his light reaches, in tiles

// the things I have made, eight pixels square, and what happens when they get you
const FOES = [
  { line: 'Boba sat on you', chase: true, speed: 3.0, rim: '#b9b4c0',
    rows: ['.k....k.', '.kk..kk.', '.kkkkkk.', '.kgkkgk.', '.kkkpkk.', 'kkkkkkkk', 'kkkkkkkk', '.k.kk.k.'],
    pal: { k: '#1e1b22', g: '#43c06d', p: '#e58fa5' } },
  { line: 'A Tides cabinet ate your coins', speed: 2.6,
    rows: ['.yyyyyy.', '.rrrrrr.', '.rbbbbr.', '.rbcbbr.', '.rrrrrr.', '.ryrkbr.', '.rrrrrr.', '.r....r.'],
    pal: { y: '#ffcf3f', r: '#c8202f', b: '#2b44e0', c: '#7fe0ff', k: '#1b1a22' } },
  { line: 'Sealed in an envelope', speed: 2.8,
    rows: ['........', 'wwwwwwww', 'wkwwwwkw', 'wwkwwkww', 'wwwhhwww', 'wwwhhwww', 'wwwwwwww', '........'],
    pal: { w: '#f6e0c8', k: '#a8896a', h: '#d23b5a' } },
  { line: 'Written into the stars', speed: 3.1,
    rows: ['...yy...', '...yy...', 'yyyYyyyy', '.yyyyyy.', '..yyyy..', '.yyyyyy.', '.yy..yy.', '.y....y.'],
    pal: { y: '#ffcf3f', Y: '#fff6c9' } },
  { line: 'Bonked by a brainrot', chase: true, speed: 2.9,
    rows: ['..gggg..', '.gggggg.', 'gwkggwkg', 'gggggggg', 'gggmmggg', '.gggggg.', '.g.gg.g.', '........'],
    pal: { g: '#7ed957', w: '#ffffff', k: '#1b1a22', m: '#2a6436' } },
  { line: 'The spirit found you', chase: true, speed: 3.3,
    rows: ['..ssss..', '.ssssss.', '.skssks.', 'ssssssss', 'sssmmsss', 'ssssssss', 'ssssssss', 's.ss.ss.'],
    pal: { s: '#cfe9ff', k: '#1b1a22', m: '#1b1a22' } },
  { line: 'ToothID bit you', speed: 2.7,
    rows: ['.ww..ww.', 'wwwwwwww', 'wWwwwwww', 'wwwwwwww', '.wwwwww.', '.ww..ww.', '.ww..ww.', '.w....w.'],
    pal: { w: '#f4f1ea', W: '#ffffff' } },
  { line: 'Pulled in for a fitting', speed: 2.8,
    rows: ['...kk...', '..k..k..', '.mmmmmm.', '..mmmm..', '..mmmm..', '.mmmmmm.', 'mmmmmmmm', 'mmMmmmMm'],
    pal: { k: '#c9ccd6', m: '#ff4fa3', M: '#c42a6f' } },
  { line: 'Hypnotised by a website', speed: 2.6,
    rows: ['kkkkkkkk', 'kbbbbbbk', 'kbcbbbbk', 'kbbbbbbk', 'kkkkkkkk', '...kk...', '..kkkk..', '........'],
    pal: { k: '#34323d', b: '#0f1d3a', c: '#7fe0ff' } },
];
const ME = [
  ['..hhhh..', '.hhhhhh.', '.hhsses.', '..ssss..', '.cccccc.', '.cciccc.', '..p..p..', '..o..o..'],
  ['..hhhh..', '.hhhhhh.', '.hhsses.', '..ssss..', '.cccccc.', '.cciccc.', '.p....p.', '.o....o.'],
];
const DOOR = ['..kkkk..', '.kddddk.', 'kddddddk', 'kddddddk', 'kddddydk', 'kddddddk', 'kddddddk', 'kkkkkkkk'];
const HEART = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];

// a small picture with a one pixel outline round it, as a canvas
function bake(rows, pal, rim = INK, flip = false) {
  const w = rows[0].length, h = rows.length;
  const c = document.createElement('canvas');
  c.width = w + 2; c.height = h + 2;
  const g = c.getContext('2d');
  const at = (x, y) => { const r = rows[y]; if (!r) return null; const ch = r[flip ? w - 1 - x : x]; return ch && ch !== '.' ? pal[ch] : null; };
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const col = at(x, y);
    if (col) { g.fillStyle = col; g.fillRect(x + 1, y + 1, 1, 1); }
    else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy))) { g.fillStyle = rim; g.fillRect(x + 1, y + 1, 1, 1); }
  }
  return c;
}

function carve(cx, cy) {
  const tw = cx * 2 + 1, th = cy * 2 + 1;
  const g = Array.from({ length: th }, () => Array(tw).fill(1));
  const seen = new Set(['0,0']);
  const stack = [[0, 0]];
  g[1][1] = 0;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy])
      .filter(([a, b]) => a >= 0 && b >= 0 && a < cx && b < cy && !seen.has(`${a},${b}`));
    if (!next.length) { stack.pop(); continue; }
    const [a, b, dx, dy] = next[(Math.random() * next.length) | 0];
    seen.add(`${a},${b}`);
    g[2 * y + 1 + dy][2 * x + 1 + dx] = 0;
    g[2 * b + 1][2 * a + 1] = 0;
    stack.push([a, b]);
  }
  // knock through a few walls, so a corridor with something in it is never the only way
  for (let k = 0, tries = 0, want = Math.round(cx * cy * 0.12); k < want && tries < 2000; tries++) {
    const x = 1 + ((Math.random() * (tw - 2)) | 0), y = 1 + ((Math.random() * (th - 2)) | 0);
    if (g[y][x] !== 1) continue;
    if ((x % 2 === 0 && y % 2 === 1 && !g[y][x - 1] && !g[y][x + 1]) || (y % 2 === 0 && x % 2 === 1 && !g[y - 1][x] && !g[y + 1][x])) { g[y][x] = 0; k++; }
  }
  return g;
}

function distances(g, sx, sy) {
  const d = g.map((r) => r.map(() => -1));
  d[sy][sx] = 0;
  const q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy;
      if (g[b]?.[a] === 0 && d[b][a] < 0) { d[b][a] = d[y][x] + 1; q.push([a, b]); }
    }
  }
  return d;
}

// the background: walls of dark brick with a lit edge where they meet the floor, and flagstones
function paintMaze(g) {
  const th = g.length, tw = g[0].length;
  const c = document.createElement('canvas');
  c.width = tw * T; c.height = th * T;
  const x = c.getContext('2d');
  const px = (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 1, 1); };
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const ox = tx * T, oy = ty * T;
    if (g[ty][tx]) {
      x.fillStyle = '#231a38'; x.fillRect(ox, oy, T, T);
      for (let i = 0; i < T; i++) { px(ox + i, oy + 3, '#1a1329'); px(ox + i, oy + 7, '#1a1329'); }
      px(ox + ((ty % 2) ? 2 : 6), oy, '#1a1329'); px(ox + ((ty % 2) ? 2 : 6), oy + 1, '#1a1329'); px(ox + ((ty % 2) ? 2 : 6), oy + 2, '#1a1329');
      px(ox + ((ty % 2) ? 6 : 2), oy + 4, '#1a1329'); px(ox + ((ty % 2) ? 6 : 2), oy + 5, '#1a1329'); px(ox + ((ty % 2) ? 6 : 2), oy + 6, '#1a1329');
      if (g[ty + 1]?.[tx] === 0) { x.fillStyle = '#5b4a8c'; x.fillRect(ox, oy + 6, T, 1); x.fillStyle = '#3c2f63'; x.fillRect(ox, oy + 7, T, 1); }
      if (g[ty - 1]?.[tx] === 0) { x.fillStyle = '#3a2d5c'; x.fillRect(ox, oy, T, 1); }
    } else {
      x.fillStyle = (tx + ty) % 2 ? '#3d3157' : '#42355f'; x.fillRect(ox, oy, T, T);
      px(ox + 2, oy + 5, '#4b3e6b'); px(ox + 5, oy + 2, '#362b4e');
      if (g[ty - 1]?.[tx]) { x.fillStyle = '#2a2042'; x.fillRect(ox, oy, T, 2); }
    }
  }
  return c;
}

const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };

export function playMaze() {
  return new Promise((done) => {
    const coarse = matchMedia('(pointer: coarse)').matches;
    const el = document.createElement('div');
    el.className = 'maze';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'The maze behind the portal');
    el.tabIndex = -1;
    el.innerHTML = `
      <div class="maze__top">
        <b class="maze__title">GET OUT</b>
        <span class="maze__hearts" role="img"></span>
        <span class="maze__msg" aria-live="polite"></span>
        <button class="maze__quit" type="button">Give up</button>
      </div>
      <div class="maze__stage"><canvas></canvas></div>
      <div class="maze__pad"${coarse || innerWidth < 860 ? '' : ' hidden'}>
        <button type="button" data-d="0,-1" aria-label="Up">^</button><button type="button" data-d="-1,0" aria-label="Left">&lt;</button><button type="button" data-d="1,0" aria-label="Right">&gt;</button><button type="button" data-d="0,1" aria-label="Down">v</button>
      </div>
      <div class="maze__card" hidden></div>`;
    document.body.appendChild(el);
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    const msg = el.querySelector('.maze__msg'), hearts = el.querySelector('.maze__hearts'), card = el.querySelector('.maze__card');
    const heartUrl = bake(HEART, { r: '#ff4d6d' }).toDataURL();

    const P = colours();
    const meFrames = [false, true].map((flip) => ME.map((rows) => bake(rows, { h: P.h, s: P.s, e: P.e, c: P.c, i: P.i, p: P.p, o: P.o }, '#f8efe6', flip)));
    const door = bake(DOOR, { k: '#0c2a16', d: '#3a9d4f', y: '#ffcf3f' }, '#a7f0c0');

    let g, bg, start, exit, foes, mePos, lives, inv, seen, ended = false, won = false, t = 0, last = performance.now(), raf = 0, scale = 1;
    const say = (s) => { msg.textContent = s; };
    const showHearts = () => { hearts.innerHTML = Array.from({ length: 3 }, (_, i) => `<i style="background-image:url(${heartUrl})" class="${i < lives ? '' : 'is-gone'}"></i>`).join(''); hearts.setAttribute('aria-label', `${lives} of 3 hearts left`); };

    function newMaze() {
      const pad = coarse || innerWidth < 860 ? 170 : 40;
      const aw = innerWidth - 24, ah = innerHeight - 70 - pad;
      const cx = Math.max(4, Math.min(13, Math.floor((aw / 32 - 1) / 2))), cy = Math.max(4, Math.min(9, Math.floor((ah / 32 - 1) / 2)));
      g = carve(cx, cy);
      bg = paintMaze(g);
      start = [1, 1];
      const d = distances(g, 1, 1);
      let far = 0;
      for (let y = 1; y < g.length; y += 2) for (let x = 1; x < g[0].length; x += 2) if (d[y][x] > far) { far = d[y][x]; exit = [x, y]; }
      // the door: a long walk away, and far across the maze too, never just behind a wall from you
      let across = -1;
      for (let y = 1; y < g.length; y += 2) for (let x = 1; x < g[0].length; x += 2) {
        const e = Math.hypot(x - 1, y - 1);
        if (d[y][x] >= far * 0.6 && e > across) { across = e; exit = [x, y]; }
      }
      const spots = [];
      for (let y = 1; y < g.length; y += 2) for (let x = 1; x < g[0].length; x += 2) if (d[y][x] >= Math.max(8, far * 0.3) && !(x === exit[0] && y === exit[1])) spots.push([x, y]);
      spots.sort(() => Math.random() - 0.5);
      const kinds = FOES.slice().sort(() => Math.random() - 0.5);
      const n = Math.max(3, Math.min(9, Math.round((cx * cy) / 11)));
      foes = spots.slice(0, n).map(([x, y], i) => ({ ...kinds[i % kinds.length], x, y, tx: x, ty: y, dir: null, img: null }));
      foes.forEach((f) => { f.img = bake(f.rows, f.pal, f.rim || INK); });
      mePos = { x: 1, y: 1, tx: 1, ty: 1, dir: null, want: null, face: 1 };
      lives = 3; inv = 0; ended = false; won = false;
      seen = g.map((r) => r.map(() => 0));
      cv.width = bg.width; cv.height = bg.height;
      ctx.imageSmoothingEnabled = false;
      layout();
      showHearts();
      say(coarse ? 'Find the door. Swipe, or use the pad.' : 'Find the door. Arrow keys or WASD.');
      card.hidden = true;
    }
    function layout() {
      const pad = coarse || innerWidth < 860 ? 170 : 40;
      const aw = innerWidth - 24, ah = innerHeight - 70 - pad;
      scale = Math.max(1, Math.floor(Math.min(aw / cv.width, ah / cv.height)));
      cv.style.width = `${cv.width * scale}px`; cv.style.height = `${cv.height * scale}px`;
    }

    const open = (x, y) => g[y]?.[x] === 0;
    // walk an actor towards its next tile; at each tile centre `choose` picks where next
    function step(a, speed, dt, choose) {
      let left = speed * dt;
      for (let guard = 0; left > 1e-6 && guard < 8; guard++) {
        const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.abs(dx) + Math.abs(dy);
        if (dist < 1e-6) {
          a.x = a.tx; a.y = a.ty;
          const n = choose(a);
          if (!n) { a.dir = null; return; }
          a.dir = n; a.tx = a.x + n[0]; a.ty = a.y + n[1];
          continue;
        }
        const m = Math.min(left, dist);
        a.x += Math.sign(dx) * m; a.y += Math.sign(dy) * m; left -= m;
      }
    }
    const chooseMe = (a) => {
      if (a.want && open(a.x + a.want[0], a.y + a.want[1])) return a.want;
      if (a.dir && open(a.x + a.dir[0], a.y + a.dir[1])) return a.dir;
      return null;
    };
    const sees = (f) => {
      const mx = Math.round(mePos.x), my = Math.round(mePos.y);
      if (mx !== f.x && my !== f.y) return null;
      const dx = Math.sign(mx - f.x), dy = Math.sign(my - f.y);
      if (Math.abs(mx - f.x) + Math.abs(my - f.y) > 7) return null;
      for (let x = f.x, y = f.y; x !== mx || y !== my; x += dx, y += dy) if (!open(x, y)) return null;
      return [dx, dy];
    };
    const chooseFoe = (f) => {
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => open(f.x + dx, f.y + dy));
      if (f.chase) { const s = sees(f); if (s && (s[0] || s[1]) && open(f.x + s[0], f.y + s[1])) return s; }
      const fwd = f.dir ? opts.filter(([dx, dy]) => !(dx === -f.dir[0] && dy === -f.dir[1])) : opts;
      const pool = fwd.length ? fwd : opts;
      return pool[(Math.random() * pool.length) | 0];
    };
    function want(d) {
      if (ended) return;
      const a = mePos;
      a.want = d;
      if (d[0]) a.face = d[0];
      // turning straight back can happen between tiles
      if (a.dir && d[0] === -a.dir[0] && d[1] === -a.dir[1]) { a.tx -= a.dir[0]; a.ty -= a.dir[1]; a.dir = d; }
    }

    function hit(f) {
      lives--; inv = 1.6;
      showHearts();
      sfx.land?.();
      say(`${f.line}. Back to the start.`);
      el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit');
      Object.assign(mePos, { x: start[0], y: start[1], tx: start[0], ty: start[1], dir: null, want: null });
      if (lives <= 0) { ended = true; showCard('lose'); }
    }
    function showCard(kind) {
      card.hidden = false;
      if (kind === 'lose') {
        card.innerHTML = '<b>Out of hearts</b><span>The things I made got you. Try a new maze?</span><div><button type="button" data-act="again">New maze</button><button type="button" data-act="quit">Give up</button></div>';
        card.querySelector('[data-act="again"]').focus();
      } else {
        card.innerHTML = '<b>You got out</b><span>Hold on. The building is coming back.</span>';
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; t += dt;
      if (!ended) {
        step(mePos, SPEED, dt, chooseMe);
        foes.forEach((f) => step(f, f.speed, dt, chooseFoe));
        // reaching the door counts even with something standing next to it
        if (Math.hypot(mePos.x - exit[0], mePos.y - exit[1]) < 0.3) {
          ended = true; won = true;
          sfx.ding(); say('You found the door.');
          showCard('win');
          setTimeout(() => finish('win'), 1500);
        } else if (inv > 0) inv -= dt;
        else for (const f of foes) if (Math.hypot(f.x - mePos.x, f.y - mePos.y) < 0.62) { hit(f); break; }
      }
      draw();
    }
    function draw() {
      ctx.drawImage(bg, 0, 0);
      // the portal he fell out of, still turning
      const [sx, sy] = start;
      for (let i = 0; i < 10; i++) {
        const a = t * 4 + (i / 10) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? '#7fe0ff' : '#8e5bd6';
        ctx.fillRect(Math.floor(sx * T + 4 + Math.cos(a) * 2.6), Math.floor(sy * T + 4 + Math.sin(a) * 3.2), 1, 1);
      }
      for (const f of foes) ctx.drawImage(f.img, Math.round(f.x * T) - 1, Math.round(f.y * T) - 1 - (Math.floor(t * 5 + f.x) % 2));
      const moving = mePos.dir && !ended;
      if (!(inv > 0 && Math.floor(t * 12) % 2)) ctx.drawImage(meFrames[mePos.face < 0 ? 1 : 0][moving ? Math.floor(t * 8) % 2 : 0], Math.round(mePos.x * T) - 1, Math.round(mePos.y * T) - 1);
      // darkness beyond his light; corridors he has seen stay dimly remembered
      const mx = mePos.x, my = mePos.y;
      for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
        const d = Math.hypot(x - mx, y - my);
        if (d <= R_LIGHT) { seen[y][x] = 1; continue; }
        const a = Math.min(seen[y][x] ? 0.42 : 0.72, Math.ceil(d - R_LIGHT) * 0.24);
        ctx.fillStyle = `rgba(8, 5, 16, ${a})`;
        ctx.fillRect(x * T, y * T, T, T);
      }
      // the way out always shows, and glows
      const [ex, ey] = exit;
      ctx.fillStyle = `rgba(124, 240, 160, ${0.25 + 0.2 * (Math.floor(t * 3) % 2)})`;
      ctx.fillRect(ex * T - 2, ey * T - 2, T + 4, T + 4);
      ctx.drawImage(door, ex * T - 1, ey * T - 1);
    }

    function finish(result) {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      removeEventListener('keydown', onKey, true);
      removeEventListener('resize', layout);
      removeEventListener('hashchange', onHash);
      removeEventListener('pointerup', onUp);
      el.classList.add('is-leaving');
      done({ result, overlay: el });
    }
    let finished = false;
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); finish('quit'); return; }
      const d = DIRS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (d) { e.preventDefault(); e.stopPropagation(); want(d); }
    };
    const onHash = () => finish('quit');
    addEventListener('keydown', onKey, true);
    addEventListener('resize', layout);
    addEventListener('hashchange', onHash);
    // swipes on the maze, and the pad
    let sw = null;
    el.querySelector('.maze__stage').addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointermove', (e) => {
      if (!sw) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      want(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
      sw = { x: e.clientX, y: e.clientY };
    });
    const onUp = () => { sw = null; };
    addEventListener('pointerup', onUp);
    el.querySelectorAll('.maze__pad button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); want(b.dataset.d.split(',').map(Number)); }));
    // the page underneath must not scroll while you play
    const stop = (e) => e.preventDefault();
    el.addEventListener('wheel', stop, { passive: false });
    el.addEventListener('touchmove', stop, { passive: false });
    el.querySelector('.maze__quit').addEventListener('click', () => finish('quit'));
    card.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'again') { newMaze(); el.focus(); }
      if (act === 'quit') finish('quit');
    });

    newMaze();
    el.focus();
    raf = requestAnimationFrame(frame);
    // for the site's own tests only: a test can set window.__mazeTest and walk straight to the door
    if (window.__mazeTest === true) window.__maze = { toDoor: () => Object.assign(mePos, { x: exit[0], y: exit[1], tx: exit[0], ty: exit[1] }), size: () => [g[0].length, g.length, foes.length], exit: () => exit.slice(), grid: () => g.map((r) => r.join('')).join('/') };
  });
}

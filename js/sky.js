// The sky behind the building.
//
// One small canvas, drawn a few screen pixels per pixel so it matches little Me,
// stretched behind the page. It follows the day and night dial: blue by day,
// dusk in the evening, stars and a moon at night. Two mountain ranges rise as
// you go down the tower, and under the street there is soil with a worm in it.
// Things fly around behind the tower: birds (bats after dark), a long dragon
// that breathes fire, a saucer with someone in it, and a one eyed flapper. A
// monster looks over the hills now and then. Click any of them.

import { reduced } from './stage.js';
import { sfx } from './sfx.js';

const cv = document.getElementById('sky');
const g = cv.getContext('2d', { alpha: false });
const rand = Math.random;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

let U = 3, CW = 0, CH = 0;      // screen pixels per sky pixel, canvas size in sky pixels
let on = false, night = 0, nightKey = -1, needsDraw = true;
let T = 0;                      // seconds since the sky started

// ------------------------------------------------------------------ colour
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
// day, dusk, night: the dial's --night runs 0 (day) through 0.5 (dusk) to 1 (night)
const tri = (d, k, n, x) => (x < 0.5 ? mix(d, k, x * 2) : mix(k, n, (x - 0.5) * 2));
const set3 = (d, k, n, x) => d.map((_, i) => tri(d[i], k[i], n[i], x));

const PAL = {
  sky: [['#3f8fd8', '#5ba3e3', '#7bb9ec', '#9fcdf2', '#c3e1f7', '#e3f2fb'],
    ['#2f3170', '#5a3f86', '#9a4f8a', '#d8707f', '#f3a07a', '#fbcf96'],
    ['#05061a', '#0a0d2b', '#11143a', '#191b48', '#221f55', '#2b2560']],
  cloud: [['#ffffff', '#eef5fc', '#c8d8ea'], ['#ffe6d6', '#f2b8a6', '#b9879a'], ['#5a5f8c', '#40466f', '#2c3155']],
  far: [['#a3b7da', '#8399c2', '#f4f8fd'], ['#8f74a2', '#6d5687', '#f6d8da'], ['#2b2e5a', '#202347', '#8d92c0']],
  near: [['#62a35d', '#4a8549', '#2f6b3c', '#225130', '#6b4a2e'], ['#5e6c5f', '#4b564f', '#34453b', '#27352d', '#4a3a30'], ['#1e3631', '#172b27', '#10211d', '#0b1714', '#1d1712']],
  soil: [['#7a4e33', '#6a422b', '#8b5b3c', '#9c8f80', '#c4b9aa', '#4f9d4f', '#e9e1cf'], ['#5e3d2b', '#523523', '#6d4732', '#7c726a', '#9e9488', '#3f7a46', '#cfc6b4'], ['#3a261b', '#311f15', '#45301f', '#55504a', '#6c665f', '#24503a', '#8d877a']],
  kaiju: [['#3e6266', '#2b4649', '#d9efe2', '#ffcf3f'], ['#3a4a55', '#29353e', '#d8d0d8', '#ff9f43'], ['#1b2b30', '#121e22', '#7f9aa0', '#ff4fa3']],
  bird: [['#2a2d44'], ['#2b2236'], ['#120f22']],
};
let C = {};                     // the colours for the current time of day
let skyPattern = null;
const SPR = {};                 // sprites rendered for the current time of day

// ------------------------------------------------------------------ sprites
// one character per pixel; '.' is empty
const map = (rows) => rows;
const FLAPPER = [
  map(['w...............w', 'ww.............ww', 'wWw...kkkkk...wWw', '.wWw.kpppppk.wWw.', '..wWkpeeeeepkWw..', '...kppeiieeppk...', '...kppeeeeeppk...', '....kPPPPPPPk....', '.....kPtPtPk.....', '......kkkkk......']),
  map(['.................', '.................', '......kkkkk......', '.....kpppppk.....', '....kpeeeeepk....', 'wWwkppeiieeppkwWw', 'wWwkppeeeeeppkwWw', '.wWwkPPPPPPPkwWw.', '..ww.kPtPtPk.ww..', '......kkkkk......']),
];
const UFO = map(['.......kkkkk.......', '......kdddddk......', '.....kddaaaddk.....', '.....kdaAaAadk.....', '...kkkkkkkkkkkkk...', '.kkmmmmmmmmmmmmmkk.', 'kmm1mm2mm3mm1mm2mmk', '.kkMMMMMMMMMMMMMkk.', '....kkkkkkkkkkk....']);
const BIRD = [['k...k', '.k.k.', '..k..'], ['.....', 'kkkkk', '..k..'], ['.....', '..k..', 'kk.kk']];
const BAT = [['k.....k', 'kk...kk', '.kkkkk.', '..k.k..'], ['.......', '.kk.kk.', 'kkkkkkk', 'k.k.k.k']];
const PINE = map(['..t..', '.tTt.', '..t..', '.ttT.', 'ttttT', '.tTT.', 'tttTT', '..w..']);
const BONE = map(['bb.......bb', 'bbbbbbbbbbb', 'bb.......bb']);

function sprite(rows, pal) {
  const c = document.createElement('canvas');
  c.width = rows[0].length; c.height = rows.length;
  const x = c.getContext('2d');
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } });
  return c;
}

// a puffy cloud: circles along a base, shaded from above
function cloudSprite(w, seed, cols) {
  const r = mulberry(seed);
  const h = Math.round(w * 0.45);
  const blobs = [];
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const rad = (0.18 + r() * 0.16) * w * (i === 0 || i === n - 1 ? 0.75 : 1);
    blobs.push({ x: w * (0.15 + 0.7 * (i / (n - 1))) + (r() - 0.5) * 4, y: h - rad * 0.85, r: rad });
  }
  const inside = (x, y) => y <= h - 1 && blobs.some((b) => (x - b.x) ** 2 + (y - b.y) ** 2 <= b.r * b.r);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!inside(i + 0.5, j + 0.5)) continue;
    x.fillStyle = !inside(i + 0.5, j - 1.5) ? cols[0] : (!inside(i + 0.5, j + 2.5) || j >= h - 2) ? cols[2] : cols[1];
    x.fillRect(i, j, 1, 1);
  }
  return c;
}

function mulberry(s) {
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// a body that follows its head: points are kept one pixel apart, whatever the frame rate
function follow(trail, x, y, max) {
  const h = trail[0];
  if (!h || Math.hypot(x - h.x, y - h.y) >= 1) trail.unshift({ x, y });
  if (trail.length > max) trail.length = max;
}

// a crisp filled disc, row by row
function disc(x, y, r, col) {
  g.fillStyle = col;
  x = Math.round(x); y = Math.round(y);
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.35);
    g.fillRect(x - w, y + dy, 2 * w + 1, 1);
  }
}

function retint() {
  const n = night;
  C = {
    cloud: set3(...PAL.cloud, n), far: set3(...PAL.far, n), near: set3(...PAL.near, n),
    soil: set3(...PAL.soil, n), kaiju: set3(...PAL.kaiju, n), bird: set3(...PAL.bird, n)[0],
  };
  // the sky: ten flat bands, blended from the palette, with a two row dither seam where
  // one band meets the next, the way a pixel artist would paint it
  const stops = set3(...PAL.sky, n);
  const NB = 10;
  const bands = [];
  for (let i = 0; i < NB; i++) { const f = (i / (NB - 1)) * (stops.length - 1); const k = Math.min(stops.length - 2, Math.floor(f)); bands.push(mix(stops[k], stops[k + 1], f - k)); }
  const pc = document.createElement('canvas');
  pc.width = 2; pc.height = Math.max(2, CH);
  const px = pc.getContext('2d');
  const rows = pc.height / NB;
  for (let y = 0; y < pc.height; y++) {
    const b = Math.min(NB - 1, Math.floor(y / rows));
    const into = (b + 1) * rows - y;           // rows left before the next band starts
    for (let x = 0; x < 2; x++) {
      const seam = b < NB - 1 && into <= 2 && (x + y) % 2 === (into <= 1 ? 0 : 1) && (into <= 1 || x === 0);
      px.fillStyle = seam ? bands[b + 1] : bands[b];
      px.fillRect(x, y, 1, 1);
    }
  }
  skyPattern = g.createPattern(pc, 'repeat');
  SPR.clouds = [18, 26, 34, 44, 30].map((w, i) => cloudSprite(w, 11 + i * 7, C.cloud));
  SPR.birds = BIRD.map((f) => sprite(f, { k: C.bird }));
  SPR.bats = BAT.map((f) => sprite(f, { k: C.bird }));
  SPR.pine = sprite(PINE, { t: C.near[2], T: C.near[3], w: C.near[4] });
  SPR.bone = sprite(BONE, { b: C.soil[6] });
  const fp = { k: '#2a1640', p: '#8e5bd6', P: '#6a3fb0', w: '#c42a6f', W: '#ff4fa3', e: '#fbfaf6', i: '#1b1a22', t: '#fbfaf6' };
  SPR.flapper = FLAPPER.map((f) => sprite(f, fp));
  SPR.flapperBlink = FLAPPER.map((f) => sprite(f, { ...fp, e: '#6a3fb0', i: '#2a1640' }));
  const lights = ['#ff4fa3', '#ffcf3f', '#3ff0e0'];
  const up = { k: '#1d1922', d: '#a9eef2', a: '#7ee36b', A: '#14121a', m: '#c3ccd8', M: '#8a95a6' };
  SPR.ufo = [0, 1, 2].map((s) => sprite(UFO, { ...up, 1: lights[s % 3], 2: lights[(s + 1) % 3], 3: lights[(s + 2) % 3] }));
  SPR.ufoBlink = sprite(UFO, { ...up, A: '#7ee36b', 1: lights[0], 2: lights[1], 3: lights[2] });
}

// ------------------------------------------------------------------ the land
let farRidge = [], nearRidge = [], farPeak = [], trees = [], stars = [], stones = [];
function ridge(n, rough, seed) {
  const r = mulberry(seed);
  let size = 1; while (size < n) size *= 2;
  const h = new Array(size + 1).fill(0);
  h[0] = r(); h[size] = r();
  for (let step = size, amp = 1; step > 1; step /= 2, amp *= rough) {
    for (let i = step / 2; i < size; i += step) h[i] = (h[i - step / 2] + h[i + step / 2]) / 2 + (r() - 0.5) * amp;
  }
  const lo = Math.min(...h), hi = Math.max(...h);
  return h.slice(0, n + 1).map((v) => (v - lo) / (hi - lo || 1));
}

function resize() {
  U = innerWidth >= 900 ? 3 : 2;
  CW = Math.ceil(innerWidth / U); CH = Math.ceil(innerHeight / U);
  cv.width = CW; cv.height = CH;
  cv.style.width = CW * U + 'px'; cv.style.height = CH * U + 'px';
  const smooth = (a) => a.map((v, i) => ((a[i - 1] ?? v) + v + (a[i + 1] ?? v)) / 3);
  farRidge = smooth(ridge(CW, 0.58, 3));
  nearRidge = smooth(smooth(ridge(CW, 0.5, 9)));
  // the light comes from the left, so each peak's right hand face is in shade:
  // every column on a falling stretch remembers the peak it falls from
  farPeak = new Int16Array(CW).fill(-1);
  for (let x = 1, p = -1; x < CW; x++) {
    if (farRidge[x] > farRidge[x - 1]) p = -1;
    else if (p < 0) p = x - 1;
    farPeak[x] = p;
  }
  const r = mulberry(21);
  trees = []; for (let x = 2; x < CW - 2; x += 3 + Math.floor(r() * 7)) if (r() < 0.6) trees.push(x);
  stars = []; for (let i = 0; i < Math.round(CW * CH / 260); i++) stars.push({ x: Math.floor(r() * CW), y: Math.floor(r() * CH * 0.85), p: r() * 6.28, b: r() });
  stones = []; for (let i = 0; i < Math.round(CW / 9); i++) stones.push({ x: Math.floor(r() * CW), y: 6 + Math.floor(r() * 150), w: 2 + Math.floor(r() * 3), h: 1 + Math.floor(r() * 2) });
  retint();
  needsDraw = true;
}

// ------------------------------------------------------------------ who lives here
const clouds = [];
for (let i = 0; i < 14; i++) clouds.push({ x: rand(), y: rand(), s: Math.floor(rand() * 5), v: 1.2 + rand() * 2.8, near: i % 3 === 0 });
const flocks = [];
const sparks = [];              // fire, tractor beam glitter, shooting stars
let dragon = null, dragonAt = 3.5;
// things that fly live in the sky, not on the screen: the sky scrolls past at this
// fraction of the page's speed, so they drift by as you scroll, like the clouds
const FLY = 0.35;
let OY = 0;                     // how far the sky has scrolled, in sky pixels
const view = () => (scrollY * FLY) / U;
const LOOP = 3.2;            // seconds for the dragon to fly one loop, when you click it
let ufo = null, ufoAt = 9;
const flapper = { x: 0.2, y: 0.25, vx: 0, vy: 0, tx: 0.3, ty: 0.2, next: 0, blinkAt: 2, spin: 0 };
const kaiju = { phase: 'down', t: 0, wait: 7, side: 1, roar: 0, blinkAt: 1 };
const worm = { x: 0.1, dir: 1, trail: [], t: 0 };
let flockAt = 1.5, shootingAt = 4;
let hits = [];                  // what can be clicked this frame, in screen pixels

function spawnFlock() {
  const dir = rand() < 0.5 ? 1 : -1;
  const n = 3 + Math.floor(rand() * 4);
  const members = [];
  for (let i = 0; i < n; i++) members.push({ dx: -dir * i * (5 + rand() * 2), dy: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 3 + rand() * 2, ph: rand() * 3 });
  flocks.push({ dir, x: dir > 0 ? -10 : CW + 10, y: view() + CH * (0.08 + rand() * 0.45), v: 16 + rand() * 10, members, scatter: 0 });
}

function spawnDragon() {
  const dir = rand() < 0.5 ? 1 : -1;
  const y = view() + CH * (0.18 + rand() * 0.38);
  dragon = { x: dir > 0 ? -14 : CW + 14, y, y0: y, dir, base: dir > 0 ? 0 : Math.PI, ang: dir > 0 ? 0 : Math.PI, v: 34, t: 0, trail: [], loop: 0, fire: 0, fireAt: 1.2 + rand() * 2 };
}

// somewhere you can actually see: the middle of a wide gutter, or anywhere when there is none
function openX() {
  const b = document.querySelector('#view .building')?.getBoundingClientRect();
  const gl = b ? b.left : 0, gr = b ? innerWidth - b.right : 0;
  const sides = [];
  if (gl >= 120) sides.push([18, gl - 18]);
  if (gr >= 120) sides.push([innerWidth - gr + 18, innerWidth - 18]);
  if (!sides.length) return (0.12 + rand() * 0.76) * CW;
  const [a, b2] = sides[(rand() * sides.length) | 0];
  return (a + rand() * (b2 - a)) / U;
}

function spawnUfo() {
  const hx = openX();
  const sx = hx < CW / 2 ? -20 : CW + 20;
  const top = view();
  ufo = { phase: 'in', t: 0, sx, sy: top - 12, hx, hy: top + CH * (0.12 + rand() * 0.25), x: sx, y: top - 12, beam: 0, light: 0, blinkAt: 1 };
}

// ------------------------------------------------------------------ update
function update(dt) {
  T += dt;
  for (const c of clouds) { c.x += (c.v * dt) / CW; if (c.x > 1.15) { c.x = -0.15; c.y = rand(); c.s = Math.floor(rand() * 5); } }

  if (reduced) return;

  // birds, or bats after dark
  if (T > flockAt && flocks.length < 2) { spawnFlock(); flockAt = T + 6 + rand() * 6; }
  for (let i = flocks.length - 1; i >= 0; i--) {
    const f = flocks[i];
    f.x += f.dir * f.v * (1 + f.scatter * 1.5) * dt;
    if (f.scatter) { f.scatter = Math.max(0, f.scatter - dt * 0.4); for (const m of f.members) { m.dy -= dt * 14 * f.scatter * (m.ph > 1.5 ? 1 : -0.4); } }
    if ((f.dir > 0 && f.x - 60 > CW) || (f.dir < 0 && f.x + 60 < 0)) flocks.splice(i, 1);
  }

  // the dragon
  if (!dragon && T > dragonAt) spawnDragon();
  if (dragon) {
    const d = dragon;
    d.t += dt;
    if (d.loop > 0) { d.loop -= dt; d.ang += (Math.PI * 2 / LOOP) * dt * -d.dir; if (d.loop <= 0) { d.loop = -1; d.ang = d.base; } }
    else d.ang = d.base + Math.sin(d.t * 1.7) * 0.32;
    if (d.fire <= 0 && d.t > d.fireAt) { d.fire = 0.9; d.fireAt = d.t + 2.5 + rand() * 3; }
    d.fire -= dt;
    const v = d.v * (d.loop > 0 ? 1.8 : 1);
    d.x += Math.cos(d.ang) * v * dt; d.y += Math.sin(d.ang) * v * dt;
    d.y = clamp(d.y, d.y0 - CH * 0.35, d.y0 + CH * 0.35);
    follow(d.trail, d.x, d.y, 100);
    if (d.fire > 0) {
      const dir = Math.cos(d.ang) >= 0 ? 1 : -1;
      for (let k = 0; k < 3; k++) sparks.push({ x: d.x + dir * 9, y: d.y + 2, vx: dir * (45 + rand() * 35), vy: (rand() - 0.5) * 18, life: 0.35 + rand() * 0.3, age: 0, kind: 'fire' });
    }
    if ((d.x < -60 && d.dir < 0) || (d.x > CW + 60 && d.dir > 0)) { dragon = null; dragonAt = T + 14 + rand() * 12; }
  }

  // the saucer
  if (!ufo && T > ufoAt) spawnUfo();
  if (ufo) {
    const u = ufo;
    u.t += dt; u.light += dt;
    if (u.phase === 'in') {
      const k = clamp(u.t / 1.3); const e = 1 - (1 - k) ** 3;
      u.x = u.sx + (u.hx - u.sx) * e; u.y = u.sy + (u.hy - u.sy) * e;
      if (k >= 1) { u.phase = 'hover'; u.t = 0; }
    } else if (u.phase === 'hover') {
      u.x = u.hx + Math.sin(u.t * 0.9) * 6; u.y = u.hy + Math.sin(u.t * 2.2) * 2;
      u.beam = u.t > 1.5 && u.t < 4.5 ? Math.min(1, u.beam + dt * 3) : Math.max(0, u.beam - dt * 3);
      if (u.beam > 0.3 && rand() < 0.5) sparks.push({ x: u.x - 6 + rand() * 12 + (rand() - 0.5) * 14, y: u.y + 40 + rand() * 20, vx: 0, vy: -20 - rand() * 15, life: 1.2, age: 0, kind: 'glint' });
      if (u.t > 6.5) { u.phase = 'out'; u.t = 0; u.sx = u.x; u.sy = u.y; u.ex = rand() < 0.5 ? -40 : CW + 40; u.ey = view() - 30; }
    } else {
      const k = clamp(u.t / 0.7); const e = k * k * k;
      u.x = u.sx + (u.ex - u.sx) * e; u.y = u.sy + (u.ey - u.sy) * e;
      if (k >= 1) { ufo = null; ufoAt = T + 20 + rand() * 14; }
    }
  }

  // the flapper wanders between points of the sky
  const fl = flapper;
  if (fl.yy === undefined) fl.yy = view() + CH * 0.25;
  if (T > fl.next) { fl.tx = clamp(openX() / CW, 0.03, 0.97); fl.ty = view() + CH * (0.06 + rand() * 0.5); fl.next = T + 2.5 + rand() * 3; }
  fl.vx += ((fl.tx - fl.x) * 0.6 - fl.vx) * dt * 1.4; fl.vy += ((fl.ty - fl.yy) * 0.6 - fl.vy) * dt * 1.4;
  fl.x += fl.vx * dt; fl.yy += fl.vy * dt;
  fl.spin = Math.max(0, fl.spin - dt);

  // the monster behind the hills: rise, look around, roar, sink
  const kj = kaiju; kj.t += dt; kj.roar = Math.max(0, kj.roar - dt);
  if (kj.phase === 'down' && kj.t > kj.wait) { kj.phase = 'up'; kj.t = 0; kj.side = rand() < 0.5 ? -1 : 1; }
  else if (kj.phase === 'up' && kj.t > 1.6) { kj.phase = 'look'; kj.t = 0; }
  else if (kj.phase === 'look') { if (kj.t > 1.2 && kj.t < 1.25 && !kj.roared) { kj.roar = 1; kj.roared = true; } if (kj.t > 3.6) { kj.phase = 'sink'; kj.t = 0; kj.roared = false; } }
  else if (kj.phase === 'sink' && kj.t > 1.6) { kj.phase = 'down'; kj.t = 0; kj.wait = 9 + rand() * 9; }

  // the worm, swimming through the dirt
  worm.t += dt; worm.x += worm.dir * 0.035 * dt;
  if (worm.x > 0.95) worm.dir = -1; if (worm.x < 0.05) worm.dir = 1;

  // a shooting star now and then after dark
  if (night > 0.6 && T > shootingAt) { sparks.push({ x: rand() * CW * 0.8, y: rand() * CH * 0.3, vx: 120, vy: 55, life: 0.7, age: 0, kind: 'star' }); shootingAt = T + 5 + rand() * 9; }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.kind === 'fire') { s.vy -= 20 * dt; s.vx *= 0.97; }
    if (s.age > s.life) sparks.splice(i, 1);
  }
}

// ------------------------------------------------------------------ draw
function draw() {
  hits = [];
  const s = scrollY, H = innerHeight;
  OY = Math.round(view());
  const bld = document.querySelector('#view .building')?.getBoundingClientRect();
  const street = document.querySelector('#view .street')?.getBoundingClientRect();
  const gl = bld ? bld.left : 0, gr = bld ? innerWidth - bld.right : 0;

  g.fillStyle = skyPattern; g.fillRect(0, 0, CW, CH);

  // stars and a shooting star
  const sa = clamp((night - 0.35) / 0.4);
  if (sa > 0) for (const st of stars) {
    const a = sa * (0.45 + 0.55 * Math.sin(T * (1 + st.b) + st.p) ** 2);
    g.globalAlpha = a; g.fillStyle = st.b > 0.85 ? '#fff3c4' : '#e9ecff';
    g.fillRect(st.x, st.y, 1, 1);
    if (st.b > 0.93) { g.fillRect(st.x - 1, st.y, 3, 1); g.fillRect(st.x, st.y - 1, 1, 3); }
  }
  g.globalAlpha = 1;

  // the sun by day and the moon by night, in the right hand gutter when there is room
  const cx = gr > 60 ? (innerWidth - gr / 2) / U : CW * 0.86, cy = (H * 0.14 - s * 0.03) / U;
  const sunA = clamp(1 - night * 1.8), moonA = clamp((night - 0.45) * 2.2);
  if (sunA > 0 && cy > -20) {
    g.globalAlpha = sunA * 0.35; disc(cx, cy, 12, '#fff2b0');
    g.globalAlpha = sunA; disc(cx, cy, 8, '#ffcf3f'); disc(cx - 2, cy - 2, 4, '#fff1a8');
  }
  if (moonA > 0 && cy > -20) {
    g.globalAlpha = moonA * 0.25; disc(cx, cy, 11, '#cfd3ff');
    g.globalAlpha = moonA; disc(cx, cy, 7, '#f1ecd9');
    g.fillStyle = '#d4ccb3'; g.fillRect(Math.round(cx) - 3, Math.round(cy) - 1, 2, 2); g.fillRect(Math.round(cx) + 2, Math.round(cy) + 2, 2, 1); g.fillRect(Math.round(cx), Math.round(cy) - 4, 1, 1);
  }
  g.globalAlpha = 1;

  // far clouds drift slower and sit lower as you go down
  const pageH = document.documentElement.scrollHeight;
  const drawClouds = (near) => {
    for (const c of clouds) {
      if (c.near !== near) continue;
      const sp = SPR.clouds[c.s];
      const f = near ? 0.4 : 0.2;
      const span = (pageH * f + H) / U;
      const y = Math.round(c.y * span - (s * f) / U);
      if (y < -sp.height || y > CH) continue;
      g.drawImage(sp, Math.round(c.x * (CW + 60) - 30), y);
    }
  };
  drawClouds(false);

  // the mountains: their foot meets the street when the street comes into view
  let nearTop = null;
  if (street) {
    // by the bottom of the page both ranges stand on the street; higher up they
    // sink out of view more slowly than the page, so they read as far away
    const sEnd = Math.max(0, pageH - H), streetEnd = street.top + s - sEnd;
    const farB = (streetEnd + (sEnd - s) * 0.22) / U, nearB = (streetEnd + (sEnd - s) * 0.42) / U;
    const farMax = (0.4 * H) / U, nearMax = (0.2 * H) / U;
    if (farB - farMax < CH) {
      for (let x = 0; x < CW; x++) {
        const h = farRidge[x], top = Math.round(farB - h * farMax);
        g.fillStyle = C.far[0];
        g.fillRect(x, top, 1, CH - top);
        // the shaded face widens as it runs down from its peak
        const pk = farPeak[x];
        if (pk >= 0) { const len = Math.round((h - farRidge[pk]) * farMax + (x - pk) * 3.3); if (len > 0) { g.fillStyle = C.far[1]; g.fillRect(x, top, 1, len); } }
        if (h > 0.76) { g.fillStyle = C.far[2]; g.fillRect(x, top, 1, Math.max(1, Math.round((h - 0.76) * farMax * 0.3) + (x % 3 === 0 ? 1 : 0))); }
      }
    }
    drawKaiju(gl, gr, nearB, nearMax);
    if (nearB - nearMax < CH) {
      nearTop = (x) => Math.round(nearB - nearRidge[clamp(x, 0, CW - 1) | 0] * nearMax);
      for (let x = 0; x < CW; x++) {
        const top = nearTop(x);
        g.fillStyle = C.near[0];
        g.fillRect(x, top, 1, CH - top);
        if ((nearRidge[x + 2] ?? nearRidge[x]) < (nearRidge[x - 2] ?? nearRidge[x])) { g.fillStyle = C.near[1]; g.fillRect(x, top, 1, 4); }
      }
      for (const x of trees) g.drawImage(SPR.pine, x - 2, nearTop(x) - 7);
    }
  }

  drawFlocks();
  drawDragon();
  drawUfo();
  drawFlapper();
  drawSparks();
  drawClouds(true);

  // the ground under the street, with stones, an old bone and a worm
  if (street) {
    const G = Math.round((street.top + 18) / U);
    if (G < CH) {
      const so = C.soil;
      g.fillStyle = so[0]; g.fillRect(0, G, CW, CH - G);
      g.fillStyle = so[1]; g.fillRect(0, G + 16, CW, 3); g.fillRect(0, G + 58, CW, 4); g.fillRect(0, G + 120, CW, 3);
      g.fillStyle = so[2]; g.fillRect(0, G + 36, CW, 2); g.fillRect(0, G + 92, CW, 2);
      for (const st of stones) { if (G + st.y > CH) continue; g.fillStyle = so[3]; g.fillRect(st.x, G + st.y, st.w, st.h); g.fillStyle = so[4]; g.fillRect(st.x, G + st.y, 1, 1); }
      g.drawImage(SPR.bone, Math.round(CW * 0.06), G + 44);
      g.drawImage(SPR.bone, Math.round(CW * 0.9), G + 104);
      g.fillStyle = so[5]; g.fillRect(0, G - 1, CW, 2);
      const corner = document.querySelector('#view .cornerstone ol')?.getBoundingClientRect();
      drawWorm(corner ? Math.round((corner.bottom + 40) / U) : G + 60);
    }
  }
}

function drawKaiju(gl, gr, nearB, nearMax) {
  const kj = kaiju;
  if (kj.phase === 'down') return;
  const room = Math.max(gl, gr);
  if (room < 90) return;
  const side = gl > gr ? -1 : gr > gl ? 1 : kj.side;
  const x = Math.round((side < 0 ? gl / 2 : innerWidth - gr / 2) / U);
  const hill = Math.round(nearB - nearRidge[clamp(x, 0, CW - 1)] * nearMax);
  if (hill - 30 > CH) return;
  const k = kj.phase === 'up' ? clamp(kj.t / 1.6) : kj.phase === 'sink' ? 1 - clamp(kj.t / 1.6) : 1;
  const ease = k * k * (3 - 2 * k);
  const shake = kj.roar > 0 ? Math.round(Math.sin(T * 60)) : 0;
  const y = hill + 6 - Math.round(ease * 26) + shake;
  const [body, dark, spike, eye] = C.kaiju;
  // spikes, head, shoulders
  g.fillStyle = spike;
  for (const sx of [-6, 0, 6]) { g.fillRect(x + sx, y - 3, 1, 1); g.fillRect(x + sx - 1, y - 2, 3, 1); g.fillRect(x + sx - 2, y - 1, 5, 1); }
  g.fillStyle = dark; g.fillRect(x - 10, y, 21, 1); g.fillRect(x - 11, y + 1, 23, 16); g.fillRect(x - 15, y + 12, 31, 20);
  g.fillStyle = body; g.fillRect(x - 9, y + 1, 19, 1); g.fillRect(x - 10, y + 2, 21, 14); g.fillRect(x - 14, y + 13, 29, 19);
  // eyes, blinking now and then, glowing after dark
  const blink = (T % 4.3) < 0.15;
  const look = kj.phase === 'look' ? Math.round(Math.sin(kj.t * 1.8) * 2) : 0;
  if (!blink) { g.fillStyle = eye; g.fillRect(x - 6 + look, y + 6, 3, 2); g.fillRect(x + 4 + look, y + 6, 3, 2); }
  // mouth, wide open when it roars
  g.fillStyle = '#14101a';
  if (kj.roar > 0) {
    g.fillRect(x - 5, y + 10, 11, 5);
    g.fillStyle = '#fbfaf6'; for (let i = -4; i <= 4; i += 2) { g.fillRect(x + i, y + 10, 1, 1); g.fillRect(x + i + 1, y + 14, 1, 1); }
  } else g.fillRect(x - 4, y + 12, 9, 1);
  hits.push({ kind: 'kaiju', x0: (x - 15) * U, y0: (y - 3) * U, x1: (x + 16) * U, y1: (y + 20) * U });
}

function drawFlocks() {
  const bats = night > 0.6;
  for (const f of flocks) {
    for (const m of f.members) {
      const fr = Math.floor((T * 7 + m.ph) % 3);
      const sp = bats ? SPR.bats[fr % 2] : SPR.birds[fr];
      const x = Math.round(f.x + m.dx), y = Math.round(f.y + m.dy - OY + Math.sin(T * 2 + m.ph) * 1.5);
      g.drawImage(sp, x, y);
    }
    const xs = f.members.map((m) => f.x + m.dx), ys = f.members.map((m) => f.y + m.dy - OY);
    hits.push({ kind: 'flock', ref: f, x0: (Math.min(...xs) - 3) * U, y0: (Math.min(...ys) - 3) * U, x1: (Math.max(...xs) + 9) * U, y1: (Math.max(...ys) + 7) * U });
  }
}

function drawDragon() {
  const d = dragon;
  if (!d || d.trail.length < 2) return;
  g.save(); g.translate(0, -OY);
  const N = 30, gap = 3;
  const seg = [];
  for (let k = 0; k < N; k++) { const p = d.trail[Math.min(d.trail.length - 1, k * gap)]; seg.push(p); }
  const rad = (k) => Math.max(1, Math.round(4.6 * (1 - k / N) ** 0.55));
  const OUT = '#2a1a52', BODY = '#5b3fa8', HI = '#7d5ed0', BELLY = '#ffcf3f', SPINE = '#ff4fa3', CLAW = '#f4ecd8';
  // tail to neck: outline first, then fill, then belly and spines
  for (let k = N - 1; k >= 1; k--) disc(seg[k].x, seg[k].y, rad(k) + 1, OUT);
  for (let k = N - 1; k >= 1; k--) disc(seg[k].x, seg[k].y, rad(k), BODY);
  for (let k = N - 1; k >= 1; k--) {
    const r = rad(k), x = Math.round(seg[k].x), y = Math.round(seg[k].y);
    if (r >= 3) { g.fillStyle = BELLY; g.fillRect(x - 1, y + r - 1, 3, 1); g.fillStyle = HI; g.fillRect(x - 1, y - r + 1, 2, 1); }
    if (k % 3 === 0) { g.fillStyle = SPINE; g.fillRect(x, y - r - 2, 1, 2); }
    if (k === 7 || k === 17) { g.fillStyle = CLAW; g.fillRect(x - 2, y + r, 1, 2); g.fillRect(x + 1, y + r, 1, 2); }
  }
  // the head, facing the way it flies
  const h = seg[0], dir = Math.cos(d.ang) >= 0 ? 1 : -1;
  const x = Math.round(h.x), y = Math.round(h.y);
  disc(x, y, 6, OUT); disc(x + dir * 5, y + 1, 4, OUT);
  disc(x, y, 5, BODY); disc(x + dir * 5, y + 1, 3, BODY);
  g.fillStyle = HI; g.fillRect(x - 2, y - 4, 4, 1);
  g.fillStyle = CLAW; g.fillRect(x - dir * 3, y - 6, 1, 1); g.fillRect(x - dir * 4, y - 7, 1, 1); g.fillRect(x - dir * 5, y - 8, 1, 1); g.fillRect(x - dir * 1, y - 7, 1, 2);
  g.fillStyle = SPINE; for (let i = -1; i <= 2; i++) g.fillRect(x - dir * 6, y + i, 1, 1);
  g.fillStyle = '#3ff0e0'; g.fillRect(x + dir * 2 - (dir < 0 ? 1 : 0), y - 2, 2, 2);
  g.fillStyle = '#14101a'; g.fillRect(x + dir * 3 - (dir < 0 ? 0 : 0), y - 2, 1, 1);
  if (d.fire > 0) { g.fillStyle = '#14101a'; g.fillRect(x + dir * 4 - (dir < 0 ? 4 : 0), y + 2, 5, 2); }
  // whiskers, trailing back and waving
  g.fillStyle = CLAW;
  for (let i = 1; i <= 7; i++) g.fillRect(x + dir * (8 - i * 1.6) | 0, y + 3 + Math.round(Math.sin(T * 6 + i * 0.8) * 1.2) + (i > 3 ? 1 : 0), 1, 1);
  g.restore();
  hits.push({ kind: 'dragon', x0: (x - 9) * U, y0: (y - 9 - OY) * U, x1: (x + 10) * U, y1: (y + 8 - OY) * U });
}

function drawUfo() {
  const u = ufo;
  if (!u) return;
  const x = Math.round(u.x) - 9, y = Math.round(u.y - OY) - 4;
  if (u.beam > 0) {
    g.globalAlpha = 0.32 * u.beam + Math.sin(T * 20) * 0.04;
    g.fillStyle = '#fff6a8';
    for (let i = 0; i < 60; i++) { const w = 5 + Math.round(i * 0.3); g.fillRect(x + 9 - w, y + 9 + i, w * 2 + 1, 1); }
    g.globalAlpha = 1;
  }
  const blink = (u.light % 3.2) < 0.15;
  g.drawImage(blink ? SPR.ufoBlink : SPR.ufo[Math.floor(u.light * 5) % 3], x, y);
  hits.push({ kind: 'ufo', x0: (x - 2) * U, y0: (y - 2) * U, x1: (x + 21) * U, y1: (y + 11) * U });
}

function drawFlapper() {
  const f = flapper;
  if (f.yy === undefined) f.yy = view() + CH * 0.25;
  const x = Math.round(f.x * CW) - 8, y = Math.round(f.yy - OY + Math.sin(T * 3) * 2) - 5;
  const fr = Math.floor(T * (f.spin > 0 ? 16 : 8)) % 2;
  const blink = (T % 3.7) < 0.14;
  const sp = (blink ? SPR.flapperBlink : SPR.flapper)[fr];
  if (f.spin > 0) {
    g.save(); g.translate(x + 8, y + 5); g.scale(Math.cos(f.spin * 12) >= 0 ? 1 : -1, 1); g.drawImage(sp, -8, -5); g.restore();
  } else g.drawImage(sp, x, y);
  hits.push({ kind: 'flapper', x0: (x - 2) * U, y0: (y - 2) * U, x1: (x + 19) * U, y1: (y + 12) * U });
}

function drawSparks() {
  for (const s of sparks) {
    const k = s.age / s.life;
    const sy = s.kind === 'star' ? s.y : s.y - OY;
    if (s.kind === 'fire') { g.fillStyle = k < 0.25 ? '#fff1a8' : k < 0.5 ? '#ffcf3f' : k < 0.75 ? '#ff7a1a' : '#9a8d9e'; g.fillRect(Math.round(s.x), Math.round(sy), k < 0.6 ? 2 : 1, k < 0.6 ? 2 : 1); }
    else if (s.kind === 'glint') { g.globalAlpha = 1 - k; g.fillStyle = '#fffbe0'; g.fillRect(Math.round(s.x), Math.round(sy), 1, 1); g.globalAlpha = 1; }
    else if (s.kind === 'star') { g.globalAlpha = 1 - k; g.fillStyle = '#fff3c4'; for (let i = 0; i < 6; i++) g.fillRect(Math.round(s.x - i * 2), Math.round(sy - i), 1, 1); g.globalAlpha = 1; }
  }
}

function drawWorm(wy) {
  const w = worm;
  const x = w.x * CW, y = wy + Math.sin(w.t * 1.6) * 3;
  follow(w.trail, x, y, 70);
  const N = 12;
  for (let k = N - 1; k >= 0; k--) {
    const p = w.trail[Math.min(w.trail.length - 1, k * 5)];
    disc(p.x, p.y, 4, '#8a2f55');
    disc(p.x, p.y, 3, k % 2 ? '#ff8fb1' : '#f774a0');
  }
  const open = Math.sin(w.t * 4) > 0.3;
  const hx = Math.round(x + w.dir * 4), hy = Math.round(y);
  disc(hx, hy, 5, '#8a2f55'); disc(hx, hy, 4, '#ff8fb1');
  g.fillStyle = '#14101a'; g.fillRect(hx - 1, hy - 3, 1, 1); g.fillRect(hx + 1, hy - 3, 1, 1);
  if (open) { g.fillStyle = '#3a0f22'; g.fillRect(hx + w.dir * 2 - (w.dir < 0 ? 2 : 0), hy, 3, 3); g.fillStyle = '#fbfaf6'; g.fillRect(hx + w.dir * 3, hy, 1, 1); g.fillRect(hx + w.dir * 3, hy + 2, 1, 1); }
  hits.push({ kind: 'worm', x0: (hx - 7) * U, y0: (hy - 7) * U, x1: (hx + 7) * U, y1: (hy + 7) * U });
}

// ------------------------------------------------------------------ poking things
const empty = (el) => !el.closest('a, button, input, textarea, select, label, [data-prod], .lb, .obj, .panel, .notice, .sign__board, .floor, .tank, .street, .cornerstone ol, .cornerstone__stone, #stage, #me-hit');
function hitAt(x, y) { for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) return h; } return null; }
document.addEventListener('click', (e) => {
  if (!on || !empty(e.target)) return;
  const h = hitAt(e.clientX, e.clientY);
  if (!h) return;
  if (h.kind === 'dragon' && dragon) { dragon.fire = 1.4; if (dragon.loop <= 0) dragon.loop = LOOP; sfx.dragon(); }
  else if (h.kind === 'ufo' && ufo && ufo.phase !== 'out') { ufo.phase = 'out'; ufo.t = 0; ufo.sx = ufo.x; ufo.sy = ufo.y; ufo.ex = ufo.x < CW / 2 ? CW + 40 : -40; ufo.ey = view() - 30; sfx.whoosh(); }
  else if (h.kind === 'flapper') { flapper.spin = 0.8; flapper.vy -= 0.4 * CH; sfx.jump(); }
  else if (h.kind === 'flock') { h.ref.scatter = 1; sfx.blip(); }
  else if (h.kind === 'kaiju') { kaiju.roar = 1.2; if (kaiju.phase === 'look') kaiju.t = Math.min(kaiju.t, 1.5); sfx.roar(); }
  else if (h.kind === 'worm') { worm.dir *= -1; sfx.blip(); }
});
let hoverRaf = 0;
document.addEventListener('pointermove', (e) => {
  if (!on || hoverRaf) return;
  hoverRaf = requestAnimationFrame(() => {
    hoverRaf = 0;
    const over = empty(e.target) && hitAt(e.clientX, e.clientY);
    document.documentElement.classList.toggle('is-over-sky-thing', !!over);
  });
}, { passive: true });

// ------------------------------------------------------------------ painting it in
// After the shatter the page is blank paper. Little Me paints the sky with the big
// gun: it fills in from the muzzle outward, a front of wet ink just ahead of it.
const PAPER = '#fdfdf9';
const WET = ['#3f8fd8', '#7bb9ec', '#ffffff', '#ff4fa3', '#ffcf3f', '#2b44e0'];
const CELL = 4;
const paint = { p: 1, active: false, t0: 0, dur: 1000, cells: null, cw: 0, ch: 0, res: null };
export function blankSky() { paint.p = 0; paint.active = false; needsDraw = true; }
export function paintSkyNow() {
  paint.p = 1; paint.active = false; needsDraw = true;
  if (paint.res) { const r = paint.res; paint.res = null; r(); }
}
export function paintSky(x, y, secs = 1.1) {
  if (reduced || paint.p >= 1) { paintSkyNow(); return Promise.resolve(); }
  return new Promise((res) => {
    const cw = Math.ceil(CW / CELL), ch = Math.ceil(CH / CELL);
    const ox = x / U / CELL, oy = y / U / CELL;
    const far = Math.hypot(Math.max(ox, cw - ox), Math.max(oy, ch - oy)) || 1;
    const cells = new Float32Array(cw * ch);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) cells[j * cw + i] = (Math.hypot(i + 0.5 - ox, j + 0.5 - oy) / far) * 0.82 + rand() * 0.16;
    Object.assign(paint, { active: true, t0: performance.now(), dur: secs * 1000, cells, cw, ch, res });
  });
}
function drawPaint() {
  const P = paint.p;
  if (!paint.cells) { g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH); return; }
  const { cells, cw, ch } = paint;
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const th = cells[j * cw + i];
    if (th <= P - 0.05) continue;
    g.fillStyle = th > P ? PAPER : WET[(i * 7 + j * 13) % WET.length];
    g.fillRect(i * CELL, j * CELL, CELL, CELL);
  }
}

// ------------------------------------------------------------------ the loop
let last = performance.now(), lastDraw = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));   // the first frame's stamp can come before the module's clock
  last = now;
  if (!on || document.hidden) return;
  const b = document.body.classList;
  if (b.contains('is-intro') && !b.contains('is-breaking')) return;
  const n = parseFloat(document.documentElement.style.getPropertyValue('--night')) || 0;
  const key = Math.round(n * 24);
  if (key !== nightKey) { nightKey = key; night = n; retint(); needsDraw = true; }
  update(dt);
  if (paint.active) {
    paint.p = clamp((now - paint.t0) / paint.dur);
    if (paint.p >= 1) paintSkyNow();
  }
  if (paint.p <= 0) { hits = []; g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH); return; }
  if (reduced) { if (needsDraw) { draw(); needsDraw = false; } return; }
  if (now - lastDraw < 32) return;     // about thirty frames a second is plenty for pixel art
  lastDraw = now;
  draw();
  if (paint.p < 1) { drawPaint(); hits = []; }
}

// the Konami code calls the dragon: now, or a fire and a loop if it is already about
export function summonDragon() {
  if (dragon) { dragon.fire = 1.4; if (dragon.loop <= 0) dragon.loop = LOOP; }
  else dragonAt = T;
}

export function setSky(isHome) {
  on = isHome;
  document.body.classList.toggle('is-home', isHome);
  if (!isHome) document.documentElement.classList.remove('is-over-sky-thing');
  needsDraw = true;
}

addEventListener('resize', resize);
addEventListener('scroll', () => { needsDraw = true; }, { passive: true });
resize();
requestAnimationFrame(frame);

// The rooms, painted as pixel art to match the sky.
//
// Every wall, floor and skirting board is a small tile drawn here pixel by pixel, at
// the same scale as the sky (one art pixel is three screen pixels), and handed to the
// stylesheet as custom properties: --tex-wall-studio, --tex-floor-arcade and so on.
// Also here: the dithered shadow under each ceiling and the cone of lamplight.

import { fashion } from './data.js';

const S = 3;                         // screen pixels per art pixel, as in the sky

// ------------------------------------------------------------------ colour
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lit = (c, t) => mix(c, '#ffffff', t);
const dim = (c, t) => mix(c, '#1b1a22', t);

function mulberry(s) {
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// a tile w by h art pixels, painted with px(x, y, colour, w, h); returns a CSS url()
function tile(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w * S; c.height = h * S;
  const g = c.getContext('2d');
  const px = (x, y, col, ww = 1, hh = 1) => { if (!col) return; g.fillStyle = col; g.fillRect(x * S, y * S, ww * S, hh * S); };
  paint(px, w, h);
  return `url(${c.toDataURL()})`;
}
// draw a little picture from rows of characters, '.' for nothing
const stamp = (px, x0, y0, rows, pal) => rows.forEach((r, y) => [...r].forEach((ch, x) => px(x0 + x, y0 + y, pal[ch])));

// the rooms' own colours, as in site.css
const ROOM = {
  studio: { wall: '#d4ebe1', floor: '#b98256', accent: '#1d6b58' },
  lab: { wall: '#e6e2f3', floor: '#c7c1d8', accent: '#6a3df0' },
  arcade: { wall: '#23124a', floor: '#12092c', accent: '#ff4fa3' },
  study: { wall: '#f3d991', floor: '#7a3e2a', accent: '#2a6436' },
  gifts: { wall: '#ffd6e0', floor: '#b9566d', accent: '#d23b5a' },
  atelier: { wall: '#681a2b', floor: '#f1e7d6', accent: '#f0cc6c' },
  workshop: { wall: '#b7c7d6', floor: '#8a857e', accent: '#ff7a1a' },
  mailroom: { wall: '#27443a', floor: '#3b2f2a', accent: '#ffcf3f' },
};

// ------------------------------------------------------------------ walls
const WALL = {
  // board and batten: tall slats with a lit edge and a shadowed seam
  studio: (c) => tile(16, 16, (px) => {
    px(0, 0, c.wall, 16, 16);
    px(0, 0, lit(c.wall, 0.25), 1, 16); px(15, 0, dim(c.wall, 0.12), 1, 16); px(14, 0, dim(c.wall, 0.05), 1, 16);
    const r = mulberry(4); for (let i = 0; i < 5; i++) px(1 + Math.floor(r() * 12), Math.floor(r() * 16), dim(c.wall, 0.04));
  }),
  // square tiles, grouted, each with a lit top left
  lab: (c) => tile(12, 12, (px) => {
    px(0, 0, c.wall, 12, 12);
    px(0, 0, lit(c.wall, 0.35), 11, 1); px(0, 0, lit(c.wall, 0.35), 1, 11);
    px(11, 0, dim(c.wall, 0.12), 1, 12); px(0, 11, dim(c.wall, 0.12), 12, 1);
    px(10, 1, dim(c.wall, 0.05), 1, 10); px(1, 10, dim(c.wall, 0.05), 10, 1);
  }),
  // arcade carpet on the walls: stars, zigzags and triangles in dimmed neon
  arcade: (c) => tile(32, 32, (px) => {
    px(0, 0, c.wall, 32, 32);
    const cy = mix(c.wall, '#3ff0e0', 0.45), pk = mix(c.wall, '#ff4fa3', 0.5), yl = mix(c.wall, '#ffcf3f', 0.45), dot = mix(c.wall, '#ffffff', 0.2);
    stamp(px, 4, 4, ['.x.', 'xxx', '.x.'], { x: cy });
    stamp(px, 16, 10, ['x...x...x', '.x.x.x.x.', '..x...x..'], { x: pk });
    stamp(px, 6, 21, ['...x...', '..x.x..', '.x...x.', 'xxxxxxx'], { x: yl });
    stamp(px, 22, 24, ['x.x', '...', 'x.x'], { x: cy });
    px(27, 3, dot); px(12, 15, dot); px(2, 30, dot); px(29, 18, dot);
  }),
  // wallpaper: little diamonds, a faint stripe
  study: (c) => tile(16, 16, (px) => {
    px(0, 0, c.wall, 16, 16);
    px(0, 0, lit(c.wall, 0.18), 1, 16);
    stamp(px, 6, 6, ['.a.', 'aba', '.a.'], { a: mix(c.wall, '#c2410c', 0.22), b: mix(c.wall, '#c2410c', 0.38) });
  }),
  // pixel hearts
  gifts: (c) => tile(16, 16, (px) => {
    px(0, 0, c.wall, 16, 16);
    stamp(px, 4, 5, ['.x.x.', 'xxxxx', '.xxx.', '..x..'], { x: mix(c.wall, c.accent, 0.22) });
    px(12, 13, mix(c.wall, c.accent, 0.16));
  }),
  // damask, a shade lighter than the wall
  atelier: (c) => tile(24, 24, (px) => {
    px(0, 0, c.wall, 24, 24);
    const d = lit(c.wall, 0.08);
    stamp(px, 8, 7, ['...x...', '..xxx..', '.x.x.x.', 'xxxxxxx', '.x.x.x.', '..xxx..', '...x...', '...x...', '..x.x..'], { x: d });
    px(0, 0, d); px(23, 23, d); px(0, 23, d); px(23, 0, d);
  }),
  // pegboard: every hole shaded inside and lit below
  workshop: (c) => tile(8, 8, (px) => {
    px(0, 0, c.wall, 8, 8);
    px(3, 3, '#4f5a68', 2, 2); px(3, 2, dim(c.wall, 0.15), 2, 1); px(2, 3, dim(c.wall, 0.15), 1, 2);
    px(3, 5, lit(c.wall, 0.3), 2, 1); px(5, 3, lit(c.wall, 0.3), 1, 2);
  }),
  // a fine grid, like a sorting office wall
  mailroom: (c) => tile(16, 16, (px) => {
    px(0, 0, c.wall, 16, 16);
    px(0, 0, lit(c.wall, 0.05), 1, 16); px(8, 0, lit(c.wall, 0.05), 1, 16); px(0, 15, dim(c.wall, 0.2), 16, 1);
  }),
};

// ------------------------------------------------------------------ floors
const planks = (c, seed) => tile(32, 10, (px) => {
  const f = c.floor, r = mulberry(seed);
  px(0, 0, f, 32, 10);
  px(0, 0, lit(f, 0.2), 32, 1); px(0, 5, lit(f, 0.12), 32, 1);
  px(0, 4, dim(f, 0.3), 32, 1); px(0, 9, dim(f, 0.3), 32, 1);
  px(0, 0, dim(f, 0.35), 1, 4); px(16, 5, dim(f, 0.35), 1, 4);
  for (let i = 0; i < 9; i++) px(Math.floor(r() * 30) + 1, [1, 2, 3, 6, 7, 8][Math.floor(r() * 6)], dim(f, 0.12), 2 + Math.floor(r() * 3), 1);
});
const FLOOR = {
  studio: (c) => planks(c, 11),
  lab: (c) => tile(16, 10, (px) => {
    const a = c.floor, b = lit(c.floor, 0.18);
    px(0, 0, a, 8, 5); px(8, 0, b, 8, 5); px(0, 5, b, 8, 5); px(8, 5, a, 8, 5);
    px(0, 4, dim(a, 0.12), 16, 1); px(0, 9, dim(a, 0.12), 16, 1); px(7, 0, dim(a, 0.12), 1, 10); px(15, 0, dim(a, 0.12), 1, 10);
  }),
  arcade: (c) => tile(16, 10, (px) => {
    px(0, 0, c.floor, 16, 10);
    const r = mulberry(7), cols = ['#3ff0e0', '#ff4fa3', '#ffcf3f', '#8e5bd6'];
    for (let i = 0; i < 12; i++) px(Math.floor(r() * 16), Math.floor(r() * 10), mix(c.floor, cols[i % 4], 0.6));
  }),
  study: (c) => planks(c, 23),
  gifts: (c) => tile(12, 10, (px) => {
    px(0, 0, c.floor, 12, 10);
    stamp(px, 4, 3, ['.x.', 'x.x', '.x.'], { x: lit(c.floor, 0.18) });
    px(0, 0, lit(c.floor, 0.1), 12, 1);
  }),
  atelier: () => tile(10, 10, (px) => {
    px(0, 0, '#f1e7d6', 10, 10); px(5, 0, '#1b1a22', 5, 5); px(0, 5, '#1b1a22', 5, 5);
    px(1, 1, '#ffffff'); px(6, 6, '#ffffff'); px(6, 1, '#34303d'); px(1, 6, '#34303d');
  }),
  workshop: (c) => tile(24, 10, (px) => {
    px(0, 0, c.floor, 24, 10);
    const r = mulberry(31);
    for (let i = 0; i < 16; i++) px(Math.floor(r() * 24), Math.floor(r() * 10), r() < 0.5 ? lit(c.floor, 0.15) : dim(c.floor, 0.15));
    stamp(px, 9, 3, ['x...', '.xx.', '...x', '...x'], { x: dim(c.floor, 0.3) });
  }),
  mailroom: (c) => tile(12, 10, (px) => {
    px(0, 0, c.floor, 12, 10);
    px(0, 4, lit(c.floor, 0.12), 12, 1); px(0, 9, lit(c.floor, 0.12), 12, 1); px(5, 0, lit(c.floor, 0.12), 1, 4); px(11, 5, lit(c.floor, 0.12), 1, 4);
  }),
};

// a skirting board: lit top edge, body, shadow underneath
const BASE = (c) => {
  const b = c.wall === '#681a2b' ? '#3d0d18' : mix(c.wall, c.accent, 0.35);
  return tile(8, 4, (px) => { px(0, 0, lit(b, 0.25), 8, 1); px(0, 1, b, 8, 2); px(0, 3, dim(b, 0.3), 8, 1); });
};

// the shadow under every ceiling: dithered, darkest at the top
const SHADE = tile(2, 12, (px) => {
  const a = 'rgba(15, 10, 25, .26)';
  const rows = [[1, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0], [0, 1], [0, 0], [1, 0], [0, 0], [0, 0], [0, 1]];
  rows.forEach(([l, r], y) => { if (l) px(0, y, a); if (r) px(1, y, a); });
});

// a cone of lamplight, fading out in an ordered dither like the sky
const GLOW = tile(87, 73, (px, W, H) => {
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < H; y++) {
    const half = 5 + y * 0.55;
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x + 0.5 - W / 2);
      if (dx > half) continue;
      const v = (1 - y / H) * (1 - (dx / half) ** 2) * 1.15;
      if (v > (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16) px(x, y, 'rgba(255, 233, 160, .55)');
    }
  }
});

// ------------------------------------------------------------------ furniture sprites
// Round things are drawn as shapes rasterised onto the pixel grid, with a one pixel ink
// outline around them, seams where one part overlaps another, and light from the left.
const INK = '#1b1a22';
const ell = (cx, cy, rx, ry, rot = 0) => (x, y) => { const c = Math.cos(rot), s = Math.sin(rot), dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = -dx * s + dy * c; return (u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1; };
const box = (x0, y0, w, h) => (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h;
const poly = (pts) => (x, y) => { let k = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) k = !k; } return k; };
const both = (a, b) => (x, y) => a(x, y) && b(x, y);
// lit on the left, shaded on the right, across a shape centred on cx
const lightL = (base, cx, w) => (x) => (x < cx - w * 0.3 ? lit(base, 0.22) : x > cx + w * 0.3 ? dim(base, 0.22) : base);

function sprite(w, h, layers, extra) {
  const col = Array.from({ length: h }, () => Array(w).fill(null));
  const own = Array.from({ length: h }, () => Array(w).fill(-1));
  layers.forEach((L, i) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!L.in(x + 0.5, y + 0.5)) continue;
      col[y][x] = typeof L.c === 'function' ? L.c(x + 0.5, y + 0.5) : L.c; own[y][x] = i;
    }
  });
  const out = col.map((r) => r.slice());
  const N = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = own[y][x];
    if (o < 0) { if (N.some(([dx, dy]) => { const n = own[y + dy]?.[x + dx]; return n >= 0 && layers[n].line !== false; })) out[y][x] = INK; }
    else if (layers[o].seam && N.some(([dx, dy]) => { const n = own[y + dy]?.[x + dx]; return n >= 0 && n < o && layers[n].line !== false; })) out[y][x] = INK;
  }
  return tile(w, h, (px) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px(x, y, out[y][x]); if (extra) extra(px); });
}

const LEAF = '#3a9d4f', POT = '#c4673f', WOOD = '#8a5a36', CREAM = '#efe1c8';
const SPRITE = {
  // a leafy plant in a terracotta pot
  plant: () => sprite(24, 38, [
    { in: ell(5, 20, 3, 7, -1.05), c: lightL(dim(LEAF, 0.1), 5, 6), seam: true },
    { in: ell(19, 20, 3, 7, 1.05), c: lightL(dim(LEAF, 0.1), 19, 6), seam: true },
    { in: ell(8, 14, 3.6, 8.5, -0.45), c: lightL(LEAF, 8, 7), seam: true },
    { in: ell(16, 14, 3.6, 8.5, 0.45), c: lightL(LEAF, 16, 7), seam: true },
    { in: ell(12, 11, 4, 10), c: lightL(lit(LEAF, 0.06), 12, 8), seam: true },
    { in: poly([[6, 27], [18, 27], [16.5, 37], [7.5, 37]]), c: lightL(POT, 12, 11), seam: true },
    { in: box(5, 25, 14, 3), c: lit(POT, 0.12), seam: true },
  ]),
  // a lamp shade, in the room's own colour, with its bulb underneath
  pendant: (accent) => sprite(18, 13, [
    { in: both(ell(9, 10, 8, 9), (x, y) => y <= 10), c: lightL(accent, 9, 16) },
    { in: ell(9, 11, 2.6, 1.8), c: '#fff6c8', seam: true },
  ]),
  // a work lamp in a wire cage
  cage: () => sprite(16, 14, [
    { in: both(ell(8, 8, 6.5, 7), (x, y) => y <= 12), c: (x) => (Math.floor(x) % 3 === 0 ? INK : '#ffe9a0') },
    { in: box(5, 0, 6, 3), c: '#5d6470', seam: true },
  ]),
  // a wall clock: a wooden rim, a cream face and four hour marks (the hands are separate)
  clock: () => sprite(20, 20, [
    { in: ell(10, 10, 9.4, 9.4), c: lightL('#b98256', 10, 18) },
    { in: ell(10, 10, 7.4, 7.4), c: '#fbfaf6', seam: true },
  ], (px) => { px(10, 3, INK); px(10, 16, INK); px(3, 10, INK); px(16, 10, INK); px(10, 10, INK); }),
  // three roses in a glass vase
  roses: () => sprite(22, 50, [
    { in: box(7, 18, 1, 18), c: '#2f7e40', line: false },
    { in: box(11, 14, 1, 22), c: '#2f7e40', line: false },
    { in: box(15, 19, 1, 17), c: '#2f7e40', line: false },
    { in: ell(7, 17, 3.3, 3), c: lightL('#d6224a', 7, 6), seam: true },
    { in: ell(11, 12.5, 3.5, 3.2), c: lightL('#e0284f', 11, 7), seam: true },
    { in: ell(15, 18, 3.3, 3), c: lightL('#d6224a', 15, 6), seam: true },
    { in: ell(9, 30, 2.4, 1.3, 0.6), c: '#3a9d4f', seam: true },
    { in: ell(14, 32, 2.4, 1.3, -0.6), c: '#3a9d4f', seam: true },
    { in: poly([[5, 36], [17, 36], [18, 49], [4, 49]]), c: lightL('#b9ecf5', 11, 13), seam: true },
  ], (px) => { px(10, 12, '#ff9ab0'); px(6, 16, '#ff9ab0'); px(14, 17, '#ff9ab0'); }),
  // a pigeon
  pigeon: () => sprite(17, 13, [
    { in: poly([[1, 5], [5, 6], [5, 9], [1, 8]]), c: '#6f7886' },
    { in: ell(8, 8, 5.2, 3.4), c: (x, y) => (y < 7.5 ? '#a3abb5' : '#8e98a6') },
    { in: ell(12.5, 4.4, 2.7, 2.7), c: '#7b8494', seam: true },
  ], (px) => { px(13, 4, INK); px(15, 5, '#e0a040'); px(11, 6, '#5f9f8c'); px(12, 6, '#7f5fa0'); px(7, 12, '#e7838f'); px(9, 12, '#e7838f'); }),
};
// the mannequin, in each of the looks it can wear (js/data.js, fashion.stand): an egg head,
// a jacket or coat over an inner layer, wide trousers to the floor, chains where I wear them
const FORM = '#e8dcc6';
const mannequin = (L) => {
  const len = { tank: 15, crop: 14, jacket: 18, long: 31 }[L.top];
  const hem = 11 + len, long = L.top === 'long', open = L.top === 'jacket' || long;
  const coat = (x) => (x < 9 ? L.L : x > 17 ? L.C : L.c);
  const legs = (x) => (x < 8 ? lit(L.p, 0.14) : x > 18 ? L.P : L.p);
  const arms = L.sleeves || (L.top === 'tank' || L.top === 'crop' ? FORM : null);
  const layers = [
    { in: poly([[6.5, 27], [13, 27], [12.6, 60], [4, 60]]), c: legs },
    { in: poly([[13, 27], [19.5, 27], [22, 60], [13.4, 60]]), c: legs, seam: true },
    { in: box(3.5, 60, 9, 2.5), c: L.shoe, seam: true },
    { in: box(13.5, 60, 9, 2.5), c: L.shoe, seam: true },
    { in: box(6, 11, 14, 17), c: FORM },
    { in: box(12, 8.8, 2, 2.6), c: FORM },
    { in: ell(13, 5, 3.4, 4.2), c: lightL(FORM, 13, 7) },
    { in: box(2.5, 11.5, 3, 18), c: arms || coat, seam: true },
    { in: box(20.5, 11.5, 3, 18), c: arms || coat, seam: true },
    { in: box(3, 29.5, 2, 2), c: FORM, seam: true },
    { in: box(21, 29.5, 2, 2), c: FORM, seam: true },
    { in: long ? poly([[5.5, 11], [20.5, 11], [22.5, hem], [3.5, hem]]) : poly([[5.5, 11], [20.5, 11], [20, hem], [6, hem]]), c: coat, seam: true },
    { in: poly([[10.5, 11], [15.5, 11], [13, 17.5]]), c: L.i, seam: true },
  ];
  if (open) layers.push({ in: box(12, 16, 2, (long ? 27 : hem) - 16), c: L.i, line: false });
  if (long) layers.push({ in: box(12, 27, 2, hem - 27), c: L.p, line: false });
  if (L.tie) layers.push({ in: box(12.5, 11.5, 1, 9), c: L.tie, line: false });
  if (!open) layers.push({ in: box(6.5, hem - 0.5, 13, 1.2), c: '#1b1a22', line: false });
  if (L.hat === 'helmet') layers.push({ in: ell(13, 4.6, 3.9, 4.7), c: lightL('#1d1b24', 13, 7), seam: true }, { in: box(9.5, 4, 7.5, 1.6), c: '#7fe0ff', seam: true });
  if (L.hat === 'cap') layers.push({ in: box(9.4, 0.6, 7.2, 2.6), c: '#24202c', seam: true }, { in: box(13, 2.4, 6.4, 1.1), c: '#24202c', seam: true });
  if (L.eyes === 'shades' && L.hat !== 'helmet') layers.push({ in: box(10.2, 4.4, 5.8, 1.3), c: INK, line: false });
  return sprite(26, 64, layers, (px) => {
    if (L.chain) [[6, 31], [7, 32], [8, 33], [9, 33], [10, 32], [11, 31]].forEach(([x, y], k) => px(x, y + (open && !long ? 0 : 0), k % 2 ? '#8a8794' : '#e6e8ee'));
    if (L.sheen) for (let y = 13; y < hem - 1; y += 2) px(7, y, '#5b5868');
    if (L.stripes) for (const x of [8, 10, 16, 18]) for (let y = 13; y < hem - 1; y += 2) px(x, y, '#6e4a86');
    if (L.flowers) for (const [x, y] of [[18, 45], [9, 51], [19, 55], [8, 41]]) { px(x, y, '#8a8794'); px(x - 1, y, '#b9b4c0'); px(x + 1, y, '#b9b4c0'); px(x, y - 1, '#b9b4c0'); px(x, y + 1, '#b9b4c0'); }
    if (L.hat === 'helmet') px(10, 4, '#d8f6ff');
  });
};
// the atelier's chandelier: a chain, a gold bowl of arms, four candles, crystal drops; the
// flames are a second, two frame sheet so they can flicker
const GOLD = '#f0cc6c';
const CANDLES = [[4.5, 15], [13, 19], [32, 19], [40.5, 15]];
const chandelier = () => sprite(45, 34, [
  { in: box(20, 8, 5, 3), c: lightL(GOLD, 22.5, 5) },
  { in: ell(22.5, 14, 3.2, 4.2), c: lightL(GOLD, 22.5, 6) },
  { in: both(ell(22.5, 17, 19, 8), (x, y) => y >= 17 && !ell(22.5, 16, 16.6, 6)(x, y)), c: lightL(GOLD, 22.5, 38), seam: true },
  { in: ell(22.5, 25, 2, 2.6), c: lightL(GOLD, 22.5, 4), seam: true },
  ...CANDLES.map(([x, y]) => ({ in: box(x - 2.5, y, 5, 2), c: '#c99a3e', seam: true })),
  ...CANDLES.map(([x, y]) => ({ in: box(x - 1.5, y - 6, 3, 6), c: (cx) => (cx < x ? '#ffffff' : '#efe1c8'), seam: true })),
], (px) => {
  for (let y = 0; y < 8; y++) px(22, y, y % 2 ? '#8a6a2a' : GOLD);
  for (const [x, top] of [[8, 23], [17, 25], [28, 25], [37, 23], [22, 28]]) { px(x, top, '#9fc9e6'); px(x, top + 1, '#9fc9e6'); px(x, top + 2, '#e8f6ff'); px(x, top + 3, '#bfe6ff'); }
});
const flames = () => tile(45, 40, (px) => {
  for (const [x, y] of CANDLES) {
    const cx = Math.floor(x), t = y - 6;
    px(cx, t - 1, INK);
    px(cx, t - 2, '#ff9a2e'); px(cx, t - 3, '#ffcf3f'); px(cx, t - 4, '#fff6c9');
    px(cx, t - 1 + 20, INK);
    px(cx, t - 2 + 20, '#ff9a2e'); px(cx + 1, t - 3 + 20, '#ffcf3f'); px(cx - 1, t - 2 + 20, '#ffcf3f');
  }
});

// ------------------------------------------------------------------ hand them to the stylesheet
const root = document.documentElement.style;
for (const [id, c] of Object.entries(ROOM)) {
  root.setProperty(`--tex-wall-${id}`, WALL[id](c));
  root.setProperty(`--tex-floor-${id}`, FLOOR[id](c));
  root.setProperty(`--tex-base-${id}`, BASE(c));
  root.setProperty(`--tex-pendant-${id}`, SPRITE.pendant(c.accent));
}
root.setProperty('--tex-shade', SHADE);
root.setProperty('--tex-glow', GLOW);

// ------------------------------------------------------------------ the pixel frame
// One frame for every box in the building: an ink outline with stepped pixel corners, a lit
// top and left edge, a shaded bottom and right, and an open middle, so each thing keeps its
// own colour underneath. It is a nine slice image: border-image stretches it to any size.
const frame = (c) => tile(2 * c + 1, 2 * c + 1, (px, w, h) => {
  const L = 'rgba(255, 255, 255, .38)', D = 'rgba(0, 0, 0, .24)', m = w - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const corner = (x === 0 || x === m) && (y === 0 || y === m);
    if (corner) continue;
    if (x === 0 || x === m || y === 0 || y === m || ((x === 1 || x === m - 1) && (y === 1 || y === m - 1))) { px(x, y, INK); continue; }
    if (y === 1 || x === 1) px(x, y, L);
    else if (y === m - 1 || x === m - 1) px(x, y, D);
  }
});
root.setProperty('--px-frame', frame(4));     // corners 4 art pixels: border-image-slice 12
root.setProperty('--px-frame-sm', frame(2));  // for small things: slice 6
// a wooden shelf bracket
const BRACKET = ['kkkkkkk', 'kwwwwk.', 'kwwwk..', 'kwwk...', 'kwk....', 'kk.....'];
root.setProperty('--px-bracket', tile(7, 6, (px) => stamp(px, 0, 0, BRACKET, { k: INK, w: '#7a5a3a' })));
root.setProperty('--px-bracket-r', tile(7, 6, (px) => stamp(px, 0, 0, BRACKET.map((r) => [...r].reverse().join('')), { k: INK, w: '#7a5a3a' })));
// the elevator's buttons: a pixel disc, and the lit one for the floor you are on
root.setProperty('--px-disc', sprite(13, 13, [{ in: ell(6.5, 6.5, 5.9, 5.9), c: lightL('#e6e6e6', 6.5, 12) }]));
root.setProperty('--px-disc-on', sprite(13, 13, [{ in: ell(6.5, 6.5, 5.9, 5.9), c: lightL('#ffcf3f', 6.5, 12) }], (px) => px(4, 4, '#fff6c9')));
root.setProperty('--px-disc-sm', sprite(10, 10, [{ in: ell(5, 5, 4.4, 4.4), c: lightL('#e6e6e6', 5, 9) }]));
root.setProperty('--px-disc-sm-on', sprite(10, 10, [{ in: ell(5, 5, 4.4, 4.4), c: lightL('#ffcf3f', 5, 9) }]));
// the dial on the water tank: a pixel sun and moon, on a dotted arc
root.setProperty('--px-sun', sprite(9, 9, [{ in: ell(4.5, 4.5, 3.9, 3.9), c: lightL('#ffcf3f', 4.5, 8) }], (px) => px(3, 3, '#fff6c9')));
root.setProperty('--px-moon', sprite(9, 9, [{ in: ell(4.5, 4.5, 3.9, 3.9), c: lightL('#aebbe0', 4.5, 8) }], (px) => { px(3, 5, '#8592bd'); px(5, 3, '#8592bd'); px(2, 2, '#dde3f3'); }));
// the orb runs along 50% + cos*42% across and 92% - sin*80% down the dial (js/app.js)
root.setProperty('--px-arc', tile(35, 17, (px) => {
  for (let a = 0; a <= 180; a += 12) { const t = (a * Math.PI) / 180; px(Math.floor(17.5 + Math.cos(t) * 14.6), Math.floor(15.9 - Math.sin(t) * 13.7), 'rgba(27, 26, 34, .45)'); }
}));
// the red beacon on the tank's mast, the desk lamp's shade, and the little egg by the secrets count
root.setProperty('--px-beacon', tile(5, 5, (px) => stamp(px, 0, 0, ['.kkk.', 'krrrk', 'krRrk', 'krrrk', '.kkk.'], { k: INK, r: '#ff3b30', R: '#ffb3a8' })));
root.setProperty('--px-egg', tile(4, 5, (px) => stamp(px, 0, 0, ['.kk.', 'kYyk', 'kyyk', 'kyyk', '.kk.'], { k: INK, y: '#ffcf3f', Y: '#fff6c9' })));
root.setProperty('--px-lamp', sprite(20, 10, [{ in: both(ell(10, 10.4, 9.3, 9.6), (x, y) => y <= 9.5), c: lightL('#2a6436', 10, 18) }]));
// the water tank's domed top, with a finial
root.setProperty('--px-tankroof', sprite(56, 10, [
  { in: both(ell(28, 10, 27, 8.6), (x, y) => y <= 9.5), c: lightL('#6d4024', 28, 52) },
  { in: box(26, 0, 4, 3), c: '#8a5a36', seam: true },
]));
// string lights: a wire sagging between hooks, a warm bulb at the bottom of every loop
root.setProperty('--px-lights', tile(16, 13, (px) => {
  for (let x = 0; x < 16; x++) px(x, Math.round(1 + 5.4 * Math.sin((x / 16) * Math.PI)), '#3b2f2a');
  stamp(px, 6, 7, ['.kkk.', 'kyyyk', 'kyYyk', '.kkk.'], { k: INK, y: '#ffe680', Y: '#fff6c9' });
}));
// an envelope's front pocket: a V cut at the top, and the folds running up to its point
root.setProperty('--px-env', sprite(96, 37, [
  { in: poly([[1, 1], [48, 21], [95, 1], [95, 36], [1, 36]]), c: (x) => (x < 30 ? '#fbe9d4' : x > 66 ? '#ecd2b6' : '#f6e0c8') },
], (px) => { for (let i = 0; i <= 24; i++) { px(Math.round(1 + i * 1.95), Math.round(35 - i * 0.6), 'rgba(27, 26, 34, .35)'); px(Math.round(94 - i * 1.95), Math.round(35 - i * 0.6), 'rgba(27, 26, 34, .35)'); } }));
// the round floor number badge, as a pixel disc
root.setProperty('--px-badge', sprite(19, 19, [{ in: ell(9.5, 9.5, 8.6, 8.6), c: lightL('#fbfaf6', 9.5, 17) }]));
for (const k of ['plant', 'cage', 'clock', 'roses', 'pigeon']) root.setProperty(`--tex-${k}`, SPRITE[k]());
(fashion.stand || []).forEach((L) => root.setProperty(`--tex-look-${L.id}`, mannequin(L)));
root.setProperty('--px-chandelier', chandelier());
root.setProperty('--px-flames', flames());

// ------------------------------------------------------------------ the cats, on the pixel grid
// Boba and Aloe are the add-on's own vector drawings. Rather than redraw them, they are
// rendered at four times the size and read back a block at a time: every pixel takes the
// nearest of the cats' own colours, small features (eyes, noses, inner ears) win their block
// if they are in it at all, and an ink outline goes round the edge. Asleep and awake.
// outlines drawn heavier so they land on whole pixels; whiskers, toes and mouths are too fine to keep
const CAT_STYLE = '.whiskers,.toes,.mouth{display:none}.fur{stroke:#1b1a22;stroke-width:3}.cat-boba .fur{fill:#1e1b22}.cat-boba .inner{fill:#e58fa5}'
  + '.cat-aloe .fur,.cat-aloe .fur-fill ellipse,.cat-aloe .fur-fill path{fill:#f7f2ea}.cat-aloe .fur-fill{stroke:none}'
  + '.cat-aloe .mask,.cat-aloe .patch,.cat-aloe .tail{fill:#8b5a3c}.cat-aloe .inner{fill:#6b4430}.streak{fill:none;stroke:#6b4430;stroke-width:2}'
  + '.tail{fill:none;stroke:#1e1b22;stroke-width:7;stroke-linecap:round}.cat-aloe .tail path{stroke:#1b1a22;stroke-width:1}.cat-aloe .tail{stroke:none}'
  + '.nose{fill:#e58fa5}.whiskers path,.eyes-closed path,.toes,.mouth{stroke:#8d8794;stroke-width:1.2;fill:none}.cat-boba .whiskers path{stroke:#b9b4c0}'
  + '.eyes-closed path{stroke:#f7f2ea;stroke-width:2.6}.cat-aloe .eyes-closed path{stroke:#3b2a20}.iris{fill:#43c06d}.cat-aloe .iris{fill:#5aa7ff}.pupil{fill:#1b1a22}.shine{fill:#fff}';
const CAT_PAL = ['#1e1b22', '#e58fa5', '#f7f2ea', '#8b5a3c', '#6b4430', '#43c06d', '#5aa7ff', '#3b2a20', '#8d8794', '#b9b4c0', '#ffffff'].map((h) => [h, rgb(h)]);
const FEATURE = new Set(['#e58fa5', '#43c06d', '#5aa7ff', '#3b2a20']);

const stampOut = (out, x0, y0, rows, pal) => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (out[y0 + y]?.[x0 + x] !== undefined) out[y0 + y][x0 + x] = pal[ch]; }));
export async function pixelCats(boba, aloe) {
  const W = 96, H = 34, K = 4;
  const svg = (awake) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 90" width="${W * K}" height="${H * K}" preserveAspectRatio="none"><style>${CAT_STYLE}${awake ? '.eyes-closed{display:none}' : '.eyes-open{display:none}'}</style>${boba}${aloe}</svg>`;
  const load = (s) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
  // the nearest of the cats' colours, or nothing for an edge pixel blended between two of them
  const nearest = (r, g, b) => { let best = null, d = 1e9; for (const [h, c] of CAT_PAL) { const e = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (e < d) { d = e; best = h; } } return d > 1600 ? null : best; };
  const draw = async (awake) => {
    const big = document.createElement('canvas');
    big.width = W * K; big.height = H * K;
    const bg = big.getContext('2d');
    bg.drawImage(await load(svg(awake)), 0, 0);
    const d = bg.getImageData(0, 0, big.width, big.height).data;
    const out = Array.from({ length: H }, () => Array(W).fill(null));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const count = new Map();
      let solid = 0;
      for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) {
        const o = ((y * K + j) * big.width + (x * K + i)) * 4;
        if (d[o + 3] < 140) continue;
        solid++;
        const h = nearest(d[o], d[o + 1], d[o + 2]);
        if (h) count.set(h, (count.get(h) || 0) + 1);
      }
      if (solid < 7 || !count.size) continue;
      const ranked = [...count].sort((a, b) => b[1] - a[1]);
      const feat = ranked.find(([h, n]) => FEATURE.has(h) && n >= 2);
      // closed eyes on the black cat are light strokes on dark fur
      const lid = !awake && ranked[0][0] === '#1e1b22' && (count.get('#f7f2ea') || 0) >= 3 ? '#f7f2ea' : null;
      out[y][x] = feat ? feat[0] : lid || ranked[0][0];
    }
    // a lone pixel of a plain colour is a scrap of a whisker or an outline: it takes its neighbours' colour
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const clean = out.map((r) => r.slice());
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = out[y][x];
      if (!c || FEATURE.has(c) || (!awake && c === '#f7f2ea')) continue;
      const near = N4.map(([dx, dy]) => out[y + dy]?.[x + dx]).filter(Boolean);
      if (near.includes(c) || near.length < 3) continue;
      const count = {};
      near.forEach((n) => { count[n] = (count[n] || 0) + 1; });
      clean[y][x] = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
    }
    out.splice(0, H, ...clean);
    // open eyes are too small to come through the grid whole: find each one, paint it over
    // with the fur around it, and draw it again by hand, three pixels across with a shine and a pupil
    const eyes = [];
    if (awake) for (const iris of ['#43c06d', '#5aa7ff']) {
      const pts = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (out[y][x] === iris) pts.push([x, y]);
      if (!pts.length) continue;
      const xs = pts.map((p) => p[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
      for (const side of [pts.filter((p) => p[0] < mid), pts.filter((p) => p[0] >= mid)]) {
        if (!side.length) continue;
        const cx = Math.round(side.reduce((s, p) => s + p[0], 0) / side.length), cy = Math.round(side.reduce((s, p) => s + p[1], 0) / side.length);
        const ring = [];
        for (const [x, y] of side) for (const [dx, dy] of N4) { const n = out[y + dy]?.[x + dx]; if (n && n !== iris && !FEATURE.has(n)) ring.push(n); }
        const fur = ring.sort((a, b) => ring.filter((v) => v === b).length - ring.filter((v) => v === a).length)[0] || INK;
        for (const [x, y] of side) out[y][x] = fur;
        eyes.push([cx, cy, iris]);
      }
    }
    for (const [cx, cy, iris] of eyes) stampOut(out, cx - 1, cy - 1, ['wii', 'iki'], { w: '#ffffff', k: INK, i: iris });
    return tile(W, H, (px) => {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (out[y][x]) px(x, y, out[y][x]);
        else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => out[y + dy]?.[x + dx])) px(x, y, INK);
      }
    });
  };
  return { asleep: await draw(false), awake: await draw(true) };
}

// ------------------------------------------------------------------ the cathedral
// Get out of the maze behind the portal and the building comes back as a gothic cathedral:
// blackened sandstone outside, pale stone and stained glass inside, twin openwork spires and a
// gable with a rose window on the roof, and a pinnacle at the end of every ledge. Painted
// only the first time it is needed (js/gothic.js turns it on).
let gothicPainted = false;
export function paintGothic() {
  if (gothicPainted) return;
  gothicPainted = true;
  paintNaves();
  const STONE = '#4d4855', STONE_L = '#655f6e', STONE_D = '#39343f', MORTAR = '#2b2731', DARK = '#1c1824';
  const PALE = '#d6cfbf', PALE_L = '#e6e0d2', PALE_M = '#bcb3a1', FRAME = '#9a917e', LEAD = '#2a2433';
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0);

  // outside: blackened sandstone in staggered courses, a little soot
  root.setProperty('--g-stone', tile(16, 12, (px) => {
    for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) {
      const c = y < 6 ? 0 : 1, yy = y % 6, joint = c ? (x === 3 || x === 11) : (x === 7 || x === 15);
      px(x, y, yy === 5 || joint ? MORTAR : yy === 0 ? STONE_L : STONE);
    }
    [[5, 3], [12, 9], [2, 10], [9, 2]].forEach(([x, y]) => px(x, y, STONE_D));
  }));

  // inside: pale ashlar, and a lancet window of stained glass in every bay
  const arch = (x, y, l, r, t) => (y >= t ? x >= l && x <= r : Math.hypot(x - l, y - t) <= r - l && Math.hypot(x - r, y - t) <= r - l);
  const gwall = (accent) => tile(64, 100, (px) => {
    const glass = [accent, '#2b44e0', '#c8202f', '#ffcf3f', '#2f8f4e', '#8e5bd6', '#1f8a9a', '#2b44e0', '#c8202f'];
    for (let y = 0; y < 100; y++) for (let x = 0; x < 64; x++) {
      const c = Math.floor(y / 8), yy = y % 8, xx = (x + (c % 2) * 8) % 16;
      px(x, y, yy === 7 || xx === 15 ? PALE_M : yy === 0 ? PALE_L : PALE);
    }
    const L = 24, R = 40, T = 28, B = 72;
    for (let y = 4; y <= B + 4; y++) for (let x = L - 5; x <= R + 5; x++) {
      const X = x + 0.5, Y = y + 0.5;
      const outer = arch(X, Y, L - 3, R + 3, T) && Y <= B + 1, inner = arch(X, Y, L, R, T) && Y <= B;
      const rim = !outer && (arch(X + 1, Y, L - 3, R + 3, T) || arch(X - 1, Y, L - 3, R + 3, T) || arch(X, Y + 1, L - 3, R + 3, T)) && Y <= B + 1;
      if (rim) px(x, y, INK);
      else if (inner) px(x, y, x === 32 || x % 4 === 0 || (y - T) % 6 === 0 ? LEAD : glass[hash(x >> 2, Math.floor((y - T) / 6) + 9) % glass.length]);
      else if (outer) px(x, y, x < 32 ? lit(FRAME, 0.18) : FRAME);
    }
    for (let x = L - 5; x <= R + 5; x++) { px(x, B + 2, FRAME); px(x, B + 3, PALE_M); px(x, B + 4, INK); }
  });
  for (const [id, c] of Object.entries(ROOM)) root.setProperty(`--g-wall-${id}`, gwall(c.accent));
  // plain ashlar, for the project pages, where text runs straight across the wall
  root.setProperty('--g-ashlar', tile(32, 16, (px) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) {
      const yy = y % 8, xx = (x + (Math.floor(y / 8) % 2) * 8) % 16;
      px(x, y, yy === 7 || xx === 15 ? PALE_M : yy === 0 ? PALE_L : PALE);
    }
  }));

  // the floor: black and white marble, and a stone plinth along the wall
  root.setProperty('--g-floor', tile(16, 10, (px) => {
    for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) px(x, y, ((x >> 3) + (y >= 5 ? 1 : 0)) % 2 ? '#56505f' : '#e6dfcf');
    for (let x = 0; x < 16; x++) px(x, 0, '#f3eee2');
  }));
  root.setProperty('--g-base', tile(8, 4, (px) => { for (let x = 0; x < 8; x++) { px(x, 0, PALE_L); px(x, 1, FRAME); px(x, 2, FRAME); px(x, 3, INK); } }));

  // the parapet becomes a balustrade of quatrefoils
  root.setProperty('--g-rail', tile(12, 9, (px) => {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 12; x++) px(x, y, y < 2 ? STONE_L : y > 6 ? STONE_D : STONE);
    for (const [x, y] of [[5, 3], [6, 3], [4, 4], [5, 4], [6, 4], [7, 4], [5, 5], [6, 5]]) px(x, y, DARK);
  }));

  // a pinnacle, for the end of every ledge
  root.setProperty('--g-pinnacle', sprite(9, 26, [
    { in: box(2.5, 12, 4, 14), c: lightL(STONE, 4.5, 4) },
    { in: poly([[4.5, 1], [8, 13], [1, 13]]), c: lightL(STONE, 4.5, 7), seam: true },
  ], (px) => {
    for (const [x, y] of [[3, 5], [6, 5], [2, 8], [7, 8], [1, 11], [8, 11]]) px(x, y, STONE_L);
    for (let y = 16; y < 22; y++) px(4, y, DARK);
    px(4, 0, STONE_L);
  }));

  // a west tower: two storeys of lancets, a gallery, corner pinnacles, and an openwork spire
  root.setProperty('--g-spire', sprite(44, 140, [
    { in: box(5, 90, 34, 50), c: lightL(STONE, 22, 34) },
    { in: box(3, 87, 38, 4), c: lightL(STONE_L, 22, 38), seam: true },
    { in: poly([[22, 6], [37, 87], [7, 87]]), c: lightL(STONE, 22, 30), seam: true },
    { in: poly([[3, 74], [9, 74], [6, 60]]), c: lightL(STONE, 6, 6), seam: true },
    { in: poly([[35, 74], [41, 74], [38, 60]]), c: lightL(STONE, 38, 6), seam: true },
    { in: box(3.5, 74, 5, 13), c: lightL(STONE, 6, 5), seam: true },
    { in: box(35.5, 74, 5, 13), c: lightL(STONE, 38, 5), seam: true },
  ], (px) => {
    for (let y = 16; y < 84; y += 6) {
      const half = ((y - 6) / 81) * 15 - 2.5;
      for (let x = 22 - Math.floor(half / 4) * 4; x <= 22 + half - 1; x += 4) for (let k = 0; k < 3; k++) px(x, y + k, DARK);
    }
    for (let y = 10; y < 86; y += 5) { const half = ((y - 6) / 81) * 15; px(Math.round(22 - half) - 1, y, STONE_L); px(Math.round(22 + half) + 1, y, STONE_L); }
    for (let y = 0; y < 6; y++) px(22, y, STONE_L);
    px(21, 2, STONE_L); px(23, 2, STONE_L);
    for (const x0 of [9, 19, 29]) for (let y = 97; y < 134; y++) for (let x = x0; x < x0 + 6; x++) {
      const inside = y >= 103 || (Math.hypot(x + 0.5 - x0, y + 0.5 - 103) <= 6 && Math.hypot(x + 0.5 - (x0 + 6), y + 0.5 - 103) <= 6);
      if (inside) px(x, y, x === x0 + 3 && y > 103 ? STONE_D : DARK);
    }
    for (let x = 6; x < 38; x += 3) px(x, 89, DARK);
  }));

  // the gable between the towers, with a rose window of stained glass
  const ROSE = ['#c8202f', '#2b44e0', '#c8202f', '#2b44e0', '#c8202f', '#2b44e0', '#c8202f', '#2b44e0'];
  root.setProperty('--g-gable', sprite(70, 60, [
    { in: poly([[35, 3], [68, 54], [2, 54]]), c: lightL(STONE, 35, 60) },
    { in: box(0, 54, 70, 6), c: lightL(STONE_L, 35, 70), seam: true },
    { in: ell(35, 37, 14.2, 14.2), c: FRAME, seam: true },
    { in: ell(35, 37, 11.6, 11.6), c: (x, y) => {
      const r = Math.hypot(x - 35, y - 37);
      if (r < 3.2) return '#ffcf3f';
      const k = Math.floor(((Math.atan2(y - 37, x - 35) + Math.PI) / (2 * Math.PI)) * 8) % 8;
      return r < 7 ? (k % 2 ? '#8e5bd6' : '#ffcf3f') : ROSE[k];
    }, seam: true },
  ], (px) => {
    for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI * 2 + Math.PI / 8; for (let r = 3.5; r < 11.5; r += 0.7) px(Math.floor(35 + Math.cos(t) * r), Math.floor(37 + Math.sin(t) * r), LEAD); }
    for (let t = 0; t < Math.PI * 2; t += 0.12) px(Math.floor(35 + Math.cos(t) * 7.2), Math.floor(37 + Math.sin(t) * 7.2), LEAD);
    for (let y = 8; y < 54; y += 5) { const half = ((y - 3) / 51) * 33; px(Math.round(35 - half) - 1, y, STONE_L); px(Math.round(35 + half) + 1, y, STONE_L); }
    for (let y = 0; y < 4; y++) px(35, y, STONE_L);
    px(34, 1, STONE_L); px(36, 1, STONE_L);
  }));
}

// ------------------------------------------------------------------ the cathedral, inside
// Every floor is a different part of a cathedral. Each gets three layers, all repeating across:
// a band along the ceiling (--gt-*), the wall itself (--gf-*), and a band along the floor (--gb-*).
// A floor without them keeps the stained glass wall above.
const inArch = (x, y, l, r, t, R = r - l) => (y >= t ? x >= l && x <= r : Math.hypot(x - (l + R), y - t) <= R && Math.hypot(x - (r - R), y - t) <= R);
const H2 = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0);
const LEADC = '#2a2433';
const setTile = (name, w, h, paint) => root.setProperty(name, tile(w, h, paint));
const bez = (x0, y0, cx, cy, x1, y1, t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; };

// a ribbed vault, seen from the side: ribs spring from a shaft at each edge of the tile and meet
// along the ridge, with a gilded boss wherever they land
const ribVault = (w, h, P) => tile(w, h, (px) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px(x, y, H2(x, y) % 19 === 0 ? P.web2 : y > h - 22 && (x < 16 || x > w - 16) && (x + y) % 2 ? P.web2 : P.web);
  const sw = P.shaft.length, sx = sw / 2, sy = h - 12;
  const rib = (x0, x1, y1) => { for (let i = 0; i <= 80; i++) { const [x, y] = bez(x0, sy, x0, 10, x1, y1, i / 80); const X = ((Math.round(x) % w) + w) % w, Y = Math.round(y); px(X, Y, P.rib); px(X, Y - 1, P.ribL); } };
  for (const tx of P.ridge) { rib(sx, tx, 2); rib(w + sx, 2 * sx + w - tx, 2); }
  for (let x = 0; x < w; x++) { px(x, 1, P.ribL); px(x, 2, P.rib); px(x, 3, P.rib); }
  for (const tx of [...P.ridge, ...P.ridge.map((t) => 2 * sx + w - t)]) { const X = ((Math.round(tx) % w) + w) % w; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px((X + i + w) % w, 2 + j, j === 0 && i === 0 ? '#fff6c9' : '#d9a93a'); }
  for (let y = sy; y < h; y++) for (let x = 0; x < sw; x++) px(x, y, y < sy + 4 ? (y === sy ? INK : P.capital) : P.shaft[x]);
});

// a blind arcade along the bottom of a wall: small pointed niches with trefoil heads
const blindArcade = (w, h, P) => tile(w, h, (px) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x + 0.5, Y = y + 0.5, k = Math.floor(x / 16), l = k * 16 + 3, r = l + 11;
    let c = P.wall;
    if (y < 3) c = y === 0 ? INK : y === 1 ? P.light : P.mold;
    else if (y >= h - 3) c = y === h - 1 ? INK : P.mold;
    else if (inArch(X, Y, l, r, 12, 11) && Math.hypot(X - (l + 5.5), Y - 9) > 2.2) c = P.niche;
    else if (inArch(X, Y, l - 1, r + 1, 12, 13)) c = P.mold;
    else if (x % 16 === 0 || x % 16 === 15) c = x % 16 === 0 ? P.light : P.mold;
    px(x, y, c);
  }
});

function paintNaves() {
  const PALE = '#d6cfbf', PALE_L = '#e6e0d2', PALE_M = '#bcb3a1', FRAME = '#9a917e';

  // ---- studio: a chapel of glass. Tall lights of medallion glass between gilded colonnettes,
  // a blue vault of gold stars overhead, a painted blind arcade below
  const colonnette = (x, y) => (x === 0 || x === 5 ? '#14123a' : x === 1 ? '#f0cc6c' : x === 4 ? '#8a6a2a' : (y + x * 2) % 6 < 2 ? '#d9a93a' : '#2b3f9e');
  const MED = ['#c8202f', '#2f8f4e', '#ffcf3f', '#8e5bd6', '#c8202f', '#f2a3bf'];
  const FIELD = ['#1b2a8a', '#1b2a8a', '#2b44e0', '#c8202f', '#1b2a8a'];
  const light = (x, y, cx, off) => {
    const my = Math.floor((y + off) / 20) * 20 + 10 - off, d = Math.hypot(x + 0.5 - cx, y + 0.5 - my);
    if (d > 5.6 && d < 6.7) return '#ffcf3f';
    if (d <= 5.6) return x % 3 === 0 || y % 3 === 0 ? LEADC : MED[H2(x, y + off) % MED.length];
    return x % 4 === 0 || y % 4 === 0 ? LEADC : FIELD[H2(x >> 2, (y + off) >> 2) % FIELD.length];
  };
  const studioWall = (x, y) => {
    if (x < 6) return colonnette(x, y);
    if (x === 6 || x === 39) return INK;
    if (x === 7 || x === 38) return '#5d5864';
    if (x === 22) return '#6e6878';
    if (x === 23) return '#4d4855';
    return light(x, y, x < 22 ? 14.5 : 30.5, x < 22 ? 0 : 10);
  };
  setTile('--gf-studio', 40, 80, (px) => { for (let y = 0; y < 80; y++) for (let x = 0; x < 40; x++) px(x, y, studioWall(x, y)); });
  setTile('--gt-studio', 40, 64, (px) => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 40; x++) {
      const X = x + 0.5, Y = y + 0.5;
      let c = '#1e2f7a';
      if (x < 6 && y >= 28) c = colonnette(x, y);
      else if (x < 6 && y >= 25) c = y === 25 ? INK : '#d9a93a';
      else if (inArch(X, Y, 6.5, 38.5, 64)) {
        const a = inArch(X, Y, 8, 21.5, 64, 16.5), b = inArch(X, Y, 24, 37.5, 64, 16.5), o = Math.hypot(X - 22.75, Y - 46.5);
        if (a) c = light(x, y, 14.5, 0);
        else if (b) c = light(x, y, 30.5, 10);
        else if (o < 4.6) c = o < 1.5 ? '#ffcf3f' : (Math.floor((Math.atan2(Y - 46.5, X - 22.75) + Math.PI) / (Math.PI / 3)) % 2 ? '#c8202f' : '#2b44e0');
        else c = Math.abs(o - 5.1) < 0.55 ? INK : '#5d5864';
      } else if (inArch(X + 1, Y, 6.5, 38.5, 64) || inArch(X - 1, Y, 6.5, 38.5, 64) || inArch(X, Y + 1, 6.5, 38.5, 64)) c = INK;
      px(x, y, c);
    }
    for (let i = 0; i <= 60; i++) {
      const [bx, by] = bez(3, 26, 3, 4, 23, 1, i / 60);
      for (const xx of [bx, 46 - bx]) {
        const X = ((Math.round(xx) % 40) + 40) % 40, Y = Math.round(by);
        if (!inArch(X + 0.5, Y + 0.5, 5.5, 39.5, 64)) { px(X, Y, '#d9a93a'); px(X, Y + 1, '#8a6a2a'); }
      }
    }
    for (const [x, y] of [[12, 7], [31, 9], [9, 17], [35, 19], [19, 13], [27, 3], [15, 24], [29, 26]]) { px(x, y, '#ffe27a'); px(x - 1, y, '#b8932f'); px(x + 1, y, '#b8932f'); px(x, y - 1, '#b8932f'); px(x, y + 1, '#b8932f'); }
  });
  setTile('--gb-studio', 40, 30, (px) => {
    for (let y = 0; y < 30; y++) for (let x = 0; x < 40; x++) {
      const X = x + 0.5, Y = y + 0.5, k = x < 23 ? 0 : 1, l = 7.5 + k * 16, r = l + 14;
      let c = '#7a1a24';
      if (x < 6) c = colonnette(x, y);
      else if (y < 3) c = y === 0 ? INK : y === 1 ? '#f0cc6c' : '#8a6a2a';
      else if (y >= 27) c = y === 29 ? INK : '#8a6a2a';
      else if (inArch(X, Y, l, r, 13)) {
        const d = Math.hypot(X - (l + 7), Y - 18);
        c = d < 1.3 ? '#ffcf3f' : d < 3.6 ? '#c8202f' : d < 4.6 ? '#ffcf3f' : '#1e2f7a';
      } else if (inArch(X, Y, l - 1, r + 1, 13)) c = '#d9a93a';
      px(x, y, c);
    }
  });
  root.setProperty('--gg-studio', tile(16, 10, (px) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) px(x, y, y === 0 ? '#4a4a62' : (x === 7 || y === 5) ? '#b8932f' : (x + y) % 7 ? '#2a2a3a' : '#33334a'); }));

  // ---- arcade: the nave. Honey stone, clustered shafts, a ribbed vault overhead, and along the
  // floor the great arcade itself: pointed arches on clustered piers, the dark aisle behind
  const HONEY = '#c9a874', HONEY_L = '#dcc08e', HONEY_D = '#9c7d4f';
  const SHAFT = ['#e3cf9f', '#c9a874', '#8a6c42', '#f0dcae', '#d6b984', '#9c7d4f', '#e3cf9f', '#c9a874', '#8a6c42'];
  const ashlar = (x, y, base, light, joint, bw = 18) => { const yy = y % 8, xx = (x + (Math.floor(y / 8) % 2) * (bw / 2)) % bw; return yy === 7 || xx === bw - 1 ? joint : yy === 0 ? light : H2(Math.floor((x + (Math.floor(y / 8) % 2) * (bw / 2)) / bw), Math.floor(y / 8)) % 5 === 0 ? lit(base, -0.06) : base; };
  setTile('--gf-arcade', 72, 40, (px) => {
    for (let y = 0; y < 40; y++) for (let x = 0; x < 72; x++) px(x, y, x < 9 ? SHAFT[x] : x === 9 || x === 71 ? INK : ashlar(x, y, HONEY, HONEY_L, HONEY_D));
  });
  root.setProperty('--gt-arcade', ribVault(72, 64, { web: '#e6d3a6', web2: '#d9c38f', rib: '#9c7d4f', ribL: '#f0dcae', capital: '#b8945e', shaft: SHAFT, ridge: [16, 28, 40.5] }));
  const PIER = ['#8a6c42', '#e3cf9f', '#c9a874', '#9c7d4f', '#f0dcae', '#d6b984', '#d6b984', '#9c7d4f', '#e3cf9f', '#c9a874', '#8a6c42', INK];
  setTile('--gb-arcade', 72, 120, (px) => {
    for (let y = 0; y < 120; y++) for (let x = 0; x < 72; x++) {
      const X = x + 0.5, Y = y + 0.5, p = (x + 6) % 72;
      let c;
      if (p < 12) {
        c = PIER[p];
        if (y >= 43 && y < 51) c = y === 43 ? INK : y === 44 ? HONEY_L : (x + y) % 3 ? '#b8945e' : '#8a6c42';
        if (y >= 112) c = y === 112 ? INK : y < 116 ? HONEY_L : HONEY_D;
      } else if (inArch(X, Y, 12, 60, 50)) {
        if (inArch(X, Y, 31, 41, 46, 12) && Y < 84) c = (x % 3 === 0 || y % 3 === 0) ? '#1d1622' : ['#3a4a9a', '#7a2a3a', '#8a7a3a', '#3a4a9a'][H2(x, y) % 4];
        else if (inArch(X, Y, 30, 42, 46, 13) && Y < 85) c = '#4a3a2a';
        else if (y > 100) c = (y - 100) % 5 === 0 ? '#2e2634' : '#3a3040';
        else if ((x === 19 || x === 20 || x === 52 || x === 53) && y > 52) c = '#352c3c';
        else c = Math.hypot(X - 36, Y - 66) < 16 && (x + y) % 2 ? '#352b3c' : '#2a2230';
      } else if (inArch(X, Y, 9, 63, 50)) c = inArch(X, Y, 10.5, 61.5, 50) ? HONEY_D : HONEY_L;
      else if (inArch(X, Y, 6, 66, 50)) c = inArch(X, Y, 7.5, 64.5, 50) ? '#e3cf9f' : INK;
      else c = ashlar(x, y, HONEY, HONEY_L, HONEY_D);
      px(x, y, c);
    }
  });

  // ---- gifts: rose windows, one in every bay, in pinks and violets, over a little gallery of lancets
  const ROSEG = ['#e2577f', '#c8202f', '#8e5bd6', '#f2a3bf', '#2b44e0', '#ffcf3f', '#e2577f', '#b03a8a'];
  // a rose window of radius R centred in a w by h bay of pale stone
  const rose = (px, w, h, cx, cy, R) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x + 0.5, Y = y + 0.5, d = Math.hypot(X - cx, Y - cy), k1 = R * 0.4, k2 = R * 0.67;
      let c = ashlar(x, y, PALE, PALE_L, PALE_M, 16);
      if (d <= R + 1.2 && d > R) c = INK;
      else if (d <= R && d > R - 2.6) c = X < cx ? lit(FRAME, 0.18) : FRAME;
      else if (d <= R - 2.6) {
        const ang = Math.atan2(Y - cy, X - cx) + Math.PI, k = Math.floor((ang / (2 * Math.PI)) * 16);
        const spoke = Math.abs(((ang + Math.PI / 16) % (Math.PI / 8)) - Math.PI / 16) * d < 0.55;
        if (d < R * 0.15) c = '#ffcf3f';
        else if (d < R * 0.15 + 0.8 || Math.abs(d - k1) < 0.55 || Math.abs(d - k2) < 0.55) c = LEADC;
        else if (d < k1) c = spoke ? LEADC : ROSEG[k % ROSEG.length];
        else if (d < k2) {
          const j = Math.round((ang / (2 * Math.PI)) * 12) % 12, a = (j / 12) * 2 * Math.PI - Math.PI, ccx = cx + Math.cos(a) * (k1 + k2) / 2, ccy = cy + Math.sin(a) * (k1 + k2) / 2, e = Math.hypot(X - ccx, Y - ccy), rr = (k2 - k1) / 2 - 0.4;
          c = e < rr - 0.6 ? ROSEG[(j + 3) % ROSEG.length] : e < rr ? LEADC : '#1b2a8a';
        } else c = spoke ? LEADC : k % 2 ? '#e2577f' : '#8e5bd6';
      }
      px(x, y, c);
    }
  };
  // along the top, a rose window in every bay; below, pale stone with a quatrefoil diaper
  setTile('--gt-gifts', 64, 54, (px) => {
    rose(px, 64, 54, 32, 27, 22);
    for (let x = 0; x < 64; x++) { px(x, 51, PALE_L); px(x, 52, FRAME); px(x, 53, INK); }
  });
  setTile('--gf-gifts', 32, 32, (px) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const dx = Math.abs((x % 16) - 7.5), dy = Math.abs((y % 16) - 7.5), q = Math.min(Math.hypot(dx - 2.2, dy), Math.hypot(dx, dy - 2.2));
      px(x, y, Math.abs(q - 2.4) < 0.5 && dx < 5 && dy < 5 ? '#c4b6a6' : ashlar(x, y, PALE, PALE_L, PALE_M, 16));
    }
  });
  root.setProperty('--gb-gifts', blindArcade(64, 30, { wall: PALE, light: PALE_L, mold: FRAME, niche: '#b9a6b0' }));
  root.setProperty('--gg-gifts', tile(16, 10, (px) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) { const dx = Math.abs((x % 8) - 3.5), dy = Math.abs((y % 10) - 4.5); px(x, y, y === 0 ? '#f3eee2' : dx + dy < 3 ? '#c8506e' : dx + dy < 4 ? '#8a2a44' : '#ece4d4'); } }));
  // ---- lab: a fan vaulted cloister. Perpendicular panelling on the walls, fans of ribs springing
  // from each shaft overhead, and along the floor, traceried openings onto the garden
  const SH = ['#f3eee2', '#d6cfbf', '#a39a87'];
  const panel = (x, y) => {
    const xx = x % 8, yy = y % 30;
    if (x % 64 < 3) return SH[x % 64];
    if (xx === 3) return PALE_M;
    if (xx === 4) return PALE_L;
    if (yy === 0) return PALE_M;
    if (yy === 1) return PALE_L;
    const r = yy - 2;
    if (r >= 0 && r < 4 && Math.abs(Math.abs(((x + 4) % 8) - 3.5) - (3.2 - r * 0.8)) < 0.55) return PALE_M;
    return PALE;
  };
  setTile('--gf-lab', 64, 60, (px) => { for (let y = 0; y < 60; y++) for (let x = 0; x < 64; x++) px(x, y, panel(x, y)); });
  setTile('--gt-lab', 64, 56, (px) => {
    for (let y = 0; y < 56; y++) for (let x = 0; x < 64; x++) {
      const X = x + 0.5, Y = y + 0.5;
      let c = H2(x, y) % 11 === 0 ? '#c4bcaa' : '#cdc5b3';
      for (const sx of [0, 64]) {
        const d = Math.hypot(X - sx, Y - 58);
        if (d < 45) {
          const a = (Math.atan2(58 - Y, Math.abs(X - sx)) / (Math.PI / 2)) * 9;
          const rib = Math.abs(a - Math.round(a)) * (d / 9) < 0.5 && d > 6;
          const ring = [14, 24, 34].some((r) => Math.abs(d - r) < 0.55);
          c = d > 43.8 ? INK : rib || ring ? PALE_M : d > 36 && Math.abs(((a % 1) + 1) % 1 - 0.5) < 0.18 ? PALE_M : d > 34 ? PALE_L : '#e0d9ca';
        }
      }
      const b = Math.hypot(X - 32, Y - 9);
      if (b < 4.6) c = b < 1.6 ? '#d9a93a' : b < 3.4 ? FRAME : b < 4 ? PALE_M : INK;
      if (x < 3 && y > 46) c = y === 47 ? INK : SH[x];
      px(x, y, c);
    }
  });
  setTile('--gb-lab', 64, 34, (px) => {
    for (let y = 0; y < 34; y++) for (let x = 0; x < 64; x++) {
      const X = x + 0.5, Y = y + 0.5;
      let c = ashlar(x, y, PALE, PALE_L, PALE_M, 16);
      if (x < 3) c = SH[x];
      else if (y >= 31) c = y === 31 ? PALE_L : y === 32 ? FRAME : INK;
      else if (inArch(X, Y, 8, 56, 16, 40)) {
        const sub = inArch(X, Y, 8, 31.5, 21, 20) || inArch(X, Y, 32.5, 56, 21, 20), quat = Math.hypot(X - 32, Y - 8.5) < 3;
        if ((x === 31 || x === 32) && Y > 12) c = PALE_M;
        else if (!sub && !quat && Y < 21) c = Math.abs(Math.hypot(X - 32, Y - 8.5) - 3.5) < 0.6 ? PALE_M : FRAME;
        else if (Math.hypot(X - 45, Y - 20) < 5.5 && Y < 25) c = (x + y) % 3 ? '#4f7a34' : '#5f8f3e';
        else if (Y > 23) c = (x + y * 2) % 5 ? '#6f9a45' : '#5f8a3a';
        else c = Y < 12 ? '#a9cdea' : '#c4def0';
      } else if (inArch(X, Y, 6.5, 57.5, 16, 42)) c = INK;
      px(x, y, c);
    }
  });
  root.setProperty('--gg-lab', tile(16, 10, (px) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) px(x, y, y === 0 ? '#e6e0d2' : x === 15 || y === 9 ? '#a39a87' : (x + y) % 9 ? '#cfc8b8' : '#c4bcaa'); }));

  // ---- study: carved oak choir stalls. Linenfold panelling, pinnacled canopies along the top,
  // and the stalls themselves along the floor, poppyheads on the arms
  const OAK = ['#6e4a2c', '#8a5e36', '#a7743f', '#8a5e36', '#6e4a2c', '#5a3a22'];
  setTile('--gf-study', 64, 40, (px) => {
    for (let y = 0; y < 40; y++) for (let x = 0; x < 64; x++) {
      const xx = x % 16;
      let c;
      if (xx < 2 || y < 2 || y > 37) c = xx === 0 || y === 0 ? '#2e1d10' : '#4a301a';
      else if (y < 5 || y > 34) c = (xx + y) % 3 === 0 ? '#5a3a22' : '#6e4a2c';
      else c = OAK[(xx - 2) % OAK.length];
      px(x, y, c);
    }
  });
  setTile('--gt-study', 64, 72, (px) => {
    for (let y = 0; y < 72; y++) for (let x = 0; x < 64; x++) {
      const X = x + 0.5, Y = y + 0.5, x0 = Math.floor(x / 16) * 16, lx = X - x0;
      let c = y % 8 === 7 || (x + (Math.floor(y / 8) % 2) * 8) % 16 === 15 ? '#2e262b' : '#3a3036';
      const gable = Y >= 14 && Y <= 47 && Math.abs(lx - 8) <= ((Y - 14) / 33) * 7.2;
      if (gable || (Y > 47 && Y < 60 && lx > 0.8 && lx < 15.2)) c = lx < 6 ? '#8a5e36' : lx > 10 ? '#5a3a22' : '#6e4a2c';
      if (inArch(X, Y, x0 + 3.5, x0 + 12.5, 44, 9) && Y < 60) c = Math.hypot(lx - 8, Y - 50) < 2.6 ? '#d9a93a' : '#1e140c';
      if (gable && Math.abs(Math.abs(lx - 8) - ((Y - 14) / 33) * 7.2) < 0.7) c = (y % 4 === 0) ? '#d9a26a' : '#3e2716';
      if (Math.abs(lx - 8) < 0.6 && Y > 5 && Y < 14) c = '#a7743f';
      if (Math.hypot(lx - 8, Y - 5) < 1.6) c = '#d9a93a';
      if (lx < 1.2 && Y > 20 && Y < 60) c = '#4a301a';
      if (lx < 1.2 && Y > 14 && Y <= 20) c = '#a7743f';
      if (y >= 60) c = y === 60 ? INK : y === 61 ? '#d9a93a' : y === 71 ? INK : x % 4 < 2 && y > 66 ? '#4a301a' : '#6e4a2c';
      px(x, y, c);
    }
  });
  setTile('--gb-study', 64, 28, (px) => {
    for (let y = 0; y < 28; y++) for (let x = 0; x < 64; x++) {
      const xx = x % 16, X = (x % 16) + 0.5, Y = y + 0.5;
      let c = null;
      if (xx < 2 && y < 7) c = y < 3 ? (Math.hypot(X - 1, Y - 1.5) < 1.6 ? '#a7743f' : null) : '#6e4a2c';
      if (y >= 6 && y < 10) c = y === 6 ? '#a7743f' : '#8a5e36';
      else if (y === 10) c = INK;
      else if (y > 10) {
        const d = Math.hypot(X - 8, Y - 19), q = Math.min(Math.hypot(X - 8 - 2, Y - 19), Math.hypot(X - 8 + 2, Y - 19), Math.hypot(X - 8, Y - 19 - 2), Math.hypot(X - 8, Y - 19 + 2));
        c = y === 27 ? INK : xx < 2 ? '#2e1d10' : d < 5 && Math.abs(q - 2) < 0.6 ? '#2e1d10' : '#4a301a';
      }
      if (c) px(x, y, c);
    }
  });
  root.setProperty('--gg-study', tile(16, 10, (px) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) px(x, y, y === 0 ? '#a7743f' : y === 5 || (x === (y < 5 ? 11 : 4)) ? '#3e2716' : (x + y) % 6 ? '#6e4a2c' : '#7a5232'); }));

  // ---- atelier: Venetian gothic in burgundy and gold. Quatrefoil roundels over ogee lights
  // with a flame of gilt tracery in each head; gilded cresting above, a lozenge dado below
  const QUAT = [[0, -3.6], [0, 3.6], [-3.6, 0], [3.6, 0]];
  setTile('--gf-atelier', 48, 64, (px) => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 48; x++) {
      const X = x + 0.5, Y = y + 0.5, cx = x < 24 ? 12 : 36;
      let c = H2(x >> 1, y >> 1) % 9 === 0 ? '#6a1c2e' : '#5a1626';
      if (y < 24) {
        const d = Math.hypot(X - cx, Y - 12);
        if (d < 11 && d >= 10) c = INK;
        else if (d < 10 && d >= 8.8) c = '#d9a93a';
        else if (d < 8.8) {
          const lobe = QUAT.some(([a, b]) => Math.hypot(X - cx - a, Y - 12 - b) < 3.6), edge = QUAT.some(([a, b]) => Math.abs(Math.hypot(X - cx - a, Y - 12 - b) - 3.6) < 0.6);
          c = d < 1.2 ? '#ffcf3f' : edge ? '#f0cc6c' : lobe ? '#8a2238' : '#3a0d18';
        }
      } else {
        let w = -1;
        if (Y >= 28 && Y < 42) { const t = (Y - 28) / 14; w = 7 * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)); } else if (Y >= 42) w = 7;
        const inside = Math.abs(X - cx) <= w && Y < 62;
        if (inside) {
          const flame = Y < 46 && Y > 31 && Math.abs((X - cx) - Math.sin((Y - 31) / 2.4) * 2.4) < 0.8;
          c = flame ? '#f0cc6c' : x % 3 === 0 || y % 4 === 0 ? '#2a0f18' : ['#8a2238', '#d9a93a', '#5a1626', '#c8202f'][H2(x, y) % 4];
        } else if (Math.abs(X - cx) <= w + 1.3 && Y >= 26.5 && Y < 63) c = '#d9a93a';
        else if (Math.abs(X - cx) <= w + 2.3 && Y >= 25.5 && Y < 64) c = INK;
      }
      px(x, y, c);
    }
  });
  setTile('--gt-atelier', 48, 22, (px) => {
    for (let y = 0; y < 22; y++) for (let x = 0; x < 48; x++) {
      const xx = x % 8, X = xx + 0.5, Y = y + 0.5;
      let c = null;
      if (y >= 15) c = y === 15 ? INK : y < 18 ? '#d9a93a' : y < 21 ? '#8a6a2a' : INK;
      else if (Y > 4 && (Math.hypot(X - 4, Y - 8) < 2.6 || Math.hypot(X - 2, Y - 11) < 2 || Math.hypot(X - 6, Y - 11) < 2 || (Math.abs(X - 4) < 0.8 && Y > 10))) c = Y < 8 ? '#f0cc6c' : '#d9a93a';
      if (c) px(x, y, c);
    }
  });
  setTile('--gb-atelier', 48, 30, (px) => {
    for (let y = 0; y < 30; y++) for (let x = 0; x < 48; x++) px(x, y, y < 3 ? (y === 0 ? INK : y === 1 ? '#f0cc6c' : '#8a6a2a') : y === 29 ? INK : (x + y) % 8 === 0 || (x - y + 64) % 8 === 0 ? '#b8862e' : '#4a1220');
  });
  root.setProperty('--gg-atelier', tile(16, 10, (px) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) { const d = Math.abs((x % 8) - 3.5) + Math.abs(y - 4.5); px(x, y, y === 0 ? '#f0cc6c' : d < 3 ? '#8a2238' : d < 3.8 ? '#d9a93a' : '#f1e7d6'); } }));
  // ---- workshop: the crypt. Rough dark stone, a heavy vault on squat columns, and between the
  // columns a torch in an iron bracket
  const CRYPT = '#4a4652', CRYPT_L = '#5c5764', CRYPT_D = '#36323d', CRYPT_M = '#26222c';
  const COL = [INK, '#3a3641', '#5c5764', '#6a6572', '#6a6572', '#5c5764', '#4a4652', '#4a4652', '#433f4a', '#3a3641', '#36323d', '#2e2a35', '#26222c', INK];
  setTile('--gf-workshop', 64, 48, (px) => {
    for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) {
      const row = Math.floor(y / 12), yy = y % 12, w = [16, 16, 32, 16][row], off = [0, 8, 4, 12][row];
      const bx = Math.floor((x + off) / w), xx = (x + off) % w;
      let c = yy === 11 || xx === w - 1 ? CRYPT_M : yy === 0 ? CRYPT_L : H2(bx, row) % 4 === 0 ? '#433f4a' : CRYPT;
      if (c !== CRYPT_M && H2(x, y) % 23 === 0) c = CRYPT_D;
      px(x, y, c);
    }
  });
  setTile('--gt-workshop', 64, 72, (px) => {
    for (let y = 0; y < 72; y++) for (let x = 0; x < 64; x++) {
      const X = x + 0.5, Y = y + 0.5, d = Math.hypot(X - 32, Y - 70), p = (x + 7) % 64;
      let c = H2(x, y) % 7 === 0 ? '#2a2630' : '#322e38';
      if (d > 30 && d < 37) c = d < 31.3 ? INK : d < 32.4 ? CRYPT_L : d > 35.8 ? INK : d > 34.6 ? CRYPT_D : CRYPT;
      if (p < 14 && y > 56) c = y === 57 ? INK : y < 62 ? (p === 0 || p === 13 ? INK : CRYPT_L) : COL[p];
      px(x, y, c);
    }
    for (let i = 0; i <= 70; i++) {
      const [bx, by] = bez(2, 56, 6, 12, 32, 2, i / 70);
      for (const xx of [bx, 64 - bx]) for (let k = 0; k < 3; k++) { const X = ((Math.round(xx) + k - 1) % 64 + 64) % 64, Y = Math.round(by); if (Math.hypot(X + 0.5 - 32, Y + 0.5 - 70) > 37 || Y < 33) px(X, Y, k === 0 ? CRYPT_L : k === 1 ? CRYPT : CRYPT_D); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4) px(32 + i, 2 + j, Math.abs(i) + Math.abs(j) === 3 ? INK : '#8a6a2a');
  });
  setTile('--gb-workshop', 64, 64, (px) => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const p = (x + 7) % 64, d = Math.hypot(x + 0.5 - 32, y + 0.5 - 14);
      let c = null;
      if (p < 14) c = y >= 57 ? (y === 57 || y === 63 || p === 0 || p === 13 ? INK : CRYPT_L) : COL[p];
      else if (d < 15 && (x + y) % 2 === 0) c = d < 8 ? 'rgba(255, 170, 70, .34)' : 'rgba(255, 150, 50, .18)';
      if (c) px(x, y, c);
    }
    const flame = [[10, 32, 32, '#fff6c9'], [11, 31, 33, '#ffcf3f'], [12, 31, 33, '#ffcf3f'], [13, 30, 34, '#ff9a2e'], [14, 30, 34, '#ff9a2e'], [15, 31, 33, '#ff9a2e'], [16, 31, 33, '#c8502a']];
    for (const [y, a, b, c] of flame) for (let x = a; x <= b; x++) px(x, y, c);
    px(32, 12, '#fff6c9'); px(32, 13, '#ffcf3f');
    for (let x = 30; x <= 34; x++) { px(x, 17, '#2a2630'); px(x, 18, '#1b1a22'); }
    for (let y = 19; y < 31; y++) { px(31, y, '#8a5e36'); px(32, y, '#6e4a2c'); px(33, y, '#4a301a'); }
    for (let x = 29; x <= 35; x++) px(x, 31, '#1b1a22');
    for (let y = 31; y < 36; y++) px(35, y, '#1b1a22');
  });
  root.setProperty('--gg-workshop', tile(16, 10, (px) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) px(x, y, y === 0 ? '#6a6572' : x === (y < 5 ? 9 : 2) || y === 5 ? '#26222c' : (x * 3 + y) % 7 ? '#4a4652' : '#3e3a46'); }));

  // ---- mailroom: a painted lower chapel. Deep blue walls sown with gold fleurs-de-lis, red and
  // gold columns, a starry vault, and a red dado of gilded quatrefoils
  const FLEUR = ['..g..', '.ggg.', 'g.g.g', 'ggggg', '..g..', '.g.g.'];
  const mcol = (x, y) => (x === 0 || x === 5 ? INK : x === 1 ? '#c8404a' : x === 4 ? '#6a141c' : (y + x) % 6 < 2 ? '#d9a93a' : '#9a1f2a');
  setTile('--gf-mailroom', 64, 32, (px) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) {
      let c = '#1e2f7a';
      if (x < 6) c = mcol(x, y);
      else {
        const fx = (x - 6 + (Math.floor(y / 16) % 2) * 8) % 16, fy = y % 16;
        if (fx >= 5 && fx < 10 && fy >= 5 && fy < 11 && FLEUR[fy - 5][fx - 5] === 'g') c = '#e8c047';
        else if (fx === 13 && fy === 13) c = '#b8932f';
      }
      px(x, y, c);
    }
  });
  setTile('--gt-mailroom', 64, 48, (px) => {
    for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) px(x, y, x < 6 && y >= 40 ? mcol(x, y) : x < 6 && y >= 37 ? (y === 37 ? INK : '#d9a93a') : y < 20 ? '#16235c' : '#1e2f7a');
    for (let i = 0; i <= 70; i++) {
      const [bx, by] = bez(3, 37, 3, 6, 35, 1, i / 70);
      for (const xx of [bx, 70 - bx]) { const X = ((Math.round(xx) % 64) + 64) % 64, Y = Math.round(by); px(X, Y, '#9a1f2a'); px(X, Y + 1, '#d9a93a'); }
    }
    for (const [x, y] of [[14, 8], [26, 16], [44, 6], [52, 20], [20, 28], [36, 26], [10, 18], [58, 10]]) { px(x, y, '#ffe27a'); px(x - 1, y, '#b8932f'); px(x + 1, y, '#b8932f'); px(x, y - 1, '#b8932f'); px(x, y + 1, '#b8932f'); }
  });
  setTile('--gb-mailroom', 64, 40, (px) => {
    for (let y = 0; y < 40; y++) for (let x = 0; x < 64; x++) {
      const X = x + 0.5, Y = y + 0.5, cx = x < 35 ? 20.5 : 49.5, d = Math.hypot(X - cx, Y - 20);
      let c = '#7a1a24';
      if (x < 6) c = mcol(x, y);
      else if (y < 3) c = y === 0 ? INK : y === 1 ? '#f0cc6c' : '#8a6a2a';
      else if (y >= 37) c = y === 39 ? INK : '#8a6a2a';
      else if (d < 10.2) {
        const lobe = QUAT.some(([a, b]) => Math.hypot(X - cx - a * 1.2, Y - 20 - b * 1.2) < 4.3), edge = QUAT.some(([a, b]) => Math.abs(Math.hypot(X - cx - a * 1.2, Y - 20 - b * 1.2) - 4.3) < 0.6);
        c = d >= 9 ? '#d9a93a' : d < 1.3 ? '#ffcf3f' : edge ? '#f0cc6c' : lobe ? '#1e2f7a' : '#5a1018';
      }
      px(x, y, c);
    }
  });
  root.setProperty('--gg-mailroom', tile(16, 10, (px) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) { const d = Math.abs((x % 8) - 3.5) + Math.abs(y - 4.5); px(x, y, y === 0 ? '#3a4a9a' : d < 2 ? '#e8c047' : d < 3 ? '#1e2f7a' : (x + y) % 2 ? '#16235c' : '#1b2a6e'); } }));
}

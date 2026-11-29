// The rooms, painted as pixel art to match the sky.
//
// Every wall, floor and skirting board is a small tile drawn here pixel by pixel, at
// the same scale as the sky (one art pixel is three screen pixels), and handed to the
// stylesheet as custom properties: --tex-wall-studio, --tex-floor-arcade and so on.
// Also here: the dithered shadow under each ceiling and the cone of lamplight.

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
// a dress form, in each of the dresses it can wear
const DRESSES = ['#ff4fa3', '#2b44e0', '#ffcf3f', '#24202c', '#3a9d4f', '#efe7d4', '#c8202f'];
const dressForm = (dress) => sprite(28, 64, [
  { in: box(12, 1, 4, 4), c: WOOD },
  { in: ell(14, 15, 9, 10.5), c: lightL(CREAM, 14, 18), seam: true },
  { in: poly([[6, 21], [22, 21], [26.5, 44], [1.5, 44]]), c: lightL(dress, 14, 25), seam: true },
  { in: box(6, 21, 16, 2), c: lit(dress, 0.3), seam: false, line: false },
  { in: box(13, 44, 2, 15), c: WOOD, seam: true },
  { in: poly([[4, 59], [24, 59], [26, 63], [2, 63]]), c: lightL(WOOD, 14, 24), seam: true },
]);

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
root.setProperty('--px-bracket', tile(7, 6, (px) => stamp(px, 0, 0, ['kkkkkkk', 'kwwwwk.', 'kwwwk..', 'kwwk...', 'kwk....', 'kk.....'], { k: INK, w: '#7a5a3a' })));
// the round floor number badge, as a pixel disc
root.setProperty('--px-badge', sprite(19, 19, [{ in: ell(9.5, 9.5, 8.6, 8.6), c: lightL('#fbfaf6', 9.5, 17) }]));
for (const k of ['plant', 'cage', 'clock', 'roses', 'pigeon']) root.setProperty(`--tex-${k}`, SPRITE[k]());
DRESSES.forEach((d, i) => root.setProperty(`--tex-dress-${i}`, dressForm(d)));

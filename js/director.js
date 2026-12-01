// The choreography. The page starts as white paper. Little Me comes out of the
// corner, hoovers up what is left of the black screen as ink, builds the roof
// sign out of it, and then rides the elevator down, stepping out on each floor
// you scroll to and building the room one piece at a time.

import { me, show, hop, walk, say, fire, assemble, scatterDust, vacuum, clearEffects, loadGun, blast, holster, muzzle, wait, reduced, SCALE, home } from './stage.js';
import { paintSky, paintSkyNow } from './sky.js';
import { buildIn, buildNow, namePoints, dissolve } from './print.js';
import { floors as floorData } from './data.js';
import { sfx } from './sfx.js';

let skipped = false, showing = false, io = null, running = false;
const queue = [];
const skipBtn = document.getElementById('skip-show');
skipBtn.addEventListener('click', () => skipShow());

const rectOf = (el) => () => el.getBoundingClientRect();
const $ = (s) => document.querySelector(`#view ${s}`);

// standing in the elevator car, or in the corner on small screens. One anchor
// object, so `me.anchor === CAR` says he is riding.
const CAR = {
  fn: () => {
    const box = $('.car__box');
    const r = box && box.getBoundingClientRect();
    if (!r || !r.width) return home();
    return { x: r.left + r.width / 2, y: r.bottom - 12 };
  },
};
export const carAnchor = () => CAR;

// ------------------------------------------------------------------- the lift
// The car follows whichever floor you are looking at, and little Me only ever
// changes floors inside it. While he is out on a floor working, the car waits
// for him there; when he is done he walks back to the doors, gets in, and the
// car carries him to wherever you have scrolled.
const lift = { car: null, floors: [], at: null, want: null, hold: 0, gen: 0, trip: 0 };
let out = null; // the floor he is standing on when he is not in the car

const hasCar = () => !!(lift.car && lift.car.isConnected && lift.car.offsetWidth);

function moveCar(id) {
  const { car, floors } = lift;
  const f = floors.find((x) => x.id === id);
  if (!car || !car.isConnected || (!f && id !== 'roof')) return Promise.resolve();
  const top = id === 'roof' ? 0 : f.offsetTop + f.offsetHeight - 16 - car.offsetHeight;
  const from = parseFloat(car.style.top);
  const trip = ++lift.trip;
  lift.at = id;
  car.style.top = `${top}px`;
  const cable = car.querySelector('.car__cable');
  cable.style.top = `${-top}px`;
  cable.style.height = `${top + 24}px`;
  car.querySelector('.car__lamp').textContent = id === 'roof' ? 'R' : floorData.find((x) => x.id === id).no;
  const travels = !Number.isNaN(from) && Math.abs(from - top) > 1 && !reduced && hasCar();
  if (travels) floors.forEach((x) => x.classList.remove('is-here')); // doors shut while it moves
  const open = () => {
    if (trip !== lift.trip) return; // sent somewhere else on the way
    floors.forEach((x) => x.classList.toggle('is-here', x.id === id));
    if (travels) sfx.ding();
  };
  if (!travels) { open(); return Promise.resolve(); }
  return wait(0.95).then(open);
}
// with nobody holding it, the car goes to the floor you are looking at
function follow() {
  if (!lift.hold && lift.want && lift.want !== lift.at) moveCar(lift.want);
}

export function mountLift(root, onView) {
  lift.car = root.querySelector('.car');
  lift.floors = [...root.querySelectorAll('.floor')];
  lift.at = null; lift.want = null; lift.hold = 0; lift.gen++;
  out = null;
  const roofEl = root.querySelector('.roof');
  const settle = () => {
    const mid = innerHeight * 0.55;
    let pick = null;
    for (const f of lift.floors) { const r = f.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) { pick = f; break; } }
    const onRoof = !pick && roofEl.getBoundingClientRect().bottom > mid * 0.6;
    const key = pick ? pick.id : onRoof ? 'roof' : lift.want;
    if (key && key !== lift.want) { lift.want = key; onView(key); }
    follow();
  };
  const onScroll = () => requestAnimationFrame(settle);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  settle();
  return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); lift.car = null; lift.floors = []; };
}

// keep the car for the length of a job, then let it follow you again
async function holding(job) {
  const gen = lift.gen;
  lift.hold++;
  try { return await job(); } finally { if (gen === lift.gen) { lift.hold--; follow(); } }
}

// the spot just inside the lift doors on a floor
const doorAt = (floor) => groundAt(floor, () => floor.querySelector('.floor__ground').getBoundingClientRect().right - 30);

// back into the car: call it to his floor, walk to the doors, step in
async function board() {
  if (me.anchor === CAR) return;
  const f = out;
  out = null;
  if (f && f.isConnected && visible(f)) {
    await moveCar(f.id);
    await walk(doorAt(f), 340);
    if ((await hop(CAR, { height: 46, until: () => !visible(f) })) === false) me.anchor = CAR;
  } else if (f) {
    // nobody can see that floor, so no need to make him walk it
    me.anchor = CAR;
  } else {
    await hop(CAR, { height: 80 });
  }
}
// ride to a floor and step out onto it
async function alight(floor) {
  await board();
  await moveCar(floor.id);
  // scrolled away while the lift was on its way: stay in the car rather than jump after it
  if (!floor.isConnected || !visible(floor)) return false;
  // out of the doors; if the floor scrolls away mid hop, he stays in the car
  if ((await hop(doorAt(floor), { height: 46, until: () => !visible(floor) })) === false) { me.anchor = CAR; return false; }
  out = floor;
  return true;
}

// clicking a project: if it is on another floor he rides there first, then walks over
export function goToThing(el, target) {
  const floor = el.closest('.floor');
  return holding(async () => {
    if (floor && hasCar() && (me.anchor === CAR ? lift.at !== floor.id : out !== floor)) await alight(floor);
    await hop(target, { dur: 0.45, height: 70 });
  });
}
// a point on a floor's ground, x in page pixels
const groundAt = (floor, x) => ({
  fn: () => {
    const g = floor.querySelector('.floor__ground').getBoundingClientRect();
    return { x: Math.max(g.left + 16, Math.min(g.right - 16, x())), y: g.top + 6 };
  },
});

// a floor's bare shell goes once its room is painted
export function unbare(floor) {
  floor.classList.remove('is-bare');
  const b = floor.querySelector('.floor__bare');
  if (b) b.style.webkitMaskImage = b.style.maskImage = '';
}

export function buildAll(root) {
  root.querySelectorAll('[data-s="wait"], [data-s="building"]').forEach(buildNow);
  root.querySelectorAll('.floor.is-bare').forEach(unbare);
  const n = root.querySelector('#name');
  n && n.classList.remove('is-dark');
}

export async function landingShow(intro, { quick = false } = {}) {
  showing = true;
  skipped = false;
  skipBtn.hidden = false;
  const name = $('#name');
  name.classList.add('is-dark');
  const tower = $('.tower');
  const roofSpot = (ax) => ({ el: tower, ax, ay: 0, dy: -16 });

  const steps = async () => {
    scatterDust(intro.dust || []);
    show({ x: -40, y: innerHeight + 60 });
    await hop({ home: true }, { dur: 0.7, height: 120 });
    if (skipped) return;
    say('hi!', 1.1);
    await wait(0.6);
    if (skipped) return;
    if (intro.dust && intro.dust.length) {
      say('ooh. pixels.', 1.3);
      sfx.suck();
      await vacuum(1.7);
      if (skipped) return;
      say('ink: 100%', 1);
      await wait(0.5);
    }
    me.ink = 1;
    if (skipped) return;

    // the page is a blank canvas: out comes the big gun, and the sky goes on in one shot
    me.aimTarget = () => ({ x: innerWidth * 0.55, y: innerHeight * 0.22 });
    say('needs colour', 1.2);
    await loadGun(0.7);
    if (skipped) return;
    const night = parseFloat(document.documentElement.style.getPropertyValue('--night')) || 0;
    const skyInk = night > 0.5 ? ['#11143a', '#2b2560', '#5a5f8c', '#e9ecff'] : ['#3f8fd8', '#7bb9ec', '#c3e1f7', '#ffffff'];
    const m = muzzle();
    await Promise.all([blast(() => ({ left: 0, top: 0, width: innerWidth, height: innerHeight * 0.85 }), 0.6, skyInk), paintSky(m.x, m.y, 1.1)]);
    holster();
    me.aimTarget = null;
    if (skipped) return;

    // the sign: the board first, then the name out of flying pixels
    const sign = $('.sign');
    await hop(roofSpot(0.5), { height: 160 });
    if (skipped) return;
    me.aimTarget = () => { const r = sign.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    await Promise.all([fire(rectOf(sign), 0.6), buildIn(sign, { dur: 0.8 })]);
    if (skipped) return;
    say('my name first', 1.2);
    await assemble(namePoints(name), ['#fff4d6', '#ffcf3f', '#ff4fa3', '#3ff0e0'], 1.8);
    name.classList.remove('is-dark');
    sfx.ding();
    me.aimTarget = null;
    if (skipped) return;

    // the notice and the water tank on the roof
    const notice = $('.notice');
    await walk(roofSpot(0.12), 260);
    if (skipped) return;
    me.aimTarget = () => { const r = notice.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.4 }; };
    await Promise.all([fire(rectOf(notice), 0.5), buildIn(notice, { dur: 0.7 })]);
    const tank = $('.tank');
    if (tank && tank.offsetWidth) {
      await walk(roofSpot(0.82), 300);
      me.aimTarget = () => { const r = tank.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
      await Promise.all([fire(rectOf(tank), 0.4), buildIn(tank, { dur: 0.5 })]);
    } else buildNow(tank);
    me.aimTarget = null;
    if (skipped) return;

    // then the big gun again, down at the building under the roof
    await paintTower();
    if (skipped) return;
    await hop(carAnchor(), { height: 90 });
    say('scroll down v', 2.4);
  };

  // coming back to the page: no black screen, but he still paints the building in, quickly
  const quickSteps = async () => {
    show({ x: -40, y: innerHeight + 60 });
    await hop({ home: true }, { dur: 0.6, height: 110 });
    if (skipped) return;
    me.ink = 1;
    say('again!', 1);
    const sign = $('.sign');
    const parts = [sign, $('.notice'), $('.tank')].filter(Boolean);
    me.aimTarget = () => { const r = sign.getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(40, r.top + r.height / 2) }; };
    await loadGun(0.6);
    if (skipped) return;
    const from = muzzle();
    await Promise.all([
      blast(() => $('.roof').getBoundingClientRect(), 0.5),
      ...parts.map((el) => { const r = el.getBoundingClientRect(); return buildIn(el, { dur: 0.55, delay: 0.05 + Math.hypot(r.left + r.width / 2 - from.x, r.top + r.height / 2 - from.y) / 2600 }); }),
    ]);
    name.classList.remove('is-dark');
    holster();
    me.aimTarget = null;
    if (skipped) return;
    await paintTower();
    if (skipped) return;
    await hop(carAnchor(), { height: 90 });
  };

  if (reduced) {
    paintSkyNow();
    buildAll(document.getElementById('view'));
    show(carAnchor());
    me.anchor = carAnchor();
  } else {
    await (quick ? quickSteps() : steps());
  }
  showing = false;
  skipBtn.hidden = true;
  watchFloors(document.getElementById('view'));
}

// The building under the roof goes on in one shot of the big gun: the frame of the tower
// spreads out from the muzzle, the parapet and the bits on the roof print in, and every
// floor is left as a bare shell for him to paint when you get to it.
async function paintTower() {
  const tower = $('.tower');
  const roofBits = [$('.parapet'), $('.roof__posts'), $('.ac'), $('.crown')].filter(Boolean);
  const below = [$('.street'), $('.cornerstone')].filter(Boolean);
  if (reduced) { [tower, ...roofBits, ...below].forEach(buildNow); return; }
  me.aimTarget = () => { const r = tower.getBoundingClientRect(); return { x: r.left + r.width * 0.45, y: Math.min(innerHeight - 30, Math.max(40, r.top + 120)) }; };
  say('now the building', 1.2);
  await loadGun(0.7);
  const m = muzzle(), tr = tower.getBoundingClientRect();
  const ox = m.x - tr.left, oy = m.y - tr.top, vb = Math.max(0, innerHeight - tr.top), vt = Math.max(0, -tr.top);
  const reach = Math.hypot(Math.max(ox, tr.width - ox), Math.max(Math.abs(oy - vt), Math.abs(vb - oy))) + 40;
  tower.dataset.s = 'done';
  below.forEach(buildNow);
  sfx.boom();
  const vis = () => { const r = tower.getBoundingClientRect(), t = Math.max(0, r.top); return { left: r.left, top: t, width: r.width, height: Math.max(40, Math.min(innerHeight, r.bottom) - t) }; };
  await Promise.all([
    blast(vis, 0.6),
    tower.animate([{ clipPath: `circle(0px at ${ox}px ${oy}px)` }, { clipPath: `circle(${reach}px at ${ox}px ${oy}px)` }], { duration: 1100, easing: 'steps(12, end)' }).finished.catch(() => {}),
    ...roofBits.map((el, i) => buildIn(el, { dur: 0.6, delay: 0.05 * i })),
  ]);
  holster();
  me.aimTarget = null;
}

function skipShow() {
  if (!showing) return;
  skipped = true;
  clearEffects();
  paintSkyNow();
  const roof = $('.roof');
  roof && roof.querySelectorAll('[data-s]').forEach(buildNow);
  [$('.tower'), $('.street'), $('.cornerstone')].forEach(buildNow);
  const n = $('#name');
  n && n.classList.remove('is-dark');
  skipBtn.hidden = true;
  me.ink = 1;
  setTimeout(() => hop(carAnchor()), me.moving ? 900 : 60);
}

// ----------------------------------------------------------------- the floors
export function watchFloors(root) {
  stopWatching();
  const floors = [...root.querySelectorAll('.floor')].filter((f) => f.querySelector('[data-s="wait"]'));
  if (!floors.length) return;
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting && !queue.includes(e.target)) { queue.push(e.target); io.unobserve(e.target); }
    }
    runQueue();
  }, { threshold: 0.3 });
  floors.forEach((f) => io.observe(f));
}
export function stopWatching() {
  io && io.disconnect();
  io = null;
  queue.length = 0;
}

const visible = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 40; };

async function runQueue() {
  if (running) return;
  running = true;
  while (queue.length) {
    const floor = queue.shift();
    if (!floor.isConnected) continue;
    if (reduced || !visible(floor)) { floor.querySelectorAll('[data-s="wait"]').forEach(buildNow); unbare(floor); continue; }
    await holding(() => buildFloor(floor));
  }
  running = false;
}

async function buildFloor(floor) {
  const items = [...floor.querySelectorAll('[data-s="wait"]')];
  const bare = floor.classList.contains('is-bare');
  const finish = () => { items.forEach(buildNow); unbare(floor); };
  // ride the lift to this floor and step out of the doors
  if (!(await alight(floor)) || !visible(floor)) { finish(); return board(); }
  // then the whole room in one go: out comes the big gun, it charges, one blast
  const room = () => {
    const rs = items.map((el) => el.getBoundingClientRect()).filter((r) => r.width);
    if (!rs.length) return floor.getBoundingClientRect();
    const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top));
    return { left: l, top: t, width: Math.max(...rs.map((r) => r.right)) - l, height: Math.max(...rs.map((r) => r.bottom)) - t };
  };
  // a tall room's floor can sit below the bottom of the screen: then he goes up on
  // his jetpack to where you can see him, and fires from the air
  const groundTop = () => floor.querySelector('.floor__ground').getBoundingClientRect().top;
  let flying = false;
  if (groundTop() > innerHeight - 30) {
    const fr = floor.getBoundingClientRect();
    const y = Math.max(fr.top + 150, Math.min(innerHeight * 0.74, groundTop() - 20));
    const dy = y - fr.top;
    const spot = { fn: () => ({ x: floor.querySelector('.floor__ground').getBoundingClientRect().right - 70, y: floor.getBoundingClientRect().top + dy }) };
    if ((await hop(spot, { height: 30, until: () => !visible(floor) })) === false) { finish(); out = null; me.anchor = CAR; return; }
    if (!floor.isConnected) return;
    me.flame = true;
    flying = true;
  }
  me.aimTarget = () => { const r = room(); return { x: r.left + r.width * 0.45, y: r.top + r.height * 0.55 }; };
  // a small room is a quick spray from the printer; a big one, or a bare shell, gets the big gun
  const big = items.length >= 5 || bare;
  if (big) {
    if (Math.random() < 0.6) say(['stand back', 'big one', 'all at once', 'hold on'][(Math.random() * 4) | 0], 1.1);
    await loadGun(0.8);
  }
  if (!floor.isConnected) { holster(true); me.aimTarget = null; return; }
  if (!visible(floor)) finish();
  else {
    // everything builds outward from where he stands, as the shot reaches it
    const from = { x: me.x, y: me.y - 10 * SCALE };
    const shell = () => { const r = floor.getBoundingClientRect(), t = Math.max(0, r.top); return { left: r.left, top: t, width: r.width, height: Math.max(40, Math.min(innerHeight, r.bottom) - t) }; };
    await Promise.all([
      big ? blast(bare ? shell : room, 0.5) : fire(room, 0.6),
      bare ? dissolve(floor.querySelector('.floor__bare'), { dur: 0.6, from }).then(() => unbare(floor)) : null,
      ...items.map((el) => {
        const r = el.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - from.x, r.top + r.height / 2 - from.y);
        return buildIn(el, { dur: 0.55, delay: 0.05 + d / (big ? 2600 : 1800) });
      }),
    ]);
  }
  holster();
  me.aimTarget = null;
  if (flying) {
    me.flame = false;
    if (floor.isConnected && visible(floor) && (await hop(doorAt(floor), { height: 20, until: () => !visible(floor) })) === false) { out = null; me.anchor = CAR; return; }
  }
  // done: back to the doors and into the car
  if (floor.isConnected) await board();
}

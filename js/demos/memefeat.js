// Meme Mirror's matcher, ported line for line from MemeBot's posefeat.py and the Matcher
// in app.py, so the browser judges a pose exactly as the Python app does. No DOM in here:
// the same file is checked against the Python with identical inputs.
//
// A feature is the index.json shape: bones (9x3), bconf (9), anchors (2x3), aconf (2),
// contacts (2x2), cconf (2x2), face (51), fconf [1], hands (2x8), hconf (2).

export const FEATURE_VERSION = 4;
export const THRESHOLD = 0.40;
export const MARGIN = 0.05;
export const SPECIFICITY_BONUS = 0.05;
export const VOTE_WINDOW = 5, VOTE_NEEDED = 3, RELEASE_FRAMES = 6, SOUND_COOLDOWN = 1.2;

const NOSE = 0, L_EYE = 2, R_EYE = 5, MOUTH_L = 9, MOUTH_R = 10;
const L_SHOULDER = 11, R_SHOULDER = 12, L_ELBOW = 13, R_ELBOW = 14, L_WRIST = 15, R_WRIST = 16;
const L_PINKY = 17, R_PINKY = 18, L_INDEX = 19, R_INDEX = 20, L_HIP = 23, R_HIP = 24;
const L_KNEE = 25, R_KNEE = 26, L_ANKLE = 27, R_ANKLE = 28;
const SHOULDER_MID = -1;
export const WRISTS = [L_WRIST, R_WRIST];

// arms carry nearly all the meme signal; legs barely vary in standing memes
const BONES = [
  [L_SHOULDER, L_ELBOW, 1.0], [L_ELBOW, L_WRIST, 1.0], [R_SHOULDER, R_ELBOW, 1.0], [R_ELBOW, R_WRIST, 1.0],
  [L_HIP, L_KNEE, 0.25], [R_HIP, R_KNEE, 0.25], [L_KNEE, L_ANKLE, 0.15], [R_KNEE, R_ANKLE, 0.15],
  [SHOULDER_MID, NOSE, 0.60],
];
const N_BONES = BONES.length;
const WEIGHTS = BONES.map((b) => b[2]);
const HANDS = [[L_INDEX, L_PINKY, L_WRIST], [R_INDEX, R_PINKY, R_WRIST]];
const ARM_ROOTS = [[L_SHOULDER, L_ELBOW], [R_SHOULDER, R_ELBOW]];
const ANCHOR_WEIGHTS = [1.0, 1.0];
const FACE_TARGETS = [[L_EYE, R_EYE], [MOUTH_L, MOUTH_R]];
const MIRROR_BONE = [2, 3, 0, 1, 5, 4, 7, 6, 8];
const MIRROR_HAND = [1, 0];
const ANCHOR_SCALE = 0.5, CONTACT_RADIUS = 0.18;
const BONE_MIX = 1.0, ANCHOR_MIX = 0.85, CONTACT_MIX = 2.0;
const MIN_TOTAL_WEIGHT = 1.6, MIN_OVERLAP = 1.2, TORSO_PER_SHOULDER = 1.4;

export const BLEND_NAMES = [
  'browDownLeft', 'browDownRight', 'browInnerUp', 'browOuterUpLeft', 'browOuterUpRight', 'cheekPuff', 'cheekSquintLeft', 'cheekSquintRight',
  'eyeBlinkLeft', 'eyeBlinkRight', 'eyeLookDownLeft', 'eyeLookDownRight', 'eyeLookInLeft', 'eyeLookInRight', 'eyeLookOutLeft', 'eyeLookOutRight',
  'eyeLookUpLeft', 'eyeLookUpRight', 'eyeSquintLeft', 'eyeSquintRight', 'eyeWideLeft', 'eyeWideRight', 'jawForward', 'jawLeft', 'jawOpen', 'jawRight',
  'mouthClose', 'mouthDimpleLeft', 'mouthDimpleRight', 'mouthFrownLeft', 'mouthFrownRight', 'mouthFunnel', 'mouthLeft', 'mouthLowerDownLeft',
  'mouthLowerDownRight', 'mouthPressLeft', 'mouthPressRight', 'mouthPucker', 'mouthRight', 'mouthRollLower', 'mouthRollUpper', 'mouthShrugLower',
  'mouthShrugUpper', 'mouthSmileLeft', 'mouthSmileRight', 'mouthStretchLeft', 'mouthStretchRight', 'mouthUpperUpLeft', 'mouthUpperUpRight', 'noseSneerLeft',
  'noseSneerRight',
];
const N_BLEND = BLEND_NAMES.length;
const BLEND_INDEX = Object.fromEntries(BLEND_NAMES.map((n, i) => [n, i]));
const mirrorName = (n) => n.replace('Left', '#').replace('Right', 'Left').replace('#', 'Right');
const MIRROR_BLEND = BLEND_NAMES.map((n) => BLEND_INDEX[mirrorName(n)]);
// gaze is mostly incidental (you are looking at the screen), so it counts for less
const BLEND_WEIGHTS = BLEND_NAMES.map((n) => (n.startsWith('eyeLook') ? 0.5 : 1.0));
const FACE_FLOOR = 0.10;

const N_HAND_DIM = 8;
const HAND_DIM_WEIGHTS = [1, 1, 1, 1, 1, 0.8, 0.5, 0.8];
const HAND_DIM_RANGE = [1, 1, 1, 1, 1, 2, 2, 1];
const FINGERS = [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];

const SIGNATURE_LEVEL = 0.30, SIGNATURE_MIX = 1.0;
const BODY_CONTEXT = 0.25, FACE_MIX = 1.5, HAND_MIX = 1.5;

// ---- small vector maths on [x, y, z]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mid = (a, b) => mul(add(a, b), 0.5);
const matvec = (R, v) => [dot(R[0], v), dot(R[1], v), dot(R[2], v)];
const clip = (v, a, b) => Math.min(b, Math.max(a, v));
const zeros = (n) => new Array(n).fill(0);
const grid = (r, c) => Array.from({ length: r }, () => zeros(c));

// ---- face
export function faceVector(categories) {
  const v = zeros(N_BLEND);
  for (const c of categories) {
    const i = BLEND_INDEX[c.categoryName ?? c[0]];
    if (i !== undefined) v[i] = c.score ?? c[1];
  }
  return v;
}
export function calibrateFace(face, baseline) {
  if (!face || !baseline) return face;
  return face.map((s, i) => clip(s - baseline[i], 0, 1));
}

// ---- hands: which fingers are out, thumb up or down, palm facing, pinch
export function handVector(w, slot) {
  const palm = norm(sub(w[9], w[0])) || 1e-3;
  const v = zeros(N_HAND_DIM);
  v[0] = clip((norm(sub(w[4], w[5])) / palm - 0.35) / 0.5, 0, 1);
  FINGERS.forEach(([mcp, pip, dip, tip], k) => {
    const chain = norm(sub(w[pip], w[mcp])) + norm(sub(w[dip], w[pip])) + norm(sub(w[tip], w[dip]));
    const straight = norm(sub(w[tip], w[mcp])) / Math.max(chain, 1e-6);
    v[k + 1] = clip((straight - 0.55) / 0.4, 0, 1);
  });
  const t = sub(w[4], w[2]);
  v[5] = -t[1] / Math.max(norm(t), 1e-6);
  const n = cross(sub(w[5], w[0]), sub(w[17], w[0]));
  const nz = n[2] / Math.max(norm(n), 1e-6);
  v[6] = slot === 0 ? nz : -nz;
  v[7] = Math.exp(-((norm(sub(w[4], w[8])) / palm / 0.35) ** 2));
  return v;
}

// ---- the body-aligned frame: lateral, axial (up), forward
export function bodyFrame(xyz, vis) {
  const shLat = sub(xyz[R_SHOULDER], xyz[L_SHOULDER]);
  const width = norm(shLat);
  if (width < 1e-4) return null;
  const scale = width * TORSO_PER_SHOULDER;
  const shMid = mid(xyz[L_SHOULDER], xyz[R_SHOULDER]);
  const hipW = clip((Math.min(vis[L_HIP], vis[R_HIP]) - 0.3) / 0.4, 0, 1);
  let up = [0, -1, 0];
  let lat = mul(shLat, 1 / width);
  if (hipW > 0) {
    const hipUp = sub(shMid, mid(xyz[L_HIP], xyz[R_HIP]));
    let n = norm(hipUp);
    if (n > 1e-4) up = add(mul(hipUp, hipW / n), mul(up, 1 - hipW));
    const hipLat = sub(xyz[R_HIP], xyz[L_HIP]);
    n = norm(hipLat);
    if (n > 1e-4) lat = add(lat, mul(hipLat, hipW / n));
  }
  up = mul(up, 1 / norm(up));
  lat = sub(lat, mul(up, dot(lat, up)));
  const n = norm(lat);
  if (n < 1e-4) return null;
  lat = mul(lat, 1 / n);
  let fwd = cross(up, lat);
  if (dot(sub(xyz[NOSE], shMid), fwd) < 0) fwd = mul(fwd, -1);
  return [[lat, up, fwd], scale];
}

function extras(face, hands) {
  const e = { face: zeros(N_BLEND), fconf: [0], hands: grid(2, N_HAND_DIM), hconf: [0, 0] };
  if (face) { e.face = face.slice(); e.fconf = [1]; }
  for (const [slot, v] of Object.entries(hands || {})) { e.hands[+slot] = v.slice(); e.hconf[+slot] = 1; }
  return e;
}

// xyz: 33 world points [x, y, z] in metres (or null for a face or hand only frame), vis: 33 numbers
export function extractFeature(xyz, vis, face = null, hands = null) {
  const anyHand = hands && Object.keys(hands).length > 0;
  if (!xyz) {
    const f = { bones: grid(N_BONES, 3), bconf: zeros(N_BONES), anchors: grid(2, 3), aconf: zeros(2), contacts: grid(2, 2), cconf: grid(2, 2), ...extras(face, hands) };
    return { f, ok: !!face || !!anyHand };
  }
  const fr = bodyFrame(xyz, vis);
  if (!fr) return extractFeature(null, null, face, hands);
  const [R, torso] = fr;
  const shMid = mid(xyz[L_SHOULDER], xyz[R_SHOULDER]);
  const bones = grid(N_BONES, 3), bconf = zeros(N_BONES);
  BONES.forEach(([s, e], i) => {
    const p0 = s === SHOULDER_MID ? shMid : xyz[s];
    const c0 = s === SHOULDER_MID ? Math.min(vis[L_SHOULDER], vis[R_SHOULDER]) : vis[s];
    const v = sub(xyz[e], p0), n = norm(v);
    if (n < 0.05 * torso) return; // collapsed joint
    bones[i] = matvec(R, mul(v, 1 / n));
    bconf[i] = Math.min(c0, vis[e]);
  });
  const facePts = FACE_TARGETS.map(([a, b]) => mid(xyz[a], xyz[b]));
  const faceConf = FACE_TARGETS.map(([a, b]) => Math.min(vis[a], vis[b]));
  const anchors = grid(2, 3), aconf = zeros(2), contacts = grid(2, 2), cconf = grid(2, 2);
  HANDS.forEach(([ix, pk, wr], h) => {
    const hand = mid(xyz[ix], xyz[pk]);
    const hconf = Math.min(vis[ix], vis[pk], vis[wr]);
    const [sh, el] = ARM_ROOTS[h];
    const reach = norm(sub(xyz[el], xyz[sh])) + norm(sub(xyz[wr], xyz[el])) + norm(sub(hand, xyz[wr]));
    if (reach > 1e-4) {
      anchors[h] = mul(matvec(R, sub(hand, xyz[sh])), 1 / reach);
      aconf[h] = Math.min(hconf, vis[sh], vis[el]);
    }
    for (let t = 0; t < FACE_TARGETS.length; t++) {
      const d = norm(sub(hand, facePts[t])) / torso;
      contacts[h][t] = Math.exp(-((d / CONTACT_RADIUS) ** 2));
      cconf[h][t] = Math.min(hconf, faceConf[t]);
    }
  });
  const torsoConf = Math.min(vis[L_SHOULDER], vis[R_SHOULDER]);
  const f = {
    bones, bconf: bconf.map((c) => c * torsoConf),
    anchors, aconf: aconf.map((c) => c * torsoConf),
    contacts, cconf: cconf.map((r) => r.map((c) => c * torsoConf)),
    ...extras(face, hands),
  };
  return { f, ok: true };
}

export function mirrorFeature(f) {
  return {
    bones: MIRROR_BONE.map((i) => [-f.bones[i][0], f.bones[i][1], f.bones[i][2]]),
    bconf: MIRROR_BONE.map((i) => f.bconf[i]),
    anchors: MIRROR_HAND.map((i) => [-f.anchors[i][0], f.anchors[i][1], f.anchors[i][2]]),
    aconf: MIRROR_HAND.map((i) => f.aconf[i]),
    contacts: MIRROR_HAND.map((i) => f.contacts[i].slice()),
    cconf: MIRROR_HAND.map((i) => f.cconf[i].slice()),
    face: MIRROR_BLEND.map((i) => f.face[i]), fconf: f.fconf.slice(),
    hands: MIRROR_HAND.map((i) => f.hands[i].slice()), hconf: MIRROR_HAND.map((i) => f.hconf[i]),
  };
}

export const featureEvidence = (f) => f.bconf.reduce((s, c, i) => s + WEIGHTS[i] * c, 0);
export const usable = (f) => featureEvidence(f) >= MIN_TOTAL_WEIGHT || f.fconf[0] > 0.5 || Math.max(...f.hconf) > 0.5;

// a stored feature, with anything missing filled in as not seen
export function featureFromJson(d) {
  return { ...extractFeature(null, null).f, ...d };
}

export function poseDistance(q, r, use = ['body']) {
  const body = use.includes('body');
  const bodyW = body ? 1.0 : BODY_CONTEXT;
  let wbS = 0, wbN = 0, overlap = 0;
  for (let i = 0; i < N_BONES; i++) {
    const wb = WEIGHTS[i] * q.bconf[i] * r.bconf[i];
    const db = 1 - dot(q.bones[i], r.bones[i]);
    wbS += wb; wbN += wb * db * db;
    overlap += WEIGHTS[i] * Math.min(q.bconf[i], r.bconf[i]);
  }
  if (body && overlap < MIN_OVERLAP) return Infinity;
  let waS = 0, waN = 0, wcS = 0, wcN = 0;
  for (let h = 0; h < 2; h++) {
    const wa = ANCHOR_WEIGHTS[h] * q.aconf[h] * r.aconf[h];
    const da = clip(norm(sub(q.anchors[h], r.anchors[h])) / ANCHOR_SCALE, 0, 1);
    waS += wa; waN += wa * da * da;
    for (let t = 0; t < 2; t++) {
      const wc = q.cconf[h][t] * r.cconf[h][t] * Math.max(q.contacts[h][t], r.contacts[h][t]);
      const dc = Math.abs(q.contacts[h][t] - r.contacts[h][t]);
      wcS += wc; wcN += wc * dc * dc;
    }
  }
  let total = bodyW * (BONE_MIX * wbS + ANCHOR_MIX * waS + CONTACT_MIX * wcS);
  let num = bodyW * (BONE_MIX * wbN + ANCHOR_MIX * waN + CONTACT_MIX * wcN);
  let sigMiss = 0;
  if (use.includes('face')) {
    if (q.fconf[0] * r.fconf[0] < 0.5) return Infinity; // a face meme needs a face
    let fS = 0, fN = 0;
    for (let k = 0; k < N_BLEND; k++) {
      const wf = BLEND_WEIGHTS[k] * Math.max(Math.max(q.face[k], r.face[k]) - FACE_FLOOR, 0);
      const df = Math.abs(q.face[k] - r.face[k]);
      fS += wf; fN += wf * df * df;
      // the meme's signature: every expression it shows strongly must be there in yours
      if (r.face[k] >= SIGNATURE_LEVEL) sigMiss = Math.max(sigMiss, Math.max(r.face[k] - q.face[k], 0));
    }
    total += FACE_MIX * fS; num += FACE_MIX * fN;
  }
  if (use.includes('hands')) {
    const hc = [q.hconf[0] * r.hconf[0], q.hconf[1] * r.hconf[1]];
    if (Math.max(hc[0], hc[1]) < 0.5) return Infinity; // a hand meme needs a hand
    for (let h = 0; h < 2; h++) {
      if (hc[h] < 0.5) continue;
      let s = 0;
      for (let k = 0; k < N_HAND_DIM; k++) { const d = Math.abs(q.hands[h][k] - r.hands[h][k]) / HAND_DIM_RANGE[k]; s += HAND_DIM_WEIGHTS[k] * d * d; }
      total += HAND_MIX * HAND_DIM_WEIGHTS.reduce((a, b) => a + b, 0);
      num += HAND_MIX * s;
    }
  }
  if (total < 1e-6) return Infinity;
  return Math.max(Math.sqrt(num / total), SIGNATURE_MIX * sigMiss);
}

export function bestDistance(q, r, allowMirror = true, use = ['body']) {
  let d = poseDistance(q, r, use);
  if (allowMirror) d = Math.min(d, poseDistance(mirrorFeature(q), r, use));
  return d;
}

// entries: { feat, allow_mirror, use, hidden }. Returns [[index, score], ...] best first.
export function rank(q, entries) {
  const out = [];
  const qBody = featureEvidence(q) >= MIN_TOTAL_WEIGHT;
  entries.forEach((e, i) => {
    let use = e.use && e.use.length ? e.use : ['body'];
    if (e.hidden && use.includes('body') && featureEvidence(e.feat) < MIN_TOTAL_WEIGHT) {
      if (qBody) { out.push([i, Infinity]); return; }
      use = use.filter((u) => u !== 'body');
      if (!use.length) use = ['face'];
    }
    let d = bestDistance(q, e.feat, e.allow_mirror !== false, use);
    if (!e.hidden) d -= SPECIFICITY_BONUS * ['face', 'hands'].filter((m) => use.includes(m)).length;
    out.push([i, d]);
  });
  return out.sort((a, b) => a[1] - b[1]);
}

// A match must be under the threshold, beat the runner up by the margin, and win a vote
// across frames; letting go takes longer, so a moment of bad tracking does not blink it off.
export class Matcher {
  constructor(entries, threshold = THRESHOLD, margin = MARGIN) {
    Object.assign(this, { entries, threshold, margin, votes: [], current: null, miss: 0, lastPlayed: new Map() });
  }
  candidate(feat) {
    if (!feat) return [null, Infinity, []];
    const ranked = rank(feat, this.entries);
    if (!ranked.length) return [null, Infinity, ranked];
    const [i0, d0] = ranked[0];
    const d1 = ranked.length > 1 ? ranked[1][1] : Infinity;
    const thr = this.entries[i0].threshold || this.threshold;
    if (d0 > thr || d1 - d0 < this.margin || this.entries[i0].hidden) return [null, d0, ranked];
    return [i0, d0, ranked];
  }
  update(feat) {
    const [idx, dist, ranked] = this.candidate(feat);
    this.votes.push(idx);
    if (this.votes.length > VOTE_WINDOW) this.votes.shift();
    const counts = new Map();
    for (const v of this.votes) if (v !== null) counts.set(v, (counts.get(v) || 0) + 1);
    let winner = null, best = 0;
    for (const [k, n] of counts) if (n > best) { best = n; winner = k; }
    if (best < VOTE_NEEDED) winner = null;
    let changed = false;
    if (winner !== null) {
      this.miss = 0;
      if (winner !== this.current) { this.current = winner; changed = true; }
    } else if (++this.miss >= RELEASE_FRAMES && this.current !== null) {
      this.current = null; changed = true;
    }
    return { current: this.current, changed, dist, ranked };
  }
  shouldPlay(idx, now) {
    if (now - (this.lastPlayed.get(idx) ?? -1e9) < SOUND_COOLDOWN) return false;
    this.lastPlayed.set(idx, now);
    return true;
  }
}

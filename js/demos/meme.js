// Meme Mirror, in your browser. MediaPipe's own pose, face and hand models read your webcam,
// and MemeBot's matcher (memefeat.js, ported from the Python and checked against it) runs
// over MemeBot's own index of 62 memes. Nothing is sent anywhere: the camera is read and judged
// in this page. The meme pictures are left out (they are other people's photos), so a match
// shows the meme's name and plays its sound, as the app does for a meme with no picture.

import { sfx } from '../sfx.js';
import * as M from './memefeat.js';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const BASE = 'media/memebot/';
const POSE_LINES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [15, 19], [16, 20], [15, 17], [16, 18]];
const HAND_LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const CALIB_FRAMES = 30;
const USE_NAMES = { body: 'BODY', face: 'FACE', hands: 'HANDS' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function mount(host) {
  host.classList.add('meme');
  host.innerHTML = `
    <div class="meme__cam"><canvas aria-label="Your camera, mirrored, with the points the models found"></canvas>
      <div class="meme__gate">
        <b>Webcam in, meme out.</b>
        <span>Strike a pose, pull a face or make a hand sign, and the meme that matches comes up here. It all runs in this page: your camera is never sent anywhere.</span>
        <button class="meme__go" type="button">Turn on my camera</button>
        <small>Loads three MediaPipe models, about 17 MB</small>
      </div>
    </div>
    <div class="meme__side">
      <div class="meme__card" aria-live="polite"><b>No camera yet</b><small>Turn it on to start</small></div>
      <ol class="meme__near" aria-label="Closest memes"></ol>
      <div class="meme__bar">
        <button class="meme__btn" data-act="calib" type="button" disabled>Calibrate my face</button>
        <button class="meme__btn" data-act="sound" type="button" aria-pressed="true">Sound on</button>
        <button class="meme__btn" data-act="list" type="button">What can I try?</button>
      </div>
      <div class="meme__hud"></div>
    </div>
    <div class="meme__list" hidden></div>`;
  const $ = (s) => host.querySelector(s);
  const view = $('.meme__cam canvas'), vctx = view.getContext('2d');
  const card = $('.meme__card'), near = $('.meme__near'), hud = $('.meme__hud'), gate = $('.meme__gate'), list = $('.meme__list');
  const src = document.createElement('canvas'), sctx = src.getContext('2d', { willReadFrequently: false });
  let dead = false, raf = 0, stream = null, video = null, models = null, entries = [], matcher = null;
  let baseline = null, calib = null, wasCalib = false, soundOn = true, onScreen = true, lastTs = 0, fps = 0, lastFrame = performance.now();
  const audio = new Map();

  const io = new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; });
  io.observe(host);

  // ---- the index: what each meme is about, and its stored feature
  const ready = fetch(BASE + 'index.json').then((r) => r.json()).then((d) => {
    if (d.version !== M.FEATURE_VERSION) throw new Error('index version');
    entries = d.entries.map((e) => ({ ...e, use: e.use && e.use.length ? e.use : ['body'], feat: M.featureFromJson(e.feat) }));
    entries.forEach((e) => { e._faceRaw = e.feat.face.slice(); });
    matcher = new M.Matcher(entries);
    buildList();
  });

  function buildList() {
    const groups = [['Body poses', (u) => u.length === 1 && u[0] === 'body'], ['Faces', (u) => u.length === 1 && u[0] === 'face'],
      ['Hand signs', (u) => u.length === 1 && u[0] === 'hands'], ['Mixes', (u) => u.length > 1]];
    list.innerHTML = `<button class="meme__btn meme__close" type="button" data-act="list">Close</button>
      <p class="meme__lead">${entries.filter((e) => !e.hidden).length} memes. Each one checks your body, your face, your hands, or a mix.</p>` +
      groups.map(([name, test]) => `<h4>${name}</h4><p>${entries.filter((e) => !e.hidden && test(e.use)).map((e) => `<span>${esc(e.label)}</span>`).join('')}</p>`).join('');
  }

  // ---- buttons
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const act = b.dataset.act;
    if (b.classList.contains('meme__go')) start();
    else if (act === 'sound') { soundOn = !soundOn; b.setAttribute('aria-pressed', String(soundOn)); b.textContent = soundOn ? 'Sound on' : 'Sound off'; sfx.blip(); }
    else if (act === 'list') { list.hidden = !list.hidden; sfx.blip(); }
    else if (act === 'calib' && models) { calib = []; sfx.blip(); }
  });

  async function start() {
    gate.innerHTML = '<b>Starting</b><span class="meme__step">Asking for your camera</span>';
    const step = (t) => { const s = gate.querySelector('.meme__step'); if (s) s.textContent = t; };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 540 }, facingMode: 'user' }, audio: false });
    } catch (err) {
      gate.innerHTML = '<b>No camera</b><span>The camera was not allowed, or there is none. Allow it from the address bar and try again.</span><button class="meme__go" type="button">Try again</button>';
      return;
    }
    if (dead) return stopAll();
    video = document.createElement('video');
    video.muted = true; video.playsInline = true; video.srcObject = stream;
    await video.play().catch(() => {});
    try {
      step('Loading MediaPipe');
      const vision = await import(`${MP}/vision_bundle.mjs`);
      const files = await vision.FilesetResolver.forVisionTasks(`${MP}/wasm`);
      const make = async (Cls, file, opts) => {
        const o = (delegate) => ({ ...opts, runningMode: 'VIDEO', baseOptions: { modelAssetPath: BASE + 'models/' + file, delegate } });
        try { return await Cls.createFromOptions(files, o('GPU')); } catch { return Cls.createFromOptions(files, o('CPU')); }
      };
      step('Loading the pose model (1 of 3)');
      const pose = await make(vision.PoseLandmarker, 'pose_landmarker_lite.task', { numPoses: 1, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5, outputSegmentationMasks: false });
      step('Loading the face model (2 of 3)');
      const face = await make(vision.FaceLandmarker, 'face_landmarker.task', { numFaces: 1, outputFaceBlendshapes: true });
      step('Loading the hand model (3 of 3)');
      const hands = await make(vision.HandLandmarker, 'hand_landmarker.task', { numHands: 2, minHandDetectionConfidence: 0.5 });
      await ready;
      if (dead) { [pose, face, hands].forEach((m) => m.close()); return stopAll(); }
      models = { pose, face, hands };
    } catch (err) {
      console.error(err);
      gate.innerHTML = '<b>It did not load</b><span>MediaPipe or the models did not load in this browser. A recent Chrome, Edge or Safari works best.</span>';
      return;
    }
    gate.remove();
    $('[data-act="calib"]').disabled = false;
    setCard(null);
    raf = requestAnimationFrame(frame);
  }

  // ---- which arm a hand belongs to: the nearest pose wrist, else MediaPipe's handedness
  function slotOf(lm, pose2d, handed) {
    if (pose2d) {
      const d = M.WRISTS.map((i) => Math.hypot(lm[0].x - pose2d[i].x, lm[0].y - pose2d[i].y));
      if (Math.min(d[0], d[1]) < 0.25) return d[0] <= d[1] ? 0 : 1;
    }
    if (handed && handed[0]) return handed[0].categoryName === 'Left' ? 0 : 1;
    return null;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!onScreen || !video || video.readyState < 2 || !models) return;
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!vw) return;
    const w = 640, h = Math.round((640 * vh) / vw);
    if (src.width !== w || src.height !== h) { src.width = w; src.height = h; }
    // mirrored, as the app flips the webcam: you move right, the picture moves right
    sctx.setTransform(-1, 0, 0, 1, w, 0);
    sctx.drawImage(video, 0, 0, w, h);
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    const ts = Math.max(now, lastTs + 1);
    lastTs = ts;
    const rp = models.pose.detectForVideo(src, ts);
    const rf = models.face.detectForVideo(src, ts);
    const rh = models.hands.detectForVideo(src, ts);

    let xyz = null, vis = null, pose2d = null;
    if (rp.landmarks && rp.landmarks.length && rp.worldLandmarks && rp.worldLandmarks.length) {
      pose2d = rp.landmarks[0];
      xyz = rp.worldLandmarks[0].map((p) => [p.x, p.y, p.z]);
      vis = pose2d.map((p) => p.visibility || 0);
      if (Math.max(...vis) <= 1e-6) vis = vis.map(() => 1);
    }
    let faceRaw = null, faceVec = null;
    const face2d = rf.faceLandmarks && rf.faceLandmarks[0];
    if (face2d && rf.faceBlendshapes && rf.faceBlendshapes.length) {
      faceRaw = M.faceVector(rf.faceBlendshapes[0].categories);
      faceVec = M.calibrateFace(faceRaw, baseline);
    }
    const hands = {}, hands2d = [];
    const handed = rh.handedness || rh.handednesses || [];
    (rh.landmarks || []).forEach((lm, i) => {
      const slot = slotOf(lm, pose2d, handed[i]);
      if (slot === null || slot in hands) return;
      hands[slot] = M.handVector(rh.worldLandmarks[i].map((p) => [p.x, p.y, p.z]), slot);
      hands2d.push([slot, lm]);
    });
    const { f, ok } = M.extractFeature(xyz, vis, faceVec, Object.keys(hands).length ? hands : null);
    let feat = ok && M.usable(f) ? f : null;

    // calibration: a second and a half of your resting face becomes the zero for every expression
    if (calib) {
      if (faceRaw) calib.push(faceRaw);
      feat = null;
      if (calib.length >= CALIB_FRAMES) {
        baseline = faceRaw.map((_, k) => calib.reduce((s, v) => s + v[k], 0) / calib.length);
        for (const e of entries) if (e.source === 'webcam') e.feat.face = M.calibrateFace(e._faceRaw, baseline);
        calib = null;
        sfx.ding();
        $('[data-act="calib"]').textContent = 'Calibrated. Again?';
      }
    }

    const { current, changed, dist, ranked } = matcher.update(feat);
    if (current !== null && changed && matcher.shouldPlay(current, now / 1000)) play(entries[current]);
    if (changed || calib || wasCalib) setCard(current, dist);
    wasCalib = !!calib;
    showNear(ranked, feat);
    draw(pose2d, face2d, hands2d);

    const dt = (now - lastFrame) / 1000;
    lastFrame = now;
    fps = fps ? fps * 0.9 + (1 / Math.max(dt, 1e-3)) * 0.1 : 1 / Math.max(dt, 1e-3);
    hud.textContent = `${fps.toFixed(0)} fps   d ${Number.isFinite(dist) ? dist.toFixed(3) : '-'}${baseline ? '   face calibrated' : ''}`;
  }

  function play(e) {
    if (!soundOn || !e.sound) return;
    let a = audio.get(e.sound);
    if (!a) { a = new Audio(BASE + 'sounds/' + e.sound); audio.set(e.sound, a); }
    a.currentTime = 0;
    a.play().catch(() => {});
  }

  function setCard(i, dist) {
    if (calib) {
      card.className = 'meme__card is-calib';
      card.innerHTML = `<b>Relax your face</b><small>Measuring your resting face: ${calib.length} of ${CALIB_FRAMES}</small>`;
      return;
    }
    if (i === null || i === undefined) {
      card.className = 'meme__card is-none';
      card.innerHTML = '<b>No match</b><small>Strike a pose, pull a face or make a hand sign</small>';
      return;
    }
    const e = entries[i];
    card.className = 'meme__card is-match';
    card.innerHTML = `<span class="meme__chips">${e.use.map((u) => `<span>${USE_NAMES[u] || u}</span>`).join('')}</span>
      <b>${esc(e.label)}</b><small>${Number.isFinite(dist) ? `distance ${dist.toFixed(2)}, under ${M.THRESHOLD.toFixed(2)}. ` : ''}The picture is left out; the sound is the meme's own cue.</small>`;
  }

  function showNear(ranked, feat) {
    if (!feat || !ranked) { near.innerHTML = ''; return; }
    const top = ranked.filter(([i, d]) => !entries[i].hidden && Number.isFinite(d)).slice(0, 3);
    near.innerHTML = top.map(([i, d]) => {
      const t = entries[i].threshold || M.THRESHOLD;
      const w = Math.max(4, Math.min(100, (1 - d / 0.9) * 100));
      return `<li><span>${esc(entries[i].label)}</span><em>${d.toFixed(2)}</em><i style="--w:${w}%;--c:${d <= t ? '#3df07a' : '#8f86b3'}"></i></li>`;
    }).join('');
  }

  function draw(pose2d, face2d, hands2d) {
    const r = view.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
    if (view.width !== W || view.height !== H) { view.width = W; view.height = H; }
    // cover the panel with the camera picture, and draw the points with the same fit
    const s = Math.max(W / src.width, H / src.height), ox = (W - src.width * s) / 2, oy = (H - src.height * s) / 2;
    vctx.drawImage(src, ox, oy, src.width * s, src.height * s);
    const P = (p) => [ox + p.x * src.width * s, oy + p.y * src.height * s];
    const lines = (pts, pairs, col, lw) => {
      vctx.strokeStyle = col; vctx.lineWidth = lw * dpr;
      vctx.beginPath();
      for (const [a, b] of pairs) { const [x0, y0] = P(pts[a]), [x1, y1] = P(pts[b]); vctx.moveTo(x0, y0); vctx.lineTo(x1, y1); }
      vctx.stroke();
    };
    const dots = (pts, idx, col, size) => {
      vctx.fillStyle = col;
      for (const i of idx) { const [x, y] = P(pts[i]); vctx.fillRect(x - size * dpr / 2, y - size * dpr / 2, size * dpr, size * dpr); }
    };
    if (face2d) dots(face2d, face2d.map((_, i) => i).filter((i) => i % 7 === 0), 'rgba(255, 255, 255, .7)', 2);
    if (pose2d) {
      lines(pose2d, POSE_LINES.filter(([a, b]) => (pose2d[a].visibility ?? 1) > 0.5 && (pose2d[b].visibility ?? 1) > 0.5), '#3df07a', 3);
      dots(pose2d, [0, 11, 12, 13, 14, 15, 16, 23, 24].filter((i) => (pose2d[i].visibility ?? 1) > 0.5), '#3df07a', 7);
    }
    for (const [slot, lm] of hands2d) {
      const col = slot === 0 ? '#ff9a2e' : '#5aa7ff';
      lines(lm, HAND_LINES, col, 2);
      dots(lm, lm.map((_, i) => i), col, 5);
    }
  }

  function stopAll() {
    cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (video) { video.pause(); video.srcObject = null; }
    if (models) Object.values(models).forEach((m) => { try { m.close(); } catch {} });
    models = null;
  }

  return () => { dead = true; io.disconnect(); stopAll(); audio.forEach((a) => a.pause()); };
}

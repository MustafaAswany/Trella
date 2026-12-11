// تريلا: يا أسطى — اللعبة كلها: فيزياء، رسم، شاشات، تحكم، صوت
(function () {
  'use strict';
  const TL = window.TrellaLevels;
  const { AREAS, CAB, makeLevel } = TL;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const num = (n) => String(n).replace(/\d/g, (d) => AR[d]);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ===== الحفظ =====
  const KEY = 'trella_v1';
  let SAVE = { done: {}, skin: 'box', cab: 'red', set: { wheel: 'real', size: 100, wx: 0.11, wy: 0.76, sound: 1, vib: 1, center: 1, guide: 1, kspd: 600, horn: 'micro', steer: 'wheel', tiltMax: 30, ret: 360, lock: 0 } };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { SAVE = Object.assign(SAVE, s); SAVE.set = Object.assign({ wheel: 'real', size: 100, wx: 0.11, wy: 0.76, sound: 1, vib: 1, center: 1, guide: 1, kspd: 600, horn: 'micro', steer: 'wheel', tiltMax: 30, ret: 360, lock: 0 }, s.set || {}); if (s.set && s.set.center === 0 && s.set.ret === undefined) SAVE.set.ret = 0; } } catch (e) { }
  // ===== ميل الموبايل =====
  const TILT = { raw: null, zero: 0, seen: 0 };
  function tiltAngle(e) {
    const ang = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0);
    if (e.beta == null) return null;
    if (ang === 90) return e.beta; if (ang === 270 || ang === -90) return -e.beta; return e.gamma;
  }
  window.addEventListener('deviceorientation', (e) => { const a = tiltAngle(e); if (a == null) return; TILT.raw = a; TILT.seen = performance.now(); });
  function askTilt() { try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().catch(() => { }); } catch (e) { } }
  const tiltZero = () => { if (TILT.raw != null) TILT.zero = TILT.raw; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } };
  const totalStars = () => Object.values(SAVE.done).reduce((a, b) => a + b, 0);
  const areaNeed = (i) => i * 22;
  const areaOpen = (i) => i === 0 || totalStars() >= areaNeed(i);
  const stageOpen = (id) => { const a = Math.floor(id / 15), j = id % 15; if (!areaOpen(a)) return false; return j === 0 || SAVE.done[id - 1] > 0; };
  const nextStage = () => { for (let i = 0; i < TL.count; i++) if (!SAVE.done[i] && stageOpen(i)) return i; for (let i = TL.count - 1; i >= 0; i--) if (stageOpen(i)) return i; return 0; };

  const SKINS = [
    { k: 'box', n: 'نقل ملوّن', need: 0 }, { k: 'tank', n: 'تانك مية', need: 0 }, { k: 'logs', n: 'خشب', need: 15 },
    { k: 'container', n: 'كونتينر', need: 25 }, { k: 'reefer', n: 'تلاجة', need: 35 }, { k: 'cars', n: 'ناقلة عربيات', need: 45 }];
  const CABS = [{ k: 'red', n: 'أحمر', hex: '#E8432F', need: 0 }, { k: 'blue', n: 'أزرق', hex: '#2F78B3', need: 0 }, { k: 'green', n: 'أخضر', hex: '#3FA45B', need: 10 },
    { k: 'yellow', n: 'أصفر', hex: '#F2B632', need: 20 }, { k: 'black', n: 'أسود', hex: '#33363D', need: 30 }];
  const CARCOLORS = ['red', 'blue', 'green', 'yellow', 'white', 'black', 'silver', 'orange', 'teal'];

  // ===== الصور =====
  const IMG = {};
  const imgList = ['tr_box', 'tr_tank', 'tr_logs', 'tr_container', 'tr_reefer', 'tr_cars', 'microbus', 'tuktuk', 'foul', 'sayes', 'buffalo', 'horn', 'wheel_classic', 'wheel_3d']
    .concat(CABS.map((c) => 'cab_' + c.k)).concat(CARCOLORS.map((c) => 'car_' + c));
  function loadImages() {
    const ps = imgList.map((n) => new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = 'img/' + n + '.svg'; IMG[n] = im; }));
    ps.push(new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = 'img/wheel_real.png'; IMG.wheel_real = im; }));
    return Promise.all(ps);
  }
  const wheelSrc = (k) => k === 'real' ? 'img/wheel_real.png' : 'img/wheel_' + k + '.svg';

  // ===== الصوت =====
  const SND = (() => {
    let ac = null, master = null, eng = null, engG = null, engF = null, hornBuf = null, hornNode = null, hornPos = 0;
    function init() {
      if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      master = ac.createGain(); master.gain.value = SAVE.set.sound ? 0.9 : 0; master.connect(ac.destination);
      eng = ac.createOscillator(); eng.type = 'sawtooth'; engF = ac.createBiquadFilter(); engF.type = 'lowpass'; engF.frequency.value = 320; engG = ac.createGain(); engG.gain.value = 0;
      eng.connect(engF); engF.connect(engG); engG.connect(master); eng.frequency.value = 42; eng.start();
      fetch('img/horn.mp3').then((r) => r.ok ? r.arrayBuffer() : null).then((b) => b && ac.decodeAudioData(b, (buf) => { hornBuf = buf; }, () => { })).catch(() => { });
    }
    const tone = (f, d, type, g, f2, delay) => { if (!ac) return; const t = ac.currentTime + (delay || 0); const o = ac.createOscillator(); const gg = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); gg.gain.setValueAtTime(g || 0.1, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(gg); gg.connect(master); o.start(t); o.stop(t + d + 0.02); };
    function noise(d, g, f) { if (!ac) return; const n = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate); const ch = n.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length); const s = ac.createBufferSource(); s.buffer = n; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f || 900; const gg = ac.createGain(); gg.gain.value = g || 0.4; s.connect(fl); fl.connect(gg); gg.connect(master); s.start(); }
    return {
      init, get on() { return !!ac; },
      mute(m) { if (master) master.gain.value = m ? 0 : 0.9; },
      engine(v, run) { if (!ac) return; const t = ac.currentTime; eng.frequency.setTargetAtTime(38 + Math.abs(v) * 0.55, t, 0.1); engF.frequency.setTargetAtTime(260 + Math.abs(v) * 4, t, 0.1); engG.gain.setTargetAtTime(run ? 0.045 + Math.min(0.04, Math.abs(v) / 3000) : 0, t, 0.15); },
      horn(on) {
        if (!ac) return;
        if (on) {
          if (hornNode) return;
          if (hornBuf && SAVE.set.horn !== 'normal') {
            // كلاكس الميكروباص: بيكمّل اللحن من مكان ما وقف
            const s = ac.createBufferSource(); s.buffer = hornBuf; s.loop = true; const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, 0.01);
            s.connect(g); g.connect(master); const t0 = ac.currentTime; s.start(0, hornPos % hornBuf.duration);
            hornNode = { stop: () => { hornPos += ac.currentTime - t0; g.gain.setTargetAtTime(0, ac.currentTime, 0.04); try { s.stop(ac.currentTime + 0.25); } catch (e) { } hornNode = null; } };
            return;
          }
          const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.13, ac.currentTime, 0.01); const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1800; fl.connect(g); g.connect(master);
          const os = [329, 415, 494].map((f) => { const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(fl); o.start(); return o; });
          hornNode = { stop: () => { g.gain.setTargetAtTime(0, ac.currentTime, 0.03); os.forEach((o) => o.stop(ac.currentTime + 0.15)); hornNode = null; } };
        } else if (hornNode) hornNode.stop();
      },
      hornPreview() { this.horn(true); setTimeout(() => this.horn(false), 1400); },
      hornStopAll() { if (hornNode) hornNode.stop(); hornNode = null; },
      beep() { tone(1050, 0.16, 'square', 0.05); },
      crash() { noise(0.3, 0.6, 700); tone(90, 0.25, 'sine', 0.3, 40); },
      cone() { tone(500, 0.08, 'triangle', 0.12, 260); },
      meow() { tone(720, 0.18, 'sine', 0.12, 520); tone(560, 0.22, 'sine', 0.1, 700, 0.17); },
      whistle() { for (let i = 0; i < 3; i++) tone(2300, 0.09, 'sine', 0.07, 2500, i * 0.11); },
      click() { tone(900, 0.04, 'triangle', 0.06); },
      deliver() { tone(660, 0.1, 'triangle', 0.12); tone(990, 0.16, 'triangle', 0.12, null, 0.1); },
      win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, null, i * 0.12)); },
      fail() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.07, null, i * 0.18)); },
      moo() { tone(150, 0.7, 'sawtooth', 0.09, 110); },
      flash() { tone(1800, 0.06, 'square', 0.05); }
    };
  })();
  const vib = (ms) => { if (SAVE.set.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } };

  // ===== الكلام =====
  const LINES = {
    hit: ['يا أسطى ده عمود نور مش جراج!', 'المراية راحت… الحمد لله على السلامة', 'إنت جايب الرخصة منين؟', 'براحة يا كبير!', 'العربية مش بلدوزر يا أسطى', 'كده هتدفع تصليح', 'إيه ده؟! حد يمسك الدريكسيون', 'ده إنت كده حتة بحتة'],
    win: ['اتركنت يا أسطى!', 'ركنة ولا في الأحلام', 'السايس عيّط من الفرحة', 'أسطى بجد!', 'كده الشغل!', 'ده إنت تركن في خرم إبرة'],
    fail: ['التريلا اتبهدلت يا أسطى', 'الشركة هتخصم من المرتب', 'روح خد كورس سواقة وتعالى', 'كفاية كده النهارده'],
    sayes: ['تعالى تعالى…', 'كمّل… كمّل…', 'شمال شوية!', 'يمين يمين!', 'ستوووب!', 'الركنة بـ ٢٠ جنيه يا باشا', 'تريلا هنا؟! طب ماشي…'],
    cat: 'خبطت البسة! حرام عليك', cart: 'وقعت القدرة! الفول باظ', fuel: 'البنزين خلص يا أسطى', time: 'الوقت خلص', glass: 'الإزاز اتكسر!', jack: 'التريلا اتطبقت!',
    light: 'كسرت الإشارة! مخالفة', speed: 'الرادار صوّرك!', bump: 'اتنطّيت ع المطب!', honk: 'صحّيت الحاج!', ball: 'شُطت الكورة!', buffalo: 'الجاموسة: «…»'
  };

  // ===== هندسة =====
  function obb(x, y, w, h, a) { const c = Math.cos(a), s = Math.sin(a), hw = w / 2, hh = h / 2; return [[x + c * hw - s * hh, y + s * hw + c * hh], [x - c * hw - s * hh, y - s * hw + c * hh], [x - c * hw + s * hh, y - s * hw - c * hh], [x + c * hw + s * hh, y + s * hw - c * hh]]; }
  function sat(A, B) {
    let minO = 1e9, ax = 0, ay = 0;
    for (const P of [A, B]) for (let i = 0; i < 4; i++) {
      const p = P[i], q = P[(i + 1) % 4]; let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const v of A) { const d = v[0] * nx + v[1] * ny; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
      for (const v of B) { const d = v[0] * nx + v[1] * ny; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
      const o = Math.min(a1, b1) - Math.max(a0, b0); if (o <= 0) return null;
      if (o < minO) { minO = o; ax = nx; ay = ny; }
    }
    const ca = A.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4], [0, 0]), cb = B.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4], [0, 0]);
    if ((cb[0] - ca[0]) * ax + (cb[1] - ca[1]) * ay < 0) { ax = -ax; ay = -ay; }
    return { d: minO, x: ax, y: ay };
  }
  function circPoly(cx, cy, r, P) {
    let inside = true, best = 1e9;
    for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; const cr = (q[0] - p[0]) * (cy - p[1]) - (q[1] - p[1]) * (cx - p[0]); if (cr < 0) inside = false; best = Math.min(best, TL.distSeg(cx, cy, p[0], p[1], q[0], q[1])); }
    return inside || best < r;
  }
  function inObb(px, py, o, m) { const c = Math.cos(o.a), s = Math.sin(o.a); const dx = px - o.x, dy = py - o.y; const u = dx * c + dy * s, v = -dx * s + dy * c; return Math.abs(u) <= o.w / 2 + (m || 0) && Math.abs(v) <= o.h / 2 + (m || 0); }

  // ===== المرحلة الشغالة =====
  let L = null; // level
  let G = null; // game state
  let PATH = null; // {pts,cum,grid}
  function prepPath(lvl) {
    const pts = lvl.path; const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    // شبكة للطرق عشان نعرف بسرعة النقطة على الطريق ولا لأ
    const segs = [];
    for (const r of lvl.roads) for (let i = 1; i < r.pts.length; i++) segs.push([r.pts[i - 1][0], r.pts[i - 1][1], r.pts[i][0], r.pts[i][1], r.w / 2]);
    const CS = 128, grid = new Map();
    segs.forEach((sg, idx) => {
      const x0 = Math.floor((Math.min(sg[0], sg[2]) - sg[4]) / CS), x1 = Math.floor((Math.max(sg[0], sg[2]) + sg[4]) / CS);
      const y0 = Math.floor((Math.min(sg[1], sg[3]) - sg[4]) / CS), y1 = Math.floor((Math.max(sg[1], sg[3]) + sg[4]) / CS);
      for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) { const k = gx + ',' + gy; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(idx); }
    });
    return { pts, cum, segs, grid, CS };
  }
  function at(s) {
    const c = PATH.cum, pts = PATH.pts; s = clamp(s, 0, c[c.length - 1]);
    let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] < s) lo = m; else hi = m; }
    const t = (s - c[lo]) / Math.max(1e-6, c[hi] - c[lo]); const a = pts[lo], b = pts[hi];
    const h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), h, nx: -Math.sin(h), ny: Math.cos(h) };
  }
  function drivable(x, y) {
    const k = Math.floor(x / PATH.CS) + ',' + Math.floor(y / PATH.CS); const list = PATH.grid.get(k);
    if (list) for (const i of list) { const s = PATH.segs[i]; if (TL.distSeg(x, y, s[0], s[1], s[2], s[3]) <= s[4]) return true; }
    for (const y0 of L.yards) if (inObb(x, y, y0, -2)) return true;
    return false;
  }
  function nearestS(x, y, guess) {
    const pts = PATH.pts; let best = 1e18, bi = 0; const from = Math.max(0, guess - 30), to = Math.min(pts.length - 1, guess + 30);
    const scan = (a, b) => { for (let i = a; i <= b; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2; if (d < best) { best = d; bi = i; } } };
    scan(from, to); if (best > 200 * 200) scan(0, pts.length - 1);
    return { i: bi, s: PATH.cum[bi], d: Math.sqrt(best) };
  }

  // ===== التريلا =====
  function newTruck(lvl) {
    const st = lvl.start; const u = [Math.cos(st.a), Math.sin(st.a)];
    const T = { x: st.x, y: st.y, th: st.a, v: 0, steer: 0, tr: [] };
    let hx = T.x, hy = T.y;
    for (const spec of lvl.trailers) { const ax = hx - u[0] * spec.Lt, ay = hy - u[1] * spec.Lt; T.tr.push({ spec, ax, ay, ph: st.a }); if (spec.rearHitch) { hx -= u[0] * spec.rearHitch; hy -= u[1] * spec.rearHitch; } }
    return T;
  }
  const cloneT = (T) => ({ x: T.x, y: T.y, th: T.th, v: T.v, steer: T.steer, tr: T.tr.map((t) => ({ spec: t.spec, ax: t.ax, ay: t.ay, ph: t.ph })) });
  function stepTruck(T, dt, steerAng) {
    T.th += T.v / CAB.L * Math.tan(steerAng) * dt;
    T.x += Math.cos(T.th) * T.v * dt; T.y += Math.sin(T.th) * T.v * dt;
    let hx = T.x, hy = T.y;
    for (const t of T.tr) {
      let dx = hx - t.ax, dy = hy - t.ay; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      t.ax = hx - dx * t.spec.Lt; t.ay = hy - dy * t.spec.Lt; t.ph = Math.atan2(dy, dx);
      if (t.spec.rearHitch) { hx = hx - dx * t.spec.rearHitch; hy = hy - dy * t.spec.rearHitch; }
    }
  }
  function hitches(T) { const H = []; let hx = T.x, hy = T.y; for (const t of T.tr) { H.push([hx, hy]); if (t.spec.rearHitch) { hx -= Math.cos(t.ph) * t.spec.rearHitch; hy -= Math.sin(t.ph) * t.spec.rearHitch; } } return H; }
  function parts(T) {
    const P = []; const c = Math.cos(T.th), s = Math.sin(T.th); const mid = (CAB.x0 + CAB.x1) / 2;
    P.push(obb(T.x + c * mid, T.y + s * mid, CAB.x1 - CAB.x0, CAB.hw * 2, T.th));
    const H = hitches(T);
    T.tr.forEach((t, i) => { const sp = t.spec; const cc = Math.cos(t.ph), ss = Math.sin(t.ph); const m = sp.front - sp.len / 2; P.push(obb(H[i][0] + cc * m, H[i][1] + ss * m, sp.len, sp.hw * 2, t.ph)); });
    return P;
  }
  function samples(P) { const out = []; for (const poly of P) for (let i = 0; i < 4; i++) { const p = poly[i], q = poly[(i + 1) % 4]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); const n = Math.max(1, Math.ceil(l / 16)); for (let k = 0; k < n; k++) out.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]); } return out; }

  // ===== تشغيل مرحلة =====
  function startLevel(id) {
    if (SAVE.set.steer === 'tilt') { askTilt(); tiltZero(); }
    L = makeLevel(Math.floor(id / 15), id % 15);
    PATH = prepPath(L);
    const skin = L.skin || SAVE.skin;
    G = {
      id, T: newTruck(L), t: 0, hits: 0, cool: 0, gear: 1, gas: false, brake: false, horn: false, wheelAng: 0,
      bay: 0, hold: 0, state: 'play', shake: 0, sIdx: 0, s: L.start.s, fuel: L.fuel, used: 0, zoomOut: false,
      guide: !!SAVE.set.guide, skin, cab: SAVE.cab, toastT: 0, banner: 4.5, beepT: 0, sayesT: 0, sayesLine: '', stopHold: 0,
      cones: L.cones.map((c) => ({ x: c.x, y: c.y, down: false, vx: 0, vy: 0, r: 0 })),
      actors: L.actors.map((a) => Object.assign({}, a, { t: 0, st: 0, hide: 0, hit: 0 })),
      flags: {}, lightsHit: {}, prevFront: null, dustT: 0
    };
    G.actors.forEach((a) => {
      if (a.type === 'exitcar') { const ys = L.yards[L.yards.length - 1]; const dx = ys.x - a.x, dy = ys.y - a.y; const c = Math.cos(a.a), s = Math.sin(a.a); const sg = dx * c + dy * s > 0 ? 1 : -1; a.dx = c * sg; a.dy = s * sg; a.ox = a.x; a.oy = a.y; a.p = 0; }
      if (a.type === 'push') { a.ox = a.x; a.oy = a.y; }
    });
    buildStatic();
    UI.hud(true); UI.showScreen('hud');
    camSnap();
  }

  // ===== التحكم =====
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return; keys[e.code] = true; SND.init();
    if (!G || G.state !== 'play') { if (e.code === 'Escape' && G && G.state === 'pause') UI.resume(); return; }
    if (e.code === 'KeyH') setHorn(true);
    if (e.code === 'KeyG') toggleGuide();
    if (e.code === 'KeyZ') G.zoomOut = !G.zoomOut;
    if (e.code === 'KeyR') toggleGear();
    if (e.code === 'Escape' || e.code === 'KeyP') UI.pause();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'KeyH') setHorn(false); });
  function setHorn(on) {
    if (!G) return; if (on && !G.horn) honk(); G.horn = on; SND.horn(on);
  }
  function toggleGear() { if (!G) return; G.gear = -G.gear; SND.click(); UI.gear(); }
  function toggleGuide() { if (!G) return; G.guide = !G.guide; SAVE.set.guide = G.guide ? 1 : 0; save(); UI.guide(); }
  function honk() {
    // القطط بتجري، الجاموسة لا
    const T = G.T;
    for (const a of G.actors) {
      const d = Math.hypot(a.x - T.x, a.y - T.y);
      if (a.type === 'cat' && d < 420) { a.scared = 6; SND.meow(); }
      if (a.type === 'buffalo' && d < 420) { a.bubble = 1.6; setTimeout(() => SND.moo(), 250); }
      if (a.type === 'camel' && d < 420) a.bubble = 1.6;
    }
    const z = L.zones.find((z) => z.type === 'nohonk' && G.s > z.s0 && G.s < z.s1);
    if (z && !G.flags.honked) { G.flags.honked = 1; addHit(LINES.honk, true); }
  }

  // ===== التحديث =====
  function addHit(line, forced) {
    if (!forced && G.cool > 0) return;
    G.cool = 0.8; G.hits++; G.shake = 0.35; SND.crash(); vib(80);
    UI.dmg(); UI.toast(line || pick(LINES.hit));
    if (L.cargo === 'glass' && G.hits >= L.maxHits) return lose(LINES.glass);
    if (G.hits >= L.maxHits) lose(pick(LINES.fail));
  }
  function lose(why) {
    if (G.state !== 'play') return; G.state = 'lost'; SND.fail(); SND.hornStopAll(); vib(200);
    setTimeout(() => UI.result(false, why), 650);
  }
  function win() {
    if (G.state !== 'play') return; G.state = 'won'; SND.win(); SND.hornStopAll();
    let st = 3; if (G.hits >= 1) st--; if (G.hits >= 3) st--; if (G.t > L.par) st--; st = Math.max(1, st);
    const before = totalStars(); const prev = SAVE.done[G.id] || 0; if (st > prev) SAVE.done[G.id] = st; save();
    const after = totalStars(); const unl = [];
    SKINS.forEach((s) => { if (before < s.need && after >= s.need) unl.push('تريلة ' + s.n); });
    CABS.forEach((s) => { if (before < s.need && after >= s.need) unl.push('كابينة ' + s.n); });
    AREAS.forEach((a, i) => { if (i && before < areaNeed(i) && after >= areaNeed(i)) unl.push('منطقة ' + a.name); });
    setTimeout(() => UI.result(true, pick(LINES.win), st, unl), 700);
  }

  function update(dt) {
    if (!G || G.state === 'pause') return;
    const T = G.T; const playing = G.state === 'play';
    G.cool -= dt; G.shake = Math.max(0, G.shake - dt);
    if (playing) G.t += dt;
    // كيبورد
    let kSteer = 0; if (keys.ArrowLeft || keys.KeyA) kSteer -= 1; if (keys.ArrowRight || keys.KeyD) kSteer += 1;
    const tiltOn = SAVE.set.steer === 'tilt' && TILT.raw != null && performance.now() - TILT.seen < 1500;
    if (kSteer) G.wheelAng = clamp(G.wheelAng + kSteer * (SAVE.set.kspd || 600) * dt, -450, 450);
    else if (tiltOn) { let d = TILT.raw - TILT.zero; if (d > 180) d -= 360; if (d < -180) d += 360; const target = clamp(d / (SAVE.set.tiltMax || 30), -1, 1) * 450; G.wheelAng += (target - G.wheelAng) * Math.min(1, dt * 12); }
    else if (!wheelHeld && SAVE.set.ret > 0) { const rs = SAVE.set.ret; G.wheelAng = Math.abs(G.wheelAng) < rs * dt ? 0 : G.wheelAng - Math.sign(G.wheelAng) * rs * dt; }
    let gas = G.gas, brake = G.brake;
    if (keys.ArrowUp || keys.KeyW) { if (G.gear < 0 && Math.abs(T.v) < 4) { G.gear = 1; UI.gear(); } if (G.gear > 0) gas = true; else brake = true; }
    if (keys.ArrowDown || keys.KeyS) { if (G.gear > 0 && Math.abs(T.v) < 4) { G.gear = -1; UI.gear(); } if (G.gear < 0) gas = true; else brake = true; }
    if (keys.Space) brake = true;
    UI.pedals(gas, brake);
    if (!playing) { gas = false; brake = true; }

    // مناطق
    const nz = nearestS(T.x, T.y, G.sIdx); G.sIdx = nz.i; G.s = nz.s;
    let vmax = L.theme === 'highway' ? 135 : (L.theme === 'garage' ? 75 : 100), grip = 1;
    for (const z of L.zones) {
      if (G.s < z.s0 || G.s > z.s1 || nz.d > z.w) continue;
      if (z.type === 'slip') grip = 0.35;
      if (z.type === 'mud') vmax = 38;
      if (z.type === 'speed' && Math.abs(T.v) > z.limit && !z.hit) { z.hit = 1; SND.flash(); G.flash = 0.25; addHit(L.area === 0 ? LINES.bump : LINES.speed, true); }
    }
    if (L.rain) grip = Math.min(grip, 0.6);
    if (L.cargo === 'tank' || L.code.indexOf('h') >= 0) vmax *= 0.85;

    const target = clamp(G.wheelAng / 450, -1, 1) * 0.62;
    T.steer += clamp(target - T.steer, -2.6 * grip * dt, 2.6 * grip * dt);
    if (grip < 1 && Math.abs(T.v) > 20) { const sl = (1 - grip) * T.steer * T.v * 0.05 * dt; T.x += -Math.sin(T.th) * sl; T.y += Math.cos(T.th) * sl; }
    const ACC = 62, BR = 230, DRAG = 28;
    if (brake) T.v = Math.abs(T.v) <= BR * dt ? 0 : T.v - Math.sign(T.v) * BR * dt;
    else if (gas) {
      if (Math.sign(T.v) === -G.gear && Math.abs(T.v) > 1) T.v -= Math.sign(T.v) * BR * dt; // عكس الاتجاه = فرامل الأول
      else T.v += G.gear * ACC * dt;
    } else T.v = Math.abs(T.v) <= DRAG * dt ? 0 : T.v - Math.sign(T.v) * DRAG * dt;
    T.v = clamp(T.v, -55, vmax);
    if (G.fuel) { G.used += Math.abs(T.v) * dt; if (G.used >= G.fuel && playing) { T.v *= 0.9; lose(LINES.fuel); } }
    if (L.timeLimit && G.t > L.timeLimit && playing) lose(LINES.time);

    // الحركة على خطوات صغيرة مع التصادم
    const steps = Math.max(1, Math.ceil(Math.abs(T.v) * dt / 3));
    const sdt = dt / steps;
    for (let k = 0; k < steps; k++) {
      const snap = cloneT(T);
      stepTruck(T, sdt, T.steer);
      if (L.wind && Math.abs(T.v) > 5) { const wx = -Math.sin(snap.th) * L.wind * sdt * 0.6, wy = Math.cos(snap.th) * L.wind * sdt * 0.6; T.x += wx; T.y += wy; T.tr.forEach((t) => { t.ax += wx * 1.3; t.ay += wy * 1.3; }); stepTruck(T, 0, T.steer); }
      const res = collide(T, snap);
      if (res) {
        Object.assign(T, snap); T.tr = snap.tr; T.v = -snap.v * 0.25;
        if (res !== 'soft') addHit(res === 'jack' ? LINES.jack : null);
        break;
      }
    }
    // مكان الركنة
    if (playing) checkBay(dt);
    // الكوَن
    for (const c of G.cones) if (c.down) { c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.92; c.vy *= 0.92; c.r += dt * 6 * Math.min(1, Math.hypot(c.vx, c.vy) / 40); }
    updateActors(dt);
    updateLights();
    // أصوات
    SND.engine(T.v, true);
    if (G.gear < 0 && Math.abs(T.v) > 1) { G.beepT -= dt; if (G.beepT <= 0) { SND.beep(); G.beepT = 0.6; } } else G.beepT = 0;
    // السايس
    if (L.sayes || L.endKind === 'lot' || L.endKind === 'parallel') {
      G.sayesT -= dt; if (G.sayesT <= 0) {
        const b = L.bays[L.bays.length - 1]; const d = Math.hypot(T.x - b.x, T.y - b.y);
        if (d < 420) { G.sayesLine = G.hold > 0 ? 'ستوووب!' : (G.gear < 0 ? pick(['كمّل… كمّل…', 'شمال شوية!', 'يمين يمين!', 'تعالى تعالى…']) : pick(LINES.sayes)); if (Math.random() < 0.4) SND.whistle(); }
        else G.sayesLine = '';
        G.sayesT = 2.2;
      }
    }
    if (G.banner > 0) { G.banner -= dt; if (G.banner <= 0) UI.banner(false); }
    UI.tick();
  }

  function collide(T, snap) {
    const P = parts(T);
    // التطبيق
    for (let i = 0; i < T.tr.length; i++) { const a0 = i === 0 ? T.th : T.tr[i - 1].ph; if (Math.abs(angDiff(a0, T.tr[i].ph)) > 1.62) return 'jack'; }
    for (const p of samples(P)) if (!drivable(p[0], p[1])) return 'hit';
    for (const s of L.solids) { if (Math.hypot(s.x - T.x, s.y - T.y) > 320) continue; const B = obb(s.x, s.y, s.w, s.h, s.a); for (const A of P) if (sat(A, B)) return 'hit'; }
    // الأقماع
    for (const c of G.cones) { if (c.down) continue; for (const A of P) if (circPoly(c.x, c.y, 6, A)) { c.down = true; const dx = c.x - T.x, dy = c.y - T.y, l = Math.hypot(dx, dy) || 1; c.vx = dx / l * 90 + Math.cos(T.th) * T.v * 0.6; c.vy = dy / l * 90 + Math.sin(T.th) * T.v * 0.6; SND.cone(); addHit('وقّعت القمع!', true); break; } }
    // الحاجات اللي بتتحرك
    for (const a of G.actors) {
      const box = actorBox(a); if (!box) continue;
      if (a.type === 'push') {
        for (const A of P) { const m = sat(A, box); if (m) { a.x += m.x * (m.d + 0.5); a.y += m.y * (m.d + 0.5); const B2 = actorBox(a); if (B2.some((p) => !drivable(p[0], p[1]))) { lose(LINES.cart); } } }
        continue;
      }
      if (a.type === 'cat' || a.type === 'ball') { const r = a.type === 'cat' ? 9 : 8; for (const A of P) if (circPoly(a.x, a.y, r, A)) { if (a.type === 'cat') { SND.meow(); lose(LINES.cat); return 'soft'; } else { a.kick = 1; a.kvx = (a.x - T.x); a.kvy = (a.y - T.y); SND.cone(); addHit(LINES.ball, true); return 'soft'; } } continue; }
      for (const A of P) if (sat(A, box)) return 'hit';
    }
    // الإشارات
    for (const l of L.lights) {
      const front = [T.x + Math.cos(T.th) * CAB.x1, T.y + Math.sin(T.th) * CAB.x1];
      const side = (front[0] - l.x) * Math.cos(l.h) + (front[1] - l.y) * Math.sin(l.h);
      const lat = Math.abs((front[0] - l.x) * l.nx + (front[1] - l.y) * l.ny);
      const key = l.x + ':' + l.y;
      if (G.prevSide && G.prevSide[key] !== undefined && G.prevSide[key] < 0 && side >= 0 && lat < l.w && T.v > 0 && lightState(l) === 'r') { if (!G.lightsHit[key]) { G.lightsHit[key] = 1; addHit(LINES.light, true); } }
      G.prevSide = G.prevSide || {}; G.prevSide[key] = side;
    }
    return null;
  }
  function lightState(l) { const t = (G.t + l.phase) % l.period; return t < l.period * 0.48 ? 'g' : (t < l.period * 0.6 ? 'y' : 'r'); }
  function updateLights() { }

  function actorBox(a) {
    switch (a.type) {
      case 'slow': case 'tuktuk': case 'microbus': if (a.hide) return null; return obb(a.x, a.y, a.w || 60, a.h || 30, a.a);
      case 'exitcar': return obb(a.x, a.y, a.w, a.h, a.a);
      case 'push': return obb(a.x, a.y, a.w, a.h, a.a);
      case 'buffalo': if (a.gone) return null; return obb(a.x, a.y, 58, 30, a.a);
      case 'camel': return obb(a.x, a.y, 52, 26, a.a || 0);
      case 'zaffa': return obb(a.x, a.y, 70, 50, a.a || 0);
      case 'tram': return obb(a.x, a.y, a.len || 200, 38, a.a || 0);
      case 'stall': return a.on ? obb(a.x, a.y, a.w, a.h, a.a) : null;
      case 'gate': return a.open ? null : obb(a.x, a.y, 10, a.w + 20, a.h);
      case 'cat': case 'ball': return [];
    }
    return null;
  }
  function crossPos(a, dt) {
    // حركة عرضية في الطريق رايح جاي
    a.t += dt;
    const cyc = (a.half * 2) / a.speed; const per = cyc * 2 + 4;
    const tt = (a.t + a.phase * 3) % per;
    let u;
    if (tt < cyc) u = -a.half + a.speed * tt; else if (tt < cyc + 2) u = a.half; else if (tt < cyc * 2 + 2) u = a.half - a.speed * (tt - cyc - 2); else u = -a.half;
    a.u = u; a.dir = tt < cyc + 2 ? 1 : -1;
    a.x = a.bx + a.nx * u; a.y = a.by + a.ny * u; a.a = Math.atan2(a.ny * a.dir, a.nx * a.dir);
  }
  function updateActors(dt) {
    const T = G.T;
    for (const a of G.actors) {
      if (a.bx === undefined && a.nx !== undefined) { a.bx = a.x; a.by = a.y; }
      a.bubble = Math.max(0, (a.bubble || 0) - dt);
      switch (a.type) {
        case 'cat':
          if (a.scared > 0) { a.scared -= dt; const target = (a.u || 0) >= 0 ? a.half + 30 : -a.half - 30; a.u = lerp(a.u || 0, target, Math.min(1, dt * 4)); a.x = a.bx + a.nx * a.u; a.y = a.by + a.ny * a.u; }
          else crossPos(a, dt);
          break;
        case 'ball': if (a.kick) { a.kick -= dt; a.x += a.kvx * dt * 2; a.y += a.kvy * dt * 2; if (a.kick <= 0) { a.kick = 0; } } else crossPos(a, dt); break;
        case 'camel': case 'zaffa': crossPos(a, dt); break;
        case 'tram': {
          a.t += dt; const per = a.period, tt = (a.t + a.phase) % per; const run = (a.half * 2) / a.speed;
          a.len = 220; a.a = Math.atan2(a.ny, a.nx);
          if (tt < run) { const u = -a.half + a.speed * tt; a.x = a.bx + a.nx * u; a.y = a.by + a.ny * u; a.warn = Math.abs(u) < 500; } else { a.x = a.bx + a.nx * 5000; a.y = a.by + a.ny * 5000; a.warn = per - tt < 2; }
          break; }
        case 'buffalo':
          if (a.gone) break;
          if (!a.seen && Math.hypot(T.x - a.x, T.y - a.y) < 340) { a.seen = 1; a.bubble = 2; G.banner = 0; UI.toast('الجاموسة مش ناوية تتحرك… استنى', 'ok'); }
          if (a.seen) { a.wait -= dt; if (a.wait < 0) { a.x += a.nx * 18 * dt; a.y += a.ny * 18 * dt; a.a = Math.atan2(a.ny, a.nx); if (Math.hypot(a.x - a.bx, a.y - a.by) > L.roadW / 2 + 60) a.gone = 1; } }
          break;
        case 'slow': {
          if (a.hide) break; a.s += a.speed * dt; if (a.s > a.s1) { a.hide = 1; break; }
          const p = at(a.s); const off = (L.roadW / 4) * (a.lane || 0); a.x = p.x + p.nx * off; a.y = p.y + p.ny * off; a.a = p.h;
          const dims = { foul: [48, 33], tuktuk: [48, 29], car: [70, 37], microbus: [90, 40] }[a.sprite]; a.w = dims[0]; a.h = dims[1];
          break; }
        case 'tuktuk': {
          a.t += dt; const span = a.range * 2; const k = ((a.t * a.speed + a.phase * 40) % span); a.s = a.base + a.range - k;
          const p = at(a.s); const off = (L.roadW / 4) * (L.roadW < 100 ? -0.7 : -1); a.x = p.x + p.nx * off; a.y = p.y + p.ny * off; a.a = p.h + Math.PI; a.w = 48; a.h = 29;
          a.fade = Math.min(1, Math.min(k, span - k) / 40);
          break; }
        case 'microbus': {
          const p = at(a.s); a.w = 90; a.h = 40; a.a = p.h;
          if (a.st === 0 && G.s > a.s - 420) { a.st = 1; a.t = 0; a.bubble = 2.5; }
          let off = L.roadW / 2 + 40; if (a.st === 1) { a.t += dt; off = lerp(L.roadW / 2 + 40, L.roadW / 4, Math.min(1, a.t / 1.2)); if (a.t > 6) { a.st = 2; a.t = 0; } }
          if (a.st === 2) { a.t += dt; a.s += 70 * dt; off = L.roadW / 4; if (a.t > 6) a.hide = 1; }
          if (a.st === 0) a.hide = 0;
          a.x = p.x + p.nx * off; a.y = p.y + p.ny * off;
          break; }
        case 'exitcar': {
          const near = Math.hypot(T.x - a.ox, T.y - a.oy) < 300;
          if (near && a.st === 0) { a.st = 1; a.t = 0; }
          if (a.st === 1) { a.t += dt; a.p = Math.min(1, a.t / 1.6); if (a.t > 5) { a.st = 2; a.t = 0; } }
          if (a.st === 2) { a.t += dt; a.p = Math.max(0, 1 - a.t / 1.6); if (a.p <= 0) a.st = 3; }
          a.x = a.ox + a.dx * a.dist * a.p; a.y = a.oy + a.dy * a.dist * a.p; a.rev = a.st === 1 && a.p < 1;
          break; }
        case 'stall': {
          a.t += dt; const tt = (a.t + a.phase) % a.period; const want = tt > a.period * 0.5;
          a.warn = !want && tt > a.period * 0.5 - 1.2;
          if (want && !a.on) { const B = obb(a.x, a.y, a.w, a.h, a.a); if (!parts(T).some((A) => sat(A, B))) a.on = true; }
          if (!want) a.on = false;
          break; }
        case 'gate': {
          if (a.open) break;
          const dS = a.s - G.s; const inZone = dS > 40 && dS < 150 && Math.abs(T.v) < 4;
          if (inZone) { a.t += dt; if (a.t > 0.9) { a.open = true; SND.deliver(); UI.toast(L.area === 10 ? 'الونش حمّل — اتفضل' : 'البوابة فتحت — اتفضل', 'ok'); } } else a.t = 0;
          break; }
      }
    }
  }

  function checkBay(dt) {
    const T = G.T; const b = L.bays[G.bay]; if (!b) return;
    if (b.type === 'stop') {
      const cx = T.x + Math.cos(T.th) * 24, cy = T.y + Math.sin(T.th) * 24;
      if (inObb(cx, cy, b, 6) && Math.abs(T.v) < 4) { G.hold += dt; if (G.hold > 0.7) { G.hold = 0; G.bay++; SND.deliver(); UI.toast('اتسلّمت! كمّل على اللي بعدها', 'ok'); } } else G.hold = 0;
      UI.park(G.hold / 0.7);
      return;
    }
    const last = T.tr[T.tr.length - 1]; const H = hitches(T)[T.tr.length - 1]; const sp = last.spec;
    const c = Math.cos(last.ph), s = Math.sin(last.ph); const m = sp.front - sp.len / 2;
    const P = obb(H[0] + c * m, H[1] + s * m, sp.len, sp.hw * 2, last.ph);
    const tol = 9;
    const inside = P.every((p) => inObb(p[0], p[1], b, tol));
    let ang = Math.abs(angDiff(last.ph, b.a)); if (b.either) ang = Math.min(ang, Math.PI - ang);
    const ok = inside && ang < 0.22 && Math.abs(T.v) < 5;
    G.inBay = inside;
    if (ok) { G.hold += dt; if (G.hold > 0.8) { if (G.bay < L.bays.length - 1) { G.bay++; G.hold = 0; } else win(); } } else G.hold = Math.max(0, G.hold - dt * 2);
    UI.park(G.hold / 0.8);
  }

  // ===== الكاميرا =====
  const cam = { x: 0, y: 0, z: 1 };
  let W = 0, H = 0, DPR = 1;
  function baseZoom() { return Math.min(W / 760, H / 380) * (L && L.theme === 'garage' ? 1.05 : 1); }
  function camTarget() {
    const T = G.T; const last = T.tr[T.tr.length - 1];
    let x = (T.x * 0.6 + last.ax * 0.4), y = (T.y * 0.6 + last.ay * 0.4);
    if (G.state === 'menu') { x -= W / baseZoom() * 0.22; y -= H / baseZoom() * 0.1; }
    x += Math.cos(T.th) * T.v * 0.5; y += Math.sin(T.th) * T.v * 0.5;
    let z = baseZoom();
    if (G.zoomOut) { const b = L.bounds; z = Math.min(W / (b.x1 - b.x0 - 300), H / (b.y1 - b.y0 - 300)); x = (b.x0 + b.x1) / 2; y = (b.y0 + b.y1) / 2; }
    return { x, y, z };
  }
  function camSnap() { const t = camTarget(); cam.x = t.x; cam.y = t.y; cam.z = t.z; }
  function camUpdate(dt) { const t = camTarget(); const k = Math.min(1, dt * 3.2); cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.z += (t.z - cam.z) * Math.min(1, dt * 4); }

  // ===== الرسم =====
  const cv = document.getElementById('cv'); const ctx = cv.getContext('2d');
  let STATIC = null, SB = null, SSC = 1;
  const THEMES = {
    city: { ground: '#4B4E55', curb: '#B9AE98', road: '#3A3D45', line: 'rgba(246,239,225,.55)' },
    garage: { ground: '#24262B', curb: '#F2B632', road: '#6B6E75', line: 'rgba(246,239,225,.5)' },
    highway: { ground: '#6E8B4A', curb: '#9AA0A6', road: '#3A3D45', line: 'rgba(246,239,225,.7)' },
    country: { ground: '#5E8A3A', curb: '#8B6B4A', road: '#5A5048', line: 'rgba(246,239,225,.35)' },
    desert: { ground: '#E2C48C', curb: '#C9A86E', road: '#4A4744', line: 'rgba(246,239,225,.6)' },
    coast: { ground: '#EAD7A6', curb: '#D8C08C', road: '#3E4047', line: 'rgba(246,239,225,.6)' },
    alex: { ground: '#4B4E55', curb: '#D9D2C3', road: '#3A3D45', line: 'rgba(246,239,225,.55)' },
    port: { ground: '#6E7178', curb: '#F2B632', road: '#4A4C52', line: 'rgba(246,239,225,.6)' }
  };
  function clearance(x, y) {
    // أقرب مسافة لحافة الطريق
    let best = 1e9;
    for (const s of PATH.segs) { const d = TL.distSeg(x, y, s[0], s[1], s[2], s[3]) - s[4]; if (d < best) best = d; }
    for (const yd of L.yards) { const c = Math.cos(yd.a), s = Math.sin(yd.a); const dx = x - yd.x, dy = y - yd.y; const u = Math.abs(dx * c + dy * s) - yd.w / 2, v = Math.abs(-dx * s + dy * c) - yd.h / 2; const d = Math.max(u, v) > 0 ? Math.hypot(Math.max(0, u), Math.max(0, v)) : Math.max(u, v); if (d < best) best = d; }
    return best;
  }
  function buildStatic() {
    const b = L.bounds; const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    SSC = Math.min(1.6, 4096 / Math.max(bw, bh), Math.sqrt(9e6 / (bw * bh)));
    if (!STATIC) STATIC = document.createElement('canvas');
    STATIC.width = Math.ceil(bw * SSC); STATIC.height = Math.ceil(bh * SSC); SB = b;
    const g = STATIC.getContext('2d'); g.setTransform(SSC, 0, 0, SSC, -b.x0 * SSC, -b.y0 * SSC);
    const th = THEMES[L.theme] || THEMES.city; const R = TL.rng(L.seed);
    g.fillStyle = th.ground; g.fillRect(b.x0, b.y0, bw, bh);
    // الأرض
    if (L.theme === 'desert') { for (let i = 0; i < bw * bh / 60000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,240,200,.35)' : 'rgba(170,130,70,.18)'; g.beginPath(); g.ellipse(b.x0 + R() * bw, b.y0 + R() * bh, 60 + R() * 140, 25 + R() * 50, R() * 3, 0, TAU); g.fill(); } }
    if (L.theme === 'country') { for (let i = 0; i < bw * bh / 50000; i++) { g.fillStyle = ['#6E9A44', '#557F32', '#7FA84E', '#4E7A2E', '#8DAF5A'][Math.floor(R() * 5)]; g.save(); g.translate(b.x0 + R() * bw, b.y0 + R() * bh); g.rotate(Math.floor(R() * 4) * Math.PI / 2 + 0.1); g.fillRect(-90, -60, 180, 120); g.strokeStyle = 'rgba(0,0,0,.08)'; for (let k = -80; k < 90; k += 12) { g.beginPath(); g.moveTo(k, -60); g.lineTo(k, 60); g.stroke(); } g.restore(); } }
    if (L.theme === 'garage') { g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 1; for (let x = Math.floor(b.x0 / 60) * 60; x < b.x1; x += 60) { g.beginPath(); g.moveTo(x, b.y0); g.lineTo(x, b.y1); g.stroke(); } }
    // ماية
    for (const w of L.water) { g.save(); g.translate(w.x, w.y); g.rotate(w.a); g.fillStyle = w.kind === 'ravine' ? '#9B7A4E' : '#3E8FB8'; g.fillRect(-w.w / 2, -w.h / 2, w.w, w.h); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let k = 0; k < 14; k++) { const yy = -w.h / 2 + R() * w.h, xx = -w.w / 2 + R() * w.w; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 12, yy - 5, xx + 24, yy); g.stroke(); } g.restore(); }
    // بحر للساحل وإسكندرية
    if (L.theme === 'coast' || L.theme === 'alex') { g.fillStyle = '#2F86B8'; g.fillRect(b.x0, b.y1 - 160, bw, 160); g.fillStyle = 'rgba(255,255,255,.18)'; for (let x = b.x0; x < b.x1; x += 40) g.fillRect(x, b.y1 - 160 + R() * 150, 22, 3); g.fillStyle = L.theme === 'alex' ? '#D9D2C3' : '#F2E3B8'; g.fillRect(b.x0, b.y1 - 172, bw, 12); }
    // الديكور
    decor(g, R, th);
    // الطرق
    const drawRoads = (lw, col, extra) => { g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; for (const r of L.roads) { if (r.style === 'bridge' && extra !== 'bridge') continue; g.lineWidth = r.w + lw; g.beginPath(); r.pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } };
    const yards = (pad, col) => { for (const y of L.yards) { g.save(); g.translate(y.x, y.y); g.rotate(y.a); g.fillStyle = col; g.fillRect(-y.w / 2 - pad, -y.h / 2 - pad, y.w + pad * 2, y.h + pad * 2); g.restore(); } };
    yards(8, L.theme === 'garage' ? '#3A3D45' : th.curb); drawRoads(14, th.curb, 'bridge');
    for (const r of L.roads) if (r.style === 'bridge') { g.strokeStyle = L.theme === 'country' ? '#8B5A33' : '#9AA0A6'; g.lineWidth = r.w + 18; g.lineCap = 'butt'; g.beginPath(); r.pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.lineCap = 'round'; }
    yards(0, th.road); drawRoads(0, th.road, 'bridge');
    // خطوط الطريق
    g.setLineDash([22, 18]); g.strokeStyle = th.line; g.lineWidth = 2.5;
    for (const r of L.roads) { if (r.w < 80) continue; g.beginPath(); r.pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
    g.setLineDash([]);
    if (L.theme === 'garage') { g.fillStyle = 'rgba(246,239,225,.35)'; for (let s = 260; s < L.total - 100; s += 320) { const p = at(s); g.save(); g.translate(p.x, p.y); g.rotate(p.h); g.beginPath(); g.moveTo(-18, -5); g.lineTo(6, -5); g.lineTo(6, -12); g.lineTo(22, 0); g.lineTo(6, 12); g.lineTo(6, 5); g.lineTo(-18, 5); g.fill(); g.restore(); } }
    // خطوط الجراج حوالين العربيات
    for (const s of L.solids) if (s.kind === 'car') { g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.strokeStyle = 'rgba(246,239,225,.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-s.w / 2 - 4, -26); g.lineTo(s.w / 2 + 4, -26); g.moveTo(-s.w / 2 - 4, 26); g.lineTo(s.w / 2 + 4, 26); g.stroke(); g.restore(); }
    // مناطق
    for (const z of L.zones) {
      if (z.type === 'nohonk') continue;
      const col = { speed: 'rgba(226,61,40,.22)', slip: 'rgba(120,200,80,.35)', mud: 'rgba(110,80,50,.55)' }[z.type];
      g.strokeStyle = col; g.lineWidth = z.w - 6; g.lineCap = 'butt'; g.beginPath(); for (let s = z.s0; s <= z.s1; s += 10) { const p = at(s); s === z.s0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y); } g.stroke(); g.lineCap = 'round';
      if (z.type === 'slip') { for (let k = 0; k < 26; k++) { const p = at(lerp(z.s0, z.s1, R())); const o = (R() - 0.5) * (z.w - 20); g.fillStyle = ['#3FA45B', '#F2B632', '#E8432F', '#7FBF4A'][k % 4]; g.beginPath(); g.ellipse(p.x + p.nx * o, p.y + p.ny * o, 6, 3.5, R() * 3, 0, TAU); g.fill(); } }
      if (z.type === 'speed') { const p = at(z.s0); g.save(); g.translate(p.x, p.y); g.rotate(p.h); g.fillStyle = L.area === 0 ? '#F2B632' : '#E23D28'; for (let k = -z.w / 2 + 6; k < z.w / 2 - 6; k += 16) g.fillRect(-4, k, 8, 9); g.restore(); }
    }
    // سكة الترام
    for (const d of L.decorHints) if (d.type === 'rails') { g.strokeStyle = '#8E959C'; g.lineWidth = 3; for (const o of [-10, 10]) { g.beginPath(); const h = Math.atan2(d.ny, d.nx); const tx = Math.cos(h + Math.PI / 2), ty = Math.sin(h + Math.PI / 2); g.moveTo(d.x - d.nx * 1500 + tx * o, d.y - d.ny * 1500 + ty * o); g.lineTo(d.x + d.nx * 1500 + tx * o, d.y + d.ny * 1500 + ty * o); g.stroke(); } }
    // العربيات الراكنة والعواميد
    for (const s of L.solids) {
      if (s.kind === 'car') { const im = IMG['car_' + CARCOLORS[Math.floor(s.color * CARCOLORS.length)]]; g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.drawImage(im, -38 * 0.92, -20 * 0.92, 76 * 0.92, 40 * 0.92); g.restore(); }
      else if (s.kind === 'col') { g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.fillStyle = '#A3A6AC'; g.fillRect(-12, -12, 24, 24); g.strokeStyle = '#1E2230'; g.lineWidth = 3; for (let k = -12; k < 14; k += 8) { g.beginPath(); g.moveTo(k, -12); g.lineTo(k + 12, 0); g.stroke(); } g.strokeStyle = '#F2B632'; g.lineWidth = 2; g.strokeRect(-12, -12, 24, 24); g.restore(); }
      else if (s.kind === 'umbrella') { g.save(); g.translate(s.x, s.y); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#E23D28' : '#F6EFE1'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 17, k * TAU / 8, (k + 1) * TAU / 8); g.fill(); } g.restore(); }
    }
  }
  function decor(g, R, th) {
    const b = L.bounds; const step = L.theme === 'city' || L.theme === 'alex' ? 96 : 110;
    for (let x = b.x0 + step / 2; x < b.x1; x += step) for (let y = b.y0 + step / 2; y < b.y1; y += step) {
      const jx = x + (R() - 0.5) * 20, jy = y + (R() - 0.5) * 20; const cl = clearance(jx, jy);
      const t = L.theme; const r = R();
      if (t === 'city' || t === 'alex') {
        if (cl < 58) continue;
        const w = step - 8 - R() * 14, h = step - 8 - R() * 14; const cols = ['#D9B98C', '#C98F6A', '#E2CBA0', '#B98B66', '#D7A77B', '#CDB592', '#C47F5B', '#A9A08C'];
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(jx - w / 2 + 5, jy - h / 2 + 5, w, h);
        g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(jx - w / 2, jy - h / 2, w, h);
        g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.strokeRect(jx - w / 2, jy - h / 2, w, h);
        if (R() < 0.7) { g.fillStyle = '#2B2D33'; g.fillRect(jx - w / 2 + 8, jy - h / 2 + 8, 20, 20); g.fillStyle = '#4A4F5A'; g.beginPath(); g.arc(jx - w / 2 + 18, jy - h / 2 + 18, 8, 0, TAU); g.fill(); }
        if (R() < 0.5) { g.fillStyle = '#E9E2D3'; g.beginPath(); g.arc(jx + w / 2 - 18, jy - h / 2 + 18, 10, 0, TAU); g.fill(); g.fillStyle = '#8E877A'; g.beginPath(); g.arc(jx + w / 2 - 18, jy - h / 2 + 18, 3, 0, TAU); g.fill(); }
        if (R() < 0.3) { g.strokeStyle = 'rgba(246,239,225,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(jx - w / 2 + 6, jy + 6); g.lineTo(jx + w / 2 - 6, jy + 2); g.stroke(); ['#E23D28', '#2F78B3', '#F2B632', '#1FA89A'].forEach((c, i) => { g.fillStyle = c; g.fillRect(jx - w / 2 + 12 + i * 14, jy + 4, 9, 11); }); }
      } else if (t === 'garage') {
        if (cl < 30) continue; if (r < 0.12) { g.fillStyle = '#34363C'; g.fillRect(jx - 13, jy - 13, 26, 26); }
      } else if (t === 'highway' || t === 'country') {
        if (cl < 40) continue;
        if (r < (t === 'country' ? 0.35 : 0.22)) tree(g, jx, jy, R, t === 'country' && R() < 0.5);
        else if (t === 'country' && r < 0.4) { g.fillStyle = '#C9A27A'; g.fillRect(jx - 26, jy - 20, 52, 40); g.fillStyle = '#8B6B4A'; g.fillRect(jx - 26, jy - 20, 52, 6); }
      } else if (t === 'desert') {
        if (cl < 40) continue; if (r < 0.06) { g.fillStyle = '#A88A5C'; g.beginPath(); g.ellipse(jx, jy, 14 + R() * 12, 10, R() * 3, 0, TAU); g.fill(); } else if (r < 0.08) tree(g, jx, jy, R, true);
      } else if (t === 'coast') {
        if (cl < 40) continue; if (r < 0.16) tree(g, jx, jy, R, true); else if (r < 0.26) { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#1FA89A' : '#F6EFE1'; g.beginPath(); g.moveTo(jx, jy); g.arc(jx, jy, 14, k * TAU / 8, (k + 1) * TAU / 8); g.fill(); } }
      } else if (t === 'port') {
        if (cl < 70) continue;
        if (r < 0.55) { const cols = ['#2F78B3', '#E23D28', '#1FA89A', '#F2B632', '#7E57C2', '#8B5A33']; const c = cols[Math.floor(R() * cols.length)]; const ang = R() < 0.5 ? 0 : Math.PI / 2; g.save(); g.translate(jx, jy); g.rotate(ang); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-42, -14, 90, 34); g.fillStyle = c; g.fillRect(-45, -17, 90, 34); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = -40; k < 45; k += 5) g.fillRect(k, -17, 1.5, 34); g.restore(); }
      }
    }
  }
  function tree(g, x, y, R, palm) {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(x + 6, y + 6, palm ? 18 : 22, 0, TAU); g.fill();
    if (palm) { g.strokeStyle = '#3F7A2E'; g.lineWidth = 6; g.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + R(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12 - 4, x + Math.cos(a) * 22, y + Math.sin(a) * 22); g.stroke(); } g.fillStyle = '#6B4A2A'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
    else { g.fillStyle = '#3F6B2A'; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); g.fillStyle = '#4E7F34'; g.beginPath(); g.arc(x - 5, y - 5, 14, 0, TAU); g.fill(); }
  }

  function drawTruck(g, T, alpha) {
    const H = hitches(T);
    // التريلات
    T.tr.forEach((t, i) => {
      const sp = t.spec; const skinKey = i === 1 && G.skin === 'cars' ? 'container' : G.skin; const im = IMG['tr_' + skinKey] || IMG.tr_box;
      const sx = sp.len / 250, sy = 0.6;
      g.save(); g.translate(H[i][0], H[i][1]); g.rotate(t.ph);
      if (sp.front < 0) { g.strokeStyle = '#2B2D33'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(sp.front, 0); g.stroke(); }
      g.drawImage(im, -254 * sx + sp.front, -28 * sy - 0.2, 260 * sx, 60 * sy);
      g.restore();
    });
    // الكابينة
    g.save(); g.translate(T.x, T.y); g.rotate(T.th);
    g.drawImage(IMG['cab_' + G.cab] || IMG.cab_red, -16 * 0.6, -28 * 0.6, 110 * 0.6, 60 * 0.6);
    // العجل الأمامي بيلف
    g.fillStyle = '#16171B'; for (const sd of [-1, 1]) { g.save(); g.translate(CAB.L, sd * 14.8); g.rotate(T.steer); g.fillRect(-5, -2, 10, 4); g.restore(); }
    // نور الرجوع والفرامل
    const last = T.tr[T.tr.length - 1];
    g.restore();
    if (G.gear < 0 || G.brake) { const sp = last.spec, Hh = H[H.length - 1]; const c = Math.cos(last.ph), s = Math.sin(last.ph); const bx = Hh[0] + c * (sp.front - sp.len), by = Hh[1] + s * (sp.front - sp.len); for (const sd of [-1, 1]) { g.fillStyle = G.gear < 0 ? 'rgba(255,255,240,.9)' : 'rgba(255,40,30,.9)'; g.beginPath(); g.arc(bx - s * sd * 10, by + c * sd * 10, 3.5, 0, TAU); g.fill(); } }
  }

  function render(dt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!L) { ctx.fillStyle = '#1E2230'; ctx.fillRect(0, 0, cv.width, cv.height); return; }
    const sh = G.shake > 0 ? (Math.random() - 0.5) * 8 * G.shake / 0.35 : 0;
    const z = cam.z * DPR;
    ctx.setTransform(z, 0, 0, z, W * DPR / 2 - cam.x * z + sh * DPR, H * DPR / 2 - cam.y * z + sh * DPR);
    ctx.fillStyle = (THEMES[L.theme] || THEMES.city).ground; ctx.fillRect(cam.x - W / cam.z, cam.y - H / cam.z, W * 2 / cam.z, H * 2 / cam.z);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(STATIC, SB.x0, SB.y0, STATIC.width / SSC, STATIC.height / SSC);
    const now = performance.now() / 1000;
    // أماكن الركنة
    L.bays.forEach((b, i) => {
      if (i < G.bay) return; const cur = i === G.bay;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
      const pulse = cur ? 0.5 + 0.5 * Math.sin(now * 5) : 0.3;
      ctx.fillStyle = b.type === 'stop' ? `rgba(31,168,154,${0.12 + pulse * 0.15})` : `rgba(255,201,60,${0.10 + pulse * 0.12})`; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.setLineDash([12, 7]); ctx.lineWidth = 3; ctx.strokeStyle = b.type === 'stop' ? '#1FA89A' : (G.inBay && cur ? '#5FCB6B' : '#FFC93C'); ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h); ctx.setLineDash([]);
      if (b.type !== 'stop') { ctx.fillStyle = '#FFC93C'; if (b.either) { ctx.font = '800 16px Cairo'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('P', 0, 1); } else { ctx.beginPath(); ctx.moveTo(b.w / 2 - 8, 0); ctx.lineTo(b.w / 2 - 22, -9); ctx.lineTo(b.w / 2 - 22, 9); ctx.fill(); ctx.font = '800 16px Cairo'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('P', -b.w / 2 + 18, 1); } }
      else { ctx.rotate(-b.a); ctx.fillStyle = '#1FA89A'; ctx.font = '800 13px Cairo'; ctx.textAlign = 'center'; ctx.fillText('توصيل ' + num(i + 1), 0, -b.h / 2 - 8); }
      ctx.restore();
    });
    // الأقماع
    for (const c of G.cones) { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(2, 2, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#F08A24'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#F6EFE1'; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.fill(); ctx.restore(); }
    // الإشارات
    for (const l of L.lights) {
      const st = lightState(l); ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.h);
      ctx.strokeStyle = st === 'r' ? '#E23D28' : 'rgba(246,239,225,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -l.w / 2); ctx.lineTo(0, l.w / 2); ctx.stroke();
      ctx.fillStyle = '#1E2230'; ctx.fillRect(-8, -l.w / 2 - 34, 16, 38);
      [['r', '#FF3B2E', -26], ['y', '#FFC93C', -16], ['g', '#5FCB6B', -6]].forEach(([k, c, yy]) => { ctx.fillStyle = st === k ? c : '#3A3D45'; ctx.beginPath(); ctx.arc(0, -l.w / 2 + yy, 4, 0, TAU); ctx.fill(); });
      ctx.restore();
    }
    drawActors(now);
    // خط مساعد الأسطى
    if (G.guide && G.state === 'play') drawGuide();
    drawTruck(ctx, G.T);
    // فقاعة السايس
    // الليل والضباب
    if (L.night || L.dim || L.fog) drawDark(now);
    if (L.rain) { ctx.strokeStyle = 'rgba(200,220,255,.35)'; ctx.lineWidth = 1.2; for (let i = 0; i < 80; i++) { const x = cam.x + (((i * 97 + now * 400) % (W * 1.4)) - W * 0.7) / cam.z, y = cam.y + (((i * 53 + now * 900) % (H * 1.4)) - H * 0.7) / cam.z; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke(); } }
    if (L.wind) { ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.5; const T = G.T; const nx = -Math.sin(T.th) * Math.sign(L.wind), ny = Math.cos(T.th) * Math.sign(L.wind); for (let i = 0; i < 26; i++) { const k = ((i * 131 + now * 300) % 900) - 450; const o = ((i * 71) % 700) - 350; const x = cam.x + nx * k + ny * o, y = cam.y + ny * k - nx * o; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + nx * 30, y + ny * 30); ctx.stroke(); } }
    if (G.flash > 0) { G.flash -= dt; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${G.flash * 2})`; ctx.fillRect(0, 0, cv.width, cv.height); }
    // سهم للمكان لو برّه الشاشة
    const b = L.bays[G.bay];
    if (b && G.state === 'play') {
      const sx = (b.x - cam.x) * cam.z + W / 2, sy = (b.y - cam.y) * cam.z + H / 2;
      if (sx < 30 || sy < 30 || sx > W - 30 || sy > H - 30) {
        const a = Math.atan2(sy - H / 2, sx - W / 2); const r = Math.min(W, H) / 2 - 70; const px = W / 2 + Math.cos(a) * r * (W / Math.min(W, H)) * 0.9, py = H / 2 + Math.sin(a) * r;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.translate(clamp(px, 50, W - 50), clamp(py, 60, H - 60)); ctx.rotate(a);
        ctx.fillStyle = 'rgba(20,22,32,.75)'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill(); ctx.fillStyle = b.type === 'stop' ? '#1FA89A' : '#FFC93C'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -10); ctx.lineTo(-3, 0); ctx.lineTo(-7, 10); ctx.fill();
      }
    }
    UI.bubbles();
  }
  function drawActors(now) {
    for (const a of G.actors) {
      ctx.save();
      switch (a.type) {
        case 'cat': {
          ctx.translate(a.x, a.y); ctx.rotate(a.a || 0);
          ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(2, 2, 11, 7, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = L.area === 6 ? '#F6EFE1' : '#F2994A';
          ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(10, 0, 6, 0, TAU); ctx.fill();
          if (L.area === 6) { ctx.fillStyle = '#F2994A'; ctx.beginPath(); ctx.moveTo(15, -2); ctx.lineTo(21, 0); ctx.lineTo(15, 2); ctx.fill(); }
          else { ctx.beginPath(); ctx.moveTo(7, -4); ctx.lineTo(9, -10); ctx.lineTo(12, -5); ctx.moveTo(8, 4); ctx.lineTo(9, 10); ctx.lineTo(12, 5); ctx.fill(); ctx.strokeStyle = '#F2994A'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-18, 6 * Math.sin(now * 8), -16, -8); ctx.stroke(); }
          break; }
        case 'ball': { ctx.translate(a.x, a.y); ctx.rotate(now * 6); ctx.fillStyle = '#F6EFE1'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#1E2230'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1E2230'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.stroke(); break; }
        case 'camel': { ctx.translate(a.x, a.y); ctx.rotate(a.a || 0); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(3, 3, 26, 12, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#C99A5B'; ctx.beginPath(); ctx.ellipse(0, 0, 24, 11, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#B5864A'; ctx.beginPath(); ctx.arc(-4, 0, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#C99A5B'; ctx.fillRect(20, -3, 14, 6); ctx.beginPath(); ctx.ellipse(36, 0, 7, 5, 0, 0, TAU); ctx.fill(); break; }
        case 'zaffa': {
          ctx.translate(a.x, a.y); const cols = ['#E23D28', '#F2B632', '#F6EFE1', '#1FA89A', '#7E57C2', '#F08A24'];
          for (let k = 0; k < 14; k++) { const ox = ((k * 37) % 60) - 30, oy = ((k * 23) % 40) - 20; ctx.fillStyle = cols[k % cols.length]; ctx.beginPath(); ctx.arc(ox + Math.sin(now * 6 + k) * 2, oy, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#2B2D33'; ctx.beginPath(); ctx.arc(ox + Math.sin(now * 6 + k) * 2, oy, 3.5, 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#F6EFE1'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); break; }
        case 'tram': {
          if (a.warn) { const on = Math.floor(now * 4) % 2; ctx.fillStyle = on ? '#FF3B2E' : '#5A1A14'; const px = a.bx + Math.cos(Math.atan2(a.ny, a.nx) + Math.PI / 2) * 0; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(a.bx + a.nx * sd * (L.roadW / 2 + 18), a.by + a.ny * sd * (L.roadW / 2 + 18), 6, 0, TAU); ctx.fill(); } }
          ctx.translate(a.x, a.y); ctx.rotate(a.a); const len = a.len; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-len / 2 + 4, -15, len, 38); ctx.fillStyle = L.area === 6 ? '#6E7178' : '#2F78B3'; ctx.fillRect(-len / 2, -19, len, 38); ctx.fillStyle = '#F6EFE1'; ctx.fillRect(-len / 2 + 6, -13, len - 12, 26); ctx.fillStyle = L.area === 6 ? '#3A3D45' : '#F2B632'; for (let k = -len / 2 + 14; k < len / 2 - 14; k += 28) ctx.fillRect(k, -9, 18, 18); break; }
        case 'buffalo': { if (a.gone) break; ctx.translate(a.x, a.y); ctx.rotate(a.a); ctx.drawImage(IMG.buffalo, -40 * 0.8, -22 * 0.8, 80 * 0.8, 44 * 0.8); break; }
        case 'slow': case 'tuktuk': case 'microbus': {
          if (a.hide) break; ctx.globalAlpha = a.fade !== undefined ? a.fade : 1; ctx.translate(a.x, a.y); ctx.rotate(a.a);
          const im = a.type === 'tuktuk' ? IMG.tuktuk : a.type === 'microbus' ? IMG.microbus : (a.sprite === 'car' ? IMG.car_white : IMG[a.sprite]);
          const dims = { tuktuk: [56, 34, 0.86], microbus: [110, 48, 0.82], foul: [64, 44, 0.75], car: [76, 40, 0.92] }[a.type === 'slow' ? a.sprite : a.type];
          ctx.drawImage(im, -dims[0] * dims[2] / 2, -dims[1] * dims[2] / 2, dims[0] * dims[2], dims[1] * dims[2]); break; }
        case 'exitcar': { ctx.translate(a.x, a.y); ctx.rotate(a.a); ctx.drawImage(IMG['car_' + CARCOLORS[Math.floor(a.color * CARCOLORS.length)]], -38 * 0.92, -20 * 0.92, 76 * 0.92, 40 * 0.92); if (a.rev) { ctx.fillStyle = 'rgba(255,255,240,.9)'; const bx = -a.dx * Math.cos(a.a) < 0 ? 1 : -1; ctx.beginPath(); ctx.arc(-34 * bx, -9, 3, 0, TAU); ctx.arc(-34 * bx, 9, 3, 0, TAU); ctx.fill(); } break; }
        case 'push': { ctx.translate(a.x, a.y); ctx.rotate(a.a); ctx.drawImage(IMG.foul, -32 * 0.75, -22 * 0.75, 64 * 0.75, 44 * 0.75); break; }
        case 'stall': {
          if (!a.on && !a.warn) break; ctx.translate(a.x, a.y); ctx.rotate(a.a); ctx.globalAlpha = a.on ? 1 : (Math.floor(now * 6) % 2 ? 0.45 : 0.15);
          ctx.fillStyle = '#8B5A33'; ctx.fillRect(-a.w / 2, -a.h / 2, a.w, a.h); const cols = ['#E8432F', '#F2B632', '#3FA45B', '#F08A24']; for (let k = 0; k < 6; k++) { ctx.fillStyle = cols[k % 4]; ctx.beginPath(); ctx.arc(-a.w / 2 + 9 + (k % 3) * 18, -8 + Math.floor(k / 3) * 16, 6, 0, TAU); ctx.fill(); }
          ctx.strokeStyle = '#E23D28'; ctx.lineWidth = 2; ctx.strokeRect(-a.w / 2, -a.h / 2, a.w, a.h); break; }
        case 'gate': {
          ctx.translate(a.x, a.y); ctx.rotate(a.h);
          // الكشك
          ctx.fillStyle = '#F6EFE1'; ctx.fillRect(-60, a.w / 2 + 8, 40, 26); ctx.fillStyle = '#2F78B3'; ctx.fillRect(-60, a.w / 2 + 8, 40, 6);
          ctx.fillStyle = 'rgba(31,168,154,.18)'; ctx.fillRect(-150, -a.w / 2, 110, a.w); ctx.strokeStyle = '#1FA89A'; ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.strokeRect(-150, -a.w / 2, 110, a.w); ctx.setLineDash([]);
          ctx.save(); ctx.translate(0, a.w / 2 + 6); ctx.rotate(a.open ? -1.4 : 0); for (let k = 0; k < a.w + 10; k += 14) { ctx.fillStyle = (k / 14) % 2 ? '#E23D28' : '#F6EFE1'; ctx.fillRect(-3, -k - 14, 6, 14); } ctx.restore();
          if (!a.open && a.t > 0) { ctx.fillStyle = '#1FA89A'; ctx.fillRect(-150, -a.w / 2 - 8, 110 * Math.min(1, a.t / 0.9), 5); }
          break; }
      }
      ctx.restore();
    }
    // عربية الفول دايمًا فوق
  }
  function drawGuide() {
    const T = cloneT(G.T); const v = Math.abs(G.T.v) > 8 ? G.T.v : G.gear * 45; T.v = v;
    const fr = [], rr = [];
    for (let i = 0; i < 70; i++) {
      stepTruck(T, 1 / 30, G.T.steer);
      const last = T.tr[T.tr.length - 1]; const H = hitches(T)[T.tr.length - 1]; const sp = last.spec;
      fr.push([T.x + Math.cos(T.th) * CAB.x1, T.y + Math.sin(T.th) * CAB.x1]);
      rr.push([H[0] + Math.cos(last.ph) * (sp.front - sp.len), H[1] + Math.sin(last.ph) * (sp.front - sp.len)]);
    }
    ctx.setLineDash([3, 7]); ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(126,200,227,.9)'; ctx.beginPath(); fr.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,130,111,.9)'; ctx.beginPath(); rr.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.setLineDash([]);
  }
  let DARK = null;
  function drawDark(now) {
    if (!DARK) DARK = document.createElement('canvas');
    if (DARK.width !== cv.width || DARK.height !== cv.height) { DARK.width = cv.width; DARK.height = cv.height; }
    const d = DARK.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, DARK.width, DARK.height);
    d.fillStyle = L.fog ? 'rgba(200,205,210,.92)' : (L.dim ? 'rgba(10,12,22,.62)' : 'rgba(6,9,22,.88)'); d.fillRect(0, 0, DARK.width, DARK.height);
    const z = cam.z * DPR; d.setTransform(z, 0, 0, z, W * DPR / 2 - cam.x * z, H * DPR / 2 - cam.y * z);
    d.globalCompositeOperation = 'destination-out';
    const T = G.T; const c = Math.cos(T.th), s = Math.sin(T.th);
    const glow = (x, y, r, a) => { const gr = d.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill(); };
    if (L.fog) { glow(T.x, T.y, 260, 1); }
    else {
      const fx = T.x + c * CAB.x1, fy = T.y + s * CAB.x1;
      const gr = d.createRadialGradient(fx, fy, 10, fx, fy, 330); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr;
      d.beginPath(); d.moveTo(fx - s * 12, fy + c * 12); d.lineTo(fx + c * 330 - s * 150, fy + s * 330 + c * 150); d.lineTo(fx + c * 330 + s * 150, fy + s * 330 - c * 150); d.lineTo(fx + s * 12, fy - c * 12); d.fill();
      glow(T.x, T.y, 120, 0.85);
      const last = T.tr[T.tr.length - 1]; glow(last.ax, last.ay, 110, 0.7);
      for (const l of L.lamps) glow(l.x, l.y, 150, 0.9);
      const b = L.bays[G.bay]; if (b) glow(b.x, b.y, 120, 0.6 + 0.2 * Math.sin(now * 4));
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(DARK, 0, 0);
    if (!L.fog) { // لون الكشافات
      ctx.setTransform(z, 0, 0, z, W * DPR / 2 - cam.x * z, H * DPR / 2 - cam.y * z);
      for (const l of L.lamps) { ctx.fillStyle = '#FFC93C'; ctx.beginPath(); ctx.arc(l.x, l.y, 4, 0, TAU); ctx.fill(); }
      const fx = T.x + c * CAB.x1, fy = T.y + s * CAB.x1; const gr = ctx.createRadialGradient(fx, fy, 0, fx, fy, 260); gr.addColorStop(0, 'rgba(255,241,184,.22)'); gr.addColorStop(1, 'rgba(255,241,184,0)'); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + c * 260 - s * 110, fy + s * 260 + c * 110); ctx.lineTo(fx + c * 260 + s * 110, fy + s * 260 - c * 110); ctx.fill();
    }
  }

  // ===== الواجهة =====
  const UI = (() => {
    const root = document.getElementById('ui');
    const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
    const S = {};
    const starSvg = (cls, fill) => `<svg class="${cls || ''}" viewBox="0 0 24 24"><path d="M12 2l3 7h7l-5.5 4.5 2 7.5-6.5-4.5-6.5 4.5 2-7.5L2 9h7z" fill="${fill || '#FFC93C'}"/></svg>`;
    const icon = {
      back: '<svg viewBox="0 0 24 24" fill="none" stroke="#F6EFE1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
      pause: '<svg viewBox="0 0 24 24" fill="#F6EFE1"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
      guide: '<svg viewBox="0 0 24 24" fill="none" stroke="#7EC8E3" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="2 4"><path d="M4 20 Q 8 6 20 4"/></svg>',
      zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="#F6EFE1" stroke-width="2.2" stroke-linecap="round"><circle cx="10" cy="10" r="6"/><path d="M15 15l5 5M7 10h6"/></svg>',
      sound: '<svg viewBox="0 0 24 24" fill="none" stroke="#F6EFE1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>',
      mute: '<svg viewBox="0 0 24 24" fill="none" stroke="#F6EFE1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
      gear: '<svg viewBox="0 0 24 24" fill="none" stroke="#F6EFE1" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
      play: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 4l14 8-14 8z" fill="#1E2230"/></svg>'
    };
    const tap = (node, fn) => node.addEventListener('click', (e) => { SND.init(); SND.click(); fn(e); });

    let curArea = 0; let modal = null;
    // --- الصفحة الرئيسية ---
    const ic2 = {
      map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
      truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
      gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
      help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><circle cx="12" cy="17.5" r=".6" fill="currentColor"/></svg>',
      share: '<svg viewBox="0 0 24 24" fill="none" stroke="#F6EFE1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>'
    };
    S.menu = el(`<div class="scr" id="menu"><div class="shade"></div>
      <div class="box">
        <div class="stripes"><i style="background:#E23D28"></i><i style="background:#FFC93C"></i><i style="background:#1FA89A"></i></div>
        <div class="tline"><h1 class="ttl">تريلا</h1><div class="sub">يا أسطى!</div></div>
        <button class="play" data-a="go"><span class="pi">${icon.play}</span><span class="pt"><b>العب</b><small data-v="next"></small></span></button>
        <div class="mgrid">
          <button class="mb" data-a="lv">${ic2.map}<span>المراحل</span></button>
          <button class="mb" data-a="gr">${ic2.truck}<span>الجراج</span></button>
          <button class="mb" data-a="set">${ic2.gear}<span>الإعدادات</span></button>
          <button class="mb" data-a="how">${ic2.help}<span>إزاي ألعب</span></button>
        </div>
      </div>
      <div class="tl"><button class="ib" data-a="snd" aria-label="الصوت"></button><button class="ib" data-a="share" aria-label="شارك اللعبة">${ic2.share}</button></div>
      <div class="bl"><div class="chip"><span class="star">★</span><span data-v="stars"></span></div><div class="prog"><i data-v="pbar"></i></div><span class="pl" data-v="plabel"></span></div></div>`);
    tap(S.menu.querySelector('[data-a=go]'), () => startLevel(nextStage()));
    tap(S.menu.querySelector('[data-a=lv]'), () => { curArea = Math.floor(nextStage() / 15); showScreen('levels'); });
    tap(S.menu.querySelector('[data-a=gr]'), () => showScreen('garage'));
    tap(S.menu.querySelector('[data-a=set]'), () => showScreen('settings'));
    tap(S.menu.querySelector('[data-a=how]'), () => howTo());
    tap(S.menu.querySelector('[data-a=share]'), () => {
      const url = (window.REMOTE_BASE || 'https://mustafaaswany.github.io/Trella/') + 'download.html';
      const done = () => toastMenu('اتنسخ لينك اللعبة — ابعته لصحابك', true);
      if (navigator.share) navigator.share({ title: 'Trella — تريلا: يا أسطى', text: 'جرّب تركن التريلا من غير ما تخبط!', url }).catch(() => { });
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => toastMenu(url, true)); else toastMenu(url, true);
    });
    const sndBtn = S.menu.querySelector('[data-a=snd]');
    const sndIcon = () => { sndBtn.innerHTML = SAVE.set.sound ? icon.sound : icon.mute; };
    tap(sndBtn, () => { SAVE.set.sound = SAVE.set.sound ? 0 : 1; save(); SND.mute(!SAVE.set.sound); sndIcon(); });
    function renderMenu() {
      const ts = totalStars(); const id = nextStage(); const A = AREAS[Math.floor(id / 15)];
      S.menu.querySelector('[data-v=stars]').textContent = num(ts) + ' نجمة';
      S.menu.querySelector('[data-v=next]').textContent = 'مرحلة ' + num(id + 1) + ' · ' + A.L[id % 15][0];
      const done = Object.keys(SAVE.done).length; S.menu.querySelector('[data-v=pbar]').style.width = (done / TL.count * 100) + '%';
      S.menu.querySelector('[data-v=plabel]').textContent = 'خلّصت ' + num(done) + ' من ' + num(TL.count) + ' · ' + A.name;
      sndIcon();
    }
    function howTo() {
      const touch = matchMedia('(pointer:coarse)').matches;
      modal = el(`<div class="modal"><div class="mbox how"><h2>إزاي ألعب</h2>
        <div class="hgrid">
          <div><b>المطلوب</b><span>سوق التريلا لحد المربع الأصفر واركنها جواه وهي واقفة. السهم في المربع بيقولك وش العربية يبقى فين.</span></div>
          <div><b>التحكم</b><span>${touch ? 'لف الدريكسيون بصباعك (أو ميّل الموبايل من الإعدادات)، ودوس بنزين وفرامل، وزرار D/R للغيار.' : 'الأسهم أو WASD للسواقة، Space فرامل، R الغيار. وتقدر تستخدم الزراير اللي على الشاشة بالماوس.'}</span></div>
          <div><b>الكلاكس</b><span>${touch ? 'زرار الزمارة فوق الدريكسيون' : 'زرار H'} — بيمشّي القطط من السكة. الجاموسة لأ.</span></div>
          <div><b>الخبطات</b><span>عندك ٥ لمبات. كل خبطة بلمبة، ولو خلصوا تخسر. ٣ نجوم لو ركنت من غير خبط وفي الوقت.</span></div>
          <div><b>مساعد الأسطى</b><span>الخط الأزرق بيوريك العربية رايحة فين، والأحمر بيوريك ضهر التريلا.</span></div>
          <div><b>بالضهر</b><span>التريلا بتلف عكس الدريكسيون وإنت راجع. لف حبة صغيرة وصلّح بدري.</span></div>
        </div>
        <div class="btns"><button class="big" data-a="ok">فهمت، يلا</button></div></div></div>`);
      root.appendChild(modal); tap(modal.querySelector('[data-a=ok]'), () => closeModal());
    }

    // --- المراحل ---
    S.levels = el(`<div class="scr" id="levels"><div class="panel">
      <div class="hdr"><div class="l"><button class="ib back" data-a="back" aria-label="رجوع">${icon.back}</button><h1 class="ttl" style="font-size:calc(30*var(--s))">المشاوير</h1><span data-v="sub" style="font-size:calc(13*var(--s));color:#B9B3A6;font-weight:700"></span></div><div class="chip"><span class="star">★</span><span data-v="stars"></span></div></div>
      <div class="tabs" data-v="tabs"></div><div class="grid" data-v="grid"></div>
      <div class="foot"><span>١٢ منطقة × ١٥ مرحلة = ١٨٠ مرحلة، وكل منطقة بتتفتح بالنجوم</span><span data-v="prog" style="color:#FFC93C"></span></div></div></div>`);
    tap(S.levels.querySelector('[data-a=back]'), () => showScreen('menu'));
    function renderLevels() {
      const ts = totalStars();
      S.levels.querySelector('[data-v=stars]').textContent = num(ts) + ' / ' + num(TL.count * 3);
      const A = AREAS[curArea];
      S.levels.querySelector('[data-v=sub]').textContent = A.name + ' — ' + A.sub;
      const tabs = S.levels.querySelector('[data-v=tabs]'); tabs.innerHTML = '';
      AREAS.forEach((a, i) => { const b = document.createElement('button'); b.className = 'tab' + (i === curArea ? ' sel' : '') + (areaOpen(i) ? '' : ' lock'); b.textContent = a.name + (areaOpen(i) ? '' : ' •'); tap(b, () => { curArea = i; renderLevels(); }); tabs.appendChild(b); });
      const grid = S.levels.querySelector('[data-v=grid]'); grid.innerHTML = '';
      const nxt = nextStage(); let doneN = 0;
      A.L.forEach((st, j) => {
        const id = curArea * 15 + j; const s = SAVE.done[id] || 0; const open = stageOpen(id); if (s) doneN++;
        const b = document.createElement('button'); b.className = 'tile' + (id === nxt ? ' cur' : '') + (open ? '' : ' lock');
        b.innerHTML = `<div class="t1"><span class="n">${num(id + 1)}</span><span class="st">${s ? '★'.repeat(s) + '☆'.repeat(3 - s) : (open ? '☆☆☆' : '')}</span></div><span class="nm">${st[0]}</span>`;
        tap(b, () => { if (open) startLevel(id); else toastMenu(areaOpen(curArea) ? 'خلّص اللي قبلها الأول' : 'المنطقة دي محتاجة ' + num(areaNeed(curArea)) + ' نجمة'); });
        grid.appendChild(b);
      });
      S.levels.querySelector('[data-v=prog]').textContent = areaOpen(curArea) ? num(doneN) + ' من ١٥ مرحلة' : 'محتاجة ' + num(areaNeed(curArea)) + ' نجمة';
    }
    function toastMenu(t, ok) { const n = el(`<div style="position:absolute;bottom:calc(30*var(--s));left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:12px;background:${ok ? '#1FA89A' : '#E23D28'};color:#fff;font-weight:800;pointer-events:none;z-index:5">${t}</div>`); root.appendChild(n); setTimeout(() => n.remove(), 1600); }

    // --- الجراج ---
    S.garage = el(`<div class="scr" id="garage"><div class="panel">
      <div class="hdr"><div class="l"><button class="ib back" data-a="back" aria-label="رجوع">${icon.back}</button><h1 class="ttl" style="font-size:calc(34*var(--s))">الجراج</h1><span style="font-size:calc(14*var(--s));color:#B9B3A6;font-weight:700">اختار تريلتك ولون الكابينة</span></div><div class="chip"><span class="star">★</span><span data-v="stars"></span></div></div>
      <div class="prev"><div class="edge" style="top:0"></div><div class="edge" style="bottom:0"></div><div class="lane"></div>
        <img data-v="cab" style="left:calc(534*var(--s)*0 + 63%);top:calc(36*var(--s));width:calc(110*var(--s));height:calc(60*var(--s));transform-origin:14.5% 46.7%;transform:scale(1.55)">
        <img data-v="tr" style="left:calc(63% - 224*var(--s));top:calc(36*var(--s));width:calc(260*var(--s));height:calc(60*var(--s));transform-origin:92.3% 46.7%;transform:scale(1.55)">
        <div data-v="nm" style="position:absolute;top:calc(14*var(--s));right:calc(16*var(--s));padding:calc(4*var(--s)) calc(12*var(--s));border-radius:10px;background:rgba(20,22,32,.8);font-weight:800;font-size:calc(14*var(--s));color:#FFC93C"></div></div>
      <div class="cards" data-v="cards"></div>
      <div style="display:flex;align-items:center;gap:calc(12*var(--s))"><span class="lbl">لون الكابينة</span><div data-v="cols" style="display:flex;gap:calc(10*var(--s))"></div></div></div></div>`);
    tap(S.garage.querySelector('[data-a=back]'), () => showScreen('menu'));
    function renderGarage() {
      const ts = totalStars(); S.garage.querySelector('[data-v=stars]').textContent = num(ts);
      const sk = SKINS.find((s) => s.k === SAVE.skin) || SKINS[0];
      S.garage.querySelector('[data-v=tr]').src = 'img/tr_' + sk.k + '.svg'; S.garage.querySelector('[data-v=cab]').src = 'img/cab_' + SAVE.cab + '.svg'; S.garage.querySelector('[data-v=nm]').textContent = sk.n;
      const cards = S.garage.querySelector('[data-v=cards]'); cards.innerHTML = '';
      SKINS.forEach((s) => { const open = ts >= s.need; const b = document.createElement('button'); b.className = 'card' + (s.k === SAVE.skin ? ' sel' : '') + (open ? '' : ' lock'); b.innerHTML = `<img src="img/tr_${s.k}.svg" alt=""><b>${s.n}</b><small style="color:${open ? '#5FCB6B' : '#FFC93C'}">${open ? 'مفتوحة' : '★ ' + num(s.need)}</small>`; tap(b, () => { if (open) { SAVE.skin = s.k; save(); renderGarage(); } else toastMenu('محتاجة ' + num(s.need) + ' نجمة'); }); cards.appendChild(b); });
      const cols = S.garage.querySelector('[data-v=cols]'); cols.innerHTML = '';
      CABS.forEach((c) => { const open = ts >= c.need; const b = document.createElement('button'); b.className = 'sw' + (c.k === SAVE.cab ? ' sel' : '') + (open ? '' : ' lock'); b.style.background = c.hex; b.setAttribute('aria-label', c.n); tap(b, () => { if (open) { SAVE.cab = c.k; save(); renderGarage(); } else toastMenu('محتاجة ' + num(c.need) + ' نجمة'); }); cols.appendChild(b); });
    }

    // --- الإعدادات ---
    let setTab = 'ctl';
    S.settings = el(`<div class="scr" id="settings"><div class="panel">
      <div class="hdr"><div class="l"><button class="ib back" data-a="back" aria-label="رجوع">${icon.back}</button><h1 class="ttl" style="font-size:calc(34*var(--s))">الإعدادات</h1></div><div class="stabs" data-v="stabs"></div></div>
      <div class="set"><div class="c1" data-v="c1"></div><div class="c2"><span data-v="hint" style="font-size:calc(13*var(--s));font-weight:800;color:#B9B3A6">معاينة — اضغط ضغطة طويلة على الدريكسيون</span>
        <div class="pv" data-v="pv"><div style="position:absolute;left:0;right:0;top:40%;height:26%;background:#3A3D45"></div></div>
        <p class="note" data-v="note"></p></div></div></div></div>`);
    tap(S.settings.querySelector('[data-a=back]'), () => showScreen(G && G.state === 'pause' ? 'hud' : 'menu'));
    const slider = (label, key, min, max, step, lo, hi, fmt, onIn) => {
      const w = el(`<div class="srow"><div class="sh"><span class="lbl">${label}</span><span class="sv"></span></div><div class="sl"><span class="sm">${lo}</span><input type="range" min="${min}" max="${max}" step="${step}" aria-label="${label}"><span class="sm">${hi}</span></div></div>`);
      const inp = w.querySelector('input'), sv = w.querySelector('.sv'); inp.value = SAVE.set[key]; sv.textContent = fmt(SAVE.set[key]);
      inp.addEventListener('input', () => { SAVE.set[key] = +inp.value; save(); sv.textContent = fmt(+inp.value); if (onIn) onIn(); });
      return w;
    };
    const toggles = (items) => { const w = el('<div class="tg"></div>'); items.forEach(([k, n, fn]) => { const b = document.createElement('button'); b.className = 'tgl' + (SAVE.set[k] ? ' on' : ''); b.textContent = n; tap(b, () => { SAVE.set[k] = SAVE.set[k] ? 0 : 1; save(); if (fn) fn(); renderSettings(); }); w.appendChild(b); }); return w; };
    const choice = (label, key, items, after) => {
      const w = el(`<div class="srow"><span class="lbl">${label}</span><div class="tg"></div></div>`); const tg = w.querySelector('.tg');
      items.forEach(([k, n]) => { const b = document.createElement('button'); b.className = 'tgl big2' + (SAVE.set[key] === k ? ' on' : ''); b.textContent = n; tap(b, () => { SAVE.set[key] = k; save(); if (after) after(k); renderSettings(); layoutControls(); }); tg.appendChild(b); });
      return w;
    };
    const retFmt = (v) => v <= 0 ? 'مش بيرجع' : (v < 250 ? 'بطيء' : (v < 600 ? 'متوسط' : (v < 950 ? 'سريع' : 'سريع جدًا')));
    const kFmt = (v) => v < 450 ? 'بطيء' : (v < 800 ? 'متوسط' : (v < 1150 ? 'سريع' : 'سريع جدًا'));
    const tFmt = (v) => v <= 20 ? 'حساس جدًا' : (v <= 30 ? 'حساس' : (v <= 42 ? 'متوسط' : 'هادي'));
    function renderSettings() {
      const st = SAVE.set;
      const tabs = S.settings.querySelector('[data-v=stabs]'); tabs.innerHTML = '';
      [['ctl', 'التحكم'], ['wh', 'الدريكسيون'], ['snd', 'الصوت']].forEach(([k, n]) => { const b = document.createElement('button'); b.className = 'stab' + (setTab === k ? ' on' : ''); b.textContent = n; tap(b, () => { setTab = k; renderSettings(); }); tabs.appendChild(b); });
      const c1 = S.settings.querySelector('[data-v=c1]'); c1.innerHTML = '';
      if (setTab === 'ctl') {
        c1.appendChild(choice('طريقة السواقة', 'steer', [['wheel', 'دريكسيون باللمس'], ['tilt', 'ميل الموبايل']], (k) => { if (k === 'tilt') { askTilt(); setTimeout(() => { tiltZero(); renderSettings(); }, 600); } }));
        if (st.steer === 'tilt') {
          c1.appendChild(slider('حساسية الميل', 'tiltMax', 15, 60, 1, 'حساس', 'هادي', tFmt));
          const ok = TILT.raw != null && performance.now() - TILT.seen < 2000;
          const row = el(`<div class="tg"><button class="tgl">صفّر الميل دلوقتي</button><span class="tstat" style="color:${ok ? '#5FCB6B' : '#FF7A5C'}">${ok ? 'حساس الميل شغال' : 'مش لاقي حساس ميل في الجهاز ده'}</span></div>`);
          tap(row.querySelector('button'), () => { askTilt(); tiltZero(); toastMenu('الوضع ده بقى هو «الدريكسيون في النص»', true); });
          c1.appendChild(row);
        }
        c1.appendChild(slider('سرعة رجوع الدريكسيون لمكانه', 'ret', 0, 1200, 30, 'مش بيرجع', 'سريع', retFmt));
        c1.appendChild(slider('سرعة لف الدريكسيون بالكيبورد', 'kspd', 150, 1500, 50, 'بطيء', 'سريع', kFmt));
        c1.appendChild(toggles([['lock', 'قفل مكان الدريكسيون'], ['guide', 'خط مساعد الأسطى']]));
      } else if (setTab === 'wh') {
        const w = el('<div class="srow"><span class="lbl">شكل الدريكسيون</span><div class="opts"></div></div>'); const opts = w.querySelector('.opts');
        [['classic', 'كلاسيك'], ['3d', 'حديث 3D'], ['real', 'حقيقي']].forEach(([k, n]) => { const b = document.createElement('button'); b.className = 'opt' + (st.wheel === k ? ' sel' : ''); b.innerHTML = `<img src="${wheelSrc(k)}" alt=""><span>${n}</span>`; tap(b, () => { st.wheel = k; save(); renderSettings(); layoutControls(); }); opts.appendChild(b); });
        c1.appendChild(w);
        c1.appendChild(slider('حجم الدريكسيون', 'size', 60, 150, 5, 'صغير', 'كبير', (v) => v + '%', () => { renderPreview(); layoutControls(); }));
        const rs = el('<div class="tg"><button class="tgl">رجّع مكان الدريكسيون الأصلي</button></div>'); tap(rs.querySelector('button'), () => { st.wx = 0.11; st.wy = 0.76; save(); renderPreview(); layoutControls(); }); c1.appendChild(rs);
      } else {
        c1.appendChild(choice('صوت الكلاكس', 'horn', [['micro', 'كلاكس الميكروباص'], ['normal', 'كلاكس عادي']], () => { SND.hornStopAll(); SND.hornPreview(); }));
        c1.appendChild(toggles([['sound', 'الصوت', () => { SND.mute(!SAVE.set.sound); sndIcon(); }], ['vib', 'الاهتزاز']]));
      }
      S.settings.querySelector('[data-v=note]').textContent = st.steer === 'tilt' ? 'ميّل الموبايل يمين وشمال زي ما بتلف الدريكسيون. أول كل مرحلة الوضع اللي ماسك بيه الموبايل بيبقى هو النص. الدريكسيون اللي على الشاشة بيلف معاك.' : (st.lock ? 'مكان الدريكسيون مقفول جوه اللعب. تقدر تحرّكه من هنا بس: اضغط ضغطة طويلة وحرّكه.' : 'اضغط ضغطة طويلة على الدريكسيون لحد ما ينوّر، حرّكه لأي مكان وسيب صباعك. الكلاكس بيمشي معاه فوقه، والدواسات بتروح للناحية التانية لوحدها. نفس الحركة شغالة جوه اللعب كمان.');
      renderPreview();
    }
    function renderPreview() {
      const st = SAVE.set; const pv = S.settings.querySelector('[data-v=pv]');
      pv.querySelectorAll('.pvx').forEach((n) => n.remove());
      const pw = pv.clientWidth || 420, ph = pv.clientHeight || 194;
      const d = Math.round(ph * 0.42 * st.size / 100);
      const cx = clamp(st.wx * pw, d / 2, pw - d / 2), cy = clamp(st.wy * ph, d / 2, ph - d / 2);
      const hs = Math.round(d * 0.42); const above = cy - d / 2 - hs - 6 >= 4; const hy = above ? cy - d / 2 - hs - 6 : cy + d / 2 + 6;
      pv.appendChild(el(`<img class="pvx" src="img/horn.svg" alt="" style="position:absolute;left:${cx - hs / 2}px;top:${hy}px;width:${hs}px;height:${hs}px;pointer-events:none">`));
      pv.appendChild(el(`<div class="pvx" style="position:absolute;${cx < pw / 2 ? 'right' : 'left'}:10px;bottom:10px;display:flex;gap:6px;align-items:flex-end"><span style="width:34px;height:30px;border-radius:7px;background:rgba(30,34,48,.88)"></span><span style="width:26px;height:48px;border-radius:7px;background:rgba(30,34,48,.88)"></span></div>`));
      const w = el(`<button class="pvx ctl" aria-label="الدريكسيون — اضغط ضغطة طويلة واسحبه" style="left:${cx - d / 2}px;top:${cy - d / 2}px;width:${d}px;height:${d}px"><img src="${wheelSrc(st.wheel)}" alt="" draggable="false"></button>`); pv.appendChild(w);
      longPressMove(w, pv, (fx, fy) => { st.wx = fx; st.wy = fy; save(); }, () => { renderPreview(); layoutControls(); }, S.settings.querySelector('[data-v=hint]'));
      if (st.steer === 'tilt') { cancelAnimationFrame(renderPreview.raf); const img = w.querySelector('img'); const spin = () => { if (UI.cur !== 'settings') return; if (TILT.raw != null) { let dd = TILT.raw - TILT.zero; img.style.transform = `rotate(${clamp(dd / (st.tiltMax || 30), -1, 1) * 450}deg)`; } renderPreview.raf = requestAnimationFrame(spin); }; spin(); }
    }

    // --- اللعب ---
    S.hud = el(`<div class="scr" id="hud">
      <div class="tr"><button class="ib" data-a="pause" aria-label="إيقاف مؤقت">${icon.pause}</button><div class="name"><small data-v="area"></small><b data-v="name"></b></div></div>
      <div class="clock" data-v="clock">00:00</div>
      <div class="tl"><div class="dmg" data-v="dmg"></div><button class="ib gd" data-a="guide" aria-label="مساعد الأسطى">${icon.guide}</button><button class="ib" data-a="zoom" aria-label="عرض الخريطة">${icon.zoom}</button></div>
      <div class="fuel" data-v="fuel"><i></i></div>
      <div class="banner" data-v="banner"></div><div class="toast" data-v="toast"></div><div class="bubble" data-v="bubble"></div><div class="bubble" data-v="bubble2"></div>
      <div class="park" data-v="park"><i></i></div>
      <button class="ctl" data-c="horn" aria-label="الكلاكس"><img src="img/horn.svg" alt="" draggable="false"></button>
      <button class="ctl" data-c="wheel" aria-label="الدريكسيون"><img alt="" draggable="false"></button>
      <div class="ped" data-c="brake" role="button" aria-label="فرامل"><div class="bars" style="width:calc(46*var(--s))"><i></i><i></i><i></i></div><span>فرامل</span></div>
      <div class="gear" data-c="gear" role="button" aria-label="الغيار"><span data-g="d">D</span><span class="of">|</span><span data-g="r">R</span></div>
      <div class="ped" data-c="gas" role="button" aria-label="بنزين"><div class="bars" style="width:calc(30*var(--s))"><i></i><i></i><i></i><i></i><i></i><i></i></div><span>بنزين</span></div>
    </div>`);
    const q = (s) => S.hud.querySelector(s);
    tap(q('[data-a=pause]'), () => pause());
    tap(q('[data-a=guide]'), () => toggleGuide());
    tap(q('[data-a=zoom]'), () => { if (G) G.zoomOut = !G.zoomOut; });
    const wheelBtn = q('[data-c=wheel]'), hornBtn = q('[data-c=horn]'), brakeBtn = q('[data-c=brake]'), gasBtn = q('[data-c=gas]'), gearBtn = q('[data-c=gear]');
    // الدواسات
    const hold = (node, on, off) => {
      const ids = new Set();
      node.addEventListener('pointerdown', (e) => { e.preventDefault(); SND.init(); node.setPointerCapture(e.pointerId); ids.add(e.pointerId); on(); });
      const up = (e) => { if (ids.delete(e.pointerId) && !ids.size) off(); };
      node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up); node.addEventListener('lostpointercapture', up);
    };
    hold(gasBtn, () => { if (G) G.gas = true; }, () => { if (G) G.gas = false; });
    hold(brakeBtn, () => { if (G) G.brake = true; }, () => { if (G) G.brake = false; });
    hold(hornBtn, () => setHorn(true), () => setHorn(false));
    gearBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); SND.init(); toggleGear(); });
    // الدريكسيون: لف بالصباع، وضغطة طويلة = تحريك
    let wa0 = 0, wp = null;
    wheelBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault(); SND.init(); if (wp !== null || (SAVE.set.steer === 'tilt' && TILT.raw != null)) return; wp = e.pointerId; wheelBtn.setPointerCapture(e.pointerId); wheelHeld = true;
      const r = wheelBtn.getBoundingClientRect(); wa0 = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    });
    wheelBtn.addEventListener('pointermove', (e) => {
      if (e.pointerId !== wp || wheelBtn.classList.contains('lift')) return;
      const r = wheelBtn.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * 0.12) return;
      const a = Math.atan2(e.clientY - cy, e.clientX - cx); const dA = angDiff(a, wa0); wa0 = a;
      if (G) G.wheelAng = clamp(G.wheelAng + dA * 180 / Math.PI, -450, 450);
    });
    const wUp = (e) => { if (e.pointerId !== wp) return; wp = null; wheelHeld = false; };
    wheelBtn.addEventListener('pointerup', wUp); wheelBtn.addEventListener('pointercancel', wUp);
    longPressMove(wheelBtn, root, (fx, fy) => { SAVE.set.wx = fx; SAVE.set.wy = fy; save(); }, () => layoutControls(), null, true, () => !SAVE.set.lock && SAVE.set.steer !== 'tilt');

    function layoutControls() {
      const st = SAVE.set; const Wd = window.innerWidth, Hd = window.innerHeight; const k = Math.min(Wd / 844, Hd / 390);
      const d = Math.round(160 * k * st.size / 100);
      const cx = clamp(st.wx * Wd, d / 2 + 6, Wd - d / 2 - 6), cy = clamp(st.wy * Hd, d / 2 + 6, Hd - d / 2 - 6);
      Object.assign(wheelBtn.style, { left: cx - d / 2 + 'px', top: cy - d / 2 + 'px', width: d + 'px', height: d + 'px' });
      wheelBtn.querySelector('img').src = wheelSrc(st.wheel); wheelBtn.classList.toggle('tilt', st.steer === 'tilt');
      const hs = Math.round(70 * k * Math.max(0.8, st.size / 100)); const above = cy - d / 2 - hs - 8 >= 60 * k; const hy = above ? cy - d / 2 - hs - 8 : cy + d / 2 + 8;
      Object.assign(hornBtn.style, { left: cx - hs / 2 + 'px', top: hy + 'px', width: hs + 'px', height: hs + 'px' });
      const right = cx < Wd / 2; const m = 18 * k;
      const bw = 82 * k, bh = 74 * k, gw = 66 * k, gh = 104 * k, rh = 40 * k;
      const side = (n, off) => { n.style.left = ''; n.style.right = ''; if (right) n.style.right = Math.max(off, 0) + 'px'; else n.style.left = off + 'px'; };
      const safe = right ? 0 : 0;
      Object.assign(gasBtn.style, { width: gw + 'px', height: gh + 'px', top: Hd - m - gh + 'px' }); side(gasBtn, m + safe);
      Object.assign(gearBtn.style, { width: gw + 'px', height: rh + 'px', top: Hd - m - gh - 8 * k - rh + 'px' }); side(gearBtn, m + safe);
      Object.assign(brakeBtn.style, { width: bw + 'px', height: bh + 'px', top: Hd - m - bh + 'px' }); side(brakeBtn, m + gw + 12 * k);
      if (!right) { /* لو الدريكسيون يمين، البنزين يبقى أقرب للحافة الشمال */ }
    }
    function longPressMove(node, area, onMove, onEnd, hintEl, inGame, allow) {
      let timer = null, lifted = false, sx = 0, sy = 0, pid = null;
      node.addEventListener('pointerdown', (e) => {
        if (allow && !allow()) return;
        pid = e.pointerId; sx = e.clientX; sy = e.clientY; lifted = false; clearTimeout(timer);
        timer = setTimeout(() => { lifted = true; node.classList.add('lift'); if (hintEl) { hintEl.textContent = 'اسحبه لمكانه وسيب صباعك'; hintEl.style.color = '#FFC93C'; } if (area.classList.contains('pv')) area.classList.add('lift'); vib(30); SND.click(); if (inGame && G) G.wheelAng = 0; }, 520);
      });
      node.addEventListener('pointermove', (e) => {
        if (e.pointerId !== pid) return;
        if (!lifted) { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 14) clearTimeout(timer); return; }
        const r = area.getBoundingClientRect(); const fx = clamp((e.clientX - r.left) / r.width, 0, 1), fy = clamp((e.clientY - r.top) / r.height, 0, 1);
        onMove(fx, fy);
        if (inGame) layoutControls(); else { const d = node.offsetWidth; node.style.left = fx * r.width / (r.width / area.clientWidth) - d / 2 + 'px'; node.style.top = fy * area.clientHeight - d / 2 + 'px'; }
      });
      const end = (e) => { if (e.pointerId !== pid) return; clearTimeout(timer); pid = null; if (lifted) { lifted = false; node.classList.remove('lift'); area.classList.remove('lift'); if (hintEl) { hintEl.textContent = 'معاينة — اضغط ضغطة طويلة على الدريكسيون'; hintEl.style.color = '#B9B3A6'; } onEnd(); } };
      node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
    }

    // --- نوافذ ---
    function closeModal() { if (modal) { modal.remove(); modal = null; } }
    function pause() { if (!G || G.state !== 'play') return; G.state = 'pause'; SND.hornStopAll(); SND.engine(0, false);
      modal = el(`<div class="modal"><div class="mbox"><h2>استراحة يا أسطى</h2><p>${L.name} — ${L.hint}</p>${matchMedia('(hover:hover)').matches ? '<p style="font-size:calc(12*var(--s));color:#B9B3A6">الكيبورد: الأسهم أو WASD سواقة · Space فرامل · H كلاكس · R الغيار · G خط المساعدة · Z الخريطة</p>' : ''}<div class="btns"><button class="big" data-a="r">كمّل</button><button class="ghost" data-a="a">من الأول</button><button class="ghost" data-a="s">الإعدادات</button><button class="ghost" data-a="l">المراحل</button></div></div></div>`);
      root.appendChild(modal);
      tap(modal.querySelector('[data-a=r]'), resume); tap(modal.querySelector('[data-a=a]'), () => { closeModal(); startLevel(G.id); });
      tap(modal.querySelector('[data-a=s]'), () => { modal.style.display = 'none'; showScreen('settings'); });
      tap(modal.querySelector('[data-a=l]'), () => { curArea = Math.floor(G.id / 15); closeModal(); G = null; L = null; showScreen('levels'); });
    }
    function resume() { closeModal(); if (G) { G.state = 'play'; showScreen('hud'); } }
    function result(ok, line, stars, unl) {
      closeModal(); SND.engine(0, false);
      const fmt = (t) => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
      const hasNext = G.id + 1 < TL.count && stageOpen(G.id + 1);
      modal = el(`<div class="modal"><div class="mbox ${ok ? '' : 'bad'}">
        ${ok ? `<div class="stars">${starSvg('', stars >= 1 ? '#FFC93C' : '#3A3F52')}${starSvg('m', stars >= 2 ? '#FFC93C' : '#3A3F52')}${starSvg('', stars >= 3 ? '#FFC93C' : '#3A3F52')}</div>` : ''}
        <h2>${ok ? line : 'خسرت يا أسطى'}</h2>${ok ? '' : `<p>${line}</p>`}
        <div class="stats"><span>الوقت: <b style="direction:ltr;display:inline-block">${fmt(G.t)}</b></span><span>الخبطات: <b>${G.hits ? num(G.hits) : 'ولا خبطة'}</b></span>${ok ? `<span>الوقت المثالي: <b style="direction:ltr;display:inline-block">${fmt(L.par)}</b></span>` : ''}</div>
        ${unl && unl.length ? `<div class="unl">اتفتح: ${unl.join(' · ')}</div>` : ''}
        <div class="btns">${ok && hasNext ? '<button class="big" data-a="n">المرحلة الجاية</button>' : ''}<button class="${ok && hasNext ? 'ghost' : 'big'}" data-a="a">تاني</button><button class="ghost" data-a="l">المراحل</button></div></div></div>`);
      root.appendChild(modal);
      const nb = modal.querySelector('[data-a=n]'); if (nb) tap(nb, () => { closeModal(); startLevel(G.id + 1); });
      tap(modal.querySelector('[data-a=a]'), () => { closeModal(); startLevel(G.id); });
      tap(modal.querySelector('[data-a=l]'), () => { curArea = Math.floor(G.id / 15); closeModal(); G = null; L = null; showScreen('levels'); });
    }

    let cur = null;
    function showScreen(name) {
      for (const k of ['menu', 'levels', 'garage', 'settings', 'hud']) S[k].classList.toggle('on', k === name);
      cur = name;
      if (name === 'menu') { renderMenu(); if (!G) menuScene(); }
      if (name === 'levels') renderLevels();
      if (name === 'garage') renderGarage();
      if (name === 'settings') requestAnimationFrame(renderSettings);
      if (name === 'hud' && modal && modal.style.display === 'none') modal.style.display = '';
    }
    for (const k of ['menu', 'levels', 'garage', 'settings', 'hud']) root.appendChild(S[k]);

    let lastClock = '';
    return {
      showScreen, pause, resume, result, layoutControls, get cur() { return cur; },
      hud() {
        q('[data-v=area]').textContent = 'مرحلة ' + num(G.id + 1) + ' · ' + L.areaName; q('[data-v=name]').textContent = L.name;
        this.dmg(); this.gear(); this.guide(); this.banner(L.hint);
        q('[data-v=fuel]').style.display = L.fuel ? 'block' : 'none';
        layoutControls();
      },
      dmg() { const d = q('[data-v=dmg]'); d.innerHTML = ''; for (let i = 0; i < L.maxHits; i++) { const n = document.createElement('i'); if (i < G.hits) n.className = 'x'; d.appendChild(n); } },
      gear() { const dd = gearBtn.querySelector('[data-g=d]'), rr = gearBtn.querySelector('[data-g=r]'); dd.className = G && G.gear > 0 ? 'on' : 'of'; rr.className = G && G.gear < 0 ? 'rv' : 'of'; },
      guide() { q('[data-a=guide]').classList.toggle('off', !(G && G.guide)); },
      pedals(g, b) { gasBtn.classList.toggle('dn', !!g); brakeBtn.classList.toggle('dn', !!b); },
      banner(t) { const b = q('[data-v=banner]'); if (t) { b.textContent = t; b.style.opacity = 1; } else b.style.opacity = 0; },
      toast(t, kind) { const n = q('[data-v=toast]'); n.textContent = t; n.className = 'toast on' + (kind === 'ok' ? ' ok' : ''); clearTimeout(n._t); n._t = setTimeout(() => { n.className = 'toast'; }, 1800); },
      park(p) { const n = q('[data-v=park]'); n.style.display = p > 0.02 ? 'block' : 'none'; n.firstChild.style.width = Math.min(100, p * 100) + '%'; },
      tick() {
        const t = L.timeLimit ? Math.max(0, L.timeLimit - G.t) : G.t; const m = Math.floor(t / 60), s = Math.floor(t % 60); const c = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        if (c !== lastClock) { const n = q('[data-v=clock]'); n.textContent = c; n.classList.toggle('warn', !!L.timeLimit && t < 10); lastClock = c; }
        if (L.fuel) { const f = q('[data-v=fuel]'); const r = 1 - G.used / L.fuel; f.firstChild.style.width = Math.max(0, r * 100) + '%'; f.classList.toggle('low', r < 0.2); }
        wheelBtn.style.transform = `rotate(${G.wheelAng}deg)`;
      },
      bubbles() {
        const b1 = q('[data-v=bubble]'), b2 = q('[data-v=bubble2]');
        const place = (n, wx, wy, text) => { if (!text) { n.style.display = 'none'; return; } const x = (wx - cam.x) * cam.z + W / 2, y = (wy - cam.y) * cam.z + H / 2; if (x < 0 || y < 0 || x > W || y > H) { n.style.display = 'none'; return; } n.style.display = 'block'; n.style.left = x + 'px'; n.style.top = y - 14 + 'px'; if (n.textContent !== text) n.textContent = text; };
        // السايس جنب مكان الركنة
        const b = L.bays[L.bays.length - 1];
        if (G.sayesLine && b) { const c = Math.cos(b.a), s = Math.sin(b.a); place(b1, b.x + c * (b.w / 2 + 30), b.y + s * (b.w / 2 + 30), G.sayesLine); } else b1.style.display = 'none';
        const a = G.actors.find((x) => x.bubble > 0); if (a) place(b2, a.x, a.y - 20, a.type === 'microbus' ? 'حد نازل ع الكوبري؟' : (a.type === 'buffalo' ? '…' : (a.type === 'camel' ? 'هُمّ…' : ''))); else b2.style.display = 'none';
      }
    };
  })();
  let wheelHeld = false;

  // خلفية القايمة: أول مرحلة متجهزة
  function menuScene() { const id = nextStage(); L = makeLevel(Math.floor(id / 15), id % 15); PATH = prepPath(L); G = { id, T: newTruck(L), t: 0, hits: 0, state: 'menu', cones: [], actors: [], skin: L.skin || SAVE.skin, cab: SAVE.cab, gear: 1, bay: 0, guide: false, shake: 0, wheelAng: 0, zoomOut: false }; buildStatic(); camSnap(); }
  function drawSayes(g) {
    if (!L || !(L.sayes || L.endKind === 'lot' || L.endKind === 'parallel')) return;
    const b = L.bays[L.bays.length - 1]; const c = Math.cos(b.a), s = Math.sin(b.a);
    g.save(); g.translate(b.x + c * (b.w / 2 + 30), b.y + s * (b.w / 2 + 30)); g.rotate(b.a + Math.PI); g.drawImage(IMG.sayes, -24, -24, 48, 48); g.restore();
  }

  // ===== الحلقة =====
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    document.documentElement.style.setProperty('--k', Math.min(W / 844, H / 390).toFixed(3));
    UI.layoutControls(); if (L && G) camSnap();
  }
  window.addEventListener('resize', resize);
  let lastT = performance.now();
  function frame(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    if (G && G.state !== 'menu' && UI.cur === 'hud') update(dt);
    if (G && G.state === 'menu') { G.t += dt; }
    if (G) { camUpdate(dt); render(dt); if (G.state !== 'menu') drawSayesOver(); }
    else render(dt);
    requestAnimationFrame(frame);
  }
  function drawSayesOver() { const z = cam.z * DPR; ctx.setTransform(z, 0, 0, z, W * DPR / 2 - cam.x * z, H * DPR / 2 - cam.y * z); drawSayes(ctx); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.state === 'play') UI.pause(); });

  window.TrellaGame = {
    idle: () => !G || G.state !== 'play',
    // للاختبار
    _debug: { start: (id) => startLevel(id), get G() { return G; }, get L() { return L; }, at: (s) => at(s), update, parts: () => parts(G.T), drivable: (x, y) => drivable(x, y), collide: () => collide(G.T, cloneT(G.T)) }
  };
  window.DG = { idle: () => !G || G.state !== 'play' };

  resize();
  loadImages().then(() => { UI.showScreen('menu'); requestAnimationFrame(frame); });
})();

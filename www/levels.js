// تريلا: يا أسطى — المراحل
// ١٢ منطقة × ١٥ مرحلة = ١٨٠ مرحلة. كل مرحلة بتتبني من «كود» بيقول فيها إيه.
// الحروف: b كورة · c قطط · n ممنوع الكلاكس · f عربية فول تتزق · d توصيلات · r بالضهر · l جراج فيه عربيات
// k بوابة وكشك تذكرة · s سايس · x عربية خارجة · t توكتوك عكس · m ميكروباص بيقف · L إشارات · v رادار/مطب
// N ليل · F ضباب · R مطر · W ريح · U بنزين محدود · u جاموسة · w عربية بطيئة قدامك · z زفة · q فرش بيتحط ويتشال
// p زحلقة · o طين · T ترام/قطر · 2 تريلتين · g حمولة إزاز · G تريلة طويلة · C أقماع · P ركنة صف · B جسر ضيق
// Q عواميد وضيق · A وقت محدود · a جمل · y شماسي · e معدية · h تانك
(function (root) {
  const AREAS = [
    { key: 'hara', name: 'الحارة', sub: 'تتعلم السواقة وسط العيال والقطط والغسيل', theme: 'city', trailer: 'box', L: [
      ['أول نقلة', ''], ['لفة عند الفرن', ''], ['الكورة جت!', 'b'], ['غسيل أم سيد', 'C'], ['بسبس بيعدي', 'c'], ['بالضهر يا أسطى', 'r'], ['الحاج نايم', 'n'], ['أنابيب عم حسن', 'dn'],
      ['عربية الرز باللبن', 'w'], ['الحارة السد', 'r'], ['مطب الجيران', 'v'], ['فرح بنت الحاج', 'z'], ['الدكة والشيشة', 'q'], ['ركنة قدام المسجد', 'rs'], ['ملك الحارة', 'bcnr']] },
    { key: 'downtown', name: 'وسط البلد', sub: 'إشارات وعساكر وميكروباصات', theme: 'city', trailer: 'box', L: [
      ['إشارة رمسيس', 'L'], ['اتجاه واحد', 't'], ['الميكروباص وقف', 'm'], ['توكتوك عكس', 't'], ['ميدان التحرير', 'C'], ['الزحمة', 'wt'], ['كوبري أكتوبر بالليل', 'N'], ['الرادار', 'v'],
      ['شارع عماد الدين', 'Lm'], ['العسكري زعلان', 'Lv'], ['ميدان العتبة', 'qt'], ['حد نازل؟', 'm'], ['الإسعاف ورايا', 'A'], ['شارع ٢٦ يوليو', 'Lt'], ['ساعة الذروة', 'Lmtw']] },
    { key: 'ramses', name: 'جراج رمسيس', sub: '٦ أدوار من الرامبات والعواميد والسيّاس', theme: 'garage', trailer: 'box', L: [
      ['البوابة والتذكرة', 'kl'], ['الدور الأول', 'l'], ['الرامب الحلزوني', 'Q'], ['بين العواميد', 'lQ'], ['السايس الشاطر', 'ls'], ['الدور التالت', 'lQ'], ['عربية خارجة', 'lx'], ['دوّر على مكان', 'l'],
      ['الدور الرابع', 'lQs'], ['صف تاني', 'P'], ['الأسانسير عطلان', 'dl'], ['ركنة بالمللي', 'lQ'], ['الدور الخامس', 'lxs'], ['زحمة الخروج', 'lw'], ['السطوح', 'lN']] },
    { key: 'malls', name: 'جراجات المولات', sub: 'عربيات كتير وكل واحد مستعجل', theme: 'garage', trailer: 'reefer', L: [
      ['جراج المول', 'l'], ['الركنة الضيقة', 'lQ'], ['بالضهر بين عربيتين', 'lr'], ['عربية مدام', 'lx'], ['الكارت مش شغال', 'kl'], ['الدور تحت الأرض', 'lQN'], ['الزحمة يوم الجمعة', 'lwx'], ['مكان واحد فاضي', 'l'],
      ['الشنط في الشنطة', 'dl'], ['الحارس نايم', 'kn'], ['البوابة الواطية', 'k'], ['عيد الأم', 'lxs'], ['العربية الحمرا', 'lx'], ['موقف الأتوبيسات', 'l2'], ['جراج الأستاذ', 'Ps']] },
    { key: 'souq', name: 'السوق والفرح', sub: 'فرش وزفّات وعربيات فول', theme: 'city', trailer: 'box', L: [
      ['سوق الجمعة', 'q'], ['عربية الفول', 'f'], ['الزفة', 'z'], ['شادر الفرح', 'q'], ['بياع البطاطا', 'w'], ['الكوسة!', 'p'], ['المولد', 'qz'], ['ليلة الخميس', 'Nzt'],
      ['سوق الجمال', 'a'], ['الفراشة', 'qC'], ['المسحراتي', 'Nn'], ['عربية الكبدة', 'fw'], ['بياع العرقسوس', 'w'], ['الكُرنب وقع', 'p'], ['ليلة الحنة', 'Nzq']] },
    { key: 'ring', name: 'الدائري', sub: 'سرعة ومخارج ونقطة تفتيش', theme: 'highway', trailer: 'container', L: [
      ['أول مخرج', ''], ['المخرج فاتك', 'r'], ['نقطة التفتيش', 'k'], ['الكارتة', 'k'], ['الحارة اليمين', 'C'], ['الكوبري العالي', 'W'], ['الضباب', 'F'], ['الحادثة قدام', 'C'],
      ['الونش جاي', 'w'], ['المطلع', 'v'], ['زحمة المحور', 'wt'], ['بالليل ع الدائري', 'N'], ['الطريق متقفل', 'C'], ['التحويلة', 'Cv'], ['آخر مخرج', 'Fk']] },
    { key: 'country', name: 'الأرياف', sub: 'جواميس وترع ومعديات', theme: 'country', trailer: 'logs', L: [
      ['الجاموسة', 'u'], ['جسر الترعة', 'B'], ['المعدية', 'er'], ['الطين', 'o'], ['مدخل العزبة', 'r'], ['عربية الكارو', 'w'], ['موسم القطن', 'G'], ['ليل الغيطان', 'N'],
      ['الوز في الطريق', 'c'], ['الساقية', 'B'], ['سوق الثلاثاء', 'q'], ['الكوبري الخشب', 'B'], ['المزلقان', 'T'], ['الجرن', 'or'], ['فرح العمدة', 'zu']] },
    { key: 'desert', name: 'الصحراوي', sub: 'رمل وريح وطريق طويل', theme: 'desert', trailer: 'tank', L: [
      ['أول رملة', 'p'], ['الكثبان', 'p'], ['الريح جانبية', 'W'], ['البنزينة الأخيرة', 'U'], ['الجمل', 'a'], ['الاستراحة', 'r'], ['الغزالة', 'a'], ['الطريق التايه', ''],
      ['العاصفة', 'FW'], ['الكمين', 'k'], ['البنزين على الآخر', 'U'], ['السراب', 'F'], ['الواحة', 'r'], ['الطريق الضيق', 'B'], ['الوصول', 'UW']] },
    { key: 'coast', name: 'الساحل', sub: 'مصايف وشماسي وزحمة صيف', theme: 'coast', trailer: 'reefer', L: [
      ['أول الصيف', ''], ['الشمسية', 'y'], ['عربية الذرة', 'w'], ['القرية', 'k'], ['البوابة الإلكترونية', 'k'], ['الجيت سكي', 'G'], ['الرملة الناعمة', 'p'], ['الكافيه', 'yq'],
      ['الشاليه', 'r'], ['عربية الآيس كريم', 'w'], ['زحمة العيد', 'tw'], ['العجل الفاضي', 'p'], ['الكورنيش', ''], ['الحفلة', 'Nz'], ['آخر الصيف', 'yr']] },
    { key: 'alex', name: 'إسكندرية', sub: 'كورنيش وترام وريح بحر', theme: 'alex', trailer: 'box', L: [
      ['الكورنيش', 'W'], ['الترام', 'T'], ['قلعة قايتباي', 'r'], ['بحري', 'q'], ['الموج عالي', 'Wp'], ['محطة الرمل', 'Tm'], ['المنشية', 't'], ['الكوبري', 'B'],
      ['سيدي جابر', 'TL'], ['الشاطبي', 'R'], ['المطر', 'R'], ['الفسيخ والرنجة', 'qf'], ['ميامي', 'tm'], ['العجمي', 'r'], ['أبو قير', 'NR']] },
    { key: 'port', name: 'الميناء', sub: 'كونتينرات وونش وشيل وحط', theme: 'port', trailer: 'container', L: [
      ['أول كونتينر', ''], ['شيل وحط', 'd'], ['الكوبري الواطي', 'B'], ['تريلتين', '2'], ['الونش', 'k'], ['الرصيف الضيق', 'rQ'], ['الشحنة المستعجلة', 'A'], ['الجمارك', 'k'],
      ['المخزن', 'r'], ['الكونتينر الغلط', 'd'], ['التلاجة', 'h'], ['الشحنة الخطرة', 'g'], ['المركب واصلة', 'w'], ['الطابور', 'w2'], ['الرصيف ١٠', '2r']] },
    { key: 'boss', name: 'الأسطى الكبير', sub: 'كل اللي اتعلمته… في أصعب مشاوير', theme: 'city', trailer: 'box', L: [
      ['الامتحان', 'rC'], ['رمسيس بالليل', 'lN'], ['الزفة في الميناء', 'z2'], ['الجاموسة على الدائري', 'uv'], ['تريلتين في الحارة', '2c'], ['المعدية بالضهر', 'er'], ['الرادار والضباب', 'vF'], ['الجراج الكامل', 'lQx'],
      ['الإسكندراني', 'TR'], ['الصحراوي بالليل', 'NWU'], ['وسط البلد في العيد', 'Lmt'], ['الشحنة الإزاز', 'gC'], ['كل الأسطوات', '2Lc'], ['المشوار الأخير', 'dN'], ['الأسطى الكبير', '2rlg']] }
  ];

  // ===== أدوات =====
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; const l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); const x = ax + dx * t - px, y = ay + dy * t - py; return Math.sqrt(x * x + y * y); }

  // مواصفات التريلا (وحدات العالم). الكابينة: الوصلة عند (0,0)
  const CAB = { L: 42, x0: -8, x1: 55, hw: 13.5 };
  const TRAILERS = {
    std: { Lt: 118, front: 8, len: 150, hw: 14 },
    long: { Lt: 146, front: 8, len: 184, hw: 14 },
    short: { Lt: 72, front: 8, len: 96, hw: 14, rearHitch: 92 },
    dolly: { Lt: 84, front: -14, len: 96, hw: 14 }
  };

  // ===== بناء الطريق =====
  function buildPath(R, o) {
    // o: {segs,w,rMin,rMax,sMin,sMax,angles}
    for (let attempt = 0; attempt < 60; attempt++) {
      const ops = [['S', o.first]];
      let lastSign = R() < 0.5 ? 1 : -1;
      for (let i = 0; i < o.segs; i++) {
        let sign = R() < 0.7 ? -lastSign : lastSign; lastSign = sign;
        const ang = o.angles[Math.floor(R() * o.angles.length)];
        const r = lerp(o.rMin, o.rMax, R());
        ops.push(['T', sign * ang * Math.PI / 180, r]);
        ops.push(['S', lerp(o.sMin, o.sMax, R())]);
      }
      ops.push(['S', o.last]);
      const pts = []; let x = 0, y = 0, h = 0; pts.push([x, y, h]);
      const opIdx = [0];
      for (const op of ops) {
        if (op[0] === 'S') { const n = Math.max(1, Math.round(op[1] / 14)); for (let k = 1; k <= n; k++) { x += Math.cos(h) * op[1] / n; y += Math.sin(h) * op[1] / n; pts.push([x, y, h]); } }
        else { const ang = op[1], r = op[2]; const arc = Math.abs(ang) * r; const n = Math.max(2, Math.round(arc / 12)); for (let k = 1; k <= n; k++) { h += ang / n; x += Math.cos(h - ang / n / 2) * arc / n; y += Math.sin(h - ang / n / 2) * arc / n; pts.push([x, y, h]); } }
        opIdx.push(pts.length - 1);
      }
      // نتأكد إن الطريق مش بيقرب من نفسه
      let ok = true; const clear = o.w + 120;
      for (let i = 0; i < pts.length && ok; i += 3) for (let j = i + Math.ceil((clear * 1.8 + 200) / 12); j < pts.length; j += 3) { const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1]; if (dx * dx + dy * dy < clear * clear) { ok = false; break; } }
      if (ok) return { pts, ops, opIdx };
    }
    return null;
  }
  function cumLen(pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; }
  function at(path, s) {
    const c = path.cum; s = Math.max(0, Math.min(c[c.length - 1], s));
    let i = 1; while (i < c.length - 1 && c[i] < s) i++;
    const t = (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]);
    const a = path.pts[i - 1], b = path.pts[i];
    const h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), h, nx: -Math.sin(h), ny: Math.cos(h) };
  }
  // هل المسافة دي من الطريق على خط مستقيم؟
  function straightAt(path, s, span) { const a = at(path, s - span), b = at(path, s + span); let d = Math.abs(a.h - b.h); d = Math.min(d, TAU - d); return d < 0.04; }

  // ===== المرحلة =====
  function makeLevel(areaIdx, stageIdx) {
    const A = AREAS[areaIdx]; const [name, code] = A.L[stageIdx];
    const id = areaIdx * 15 + stageIdx;
    const R = rng(id * 7919 + 1301);
    const has = (ch) => code.indexOf(ch) >= 0;
    const D = Math.min(1, (areaIdx * 15 + stageIdx) / 150); // الصعوبة العامة
    const d = stageIdx / 14; // جوه المنطقة
    const diff = Math.min(1, D * 0.7 + d * 0.35);

    const lvl = { id, area: areaIdx, stage: stageIdx, name, code, areaName: A.name, theme: A.theme, seed: id * 31 + 7,
      roads: [], yards: [], solids: [], cones: [], bays: [], actors: [], zones: [], lights: [], lamps: [], decorHints: [], water: [],
      night: has('N'), fog: has('F'), rain: has('R'), wind: 0, fuel: 0, timeLimit: 0, maxHits: has('g') ? 2 : 5, cargo: has('g') ? 'glass' : (has('h') ? 'tank' : ''),
      hint: '', sayes: has('s') };
    if (A.theme === 'garage' && areaIdx === 3 && has('N')) { lvl.night = false; lvl.dim = true; }
    if (stageIdx === 14 && areaIdx === 2) { lvl.night = true; }

    // التريلا
    let tr = [TRAILERS.std];
    if (has('2')) tr = [TRAILERS.short, TRAILERS.dolly];
    else if (has('G') || (A.trailer === 'logs' && stageIdx > 8)) tr = [TRAILERS.long];
    lvl.trailers = tr;
    lvl.skin = has('g') ? 'box' : (has('h') ? 'tank' : (has('G') ? 'logs' : (has('2') ? 'container' : null)));
    const truckLen = CAB.x1 + tr.reduce((s, t) => s + t.len + (t.front < 0 ? -t.front : 0), 0) - 8;

    // الطريق
    const garage = A.theme === 'garage';
    let w = lerp(124, 92, diff);
    if (has('C')) w += 26;
    if (has('Q')) w -= 6;
    if (tr.length === 2 || tr[0] === TRAILERS.long) w += 10;
    const rMin = lerp(250, 175, diff) + (tr[0] === TRAILERS.long ? 30 : 0), rMax = rMin + 90;
    { // العرض لازم يكفي لفّة التريلا (التريلا بتقص اللفة من جوه)
      const Le = tr.length > 1 ? 112 : tr[0].Lt; const Rg = garage ? rMin * 0.8 : rMin;
      const off = Rg > Le ? Rg - Math.sqrt(Rg * Rg - Le * Le) : Le;
      w = Math.max(w, off + 30 + lerp(52, 30, diff));
    }
    const segs = Math.round(lerp(1, 5, Math.min(1, d * 0.8 + D * 0.4))) + (stageIdx === 0 && areaIdx === 0 ? -1 : 0) + (has('A') || has('U') ? 1 : 0);
    let angles = diff < 0.35 ? [90] : (diff < 0.7 ? [90, 60, 45] : [90, 120, 60, 45]);
    if (garage) angles = [90];
    const path = buildPath(R, { segs: Math.max(0, segs), w, rMin: garage ? rMin * 0.8 : rMin, rMax: garage ? rMin * 0.9 : rMax, sMin: has('C') || has('L') || has('B') ? 420 : 220, sMax: has('C') || has('B') ? 620 : 420, first: truckLen + 240, last: 260, angles })
      || buildPath(R, { segs: 1, w, rMin: 260, rMax: 300, sMin: 400, sMax: 500, first: truckLen + 240, last: 260, angles: [90] });
    path.cum = cumLen(path.pts); const total = path.cum[path.cum.length - 1];
    lvl.path = path.pts.map((p) => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
    lvl.roadW = w;

    // الجسر الضيق: حتة ضيقة من الطريق على خط مستقيم
    let bridge = null;
    if (has('B')) {
      for (let s = total * 0.35; s < total - 300; s += 20) if (straightAt(path, s - 90, 230)) { bridge = [s - 120, s + 120]; break; }
    }
    const roadStyle = garage ? 'garage' : (A.theme === 'country' ? 'country' : (A.theme === 'desert' ? 'desert' : 'asphalt'));
    if (bridge) {
      const cut = (s0, s1, ww, style) => { const pts = []; for (let s = s0; s <= s1; s += 12) { const p = at(path, s); pts.push([p.x, p.y]); } const p = at(path, s1); pts.push([p.x, p.y]); lvl.roads.push({ pts, w: ww, style }); };
      cut(0, bridge[0], w, roadStyle); cut(bridge[0] - 6, bridge[1] + 6, lerp(70, 60, diff) + (tr[0] === TRAILERS.long ? 4 : 0), 'bridge'); cut(bridge[1], total, w, roadStyle);
      const m = at(path, (bridge[0] + bridge[1]) / 2);
      lvl.water.push({ x: m.x, y: m.y, w: 300, h: 260, a: m.h + Math.PI / 2, kind: A.theme === 'desert' ? 'ravine' : 'canal' });
      lvl.hint = 'الجسر ضيق قد التريلا بالظبط — امشي في النص';
    } else lvl.roads.push({ pts: lvl.path, w, style: roadStyle });

    // ===== النهاية: مكان الركنة =====
    const end = at(path, total);
    const ex = end.x, ey = end.y, eh = end.h, cx = Math.cos(eh), cy = Math.sin(eh), nx = -cy, ny = cx;
    const last = tr[tr.length - 1];
    const bayLen = last.len + 18, bayW = 50;
    const kind = has('P') ? 'parallel' : (has('l') ? 'lot' : (has('r') || has('e') ? 'reverse' : 'forward'));
    lvl.endKind = kind;
    if (kind === 'forward') {
      const yl = bayLen + CAB.x1 + (tr.length > 1 ? tr[0].len + 10 : 0) + 130;
      const yw = w + 70;
      lvl.yards.push({ x: ex + cx * (yl / 2 - 20), y: ey + cy * (yl / 2 - 20), w: yl, h: yw, a: eh, style: garage ? 'garage' : 'yard' });
      const bc = 40 + bayLen / 2;
      lvl.bays.push({ x: ex + cx * bc, y: ey + cy * bc, w: bayLen, h: bayW, a: eh, dir: true });
    } else {
      const S = Math.round(lerp(truckLen * 2.15, truckLen * 1.85, diff)) + (tr.length > 1 ? 40 : 0);
      const ycx = ex + cx * (S / 2 - 10), ycy = ey + cy * (S / 2 - 10);
      const side = R() < 0.5 ? 1 : -1;
      const yard = { x: ycx, y: ycy, w: S, h: kind === 'parallel' ? S * 0.9 : S, a: eh, style: garage ? 'garage' : (kind === 'lot' ? 'lot' : 'yard') };
      if (kind === 'lot') { yard.w = S + 160; yard.h = S + 60; yard.x = ex + cx * (yard.w / 2 - 10); yard.y = ey + cy * (yard.w / 2 - 10); }
      lvl.yards.push(yard);
      const Yx = yard.x, Yy = yard.y, Yw = yard.w, Yh = yard.h;
      if (kind === 'parallel') {
        // ركنة صف جنب الحيطة بين عربيات
        const slot = truckLen + lerp(120, 70, diff);
        const off = Yh / 2 - bayW / 2 - 6;
        const bxC = Yx + nx * side * off + cx * (Yw * 0.12), byC = Yy + ny * side * off + cy * (Yw * 0.12);
        lvl.bays.push({ x: bxC - cx * (CAB.x1 + 4) / 2 * 0 , y: byC, w: bayLen, h: bayW, a: eh, dir: null, either: true });
        // عربيات قبل وبعد المكان
        const carAt = (t) => lvl.solids.push({ kind: 'car', x: bxC + cx * t, y: byC + cy * t, w: 76 * 0.92, h: 40 * 0.92, a: eh, color: R() });
        carAt(slot / 2 + 50); carAt(slot / 2 + 140); carAt(-slot / 2 - 50); carAt(-slot / 2 - 140);
        lvl.hint = 'ادخل قدام المكان وارجع بالضهر صف بين العربيات';
      } else {
        // بالضهر في مكان على جنب الساحة
        const along = kind === 'lot' ? Yw * 0.16 : S * 0.16;
        const off = Yh / 2 - bayLen / 2 - 8;
        const bx = Yx + nx * side * off + cx * along, by = Yy + ny * side * off + cy * along;
        const bayA = Math.atan2(-ny * side, -nx * side);
        lvl.bays.push({ x: bx, y: by, w: bayLen, h: bayW, a: bayA, dir: true });
        if (kind === 'lot') {
          // صفوف عربيات راكنة على الحيطتين + عواميد
          const slotW = 52; const rows = [1, -1];
          for (const rs of rows) {
            const offR = Yh / 2 - 46;
            for (let t = -Yw / 2 + 120; t <= Yw / 2 - 40; t += slotW) {
              const px = Yx + nx * rs * offR + cx * t, py = Yy + ny * rs * offR + cy * t;
              // ماتقفلش مكان الركنة والمدخل
              const dB = Math.abs((px - bx) * cx + (py - by) * cy);
              if (rs === side && dB < bayW / 2 + 40) continue;
              if (rs !== side && dB < bayW / 2 + 70) continue; // الممر قدام المكان فاضي
              if (R() < (has('Q') ? 0.06 : 0.14) && rs !== side) continue;
              lvl.solids.push({ kind: 'car', x: px, y: py, w: 76 * 0.92, h: 40 * 0.92, a: Math.atan2(ny * rs, nx * rs) + (R() < 0.5 ? Math.PI : 0), color: R() });
            }
          }
          if (has('Q')) {
            for (const t of [-Yw * 0.18, Yw * 0.3]) for (const rs of [1, -1]) {
              const px = Yx + nx * rs * (Yh / 2 - 112) + cx * t, py = Yy + ny * rs * (Yh / 2 - 112) + cy * t;
              if (Math.hypot(px - bx, py - by) < bayLen / 2 + 70) continue;
              if (Math.abs((px - bx) * cx + (py - by) * cy) < bayW / 2 + 50) continue;
              lvl.solids.push({ kind: 'col', x: px, y: py, w: 24, h: 24, a: eh });
            }
          }
          if (has('x')) {
            // عربية هترجع من مكانها فجأة
            const cands = lvl.solids.filter((s) => s.kind === 'car');
            if (cands.length) {
              const c = cands[Math.floor(R() * cands.length * 0.5) + Math.floor(cands.length * 0.25)] || cands[0];
              c.kind = 'exitcar'; lvl.solids.splice(lvl.solids.indexOf(c), 1);
              lvl.actors.push({ type: 'exitcar', x: c.x, y: c.y, a: c.a, color: c.color, w: c.w, h: c.h, dist: 80 });
            }
          }
          lvl.hint = lvl.hint || 'اركن بالضهر في المربع الأصفر من غير ما تلمس العربيات';
        } else lvl.hint = lvl.hint || 'عدّي المكان وارجع بالضهر لحد ما التريلا تدخل المربع';
      }
      if (has('e')) { lvl.water.push({ x: Yx + cx * (Yw / 2 + 220), y: Yy + cy * (Yw / 2 + 220), w: 400, h: Yh + 500, a: eh, kind: 'river' }); lvl.yards[lvl.yards.length - 1].style = 'dock'; lvl.hint = 'اركن على المعدية بالضهر قبل ما تمشي'; }
    }
    if (kind === 'forward') lvl.hint = lvl.hint || 'سوق لحد المربع الأصفر واركن التريلا جواه';

    // ===== حاجات على الطريق =====
    const used = [];
    const pick = (lo, hi, straight) => { for (let k = 0; k < 60; k++) { const s = lerp(lo, hi, R()); if (straight && k < 50 && !straightAt(path, s, 110)) continue; if (used.every((u) => Math.abs(u - s) > 260)) { used.push(s); return s; } } const s = lerp(lo, hi, R()); used.push(s); return s; };
    const S0 = truckLen + 300, S1 = total - 160;
    const span = Math.max(200, S1 - S0);
    const nOf = (base) => Math.max(1, Math.round(base + diff * 2 + span / 1400));

    if (has('C')) {
      let side = 1; for (let s = S0; s < S1 - 60; s += lerp(190, 140, diff)) { if (!straightAt(path, s, 40)) continue; const p = at(path, s); const off = w / 2 - 16; lvl.cones.push({ x: p.x + p.nx * side * off, y: p.y + p.ny * side * off }); lvl.cones.push({ x: p.x + p.nx * side * (off - 16), y: p.y + p.ny * side * (off - 16) }); side = -side; }
      lvl.hint = 'اعمل زجزاج بين الأقماع — كل قمع بتوقعه خبطة';
    }
    if (has('c')) { for (let i = 0; i < nOf(0); i++) { const s = pick(S0, S1); const p = at(path, s); lvl.actors.push({ type: 'cat', s, x: p.x, y: p.y, nx: p.nx, ny: p.ny, half: w / 2 + 34, speed: 34 + diff * 20, phase: R() * 6 }); } lvl.hint = 'القطط بتعدّي — دوس كلاكس وهي تجري'; }
    if (has('b')) { for (let i = 0; i < nOf(0); i++) { const s = pick(S0, S1); const p = at(path, s); lvl.actors.push({ type: 'ball', s, x: p.x, y: p.y, nx: p.nx, ny: p.ny, half: w / 2 + 40, speed: 110, phase: R() * 6 }); } lvl.hint = 'العيال بيلعبوا كورة — استنى الكورة تعدّي'; }
    if (has('a')) { for (let i = 0; i < nOf(-0.5); i++) { const s = pick(S0, S1); const p = at(path, s); lvl.actors.push({ type: 'camel', s, x: p.x, y: p.y, nx: p.nx, ny: p.ny, half: w / 2 + 60, speed: 16, phase: R() * 6 }); } lvl.hint = 'الجمل بيعدّي على مهله… والكلاكس مش فارق معاه'; }
    if (has('u')) { const s = pick(S0, S1, true); const p = at(path, s); lvl.actors.push({ type: 'buffalo', s, x: p.x, y: p.y, a: p.h + Math.PI / 2 + 0.3, nx: p.nx, ny: p.ny, wait: 6 + diff * 4 }); lvl.hint = 'الجاموسة واقفة في النص… استناها تمشي'; }
    if (has('z')) { const s = pick(S0, S1, true); const p = at(path, s); lvl.actors.push({ type: 'zaffa', s, x: p.x, y: p.y, nx: p.nx, ny: p.ny, half: w / 2 + 90, speed: 22, phase: R() * 6 }); lvl.hint = 'الزفة معدية — استنى لحد ما تخلص'; }
    if (has('T')) { const s = pick(S0, S1, true); const p = at(path, s); lvl.actors.push({ type: 'tram', s, x: p.x, y: p.y, nx: p.nx, ny: p.ny, half: Math.max(700, w * 4), speed: 150, period: 11 - diff * 2, phase: R() * 6 }); lvl.decorHints.push({ type: 'rails', x: p.x, y: p.y, nx: p.nx, ny: p.ny }); lvl.hint = areaIdx === 6 ? 'المزلقان! اقف لما القطر يعدّي' : 'الترام بيعدّي — اقف عند الخط'; }
    if (has('w')) { const s0 = S0 - 60; lvl.actors.push({ type: 'slow', s: s0 + 120, s0: s0 + 120, s1: S1 - 120, speed: lerp(34, 26, diff), sprite: ['foul', 'tuktuk', 'car', 'microbus'][areaIdx % 4], lane: 0 }); lvl.hint = 'العربية اللي قدامك بطيئة — ماتلزقش فيها'; }
    if (has('t')) { for (let i = 0; i < nOf(-0.6); i++) { const s = pick(S0, S1); lvl.actors.push({ type: 'tuktuk', s, base: s, range: 240, speed: 70, lane: -1, phase: R() * 6 }); } lvl.hint = lvl.hint || 'توكتوك جاي عكس — خليك في حارتك'; }
    if (has('m')) { for (let i = 0; i < nOf(-0.6); i++) { const s = pick(S0, S1); lvl.actors.push({ type: 'microbus', s, lane: 1, state: 0 }); } lvl.hint = lvl.hint || 'الميكروباص بيقف فجأة — «حد نازل؟»'; }
    if (has('f')) { const s = pick(S0, S1); const p = at(path, s); const off = w / 2 - 30; lvl.actors.push({ type: 'push', sprite: 'foul', x: p.x + p.nx * off * (R() < 0.5 ? 1 : -1) * 0.1, y: p.y + p.ny * off * 0.1, a: p.h, w: 64 * 0.75, h: 44 * 0.75 }); lvl.hint = 'زُق عربية الفول بالراحة… لو وقعت برّه الطريق خسرت'; }
    if (has('q')) { for (let i = 0; i < nOf(-0.3); i++) { const s = pick(S0, S1); const p = at(path, s); const side = R() < 0.5 ? 1 : -1; const off = w / 2 - 26; lvl.actors.push({ type: 'stall', x: p.x + p.nx * side * off, y: p.y + p.ny * side * off, a: p.h, w: 56, h: 40, period: 7 - diff * 2, phase: R() * 6, on: false }); } lvl.hint = lvl.hint || 'الفرش بيتحط ويتشال — عدّي وهو متشال'; }
    if (has('y')) { for (let s = S0; s < S1; s += 260) { if (!straightAt(path, s, 200)) continue; const p = at(path, s); const side = R() < 0.5 ? 1 : -1; const off = w / 2 - 12; lvl.solids.push({ kind: 'umbrella', x: p.x + p.nx * side * off, y: p.y + p.ny * side * off, w: 24, h: 24, a: 0, r: 13 }); } lvl.hint = 'الشماسي في الطريق — عدّي من غير ما تلمسها'; }
    if (has('L')) { for (let i = 0; i < nOf(-0.4); i++) { const s = pick(S0, S1, true); const p = at(path, s); lvl.lights.push({ s, x: p.x, y: p.y, h: p.h, nx: p.nx, ny: p.ny, w, period: 9, phase: R() * 9 }); } lvl.hint = 'اقف في الأحمر — العسكري واقف'; }
    if (has('v')) { const s = pick(S0, S1 - 200); const p = at(path, s); const q = at(path, s + 260); lvl.zones.push({ type: 'speed', s0: s, s1: s + 260, x: p.x, y: p.y, x2: q.x, y2: q.y, limit: areaIdx === 0 ? 30 : 45, w }); lvl.hint = areaIdx === 0 ? 'مطب! هدّي قبله' : 'الرادار بيصوّر — هدّي السرعة في المنطقة الحمرا'; }
    if (has('n')) { const s = pick(S0, S1); lvl.zones.push({ type: 'nohonk', s0: s - 200, s1: s + 200, s, w }); lvl.hint = lvl.hint && has('d') ? lvl.hint : 'الحاج نايم — ممنوع الكلاكس جنب بيته'; }
    if (has('p')) { const s = pick(S0, S1 - 200); lvl.zones.push({ type: 'slip', s0: s, s1: s + 240, w }); lvl.hint = lvl.hint || 'الأرض بتزحلق — الدريكسيون مش هيسمع الكلام أوي'; }
    if (has('o')) { const s = pick(S0, S1 - 200); lvl.zones.push({ type: 'mud', s0: s, s1: s + 280, w }); lvl.hint = lvl.hint || 'طين! العربية هتتقل'; }
    if (has('k')) {
      const s = pick(Math.max(S0, total * 0.3), S1 - 40, true); const p = at(path, s);
      lvl.actors.push({ type: 'gate', s, x: p.x, y: p.y, h: p.h, nx: p.nx, ny: p.ny, w, open: false, t: 0 });
      lvl.hint = areaIdx === 10 ? 'اقف تحت الونش لحد ما يحمّل' : 'اقف عند الكشك ثانية عشان البوابة تفتح';
    }
    if (has('d')) {
      const n = 2; for (let i = 0; i < n; i++) { const s = lerp(S0, S1, (i + 1) / (n + 1)); const p = at(path, s); lvl.bays.unshift({ type: 'stop', s, x: p.x, y: p.y, w: 80, h: w - 10, a: p.h }); }
      lvl.bays.sort((a, b) => (a.type === 'stop' ? a.s : 1e9) - (b.type === 'stop' ? b.s : 1e9));
      lvl.hint = 'وقّف عند كل علامة توصيل وبعدين اركن';
    }
    if (has('W')) { lvl.wind = (R() < 0.5 ? 1 : -1) * lerp(9, 16, diff); lvl.hint = lvl.hint || 'الريح بتزق التريلا على جنب — عاكسها'; }
    if (has('U')) { lvl.fuel = Math.round(total * lerp(1.7, 1.35, diff) + 400); lvl.hint = 'البنزين على قد المشوار — ماتلفّش كتير'; }
    if (has('A')) { lvl.timeLimit = Math.round(total / 55 + 25); lvl.hint = 'الوقت محدود — بسرعة يا أسطى!'; }
    if (lvl.night && !lvl.hint) lvl.hint = 'بالليل — الكشافات بس اللي منورة';
    if (lvl.fog) lvl.hint = 'ضباب — مش شايف غير قدامك';
    if (lvl.rain) lvl.hint = 'مطر والأرض بتزحلق';
    if (lvl.cargo === 'glass') lvl.hint = 'حمولة إزاز — خبطتين بس وتتكسر';
    if (has('h')) lvl.hint = 'تانك مليان — التريلا تقيلة';
    if (garage && !lvl.hint) lvl.hint = 'اركن في المربع من غير ما تلمس العواميد';
    if (lvl.sayes) lvl.hint = 'امشي على كلام السايس — «كمّل… كمّل… ستوووب!»';
    if (areaIdx === 0 && stageIdx === 0) lvl.hint = 'دوس بنزين وسوق لحد المربع الأصفر واركن';

    // أعمدة نور بالليل
    if (lvl.night || lvl.dim) for (let s = 200; s < total; s += 340) { const p = at(path, s); const side = ((s / 340) | 0) % 2 ? 1 : -1; lvl.lamps.push({ x: p.x + p.nx * side * (w / 2 + 14), y: p.y + p.ny * side * (w / 2 + 14) }); }

    // البداية: الكابينة متجهزة والتريلا وراها على الطريق
    const sp = at(path, truckLen + 60);
    lvl.start = { s: truckLen + 60, x: sp.x, y: sp.y, a: sp.h };
    lvl.total = total;
    lvl.par = Math.round(total / 60 + (kind === 'forward' ? 10 : 30) + (has('d') ? 12 : 0) + (has('k') ? 4 : 0) + (has('u') ? lvl.actors.find((a) => a.type === 'buffalo').wait : 0));
    lvl.truckLen = truckLen;

    // الحدود
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const grow = (x, y, r) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
    for (const p of lvl.path) grow(p[0], p[1], w);
    for (const y of lvl.yards) grow(y.x, y.y, Math.max(y.w, y.h));
    lvl.bounds = { x0: x0 - 260, y0: y0 - 260, x1: x1 + 260, y1: y1 + 260 };
    return lvl;
  }

  const api = { AREAS, makeLevel, CAB, TRAILERS, count: AREAS.length * 15, distSeg, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TrellaLevels = api;
})(typeof window !== 'undefined' ? window : globalThis);

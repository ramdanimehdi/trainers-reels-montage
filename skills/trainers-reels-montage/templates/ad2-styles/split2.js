/* إعداد جاهز: ستايل «الشاشة المقسومة الحيّة» (2.30) — تطوير «الشاشة المقسومة» لريل تعليمي يشرح إطاراً أو أداة، والمتحدث حاضر طوال الوقت.
   الاستعمال:  python3 scripts/audio-reel/ad2_style.py split2 <work>   ← body.js = المحرك + هذا الإعداد + مشاهده
   البناء: خلفية داكنة بشبكة خفيفة (look:'night') أو فاتحة بشبكة (bg:'grid' لمشاهد الأدوات)، والمتحدث في نافذة عريضة أسفل الكادر تنزل حتى حافته،
           ورأسه يبرز فوق حافتها العليا (split.pop، يحتاج أقنعة الشخص mask/). كلمة واحدة بيضاء بين الرسم والنافذة.
           العنوان سطران: عريض ثم كلمة مائلة في صندوق بلون الهوية (head.box). يتخلله الوجه كاملاً كل بضع ثوانٍ (face).
   مشاهده الجديدة (أسفل الملف): arc منحنى متوهّج · branch إطار متفرّع من دائرة · gauge عدّاد بإبرة · versus ورقتان متقابلتان
           · wires أدوات تتصل بمركز ونبضات تجري · spot لقطة شاشة ودائرة تركيز تنتقل · notes ملاحظات بخط اليد وأسهم ملتوية.
           ومشاهد «الشاشة المقسومة» كلها (doc · glass · meter · phones · pills · comment) تعمل هنا كما هي.
   ⚠ النصوص هنا أمثلة وهمية. لا رقم ولا نتيجة لم يقلها المتحدث.
   الدليل: references/split2-style.md */
var STYLE = {
  hook: null,              // هوك الشاشة هو head المشهد الأول
  splitAll: true,
  look: 'night',           // داكن بشبكة خفيفة · bg:'grid' على مشهد يجعله فاتحاً (للقطات الأدوات)
  split: { top: 1410, h: 560, x: 36, r: 40, focus: 700, capY: 1262, pop: 130 },   // النافذة تنزل حتى حافة الكادر · pop: الرأس يبرز فوقها
  capStyle: 'plain',
  capWords: 1,
  capY: 1250,              // الكلمة فوق الوجه الكامل: على الصدر
  splitCapSize: 66,
  capSize: 78,
  capHot: 'color',
  tr: 'cut',
  face: { shade: 0.1, mask: 'mask' },   // mask/%05d.png أبيض = الشخص (personmask.swift أو bodytrack.py). بلا أقنعة: لا يبرز الرأس ويبقى كل شيء آخر
  capMark: 'pill',
  scenes: [
    /* 1. الهوك: منحنى القصة القديمة، والعنوان بكلمة في صندوق */
    { type: 'arc', curve: 'classic', color: 'red', head: { text: 'لماذا يتركون', em: 'ريلك', rest: 'في منتصفه؟', box: true, bar: false, at: 0 },
      tags: [{ text: 'البداية', i: 0, at: 'القديمة' }] },
    /* 2. المنحنى الحديث: قمم متتالية، والمساحة تمتلئ، وشريط الأجزاء تحته */
    { type: 'arc', from: 'أما', color: 'purple', fillAt: 'سؤالاً', head: { text: 'القصة', em: 'الحديثة', bar: false },
      bar: { at: 'كل', segs: [1, 0, 1, 1, 0, 1, 0, 1] } },
    /* 3. الإطار: دائرة وثلاثة فروع تنكشف مع الكلام */
    { type: 'branch', from: 'والإطار', hub: 'القصة الحديثة', ring: true, head: { text: 'الإطار', em: 'الكامل', bar: false },
      items: [{ text: 'كشف جديد', icon: 'spark', at: 'كشف' }, { text: 'مقارنة', icon: 'link', at: 'ومقارنة' }, { text: 'استعجال', icon: 'clock', at: 'واستعجال' }] },
    { type: 'face', from: 'جرّبتُه' },
    /* 4. ورقتان: القديم ثم الجديد */
    { type: 'versus', from: 'النصيحة', head: { text: '1. كشف جديد', bar: false },
      items: [{ label: 'النصيحة القديمة', title: 'نصيحة عامة' }, { label: 'الكشف الجديد', title: 'معلومة محددة', at: 'الجديد' }] },
    /* 5. عدّاد الاستعجال */
    { type: 'gauge', from: 'وكلما', head: { text: '3. الاستعجال', bar: false }, level: 0.88, at: 'ارتفع', label: 'الاستعجال' },
    /* 6. أدوات تتصل بمركز واحد */
    { type: 'wires', from: 'اربط', text: 'مكان واحد', icon: 'link', head: { text: 'كل شيء', em: 'متصل', bar: false },
      nodes: [{ icon: 'video', at: 'حساباتك' }, { icon: 'chat', at: 'حساباتك' }, { icon: 'mail', at: 'حساباتك' }], flowAt: 'واحد' },
    /* 7. لقطة شاشة ودائرة تركيز (فاتحة) */
    { type: 'spot', from: 'وراقب', bg: 'grid', head: { text: 'أين', em: 'يتوقف', rest: 'المشاهد', box: true, bar: false },
      spots: [{ x: 0.3, y: 0.42, r: 0.17, at: 'يتوقف' }, { x: 0.72, y: 0.7, r: 0.15, at: 'بالضبط' }] },
    /* 8. ملاحظات بخط اليد حول ورقة */
    { type: 'notes', from: 'والقاعدة', head: { text: 'القاعدة', bar: false },
      labels: [{ text: 'سؤال', side: 'r', y: 520, at: 'سؤال،' }, { text: 'جواب', side: 'l', y: 780, at: 'جواب،' }, { text: 'سؤال', side: 'r', y: 1010, at: 'سؤال.' }] },
    /* 9. النهاية: اكتب كلمة في التعليقات (فاتحة) */
    { type: 'comment', from: 'اكتب', bg: 'grid', head: { text: 'اكتب', em: '«قصة»', rest: 'في التعليقات', box: true, bar: false }, word: 'قصة', typeAt: ['قصة'] }
  ],
  cover: { frame: 1, title: ['لماذا يتركون', 'ريلك في منتصفه؟'] }
};

/* ══════ مشاهد «الشاشة المقسومة الحيّة» (2.30) — تُضاف بعد المحرك (SCENE) وتعمل في أي ريل ad2 بهذا الإعداد ══════
   منطقة الرسم: y من 360 إلى 1150 (العنوان فوقها، والكلمة عند split.capY). كل *At و at تقبل كلمة من الكلام أو ثانية. */
var S2C = { red: '#FF3B4E', purple: '#C24BFF', green: '#6CFF7A', yellow: '#FFD23F', blue: '#3D8BFF', white: '#FFFFFF' };
function s2c(c) { return c === 'acc' || !c ? ACC : (S2C[c] || c); }
function s2ink(S) { return S.dark ? '#fff' : NAV; }
function s2glow(c, b) { X.shadowColor = c; X.shadowBlur = b; X.shadowOffsetY = 0; }
/* منحنى ناعم يمر بالنقاط (Catmull-Rom) */
function s2path(Q) { X.beginPath(); X.moveTo(Q[0][0], Q[0][1]); for (var i = 0; i < Q.length - 1; i++) { var p0 = Q[Math.max(0, i - 1)], p1 = Q[i], p2 = Q[i + 1], p3 = Q[Math.min(Q.length - 1, i + 2)];
  X.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); } }
/* سهم بخط اليد: يتموّج قليلاً ثم ينتهي برأس */
function s2curl(x1, y1, x2, y2, k, col, lw) { if (k <= 0) return; k = cl(k, 0, 1); var n = 40, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [];
  for (var i = 0; i <= n * k; i++) { var u = i / n, w = Math.sin(u * Math.PI * 2.2) * 26 * (1 - u) * (u < 0.15 ? u / 0.15 : 1); pts.push([x1 + dx * u + nx * w, y1 + dy * u + ny * w]); }
  if (pts.length < 2) return; X.save(); X.strokeStyle = col; X.lineWidth = lw || 5; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); pts.forEach(function (p) { X.lineTo(p[0], p[1]); }); X.stroke();
  if (k > 0.97) { var a = pts[pts.length - 1], b = pts[pts.length - 3] || pts[0], an = Math.atan2(a[1] - b[1], a[0] - b[0]); X.beginPath(); X.moveTo(a[0] - 22 * Math.cos(an - 0.5), a[1] - 22 * Math.sin(an - 0.5)); X.lineTo(a[0], a[1]); X.lineTo(a[0] - 22 * Math.cos(an + 0.5), a[1] - 22 * Math.sin(an + 0.5)); X.stroke(); }
  X.restore(); }
/* نص مائل (كتابة اليد) */
function s2ital(s, x, y, px, col, wt) { X.save(); X.translate(x, y); X.transform(1, 0, -0.2, 1, 0, 0); T(s, 0, 0, F(px, wt || 800), col); X.restore(); }
/* ورقة داكنة بخطوط */
function s2doc(x, y, w, h, dk, lines, title, hi) { X.save(); X.fillStyle = dk ? 'rgba(255,255,255,.07)' : '#fff'; if (!dk) sh(30, 12, .14); rr(x, y, w, h, 18); X.fill(); nsh();
  X.strokeStyle = hi ? hi : (dk ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.08)'); X.lineWidth = hi ? 4 : 2; if (hi) s2glow(hi, 24); rr(x, y, w, h, 18); X.stroke(); X.restore();
  var ink = dk ? '#fff' : NAV, ty = y + 56; if (title) { T(title, x + w / 2, ty, fitF(title, 40, w - 50, 800), ink); ty += 50; }
  for (var i = 0; i < (lines || 8); i++) { var lw = (w - 70) * (i % 3 === 2 ? 0.6 : (i % 2 ? 0.85 : 0.95)); X.fillStyle = dk ? 'rgba(255,255,255,.22)' : 'rgba(26,42,74,.14)'; rr(x + w - 35 - lw, ty + i * 34, lw, 10, 5); X.fill(); } }

/* 1. arc — منحنى متوهّج على محورين (قصة، احتفاظ، نمو). الوقت من اليسار لليمين كأي رسم بياني.
      الحقول: curve:'classic'|'modern' أو points:[[x,y]…] (0..1، y للأعلى) · color · drawAt · fillAt · dots · tags:[{text,i,at}] · bar:{at,segs:[1,0,…]} · xLabel · yLabel */
SCENE('arc', { label: 'منحنى متوهّج',
  draw: function (t, S) {
    var dk = S.dark, ink = s2ink(S), c = s2c(S.color || 'acc'), a = S.a + 0.05, da = D(S.drawAt, a + 0.25), k = eo(pr(t, da, da + D(S.dur, 1.3))),
      x0 = 170, x1 = 940, y0 = S.y0 || 1040, y1 = S.y1 || 430,
      P = S.points || (S.curve === 'classic' ? [[0, .04], [.25, .45], [.5, .86], [.75, .45], [1, .04]] : [[0, .55], [.1, .58], [.2, .95], [.33, .22], [.46, .7], [.58, .16], [.71, .66], [.83, .3], [.95, .58]]),
      Q = P.map(function (p) { return [x0 + 36 + p[0] * (x1 - x0 - 72), y0 - 24 - p[1] * (y0 - y1 - 48)]; }), cx = x0 + (x1 - x0) * k;
    enter(t, a, function () { X.save(); X.strokeStyle = rgba(ink, .85); X.lineWidth = 4; X.lineCap = 'round'; X.beginPath(); X.moveTo(x0, y1 - 10); X.lineTo(x0, y0); X.lineTo(x1, y0); X.stroke(); X.restore();
      if (S.xLabel) T(S.xLabel, (x0 + x1) / 2, y0 + 42, F(30, 600), rgba(ink, .7));
      if (S.yLabel) { X.save(); X.translate(x0 - 34, (y0 + y1) / 2); X.rotate(-Math.PI / 2); T(S.yLabel, 0, 0, F(28, 600), rgba(ink, .7)); X.restore(); } }, 20);
    if (k <= 0) return;
    X.save(); X.beginPath(); X.rect(0, 0, cx, H); X.clip();
    var fk = S.fillAt !== undefined && S.fillAt !== null ? eo(pr(t, S.fillAt, S.fillAt + 0.6)) : 0;
    if (fk > 0) { s2path(Q); X.lineTo(Q[Q.length - 1][0], y0); X.lineTo(Q[0][0], y0); X.closePath(); var g = X.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, rgba(c, .75 * fk)); g.addColorStop(1, rgba(c, .1 * fk)); X.fillStyle = g; X.fill(); }
    X.save(); s2glow(c, dk ? 34 : 12); X.strokeStyle = c; X.lineWidth = 8; X.lineCap = 'round'; s2path(Q); X.stroke(); X.restore();
    if (dk) { X.strokeStyle = rgba('#ffffff', .75); X.lineWidth = 2.5; s2path(Q); X.stroke(); }
    X.restore();
    if (S.dots !== false) Q.forEach(function (q, i) { if (q[0] > cx || (S.curve === 'classic' && i % 2)) return; X.save(); s2glow('#fff', dk ? 16 : 0); X.fillStyle = dk ? '#fff' : NAV; X.beginPath(); X.arc(q[0], q[1], 11, 0, 6.2832); X.fill(); X.restore(); });
    (S.tags || []).forEach(function (g2) { var q = Q[cl(g2.i || 0, 0, Q.length - 1)]; popA(t, D(g2.at, da + 0.4), q[0] + 20, q[1] - 46, function () { var f = F(30, 800), w = TW(g2.text, f) + 36; X.fillStyle = dk ? '#fff' : NAV; rr(0, -24, w, 48, 8); X.fill(); T(g2.text, w / 2, 1, f, dk ? '#000' : '#fff'); }, .32); });
    if (S.bar && S.bar.at !== null && S.bar.at !== undefined && t >= S.bar.at) { var sg = S.bar.segs || [1, 0, 1, 0], n = sg.length, sw = (x1 - x0 - 20) / n, bk = eo(pr(t, S.bar.at, S.bar.at + 0.8));
      for (var i = 0; i < n; i++) { if (i / n > bk) break; X.save(); X.fillStyle = sg[i] ? S2C.yellow : rgba(ink, .3); if (sg[i] && dk) s2glow(S2C.yellow, 14); rr(x0 + 10 + i * sw + 3, y0 + 30, sw - 6, 16, 4); X.fill(); X.restore(); } }
  },
  sfx: function (S, P) { P(D(S.drawAt, S.a + 0.3), 'whoosh', 1); P(S.fillAt, 'pop', 1); (S.tags || []).forEach(function (g) { P(g.at, 'tick', 1); }); if (S.bar) P(S.bar.at, 'tick', 1); } });

/* 2. branch — إطار متفرّع: دائرة الفكرة على اليمين، وفروع إلى بطاقات تنكشف بنداً بنداً (القادم مموّه).
      الحقول: hub (نص الدائرة) · items:[{text, icon, at}] · ring:true (حلقة علامات تدور) · color */
SCENE('branch', { label: 'إطار متفرّع',
  draw: function (t, S) {
    var dk = S.dark, ink = s2ink(S), c = s2c(S.color || 'acc'), I = S.items || [], n = I.length || 1, a = S.a + 0.05, hx = 790, hy = S.y || 770, R = 118, gap = Math.min(170, 640 / n);
    popA(t, a, hx, hy, function () { if (S.ring) { X.save(); X.rotate(t * 0.25); for (var i = 0; i < 72; i++) { X.rotate(Math.PI / 36); X.fillStyle = rgba(c, i % 6 ? .35 : .8); X.fillRect(R + 26, -1.5, i % 6 ? 12 : 20, 3); } X.restore(); }
      X.save(); s2glow(c, dk ? 40 : 18); var g = X.createRadialGradient(-30, -30, 10, 0, 0, R); g.addColorStop(0, mix(c, '#ffffff', .25)); g.addColorStop(1, c); X.fillStyle = g; X.beginPath(); X.arc(0, 0, R, 0, 6.2832); X.fill(); X.restore();
      var ws = String(S.hub || '').split(' '), l1 = ws.slice(0, Math.ceil(ws.length / 2)).join(' '), l2 = ws.slice(Math.ceil(ws.length / 2)).join(' ');
      if (l2) { T(l1, 0, -22, fitF(l1, 40, 2 * R - 30, 900), '#fff'); T(l2, 0, 24, fitF(l2, 40, 2 * R - 30, 900), '#fff'); } else T(l1, 0, 2, fitF(l1, 42, 2 * R - 30, 900), '#fff'); }, .45);
    I.forEach(function (it, i) {
      var y = hy + (i - (n - 1) / 2) * gap, at = D(it.at, a + 0.6 + i * 0.6), on = t >= at, cx0 = 90, cw = 450, ch = 104, k = eo(pr(t, at, at + 0.4));
      if (t < a + 0.3) return;
      X.save(); X.strokeStyle = on ? c : rgba(ink, .25); X.lineWidth = on ? 4 : 2; if (on && dk) s2glow(c, 14); X.beginPath(); X.moveTo(hx - R, hy); X.bezierCurveTo(hx - R - 90, hy, cx0 + cw + 90, y, cx0 + cw, y); X.stroke(); X.restore();
      X.save(); if (!on) { X.globalAlpha *= .4; X.filter = 'blur(5px)'; }
      X.fillStyle = dk ? 'rgba(255,255,255,.08)' : '#fff'; if (!dk) sh(24, 10, .12); rr(cx0, y - ch / 2, cw, ch, 22); X.fill(); nsh();
      X.strokeStyle = on ? rgba(c, .5 + .5 * (1 - k)) : rgba(ink, .15); X.lineWidth = 2; rr(cx0, y - ch / 2, cw, ch, 22); X.stroke();
      ic(it.icon || 'spark', cx0 + cw - 52, y, 40, on ? c : rgba(ink, .5), 2.2);
      if (on) T(it.text, cx0 + cw / 2 - 30, y + 2, fitF(it.text, 42, cw - 130, 800), ink); else { X.fillStyle = rgba(ink, .4); rr(cx0 + 60, y - 9, cw - 190, 18, 9); X.fill(); }
      X.restore();
    });
  },
  sfx: function (S, P) { P(S.a + 0.05, 'pop', 1); (S.items || []).forEach(function (it) { P(it.at, 'tick', 1); }); } });

/* 3. gauge — عدّاد بإبرة يتجه إلى المنطقة الحمراء (استعجال، ضغط، خطر، طاقة).
      الحقول: level (0..1) · from (0.1) · at · label · card:{title} (ورقة صغيرة فوق العدّاد) */
SCENE('gauge', { label: 'عدّاد بإبرة',
  draw: function (t, S) {
    var dk = S.dark, ink = s2ink(S), a = S.a + 0.05, at = D(S.at, a + 0.6), cx = 540, cy = S.card ? 980 : 900, R = 270, k = back(pr(t, at, at + 0.7)), lv = lerp(D(S.from, 0.1), D(S.level, 0.85), cl(k, 0, 1.08));
    if (S.card) enter(t, a, function () { s2doc(330, 400, 420, 300, dk, 4, S.card.title); }, 24);
    enter(t, a + 0.1, function () { for (var i = 0; i <= 44; i++) { var u = i / 44, an = Math.PI + u * Math.PI, col = u < .5 ? rgba(ink, .35) : (u < .75 ? S2C.yellow : S2C.red);
        X.save(); if (u >= .75 && dk) s2glow(S2C.red, 12); X.strokeStyle = col; X.lineWidth = i % 4 ? 6 : 9; X.lineCap = 'round'; X.beginPath(); X.moveTo(cx + Math.cos(an) * (R - (i % 4 ? 26 : 40)), cy + Math.sin(an) * (R - (i % 4 ? 26 : 40))); X.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R); X.stroke(); X.restore(); }
      if (S.label) T(S.label, cx, cy + 80, fitF(S.label, 48, 700, 800), ink); }, 24);
    if (t < a + 0.2) return;
    var jit = t > at + 0.7 && lv > 0.8 ? Math.sin(t * 40) * 0.006 : 0, an = Math.PI + cl(lv + jit, 0, 1) * Math.PI;
    X.save(); X.strokeStyle = dk ? '#fff' : NAV; X.lineWidth = 9; X.lineCap = 'round'; if (dk) s2glow('#fff', 10); X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + Math.cos(an) * (R - 60), cy + Math.sin(an) * (R - 60)); X.stroke();
    X.fillStyle = dk ? '#fff' : NAV; X.beginPath(); X.arc(cx, cy, 20, 0, 6.2832); X.fill(); X.restore();
  },
  sfx: function (S, P) { P(S.at, 'whoosh', 1); } });

/* 4. versus — ورقتان متقابلتان: القديم على اليمين ثم الجديد على اليسار يضيء، والقديم يخفت.
      الحقول: items:[{label, title, lines, at}, {…}] · color */
SCENE('versus', { label: 'ورقتان متقابلتان',
  draw: function (t, S) {
    var dk = S.dark, ink = s2ink(S), c = s2c(S.color || 'acc'), I = S.items || [], a = S.a + 0.05, at2 = I[1] ? D(I[1].at, a + 1.2) : 1e9, on2 = t >= at2;
    I.slice(0, 2).forEach(function (it, i) { var at = i ? at2 : D(it.at, a), x = i ? 100 : 560, y = 470; enter(t, at, function () {
        X.save(); if (!i && on2) X.globalAlpha *= 0.45; s2ital(it.label || '', x + 210, y - 40, 38, i ? c : rgba(ink, .75), 700); s2doc(x, y, 420, 560, dk, D(it.lines, 10), it.title, i && on2 ? c : null); X.restore(); }, 30); });
  },
  sfx: function (S, P) { var I = S.items || []; P(S.a + 0.1, 'pop', 1); if (I[1]) P(I[1].at, 'pop', 1); } });

/* 5. wires — أدوات تتصل بمركز واحد، ونبضات تجري في الأسلاك (نظام، ربط، أتمتة).
      الحقول: text (تحت المربع) · icon · nodes:[{icon, text, at}] · flowAt (تبدأ النبضات) · sink:{icon, text, at} (مخرج تحت المركز) · color */
SCENE('wires', { label: 'أسلاك ونبضات',
  draw: function (t, S) {
    var dk = S.dark, ink = s2ink(S), c = s2c(S.color || 'acc'), a = S.a + 0.05, N = S.nodes || [], n = N.length || 1, tx = 540, ty = 860, ts = 190, fa = S.flowAt;
    function wire(x1, y1, x2, y2, at, ph) { if (t < at) return; var k = eo(pr(t, at, at + 0.45)), m = 32;
      X.save(); X.strokeStyle = rgba(c, .9); X.lineWidth = 4; if (dk) s2glow(c, 14); X.beginPath(); for (var i = 0; i <= m * k; i++) { var u = i / m, bx = Math.pow(1 - u, 3) * x1 + 3 * Math.pow(1 - u, 2) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u * x2, by = Math.pow(1 - u, 3) * y1 + 3 * Math.pow(1 - u, 2) * u * (y1 + y2) / 2 + 3 * (1 - u) * u * u * (y1 + y2) / 2 + u * u * u * y2; i ? X.lineTo(bx, by) : X.moveTo(bx, by); } X.stroke(); X.restore();
      if (fa !== undefined && fa !== null && t >= fa) for (var j = 0; j < 2; j++) { var u = ((t - fa) * 0.8 + ph + j * 0.5) % 1, bx = Math.pow(1 - u, 3) * x1 + 3 * Math.pow(1 - u, 2) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u * x2, by = Math.pow(1 - u, 3) * y1 + 3 * Math.pow(1 - u, 2) * u * (y1 + y2) / 2 + 3 * (1 - u) * u * u * (y1 + y2) / 2 + u * u * u * y2;
        X.save(); s2glow('#fff', 18); X.fillStyle = '#fff'; X.beginPath(); X.arc(bx, by, 7, 0, 6.2832); X.fill(); X.restore(); } }
    N.forEach(function (nd, i) { var x = n === 1 ? 540 : 300 + i * 480 / (n - 1), y = 500, at = D(nd.at, a + 0.4 + i * 0.25); wire(x, y + 56, tx, ty - ts / 2, at + 0.1, i * 0.33);
      popA(t, at, x, y, function () { X.fillStyle = dk ? 'rgba(255,255,255,.1)' : '#fff'; if (!dk) sh(20, 8, .12); X.beginPath(); X.arc(0, 0, 56, 0, 6.2832); X.fill(); nsh(); X.strokeStyle = rgba(c, .6); X.lineWidth = 3; X.stroke(); ic(nd.icon || 'spark', 0, 0, 52, dk ? '#fff' : NAV, 2.2); if (nd.text) T(nd.text, 0, -86, F(30, 700), ink); }, .35); });
    if (S.sink) { var sa = D(S.sink.at, (fa || a + 1)); wire(tx, ty + ts / 2, tx, 1090, sa, 0.2); popA(t, sa + 0.3, tx, 1100, function () { kitChip(0, 0, S.sink.text || '', true, c, 34); }, .35); }
    popA(t, a, tx, ty, function () { X.save(); s2glow(c, dk ? 44 : 20); X.fillStyle = c; rr(-ts / 2, -ts / 2, ts, ts, 34); X.fill(); X.restore(); ic(S.icon || 'link', 0, -6, 96, '#fff', 2.4); }, .45);
    if (S.text) enter(t, a + 0.3, function () { s2ital(S.text, tx, ty + ts / 2 + 50, 42, ink, 700); }, 16);
  },
  sfx: function (S, P) { P(S.a + 0.05, 'pop', 1); (S.nodes || []).forEach(function (nd) { P(nd.at, 'tick', 1); }); P(S.flowAt, 'whoosh', 1); } });

/* 6. spot — لقطة شاشة في إطار بلون الهوية، ودائرة تركيز شفافة تنتقل بين أماكن فيها.
      الحقول: src (img/…: لقطة حقيقية، بلا بيانات خاصة) · spots:[{x, y, r, at}] (نسبة من البطاقة 0..1) · color · h */
SCENE('spot', { label: 'دائرة تركيز',
  draw: function (t, S) {
    var dk = S.dark, c = s2c(S.color || 'red'), a = S.a + 0.05, x = 90, y = 420, w = 900, h = S.h || 640, im = img(S.src), Z = S.spots || [];
    enter(t, a, function () { X.save(); sh(40, 16, .2); X.fillStyle = '#fff'; rr(x, y, w, h, 24); X.fill(); nsh(); X.restore();
      X.save(); rr(x + 10, y + 10, w - 20, h - 20, 16); X.clip();
      if (im) { var s = Math.max((w - 20) / im.naturalWidth, (h - 20) / im.naturalHeight); X.drawImage(im, x + w / 2 - im.naturalWidth * s / 2, y + h / 2 - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); }
      else { X.fillStyle = '#F3F4F7'; X.fillRect(x, y, w, h); X.fillStyle = '#E2E5EC'; X.fillRect(x + 10, y + 10, 170, h - 20);
        for (var i = 0; i < 4; i++) { kitCard(x + 210 + i * 172, y + 40, 150, 90, 12); X.fillStyle = NAV; rr(x + 230 + i * 172, y + 70, 70, 14, 7); X.fill(); }
        for (var j = 0; j < 9; j++) { var bh = 40 + ((j * 53) % 170); X.fillStyle = j === 5 ? ACC : '#9BB3E8'; X.fillRect(x + 240 + j * 44, y + 420 - bh, 26, bh); }
        for (var r2 = 0; r2 < 4; r2++) { X.fillStyle = '#DADFE8'; rr(x + 660, y + 180 + r2 * 60, 200, 14, 7); X.fill(); }
        for (var r3 = 0; r3 < 3; r3++) { X.fillStyle = '#DADFE8'; rr(x + 230, y + 470 + r3 * 44, 560, 14, 7); X.fill(); } }
      X.restore(); X.save(); X.strokeStyle = c; X.lineWidth = 5; rr(x, y, w, h, 24); X.stroke(); X.restore(); }, 30);
    var cur = -1; Z.forEach(function (z, i) { if (t >= D(z.at, a + 0.6 + i)) cur = i; }); if (cur < 0) return;
    var z1 = Z[cur], z0 = Z[Math.max(0, cur - 1)], at = D(z1.at, a + 0.6 + cur), k = cur ? eo(pr(t, at, at + 0.45)) : 1, ka = cur ? 1 : back(pr(t, at, at + 0.4)),
      zx = x + w * lerp(z0.x, z1.x, k), zy = y + h * lerp(z0.y, z1.y, k), zr = w * lerp(D(z0.r, .16), D(z1.r, .16), k) * ka;
    X.save(); X.fillStyle = rgba(c, .28); X.beginPath(); X.arc(zx, zy, Math.max(0, zr), 0, 6.2832); X.fill(); X.strokeStyle = rgba(c, .7); X.lineWidth = 4; X.stroke(); X.restore();
  },
  sfx: function (S, P) { (S.spots || []).forEach(function (z, i) { P(z.at, i ? 'whoosh' : 'pop', 1); }); } });

/* 7. notes — ورقة (أو لقطتك src) في الوسط، وملاحظات بخط اليد تظهر حولها بأسهم ملتوية.
      الحقول: src · labels:[{text, side:'r'|'l', y, at}] · color (لون الأسهم؛ الافتراضي لون النص) */
SCENE('notes', { label: 'ملاحظات بخط اليد',
  draw: function (t, S) {
    var dk = S.dark, ink = s2ink(S), a = S.a + 0.05, im = img(S.src), L = S.labels || [], cx = 540, cy = 770, w = 340, h = 470, ac = S.color ? s2c(S.color) : ink;
    enter(t, a, function () { if (im) { X.save(); sh(30, 12, .25); var s = Math.min(w / im.naturalWidth, h / im.naturalHeight); X.drawImage(im, cx - im.naturalWidth * s / 2, cy - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); X.restore(); }
      else { [[-30, -30, -0.06], [20, 10, 0.04], [0, 40, 0]].forEach(function (o) { X.save(); X.translate(cx + o[0], cy + o[1]); X.rotate(o[2]); s2doc(-w / 2 + 40, -h / 2 + 40, w - 80, h - 80, dk, 9); X.restore(); }); } }, 30);
    L.forEach(function (l, i) { var at = D(l.at, a + 0.5 + i * 0.6), r = l.side !== 'l', y = l.y || (480 + i * 260), lx = r ? 880 : 200; if (t < at) return;
      enter(t, at, function () { s2ital(l.text, lx, y, 64, ink, 900); }, 14, .28);
      s2curl(lx + (r ? -40 : 40), y + 52, r ? cx + w / 2 - 70 : cx - w / 2 + 70, cl(y + 70, cy - h / 2 + 60, cy + h / 2 - 40), eo(pr(t, at + 0.15, at + 0.6)), ac, 6); });
  },
  sfx: function (S, P) { (S.labels || []).forEach(function (l) { P(l.at, 'scribble', 1); }); } });

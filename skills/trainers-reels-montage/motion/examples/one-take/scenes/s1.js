/* s1 — ونشوت: «منصة دورات المدرب» بلقطة واحدة، والكاميرا لا تقطع أبداً.
   عالم A (صفحة «دوراتي») ← نقرة على زر «دورة جديدة» ← زوم إلى الزر حتى يبتلع الشاشة
   ← عالم B (نكتب اسم الدورة) ← «أنشئ» يفتح دائرة بلون الهوية ← عالم C (وحدتان تُنشران + الدفع مفعّل)
   ← زوم للخارج: كل ما رأيناه كان شاشة جوال بجانب حاسوب ← الجوال يعود إلى صفحة A ← زوم إلى الجوال = أول فريم (لوب).
   كل شيء من t وحده. الألوان من الهوية: bg/ink للصفحة، paper/pen للبطاقات، acc للون المميز. */
const W = 1080, H = 1920;
const PILL = { x: 540, y: 1240, w: 600, h: 140 };
const PH = { x: 110, y: 1010, w: 330, h: 587 };             // شاشة الجوال (9:16) — يساراً حتى يبقى النص بعيداً عن أزرار الريل يميناً
const PHC = { x: PH.x + PH.w / 2, y: PH.y + PH.h / 2 };
const LAP = { x: 120, y: 430, w: 840, h: 525 };              // شاشة الحاسوب
const SPH = W / PH.w;                                         // زوم الجوال حتى يملأ الإطار
const BLUR = [[0.95, 2.0], [4.35, 5.15], [9.2, 11.1], [13.0, 14.6]];
const NAME = 'نظام البيع للمدربين';

MOTION.scene({
  id: 's1', start: 0, end: 16,
  setup() { this.o = document.createElement('canvas'); },
  draw(t, lt, ctx) {
    const { X, E, P, prog, at } = ctx;
    const C = (v, a, b) => Math.min(b, Math.max(a, v));
    const SPR = (p) => E.springK(C(p, 0, 1));
    const lerp = (a, b, k) => a + (b - a) * k;
    const T = (Y, s, x, y, o) => ctx.text(Y, s, x, y, o);

    // ── المؤشر (يُرسم داخل العالم، فيكبر ويطير مع الكاميرا)
    const cursor = (Y, x, y, press) => {
      Y.save(); Y.translate(x, y); Y.scale(press ? 0.86 : 1, press ? 0.86 : 1);
      Y.fillStyle = '#FFFFFF'; Y.strokeStyle = '#111111'; Y.lineWidth = 3; Y.lineJoin = 'round';
      Y.beginPath(); Y.moveTo(0, 0); Y.lineTo(0, 40); Y.lineTo(10, 31); Y.lineTo(18, 48); Y.lineTo(25, 45); Y.lineTo(17, 28); Y.lineTo(30, 28); Y.closePath(); Y.fill(); Y.stroke(); Y.restore();
    };
    const ring = (Y, x, y, t, ct, col) => { const q = prog(t, ct, ct + 0.4); if (q > 0 && q < 1) { Y.save(); Y.strokeStyle = col; Y.globalAlpha = 0.8 * (1 - q); Y.lineWidth = 6; Y.beginPath(); Y.arc(x, y, 16 + 70 * E.cubicOut(q), 0, 6.2832); Y.stroke(); Y.restore(); } };
    const path = (t, pts) => { // [[t,x,y],...] → [x,y]
      if (t <= pts[0][0]) return [pts[0][1], pts[0][2]];
      for (let n = 0; n < pts.length - 1; n++) { const a = pts[n], b = pts[n + 1]; if (t <= b[0]) { const q = E.cubicInOut(prog(t, a[0], b[0])); return [lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; } }
      const z = pts[pts.length - 1]; return [z[1], z[2]];
    };
    // مفتاح عربي: «مفعّل» = المقبض إلى اليسار (اتجاه القراءة من اليمين)
    const toggle = (Y, cx, cy, w, h, on, offCol) => {
      Y.fillStyle = on > 0.5 ? P.acc : offCol; Y.beginPath(); Y.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); Y.fill();
      Y.fillStyle = '#FFFFFF'; Y.beginPath(); Y.arc(cx + (w / 2 - h / 2) - (w - h) * on, cy, h / 2 - 8, 0, 6.2832); Y.fill();
    };

    // ── عالم A: صفحة «دوراتي» (ta = وقت محلي؛ 0 = حالة البداية واللوب)
    const worldA = (Y, ta) => {
      Y.fillStyle = P.bg; Y.fillRect(0, 0, W, H);
      T(Y, 'أطلق دورتك من مكان واحد', 540, 350, { family: 'display', weight: 900, size: 92, color: P.ink, align: 'center', maxWidth: 960 });
      T(Y, 'المحتوى والطلاب والدفع في منصة واحدة', 540, 440, { family: 'body', weight: 700, size: 40, color: P.mut, align: 'center', maxWidth: 940 });
      Y.save(); Y.shadowColor = 'rgba(0,0,0,0.28)'; Y.shadowBlur = 50; Y.shadowOffsetY = 18;
      Y.fillStyle = P.paper; Y.beginPath(); Y.roundRect(110, 540, 860, 860, 48); Y.fill(); Y.restore();
      [0, 1, 2].forEach((n) => { Y.fillStyle = n === 0 ? P.acc : 'rgba(20,33,58,0.16)'; Y.beginPath(); Y.arc(910 - n * 36, 600, 11, 0, 6.2832); Y.fill(); });
      T(Y, 'لوحة التحكم  ›  الدورات', 910, 690, { family: 'body', weight: 700, size: 32, color: 'rgba(20,33,58,0.55)', align: 'right' });
      T(Y, 'دوراتي', 910, 790, { family: 'display', weight: 900, size: 84, color: P.pen, align: 'right' });
      [[880, 0.78], [970, 0.55], [1060, 0.66]].forEach(([y, f]) => {
        Y.fillStyle = 'rgba(20,33,58,0.10)'; Y.beginPath(); Y.roundRect(838, y - 26, 72, 52, 14); Y.fill();
        Y.beginPath(); Y.roundRect(814 - 560 * f, y - 14, 560 * f, 28, 14); Y.fill();
      });
      // الزر الداكن: يُضغط ثم يختفي نصه (حتى يدخل الزوم بلون صافٍ)
      const press = ta > 1.0 && ta < 1.14 ? 0.96 : 1;
      Y.save(); Y.translate(PILL.x, PILL.y); Y.scale(press, press);
      Y.fillStyle = P.pen; Y.beginPath(); Y.roundRect(-PILL.w / 2, -PILL.h / 2, PILL.w, PILL.h, PILL.h / 2); Y.fill();
      const la = 1 - at(ta, 1.06, 1.24, 'cubicIn');
      if (la > 0.01) { Y.globalAlpha = la; T(Y, '+  دورة جديدة', 0, 18, { family: 'body', weight: 900, size: 50, color: '#FFFFFF', align: 'center' }); }
      Y.restore();
      const [cx, cy] = path(ta, [[0.3, 760, 1560], [0.95, 470, 1262]]);
      ring(Y, 470, 1262, ta, 1.0, P.acc);
      cursor(Y, cx, cy, ta >= 1.0 && ta < 1.14);
    };

    // ── عالم B: داكن، نكتب اسم الدورة، ثم «أنشئ»
    const worldB = (Y, t) => {
      Y.fillStyle = P.pen; Y.fillRect(0, 0, W, H);
      const lab = at(t, 2.0, 2.4, 'expoOut');
      Y.save(); Y.globalAlpha = lab; T(Y, 'اسم الدورة', 540, 760 + 40 * (1 - lab), { family: 'display', weight: 900, size: 84, color: P.hi, align: 'center' }); Y.restore();
      const fw = 940 * at(t, 2.1, 2.55, 'expoOut');
      if (fw > 2) { Y.strokeStyle = 'rgba(255,255,255,0.32)'; Y.lineWidth = 4; Y.beginPath(); Y.roundRect(540 - fw / 2, 860, fw, 180, 36); Y.stroke(); }
      const typed = ctx.text.typeSub(NAME, prog(t, 2.6, 4.0));
      if (typed) T(Y, typed, 968, 972, { family: 'body', weight: 700, size: 60, color: '#FFFFFF', align: 'right' });
      Y.font = ctx.font('body', 700, 60); Y.direction = 'rtl';
      const tw = typed ? Y.measureText(typed).width : 0;
      if (t > 2.55 && t < 4.45 && Math.floor(t * 4) % 2 === 0) { Y.fillStyle = P.acc; Y.fillRect(968 - tw - 16, 920, 6, 70); }
      // زر «أنشئ»
      const k = SPR(prog(t, 4.0, 4.45)), pr = t >= 4.45 && t < 4.6;
      if (k > 0.01) {
        Y.save(); Y.translate(540, 1250); Y.scale(k * (pr ? 0.9 : 1), k * (pr ? 0.9 : 1));
        Y.fillStyle = t >= 4.45 ? P.acc : 'rgba(255,255,255,0.08)'; Y.strokeStyle = 'rgba(255,255,255,0.5)'; Y.lineWidth = 4;
        Y.beginPath(); Y.roundRect(-190, -80, 380, 160, 34); Y.fill(); if (t < 4.45) Y.stroke();
        T(Y, 'أنشئ', 0, 22, { family: 'display', weight: 900, size: 64, color: '#FFFFFF', align: 'center' });
        Y.restore();
      }
      const [cx, cy] = path(t, [[3.9, 700, 1500], [4.4, 560, 1268]]);
      ring(Y, 560, 1268, t, 4.45, '#FFFFFF');
      if (t > 3.9) cursor(Y, cx, cy, t >= 4.45 && t < 4.6);
    };

    // ── عالم C: لون الهوية، وحدتان تُنشران، ثم مفتاح الدفع الكبير
    const worldC = (Y, t) => {
      Y.fillStyle = P.acc; Y.fillRect(0, 0, W, H);
      const out = (d) => E.expoIn(C(prog(t, 7.25 + d, 7.75 + d), 0, 1)) * -1500;
      const hd = at(t, 5.05, 5.5, 'expoOut');
      Y.save(); Y.globalAlpha = hd; T(Y, 'دورتك جاهزة', 540, 520 + 60 * (1 - hd) + out(0), { family: 'display', weight: 900, size: 118, color: '#FFFFFF', align: 'center' }); Y.restore();
      [['الوحدة الأولى: صياغة العرض', 'فيديو + ملف عمل', 820, 5.2, 6.15], ['الوحدة الثانية: صفحة البيع', 'فيديو + قالب جاهز', 1110, 5.42, 6.75]].forEach(([n, a, y, t0, ck], i) => {
        const dy = (1 - SPR(prog(t, t0, t0 + 0.6))) * 1300 + out(0.07 * (i + 1));
        Y.save(); Y.translate(0, y + dy);
        Y.save(); Y.shadowColor = 'rgba(60,20,0,0.25)'; Y.shadowBlur = 40; Y.shadowOffsetY = 16; Y.fillStyle = P.paper; Y.beginPath(); Y.roundRect(90, -115, 900, 230, 44); Y.fill(); Y.restore();
        T(Y, n, 940, -10, { family: 'body', weight: 900, size: 46, color: P.pen, align: 'right', maxWidth: 600 });
        T(Y, a, 940, 58, { family: 'body', weight: 700, size: 36, color: 'rgba(20,33,58,0.55)', align: 'right' });
        toggle(Y, 225, 2, 170, 84, SPR(prog(t, ck, ck + 0.35)), 'rgba(20,33,58,0.16)');
        Y.restore();
      });
      // المفتاح الكبير: الدفع
      const g = SPR(prog(t, 7.7, 8.3)), on = SPR(prog(t, 8.55, 8.95));
      if (g > 0.01) {
        Y.save(); Y.translate(540, 900); Y.scale(g, g);
        Y.fillStyle = on > 0.5 ? P.pen : 'rgba(255,255,255,0.3)'; Y.beginPath(); Y.roundRect(-290, -140, 580, 280, 140); Y.fill();
        Y.fillStyle = '#FFFFFF'; Y.beginPath(); Y.arc(150 - 300 * on, 0, 112, 0, 6.2832); Y.fill();
        Y.restore();
        const tx = at(t, 7.9, 8.4, 'expoOut');
        Y.save(); Y.globalAlpha = tx;
        T(Y, 'الدفع مفعّل', 540, 1250 + 50 * (1 - tx), { family: 'display', weight: 900, size: 120, color: '#FFFFFF', align: 'center' });
        T(Y, 'يشترك الطالب ويدفع دون تدخّل منك', 540, 1340 + 50 * (1 - tx), { family: 'body', weight: 700, size: 42, color: 'rgba(255,255,255,0.9)', align: 'center' });
        Y.restore();
      }
      const [cx, cy] = path(t, [[5.5, 640, 1700], [6.05, 205, 840], [6.35, 205, 840], [6.65, 205, 1130], [7.0, 205, 1130], [8.4, 660, 920], [9.2, 600, 1060]]);
      [6.15, 6.75].forEach((ct, i) => ring(Y, 205, [840, 1130][i], t, ct, P.pen));
      ring(Y, 660, 920, t, 8.55, P.pen);
      if (t > 5.45) cursor(Y, cx, cy, [6.15, 6.75, 8.55].some((c) => t >= c && t < c + 0.14));
    };

    // ── عالم D: حاسوب + جوال؛ الشاشتان تعرضان العوالم الحية
    const inRect = (Y, R, rr, drawW, fit) => { // fit: 'fill' (9:16) أو 'cover' بوسط y
      Y.save(); Y.beginPath(); Y.roundRect(R.x, R.y, R.w, R.h, rr); Y.clip();
      const s = R.w / W, oy = fit === 'cover' ? R.y + R.h / 2 - 1060 * s : R.y;
      Y.translate(R.x, oy); Y.scale(s, s); drawW(Y); Y.restore();
    };
    const worldD = (Y, t, rr) => {
      Y.fillStyle = P.bg; Y.fillRect(0, 0, W, H);
      Y.fillStyle = P.pen; Y.beginPath(); Y.roundRect(LAP.x - 22, LAP.y - 22, LAP.w + 44, LAP.h + 44, 30); Y.fill();
      Y.strokeStyle = 'rgba(255,255,255,0.18)'; Y.lineWidth = 3; Y.stroke();
      inRect(Y, LAP, 8, (Z) => worldC(Z, Math.min(t, 9.2)), 'cover');
      Y.fillStyle = 'rgba(255,255,255,0.22)'; Y.beginPath(); Y.moveTo(LAP.x - 70, LAP.y + LAP.h + 22); Y.lineTo(LAP.x + LAP.w + 70, LAP.y + LAP.h + 22); Y.lineTo(LAP.x + LAP.w + 40, LAP.y + LAP.h + 58); Y.lineTo(LAP.x - 40, LAP.y + LAP.h + 58); Y.closePath(); Y.fill();
      Y.save(); Y.shadowColor = 'rgba(0,0,0,0.35)'; Y.shadowBlur = 60; Y.shadowOffsetY = 24;
      Y.fillStyle = P.pen; Y.beginPath(); Y.roundRect(PH.x - 18, PH.y - 18, PH.w + 36, PH.h + 36, 58); Y.fill(); Y.restore();
      Y.strokeStyle = 'rgba(255,255,255,0.18)'; Y.lineWidth = 3; Y.beginPath(); Y.roundRect(PH.x - 18, PH.y - 18, PH.w + 36, PH.h + 36, 58); Y.stroke();
      const sw = E.expoInOut(C(prog(t, 12.3, 12.9), 0, 1));
      inRect(Y, PH, rr, (Z) => {
        if (sw < 1) { Z.save(); Z.translate(0, -H * sw); worldC(Z, Math.min(t, 9.2)); Z.restore(); }
        if (sw > 0) { Z.save(); Z.translate(0, H * (1 - sw)); worldA(Z, 0); Z.restore(); }
      }, 'fill');
      const tx = at(t, 10.4, 10.9, 'expoOut');
      Y.save(); Y.globalAlpha = tx;
      T(Y, 'حاسوب', 700, 1210 + 50 * (1 - tx), { family: 'display', weight: 900, size: 116, color: P.ink, align: 'center', maxWidth: 440 });
      T(Y, '+ جوال', 700, 1350 + 50 * (1 - tx), { family: 'display', weight: 900, size: 116, color: P.acc, align: 'center', maxWidth: 440 });
      T(Y, 'من الحساب نفسه', 700, 1440 + 50 * (1 - tx), { family: 'body', weight: 700, size: 44, color: P.mut, align: 'center', maxWidth: 440 });
      Y.restore();
    };

    // ── الكاميرا: عالم واحد لكل لحظة، والانتقال دائماً زوم
    const frame = (Y, t) => {
      if (t < 1.05 || t >= 14.6) { worldA(Y, t >= 14.6 ? 0 : t); return; }
      if (t < 1.95) { // زوم إلى الزر حتى يبتلع الشاشة
        const e = E.expoIn(prog(t, 1.05, 1.95)), m = E.cubicInOut(prog(t, 1.05, 1.6));
        const s = Math.exp(e * Math.log(40));
        Y.save(); Y.translate(PILL.x, lerp(PILL.y, 960, m)); Y.scale(s, s); Y.translate(-PILL.x, -PILL.y); worldA(Y, t); Y.restore(); return;
      }
      if (t < 4.45) { worldB(Y, t); return; }
      if (t < 9.2) { // دائرة «أنشئ» تفتح C
        worldB(Y, Math.min(t, 4.6));
        const r = 2300 * E.expoIn(C(prog(t, 4.45, 5.05), 0, 1)) + 90 * C(prog(t, 4.45, 4.5), 0, 1);
        Y.save(); Y.beginPath(); Y.arc(540, 1250, r, 0, 6.2832); Y.clip(); worldC(Y, t); Y.restore(); return;
      }
      // D: زوم للخارج من شاشة الجوال (9.2→11.0) … ثم زوم إلى الجوال (13.0→14.6)
      let e = 1;
      if (t < 11.0) e = E.expoOut(prog(t, 9.2, 11.0));
      else if (t >= 13.0) e = 1 - E.expoIn(prog(t, 13.0, 14.6));
      const s = Math.exp((1 - e) * Math.log(SPH));
      Y.save(); Y.translate(lerp(540, PHC.x, e), lerp(960, PHC.y, e)); Y.scale(s, s); Y.translate(-PHC.x, -PHC.y);
      worldD(Y, t, 40 * e); Y.restore();
    };

    // ── موشن بلير: متوسط عيّنات خلال نصف فريم وقت الزوم
    const N = BLUR.some(([a, b]) => t >= a && t <= b) ? 7 : 1;
    if (N === 1) { frame(X, t); return; }
    const o = this.o; if (o.width !== X.canvas.width || o.height !== X.canvas.height) { o.width = X.canvas.width; o.height = X.canvas.height; }
    const O = o.getContext('2d'), Tm = X.getTransform();
    for (let i = 0; i < N; i++) {
      O.setTransform(1, 0, 0, 1, 0, 0); O.clearRect(0, 0, o.width, o.height); O.setTransform(Tm);
      frame(O, t - (i / N) * (0.5 / 60));
      X.save(); ctx.resetTransform(X); X.globalAlpha = 1 / (i + 1); X.drawImage(o, 0, 0, W, H); X.restore();
    }
  },
});

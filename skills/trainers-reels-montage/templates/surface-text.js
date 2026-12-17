/* ═══ surface-text.js — الكلام على سطح المكان بمنظوره الحقيقي (2.18) ═══
   مأخوذ ومكيّف من depth.js في بلاجن ماجد الزعابي 6.14 (MIT © 2026 Majed Alzaabi) — جزء «الكتابة على السطح» وحده،
   بلا محرّكه MV: يعمل فوق أي قالب عندنا يرسم الفيديو بنفسه (ad2 · a06f · الخريطة …).

   السطح يُقاس أولاً بـ scripts/47_surface.py ← <work>/surf.js (window.SURF)، وa05_build.py يضمّنه تلقائياً.
   الكلام يُرسم مسطّحاً على طبقة ثم يُلفّ على السطح: القريب من الكاميرا كبير ومفتوح والبعيد مضغوط،
   ويلحق السطح فريماً بفريم إن تحركت الكاميرا في التصوير. الدليل: references/place-text.md

   الاستعمال في body.js:
     SURFTEXT.write({on:'roof', t:1.2, e:3.4, text:'بلا ماوس', u:'50%', v:'45%', size:120})
     SURFTEXT.write({on:'tv', t:5, e:7, text:'من ورا الشاشة', anim:'behind', edge:0, dir:'up', ex:true})
     SURFTEXT.scrim({s:0, e:4, h:900, color:'#0B1428'})          تدرّج ينزل من فوق ورا الكلام
     SURFTEXT.clean({on:'wall', s:0, e:9, hard:true})            يغطي كتابة مطبوعة على السطح (47 … --clean)
     SURFTEXT.on('floor', {s:3, e:6, draw:(Y,t,S)=>{…}})         رسمك الخاص بوحدات السطح
     ثم في drawScene(t) بعد رسم الفيديو وقبل الكابشن:  SURFTEXT.draw(X, t)
   اختياري:
     SURFTEXT.camera = t => [زوم, x0, y0]   إن كان القالب يكبّر الفيديو (زوم حول 0,0 ثم إزاحة) — أو مصفوفة 3×3
     SURFTEXT.person = (Y, t) => {…}         يرسم المتحدث مقصوصاً فوق الكلام (إن كانت فريمات القصّ عندك)
   ⛔ ولا حرف على الوجه: a22_face_check.js يفحصه بعد الرسم ويوقف التسليم.
   خيارات write: on, t, e, text, u, v (وحدات السطح أو '50%'), size, weight, font, color, anim: 'fade'|'slam'|'pop'|'rise'|'behind',
     edge + dir (للـbehind: الحافة التي يطلع منها 'up'|'down'|'left'|'right'), ex (سماكة 3D: true أو رقم), pill (كبسولة: true أو لون),
     strike (وقت الشطب), align, ls, a, mul, fit:false, margin, top, inD, outD */
(function () {
  const G = window, W = 1080, H = 1920;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pr = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : cl((t - a) / (b - a)));
  const eo = k => 1 - Math.pow(1 - k, 3), eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const hex = c => { c = String(c || '#ffffff').replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (c, a) => { const [r, g, b] = hex(c); return 'rgba(' + r + ',' + g + ',' + b + ',' + cl(a) + ')'; };
  const AR = () => '"' + (G.FXFONT || 'Cairo') + '", sans-serif';
  const val = (v, t, d) => typeof v === 'function' ? v(t) : (v == null ? d : v);
  const MEAS = document.createElement('canvas').getContext('2d');
  const CVS = {}; const CV = k => { let c = CVS[k]; if (!c) { c = CVS[k] = document.createElement('canvas'); c.width = W; c.height = H; } const y = c.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, W, H); return [c, y]; };
  const IMGS = {}; const img = src => { let im = IMGS[src]; if (!im) { im = IMGS[src] = new Image(); im.src = src; } return im.complete && im.naturalWidth ? im : null; };

  const WRITES = [], SCRIMS = [], CLEANS = [];
  const mm = (A, B) => { const R = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return R; };
  const mp = (M, x, y) => { const w = M[6] * x + M[7] * y + M[8]; return [(M[0] * x + M[1] * y + M[2]) / w, (M[3] * x + M[4] * y + M[5]) / w, w]; };
  const det3 = m => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
  const inv3 = m => { const [a, b, c, d, e, f, g, h, i] = m, D = det3(m); return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d].map(q => q / D); };
  const mscale = (M, x, y) => Math.sqrt(Math.abs(det3(M) / Math.pow(mp(M, x, y)[2], 3)));     // بكسل الشاشة لكل وحدة سطح عند النقطة
  function surf(name) { const S = (G.SURF || {})[name]; if (!S) throw new Error('السطح «' + name + '» غير موجود في surf.js — شغّل 47_surface.py <work> set ' + name); return S; }
  function surfM(name, t) {          // من وحدات السطح إلى بكسل الشاشة عند t
    const S = surf(name); let Hm = S.H; if (Array.isArray(Hm[0])) Hm = Hm[cl(Math.round(t * 30) + 1 - S.f0, 0, Hm.length - 1)];
    const c = ST.camera && ST.camera(t); if (!c) return Hm;
    return mm(c.length === 9 ? c : [c[0], 0, -c[1] * c[0], 0, c[0], -c[2] * c[0], 0, 0, 1], Hm);
  }
  const LAY = {}; let LN = 0;
  function lay(w, h) { const k = LN++ % 4 + ':' + w + 'x' + h; let c = LAY[k]; if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; c.Y = c.getContext('2d', { willReadFrequently: true }); if (Object.keys(LAY).length > 40) for (const q in LAY) delete LAY[q]; LAY[k] = c; }
    const Y = c.Y; Y.setTransform(1, 0, 0, 1, 0, 0); Y.globalAlpha = 1; Y.filter = 'none'; Y.globalCompositeOperation = 'source-over'; Y.clearRect(0, 0, w, h); return c; }
  /* يلفّ رسمة مسطّحة على السطح. B = حدودها بوحدات السطح [x0,y0,x1,y1] · draw(Y) يرسم بالوحدات */
  function warp(Y0, M, B, draw, o = {}) {
    const bw = B[2] - B[0], bh = B[3] - B[1], C = [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]], w0 = mp(M, (B[0] + B[2]) / 2, (B[1] + B[3]) / 2)[2];
    if (C.some(p => mp(M, p[0], p[1])[2] * w0 < w0 * w0 * 0.02)) { if (!warp.w) { warp.w = 1; console.error('⚠️ الكلام واصل لخط التلاشي — قرّبه أو صغّره (u/v أو size)'); } return; }
    const near = Math.max(...C.map(p => mscale(M, p[0], p[1]))), ss = Math.min(near * 1.05, 2600 / bw, 2600 / bh), LW = Math.max(4, Math.ceil(bw * ss)), LH = Math.max(4, Math.ceil(bh * ss));
    const c = lay(Math.ceil(LW / 64) * 64, Math.ceil(LH / 64) * 64), y = c.Y; y.save(); y.scale(ss, ss); y.translate(-B[0], -B[1]); draw(y); y.restore();
    const P = C.map(p => mp(M, p[0], p[1])), X0 = cl(Math.floor(Math.min(...P.map(p => p[0]))), 0, W), X1 = cl(Math.ceil(Math.max(...P.map(p => p[0]))), 0, W), Y1 = cl(Math.floor(Math.min(...P.map(p => p[1]))), 0, H), Y2 = cl(Math.ceil(Math.max(...P.map(p => p[1]))), 0, H), ow = X1 - X0, oh = Y2 - Y1;
    if (ow < 2 || oh < 2) return;
    // نسخ مصغّرة: الجهة البعيدة المضغوطة تأخذ من الأصغر فلا ترتعش حروفها
    const lv = [[y.getImageData(0, 0, c.width, c.height).data, c.width, c.height]]; let pc = c;
    for (let k = 1; k < 4 && pc.width > 32 && pc.height > 32; k++) { const q = lay(pc.width >> 1, pc.height >> 1); q.Y.imageSmoothingQuality = 'high'; q.Y.drawImage(pc, 0, 0, q.width, q.height); lv.push([q.Y.getImageData(0, 0, q.width, q.height).data, q.width, q.height]); pc = q; }
    const I = mm([ss, 0, -B[0] * ss, 0, ss, -B[1] * ss, 0, 0, 1], inv3(M)), dI = Math.abs(det3(I)), im = Y0.createImageData(ow, oh), D = im.data, R = [0, 0, 0, 0];
    const smp = (L, sx, sy, k) => { const [S, w, h] = L; if (sx < 0 || sy < 0 || sx >= w - 1 || sy >= h - 1) return; const ix = sx | 0, iy = sy | 0, fx = sx - ix, fy = sy - iy, i0 = (iy * w + ix) * 4, i1 = i0 + w * 4;
      const a0 = S[i0 + 3] * (1 - fx) * (1 - fy), a1 = S[i0 + 7] * fx * (1 - fy), a2 = S[i1 + 3] * (1 - fx) * fy, a3 = S[i1 + 7] * fx * fy, a = a0 + a1 + a2 + a3; if (a <= 0) return;
      R[0] += k * (S[i0] * a0 + S[i0 + 4] * a1 + S[i1] * a2 + S[i1 + 4] * a3); R[1] += k * (S[i0 + 1] * a0 + S[i0 + 5] * a1 + S[i1 + 1] * a2 + S[i1 + 5] * a3); R[2] += k * (S[i0 + 2] * a0 + S[i0 + 6] * a1 + S[i1 + 2] * a2 + S[i1 + 6] * a3); R[3] += k * a; };
    for (let j = 0; j < oh; j++) { const py = j + Y1 + 0.5;
      for (let i = 0; i < ow; i++) { const px = i + X0 + 0.5, w = I[6] * px + I[7] * py + I[8], sx = (I[0] * px + I[1] * py + I[2]) / w, sy = (I[3] * px + I[4] * py + I[5]) / w;
        if (!(sx >= 0 && sy >= 0 && sx < LW && sy < LH)) continue;
        const l = cl(Math.log2(Math.max(1, Math.sqrt(dI / Math.abs(w * w * w)))), 0, lv.length - 1), k = l | 0, f = l - k; R[0] = R[1] = R[2] = R[3] = 0; let z = 1 / (1 << k);
        smp(lv[k], sx * z - 0.5, sy * z - 0.5, 1 - f); if (f > 0.02) { z /= 2; smp(lv[k + 1], sx * z - 0.5, sy * z - 0.5, f); }
        if (R[3] < 0.6) continue; const q = (j * ow + i) * 4; D[q] = R[0] / R[3]; D[q + 1] = R[1] / R[3]; D[q + 2] = R[2] / R[3]; D[q + 3] = R[3]; } }
    const [oc, oy] = CV('surf'); oy.putImageData(im, X0, Y1);
    Y0.save(); if (o.mul) Y0.globalCompositeOperation = 'multiply'; if (o.a != null) Y0.globalAlpha *= o.a; Y0.drawImage(oc, X0, Y1, ow, oh, X0, Y1, ow, oh); Y0.restore();
  }
  const lum = c => { const [r, g, b] = hex(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const unit = (v, n, d) => v == null ? d : (typeof v === 'string' && v.endsWith('%') ? parseFloat(v) / 100 * n : +v);
  const fontOf = (o, z) => (o.weight || 800) + ' ' + z + 'px ' + (o.font || AR());
  /* الكلام لا يُقصّ عند حافة الكادر: ينزاح على السطح نفسه، وإن لم يكفِ يصغر. يُحسب مرة واحدة (بلا رجفة) — fit:false يوقفه */
  function fitOf(o, S, txt, ar) {
    if (o._fit) return o._fit; const F = { du: 0, dv: 0, k: 1 }; if (o.fit === false || !document.fonts.check(fontOf(o, 40), txt)) return F;
    const ts = [Math.min(o.e, o.t + 0.35), Math.max(o.t, o.e - 0.35)], z0 = o.size || S.h * 0.3, m = o.margin == null ? 40 : o.margin;
    MEAS.font = fontOf(o, z0); MEAS.direction = ar ? 'rtl' : 'ltr'; const tw = MEAS.measureText(o.box || txt).width + (o.pill ? z0 * 0.95 : 0);
    const side = o.align === 'right' ? [-1, 0] : o.align === 'left' ? [0, 1] : [-0.5, 0.5], hh = z0 * (o.pill ? 0.7 : 0.48), top = o.top == null ? 156 : o.top;
    for (let n = 0; n < 60; n++) { let l = 1e9, r = -1e9, t0 = 1e9, near = 1;
      for (const t of ts) { const M = surfM(o.on, t), u = unit(val(o.u, t), S.w, S.w / 2) + F.du, v = unit(val(o.v, t), S.h, S.h / 2) + F.dv; near = mscale(M, u, v);
        for (const a of side) for (const b of [-hh, hh]) { const p = mp(M, u + a * tw * F.k, v + b * F.k); l = Math.min(l, p[0]); r = Math.max(r, p[0]); t0 = Math.min(t0, p[1]); } }
      const L = m - l, R = r - (W - m), T0 = top - t0; if (L <= 1 && R <= 1 && T0 <= 1) break;
      if (L > 1 && R > 1 || n > 40) F.k *= 0.96; else if (L > 1) F.du += L * 0.7 / near; else if (R > 1) F.du -= R * 0.7 / near; if (T0 > 1) F.dv += T0 * 0.7 / near; }
    if (F.k < 0.999 || Math.abs(F.du) + Math.abs(F.dv) > z0 * 0.15) console.log('ℹ️ «' + txt + '» انزاح/صغر ليبقى في الكادر: ' + JSON.stringify({ du: +F.du.toFixed(1), dv: +F.dv.toFixed(1), k: +F.k.toFixed(2) }));
    return o._fit = F;
  }
  function drawWrite(Y0, o, t) {
    if (t < o.t - 0.02 || t > o.e) return false; const S = surf(o.on), M = surfM(o.on, t), txt = String(typeof o.text === 'function' ? o.text(t) : o.text), ar = /[؀-ۿ]/.test(txt);
    const F = fitOf(o, S, txt, ar), u = unit(val(o.u, t), S.w, S.w / 2) + F.du, v = unit(val(o.v, t), S.h, S.h / 2) + F.dv, col = o.color || (S.lum == null || S.lum < 170 ? '#FFFFFF' : '#17171A');
    const z = (o.size || S.h * 0.3) * F.k, fnt = fontOf(o, z), inD = o.inD || (o.anim === 'behind' ? 0.62 : 0.3), k = eo(pr(t, o.t, o.t + inD)), out = eio(pr(t, o.e - (o.outD || 0.3), o.e));
    let dx = 0, dy = 0, sc = 1, bl = 0; const al = (o.anim === 'behind' ? 1 : pr(t, o.t, o.t + 0.12)) * (1 - out), dir = o.dir || 'up';
    MEAS.font = fnt; MEAS.direction = ar ? 'rtl' : 'ltr'; const tw = MEAS.measureText(o.box || txt).width;
    if (o.anim === 'slam') sc = 1 + 0.34 * (1 - eo(pr(t, o.t, o.t + 0.16))); else if (o.anim === 'pop') { const b = pr(t, o.t, o.t + 0.3) - 1; sc = 0.78 + 0.22 * (1 + 2.7 * b * b * b + 1.7 * b * b); } else if (o.anim === 'rise') dy = (1 - k) * z * 0.5;
    else if (o.anim === 'behind') { const E = unit(o.edge, dir === 'up' || dir === 'down' ? S.h : S.w, 0);      // يبدأ مخفياً كله وراء الحافة ويطلع منها
      if (dir === 'up') dy = (1 - k) * Math.max(0, E + z * 0.8 - v); else if (dir === 'down') dy = -(1 - k) * Math.max(0, v - (E - z * 0.8)); else if (dir === 'right') dx = -(1 - k) * Math.max(0, u - (E - tw * 0.55)); else dx = (1 - k) * Math.max(0, E + tw * 0.55 - u); }
    else { bl = (1 - k) * z * 0.11; sc = 1.08 - 0.08 * k; }                                                // الافتراضي: من غبش إلى وضوح
    if (al <= 0.003) return false;
    const ex = o.ex === true ? z * 0.1 : (o.ex || 0), pd = z * 0.55 + ex, hw = (tw / 2 + (o.pill ? z * 0.5 : 0)) * Math.max(1, sc), hh = z * (o.pill ? 0.72 : 0.68) * Math.max(1, sc), ax = o.align === 'right' ? -tw / 2 : o.align === 'left' ? tw / 2 : 0;
    const B = [u + ax + dx - hw - pd, v + dy - hh - pd, u + ax + dx + hw + pd, v + dy + hh + pd];
    warp(Y0, M, B, Y => {
      if (o.anim === 'behind' && k < 0.9999 || o.clipEdge) { const E = unit(o.edge, dir === 'up' || dir === 'down' ? S.h : S.w, 0), F2 = 1e5; Y.beginPath(); if (dir === 'up') Y.rect(-F2, -F2, 2 * F2, F2 + E); else if (dir === 'down') Y.rect(-F2, E, 2 * F2, F2); else if (dir === 'right') Y.rect(E, -F2, F2, 2 * F2); else Y.rect(-F2, -F2, F2 + E, 2 * F2); Y.clip(); }
      Y.translate(u + ax + dx, v + dy); Y.scale(sc, sc); if (bl > 0.3) Y.filter = 'blur(' + (bl * Y.getTransform().a).toFixed(1) + 'px)';
      Y.font = fnt; Y.textAlign = 'center'; Y.textBaseline = 'middle'; Y.direction = ar ? 'rtl' : 'ltr'; if (o.ls) Y.letterSpacing = o.ls + 'px';
      if (o.pill) { const pw = tw + z * 0.95, ph = z * 1.4; Y.fillStyle = o.pill === true ? '#111' : o.pill; Y.beginPath(); Y.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); Y.fill(); }
      if (ex) { const n = 14, c0 = hex(o.exColor || (lum(col) > 120 ? '#4a4a4d' : '#000000')), e0 = o.exDir || [-0.68, 0.74]; for (let i = n; i >= 1; i--) { const q = 1 + 0.55 * (1 - i / n); Y.fillStyle = 'rgb(' + c0.map(x => Math.min(255, Math.round(x * q))).join(',') + ')'; Y.fillText(txt, e0[0] * ex * i / n, e0[1] * ex * i / n); } }   // سماكة الحروف
      Y.fillStyle = o.pill && !o.color ? '#FFFFFF' : col; Y.fillText(txt, 0, o.pill ? z * 0.05 : 0);
      if (o.strike != null) { const q = eio(pr(t, o.strike, o.strike + 0.22)); if (q > 0) { Y.strokeStyle = o.strikeColor || '#E1251B'; Y.lineWidth = z * 0.085; Y.lineCap = 'round'; const a = [-tw * 0.54, z * 0.14], b = [tw * 0.54, -z * 0.14]; Y.beginPath(); Y.moveTo(a[0], a[1]); Y.lineTo(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q); Y.stroke(); } }
    }, { a: al * (o.a == null ? 1 : o.a), mul: o.mul != null ? o.mul : !o.pill && !ex && S.lum != null && S.lum > 150 && lum(col) < 120 });      // غامق على سطح فاتح = ينصبغ عليه
    return true;
  }
  function drawScrim(Y, o, t) {
    if (t < o.s || t > o.e) return false; const h = o.h || 900, k = eo(pr(t, o.s, o.s + (o.inD || 0.42))), a = (o.a == null ? 0.92 : o.a) * (1 - eio(pr(t, o.e - (o.outD || 0.4), o.e))), c = o.color || '#161618'; if (a <= 0) return false;
    Y.save(); if (o.side === 'bottom') { Y.translate(0, H); Y.scale(1, -1); } const y = -h * (1 - k), g = Y.createLinearGradient(0, y, 0, y + h); [[0, 1], [0.42, 0.9], [0.72, 0.56], [0.9, 0.16], [1, 0]].forEach(q => g.addColorStop(q[0], rgba(c, a * q[1])));
    Y.fillStyle = g; Y.fillRect(0, Math.min(0, y), W, h); Y.restore(); return true;
  }
  function drawClean(Y, o, t) { if (t < o.s || t > o.e) return false; const S = surf(o.on), im = img('surf_clean_' + o.on + '.png'); if (!im) return false;
    const a = o.hard ? 1 : pr(t, o.s, o.s + (o.inD || 0.2)) * (1 - pr(t, o.e - (o.outD || 0.2), o.e)), b = S.clean || [0, 0, S.w, S.h];
    if (a > 0.003) warp(Y, surfM(o.on, t), b, y => y.drawImage(im, b[0], b[1], b[2] - b[0], b[3] - b[1]), { a }); return true; }

  const ST = {
    camera: null, person: null,
    write: o => { const w = Object.assign({ e: (o.t || 0) + 1.6 }, o); if (w.on == null || w.text == null) throw new Error('SURFTEXT.write يحتاج on (اسم السطح) وtext'); WRITES.push(w); return w; },
    on: (name, o) => { const w = Object.assign({ on: name, s: 0, e: 0 }, o); WRITES.push(w); return w; },
    scrim: o => { SCRIMS.push(o); return o; },
    clean: o => { CLEANS.push(o); return o; },
    /* هل في هذه اللحظة شيء على السطح؟ (لإخفاء الكابشن مثلاً) */
    active: t => CLEANS.concat(SCRIMS).some(o => t >= o.s && t <= o.e) || WRITES.some(o => t >= (o.text != null ? o.t - 0.02 : o.s) && t <= o.e),
    /* التدرّج ← رقع التنظيف ← رسماتك ← الكلام، ثم المتحدث فوقها إن أعطيت person */
    draw: (Y, t) => {
      let any = false;
      for (const o of CLEANS) any = drawClean(Y, o, t) || any;
      for (const o of SCRIMS) any = drawScrim(Y, o, t) || any;
      for (const o of WRITES) {
        if (o.text != null) { any = drawWrite(Y, o, t) || any; continue; }
        if (t < o.s || t > o.e) continue; const S = surf(o.on), q = o.ext || [-0.5, -1, 1.5, 2], a = pr(t, o.s, o.s + (o.inD || 0.2)) * (1 - eio(pr(t, o.e - (o.outD || 0.3), o.e)));
        if (a > 0.003) { warp(Y, surfM(o.on, t), [q[0] * S.w, q[1] * S.h, q[2] * S.w, q[3] * S.h], y => o.draw(y, t, S), { mul: o.mul, a }); any = true; }
      }
      if (any && ST.person) ST.person(Y, t);
      return any;
    },
  };
  G.SURFTEXT = ST;
})();

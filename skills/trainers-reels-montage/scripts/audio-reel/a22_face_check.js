/* فحص «ولا حرف على الوجه» (2.18) — لكل ريل فيه وجه المتحدث (a06f · ad2 · الخريطة · الاستوديو …).
   node a22_face_check.js <work> [--step 0.5] [--max 0.03] [--vfr <مجلد>]
   الفكرة من 08_safe_check.js في بلاجن ماجد 6.14 (MIT © 2026 Majed Alzaabi)، مكتوبة لعقد قوالبنا (setFrame · needFace · draw):
   1. يلقى الوجه في فريمات vfr (أداة الماك Vision بـfacetrack.swift، وإلا opencv).
   2. يعطي القالب بدل الفريم صورة مسطّحة فيها مكان الوجه ملوّن، مرتين بلونين، ويرسم الإطار كاملاً (المشهد + الكابشن)،
      فيمرّ مكان الوجه بكل زوم وحركة كاميرا يعملها القالب. البكسل الذي لم يتغير بين المرتين داخل مكان الوجه = شيء مرسوم فوقه.
   3. ❌ إن غطّى الرسم أكثر من --max (3٪) من وسط الوجه في لقطتين متتاليتين. يكتب facecheck.json، وa12_finalcheck.py يقرؤه.
   الوجه يُكشف على vfr_orig (قبل الخلفية) إن وُجد، والرسم يُفحص فوق vfr. خلفية مركّبة في مجلد آخر؟ مرّر --vfr بفريمات الجدار الأصلي.
   استثناء مقصود (مثلاً رفع الوجه ad2_lift فوق الكابشن)؟ شغّله بـ--vfr على فريمات بلا رفع، أو اكتب السبب في works.md. */
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'); const open = require('./browser');
const W = path.resolve(process.argv[2]) + path.sep, A = process.argv, opt = (k, d) => { const i = A.indexOf(k); return i > 0 ? A[i + 1] : d; };
const STEP = +opt('--step', 0.5), MAX = +opt('--max', 0.03), VFR = path.resolve(opt('--vfr', W + 'vfr')) + path.sep;
// الوجه يُكشف على الفريمات قبل تغيير الخلفية (vfr_orig) إن وُجدت: خلفية مولّدة فيها رف أو لوحة قد يأخذها الكاشف وجهاً فيعطي ❌ كاذباً
const FDIR = (!process.argv.includes('--vfr') && fs.existsSync(W + 'vfr_orig')) ? W + 'vfr_orig' + path.sep : VFR;
const caps = JSON.parse(fs.readFileSync(W + 'caps.json', 'utf8')), th = fs.existsSync(W + 'theme.json') ? JSON.parse(fs.readFileSync(W + 'theme.json', 'utf8')) : {};
const ext = fs.existsSync(VFR) ? (fs.readdirSync(VFR).find(f => /^\d{5}\.(jpg|webp|png)$/.test(f)) || '').slice(5) : '';
if (!ext) { console.log('ℹ️  لا فريمات وجه في ' + VFR + ' — لا فحص'); process.exit(0); }
const fid = t => Math.max(1, Math.round(t * 30) + 1), pad = i => String(i).padStart(5, '0');
if (!process.argv.includes('--vfr')) for (const d of ['cfr', 'lfr', 'ffr']) if (fs.existsSync(W + d)) console.log('ℹ️  يوجد ' + d + '/ في مجلد العمل: إن رسمت منه فأعد الفحص بـ--vfr ' + W + d);
const times = []; for (let t = 0.25; t < caps.total - 0.1; t += STEP) if (fs.existsSync(VFR + pad(fid(t)) + ext)) times.push(+t.toFixed(3));

/* ── الوجوه (نسبية 0..1، الأصل أعلى يسار) ── */
function faces(ids) {
  const F = {}, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fc_'));
  try {
    for (const i of ids) { const fp = fs.existsSync(FDIR + pad(i) + ext) ? FDIR + pad(i) + ext : VFR + pad(i) + ext; fs.symlinkSync(fs.realpathSync(fp), path.join(tmp, pad(i) + '.jpg')); }
    let ok = false;
    if (process.platform === 'darwin') try {
      const exe = path.join(os.homedir(), '.trainers-reels', 'facetrack');
      if (!fs.existsSync(exe)) { fs.mkdirSync(path.dirname(exe), { recursive: true }); cp.execSync('swiftc -O -o ' + JSON.stringify(exe) + ' ' + JSON.stringify(path.join(__dirname, '..', 'facetrack.swift')), { stdio: 'pipe' }); }
      cp.execFileSync(exe, [tmp, path.join(tmp, 'o.json')], { stdio: 'pipe', maxBuffer: 1e8 });
      for (const r of JSON.parse(fs.readFileSync(path.join(tmp, 'o.json'), 'utf8'))) if (r.face && r.face.w) F[parseInt(r.f, 10)] = [r.face.x, r.face.y, r.face.w, r.face.h];
      ok = true;
    } catch (e) { }
    if (!ok) {   // opencv (أي نظام): أكبر وجه أمامي
      const py = 'import cv2,json,sys,glob,os\nc=cv2.CascadeClassifier(cv2.data.haarcascades+"haarcascade_frontalface_default.xml");o={}\n' +
        'for p in sorted(glob.glob(os.path.join(sys.argv[1],"*.jpg"))):\n im=cv2.imread(p,0);h,w=im.shape;f=c.detectMultiScale(im,1.1,6,minSize=(w//10,w//10))\n' +
        ' if len(f):x,y,a,b=max(f,key=lambda r:r[2]*r[3]);o[os.path.basename(p)[:5]]=[x/w,y/h,a/w,b/h]\nprint(json.dumps(o))';
      try { const o = JSON.parse(cp.execFileSync('python3', ['-c', py, tmp], { stdio: ['ignore', 'pipe', 'ignore'] }).toString()); for (const k in o) F[parseInt(k, 10)] = o[k]; ok = true; } catch (e) { }
    }
    if (!ok) console.log('ℹ️  لا أداة لكشف الوجه (Vision أو opencv) — افحص الوجه بعينك في لوحة اللقطات');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return F;
}

(async () => {
  const F = faces([...new Set(times.map(fid))]), FT = times.filter(t => F[fid(t)]);
  if (!FT.length) { console.log('ℹ️  لم أجد وجهاً في الفريمات — لا فحص'); fs.writeFileSync(W + 'facecheck.json', JSON.stringify({ checked: 0, hits: [] })); return; }
  const { b, p } = await open(1080, 1920); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + W + 'compose.html');
  await p.evaluate(F => Promise.all(['900 100px', '800 50px', '700 40px'].map(f => document.fonts.load(f + ' "' + F + '"', 'أبجد 123'))).then(() => document.fonts.ready), th.font || 'Cairo');
  await p.evaluate(c => window.init({ cards: c.cards, total: c.total, bodyEnd: c.bodyEnd }), caps);
  const size = await p.evaluate(u => new Promise(r => { const im = new Image(); im.onload = () => r([im.naturalWidth, im.naturalHeight]); im.onerror = () => r([1080, 1920]); im.src = u; }), 'file://' + encodeURI(VFR + pad(fid(FT[0])) + ext));
  const one = async t => {
    const f = F[fid(t)] || F[fid(t - STEP)]; if (!f) return null;
    if (!(await p.evaluate(t => window.needFace ? window.needFace(t) : true, t))) return null;
    return p.evaluate(async (t, f, size) => {
      const [w, h] = size, mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      const R = [(f[0] + f[2] * 0.15) * w, (f[1] + f[3] * 0.14) * h, f[2] * 0.7 * w, f[3] * 0.8 * h];   // وسط الوجه: العينان إلى الذقن، بلا الشعر
      const shot = async col => { const c = mk(), y = c.getContext('2d'); y.fillStyle = '#7a1f1f'; y.fillRect(0, 0, w, h); y.fillStyle = col; y.fillRect(...R);
        await window.setFrame(c.toDataURL('image/png')); window.draw(t); const cv = document.getElementById('c'); return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; };
      const A = await shot('#10c0ff'), B = await shot('#ffe010'), CW = 1080, CH = 1920; let x0 = CW, y0 = CH, x1 = -1, y1 = -1, n = 0;
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const k = (y * CW + x) * 4; if (Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > 70) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (n < 600) return null;                                  // الوجه غير ظاهر في هذه اللحظة (لقطة شاشة كاملة مثلاً)
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, edge = x0 < 3 || y0 < 3 || x1 > CW - 4 || y1 > CH - 4, as = R[2] / R[3]; let area = bw * bh;
      if (!edge) { const full = Math.max(bw * bw / as, bh * bh * as); if (full > area * 1.12) area = full; }   // شريط غطّى نصف الوجه: نكمل المساحة من تناسبه
      area -= bw + bh;
      return { t, cov: Math.max(0, 1 - n / area), box: [x0, y0, bw, bh] };
    }, t, f, size);
  };
  const hits = []; let checked = 0, prev = null;
  for (const t of FT) { const r = await one(t); if (!r) { prev = null; continue; } checked++;
    if (r.cov >= MAX) { if (prev) hits.push(r); prev = r; } else prev = null; }   // لقطتان متتاليتان: لا نوقف التسليم على وميض انتقال
  await p.evaluate(() => { window.__CLEAN__ = false; }); await b.close();
  fs.writeFileSync(W + 'facecheck.json', JSON.stringify({ checked, max: MAX, hits }, null, 1));
  if (errs.length) console.log('⚠️ أخطاء الصفحة:', JSON.stringify(errs.slice(0, 3)));
  if (!hits.length) console.log('✅ الوجه: لا شيء مرسوم عليه (' + checked + ' لحظة فيها وجه)');
  else { const w = hits.slice().sort((a, b) => b.cov - a.cov)[0];
    console.log('❌ الوجه: الرسم يغطي ' + Math.round(w.cov * 100) + '٪ منه عند ' + w.t.toFixed(2) + 'ث' + (hits.length > 1 ? ' (و' + (hits.length - 1) + ' لحظة أخرى: ' + hits.filter(x => x !== w).slice(0, 6).map(x => x.t.toFixed(1)).join('، ') + ')' : '') +
      ' — انقل الكلام فوق الرأس أو تحت الذقن أو على سطح في المكان (references/place-text.md)'); process.exitCode = 2; }
  setTimeout(() => process.exit(process.exitCode || 0), 300);
})().catch(e => { console.error(e.message); process.exit(1); });

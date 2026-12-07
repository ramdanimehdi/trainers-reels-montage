/* s4 — «هكذا يتحول المتابع إلى عميل»: نقاط كثيرة (المتابعون) تنزل في قمع النظام، وتخرج من أسفله بلون الهوية، ثم «عميل». */
const TOP = 640, NECK = 1130, OUT = 1250;
MOTION.scene({
  id: 's4',
  setup(ctx) {
    const r = ctx.rng('dots');
    this.dots = Array.from({ length: 110 }, (_, i) => ({ x0: r.range(170, 910), ph: r(), sp: r.range(0.32, 0.45), keep: i % 5 === 0, rad: r.range(6, 10) }));
  },
  draw(t, lt, ctx) {
    const { X, P, at, lerp, clamp } = ctx;
    X.fillStyle = P.bg; X.fillRect(0, 0, ctx.W, ctx.H);
    const half = (y) => lerp(380, 70, clamp((y - TOP) / (NECK - TOP)));      // نصف عرض القمع عند y
    const kf = at(lt, 0, 0.5, 'expoOut');
    // المتابع (فوق)
    const w2 = ctx.wordTime('l4', 2);
    ctx.text(X, 'المتابع', 540, 500, { family: 'display', weight: 900, size: 96, color: P.ink, alpha: at(t, w2.s - 0.1, w2.s + 0.25) });
    // النقاط: تسقط إلى القمع، والمختارة تخرج من الأسفل بلون الهوية
    for (const d of this.dots) {
      const u = (d.ph + lt * d.sp) % 1, y = lerp(560, d.keep ? OUT + 120 : NECK, u);
      if (!d.keep && u > 0.97) continue;
      const hw = y < TOP ? 380 : half(y), x = 540 + (d.x0 - 540) / 370 * Math.min(hw - 20, 370) * (y < TOP ? 1 : 0.92);
      const passed = d.keep && y > NECK;
      X.globalAlpha = kf * Math.min(1, u * 8) * (passed ? Math.min(1, (OUT + 120 - y) / 60) : 1);
      X.fillStyle = passed ? P.acc : P.mut; X.beginPath(); X.arc(passed ? 540 + (d.x0 - 540) * 0.05 : x, y, passed ? d.rad * 1.25 : d.rad, 0, 6.2832); X.fill();
    }
    X.globalAlpha = 1;
    // القمع (النظام)
    X.save(); X.globalAlpha = kf; X.lineWidth = 8; X.strokeStyle = P.ink; X.lineJoin = 'round';
    X.beginPath(); X.moveTo(540 - 390, TOP); X.lineTo(540 - 75, NECK); X.lineTo(540 - 75, NECK + 70); X.moveTo(540 + 390, TOP); X.lineTo(540 + 75, NECK); X.lineTo(540 + 75, NECK + 70); X.stroke();
    X.fillStyle = 'rgba(255,255,255,0.06)'; X.beginPath(); X.moveTo(150, TOP); X.lineTo(930, TOP); X.lineTo(615, NECK); X.lineTo(465, NECK); X.closePath(); X.fill();
    X.fillStyle = P.bg; X.globalAlpha = 0.9 * kf; X.beginPath(); X.roundRect(540 - 130, 900 - 62, 260, 88, 44); X.fill(); X.globalAlpha = kf;   // خلفية تفصل الكلمة عن النقاط
    ctx.text(X, 'النظام', 540, 900, { family: 'display', weight: 900, size: 64, color: P.ink, alpha: 0.85 * kf });
    X.restore();
    // «عميل» مع آخر كلمة
    const wl = ctx.wordTime('l4', -1), kc = at(t, wl.s - 0.08, wl.s + 0.35, 'expoOut');
    if (kc > 0) {
      const ring = ctx.prog(t, wl.s, wl.s + 0.7);
      if (ring < 1) { X.save(); X.strokeStyle = P.acc; X.globalAlpha = 1 - ring; X.lineWidth = 10; X.beginPath(); X.arc(540, 1340, 120 + 240 * ring, 0, 6.2832); X.stroke(); X.restore(); }
      X.save(); X.globalAlpha = kc; X.translate(540, 1410); X.scale(0.92 + 0.08 * kc, 0.92 + 0.08 * kc);
      ctx.text(X, 'عميل', 0, 0, { family: 'display', weight: 900, size: 190, color: P.acc });
      X.restore();
    }
  },
});

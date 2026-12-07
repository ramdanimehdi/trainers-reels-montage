/* s2 — «المشكلة ليست في المحتوى، بل في غياب النظام»: «المحتوى» يُشطب بخط مرسوم، و«النظام» يتمدد بالكشيدة.
   كل كلمة تظهر لحظة نطقها (ctx.wordTime). */
MOTION.scene({
  id: 's2',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx, w = (i) => ctx.wordTime('l2', i);
    X.fillStyle = P.bg; X.fillRect(0, 0, ctx.W, ctx.H);
    const rise = (str, y, size, color, i0, fam = 'body', wt = 700) => {
      const L = ctx.text.layout(X, str, { family: fam, weight: wt, size });
      ctx.text.drawLayout(X, L, 540, y, { align: 'center', color, perWord: (i) => { const s = w(i0 + i).s; const k = at(t, s - 0.08, s + 0.3, 'expoOut'); return k <= 0 ? { skip: true } : { clipUp: 'in', dy: (1 - k) * size * 1.2 }; } });
      return L;
    };
    rise('المشكلة ليست في', 620, 66, P.mut, 0);
    // «المحتوى» ثم الشطب
    const L = rise('المحتوى', 860, 176, P.ink, 3, 'display', 900);
    const ws = w(3), ks = at(t, ws.e + 0.02, ws.e + 0.4, 'cubicInOut');
    if (ks > 0) ctx.drawPath(X, [[540 + L.width / 2 + 30, 812], [540, 806], [540 - L.width / 2 - 30, 818]], ks, { width: 18, color: P.acc });
    rise('بل في غياب', 1060, 66, P.mut, 4);
    // «النظام» يتمدد بالكشيدة من عرضه الطبيعي إلى 820
    const wn = w(7), kn = at(t, wn.s - 0.06, wn.s + 0.25, 'expoOut');
    if (kn > 0) {
      X.save(); X.globalAlpha = kn;
      ctx.text.drawKashida(X, 'النظام', 540, 1320 + (1 - kn) * 60, 820, { family: 'display', weight: 900, size: 210, color: P.acc }, at(t, wn.s + 0.05, wn.e + 0.15, 'expoInOut'));
      X.restore();
    }
  },
});

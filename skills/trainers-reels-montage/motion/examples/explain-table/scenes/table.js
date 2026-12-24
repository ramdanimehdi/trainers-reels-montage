import '/motion/table-kit.js';
/* مثال «طاولة الشرح»: وجه (هنا شخص رمزي) ← اندفاع إلى الشيء ← الشيء ينفتح طبقات ← عودة إلى الوجه.
   لوجهك الحقيقي: python3 scripts/50_face_open.py <المشروع> <لقطة> --from … --dur 1.0  ثم أضف prefix وn أدناه. */
MOTION.scene({ id: 'table',
  setup(ctx) { const { P } = ctx; this.tb = TABLE.set(ctx);
    this.box = TABLE.layers(ctx, [{ color: '#2b3c66', h: .34, w: 1.75, d: 1.35 }, { color: P.paper, h: .26, w: 1.55, d: 1.18, rough: .7 }, { color: P.acc, h: .26, w: 1.55, d: 1.18 }, { color: P.paper, h: .26, w: 1.55, d: 1.18, rough: .7 }, { color: '#2b3c66', h: .24, w: 1.75, d: 1.35 }]);
    this.tb.st.add(this.box.g); },
  draw(t, lt, ctx) { const { at, lerp } = ctx, tb = this.tb;
    if (!TABLE.open(ctx, t, { dur: .95, to: [.84, .86] /* , prefix: 'face', n: 30 */ })) {
      const dz = at(t, .92, 1.75, 'expoOut'), op = at(t, 3, 4.1, 'linear') * (1 - at(t, 6.7, 7.2, 'cubicInOut')), cz = lerp(24, 10.4, dz) + op * 1.6 - at(t, 7.25, 7.6, 'expoIn') * 8, az = .5 + Math.sin(t * .22) * .16;
      tb.cam([Math.sin(az) * cz, lerp(6.4, 4.2, dz), Math.cos(az) * cz], [0, .95 + op * .95, 0]); tb.paint(-az * 60, 1); this.box.pose(op, .66, .5); tb.st.draw(ctx.X);
      const y = (i) => this.box.items[i].q.position.y, tag = (i, a, to, s, c) => TABLE.tag(ctx, tb.at(to[0] < 540 ? [-.8, y(i), .35] : [.85, y(i), .2]), to, s, at(t, a, a + .5) * (1 - at(t, 6.45, 6.65)), { color: c, size: 56, w: 215 });
      tag(3, 4.1, [55, 590], 'النتيجة'); tag(2, 4.6, [1015, 860], 'الخطوات', '#FF9A4D'); tag(1, 5.1, [55, 1060], 'المشكلة');
    }
    TABLE.face(ctx, t, 7.55, {}); 
    TABLE.title(ctx, t, 0, 2.5, ['ماذا يوجد', 'داخل دورتك؟'], { instant: true, hot: ['داخل'], sizes: [104, 128], y: 290 });
    TABLE.title(ctx, t, 7.75, 12, ['ابدأ بالمشكلة'], { hot: ['بالمشكلة'], sizes: [118] }); } });

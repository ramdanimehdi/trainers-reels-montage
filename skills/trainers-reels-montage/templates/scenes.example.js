/* مثال «مشاهد خاصة بالريل» (2.28) — انسخه إلى <work>/scenes.js وغيّره كله: هذه المشاهد صُنعت لموضوع وهمي
   («ورشة مجانية ممتلئة ولا أحد يشتري بعدها») لتُري الفكرة فقط: الستايل يعطي الشكل العام، والمشهد يُخترع للفكرة.
   يعمل فوق محرّك ad2 وكل إعداداته (studio · split · stage · founder · board).
   a05_build.py يضمّ scenes.js بعد body.js تلقائياً. الدليل: references/custom-scenes.md
   ⚠ النصوص والأرقام هنا وهمية. في ريل حقيقي: لا رقم ولا نتيجة لم يقلها المتحدث. */

/* 1. القاعة الممتلئة: مقاعد تمتلئ واحداً واحداً، ثم يبقى الجميع ينتظرون (دائرة انتظار) ولا أحد يشتري.
      الحقول: fullAt (امتلأت) · waitAt (ينتظرون) · zeroAt (لا أحد يشتري) */
SCENE('hall', { label: 'القاعة الممتلئة',
  draw: function (t, S) {
    var fa = D(S.fullAt, S.a + 1.2), wa = D(S.waitAt, null), za = D(S.zeroAt, null);
    enter(t, S.a + 0.05, function () { kitCard(110, 430, 860, 700, 40); T('الورشة المجانية', 540, 500, F(40, 900), NAV); }, 30);
    for (var i = 0; i < 15; i++) {
      var r = Math.floor(i / 5), c = i % 5, x = 260 + c * 140, y = 650 + r * 130, at = lerp(S.a + 0.3, fa, i / 14);
      if (t < at) continue;
      var k = back(pr(t, at, at + 0.3));
      X.save(); X.globalAlpha *= (za !== null && t > za) ? 0.35 : 1; kitPerson(x, y + (1 - k) * 30, 1.05 * k, i % 4 === 0 ? ACC : NAV); X.restore();
    }
    var zero = za !== null && t >= za;
    if (wa !== null && t >= wa && !zero) enter(t, wa, function () { kitSpin(330, 1055, 34, t, NAV); T('ينتظرون…', 620, 1058, F(44, 800), NAV); }, 16);
    if (zero) popA(t, za, 540, 1050, function () { X.rotate(-0.04); pill(0, 0, 'لا أحد اشترى', 56, 'red'); }, .4);   // داخل البطاقة: تحتها كلمة الكابشن (y 1175)
  },
  sfx: function (S, P) { P(S.fullAt, 'pop'); P(S.zeroAt, 'thud'); } });

/* 2. ثلاث رسائل في ثلاثة أيام: كل يوم فقاعة تصل، وسهم ينزل إلى شخص يرد.
      الحقول: items:[{ day, text, at }] · replyAt (يردّ) */
SCENE('msgs', { label: 'رسائل المتابعة',
  draw: function (t, S) {
    var I = S.items || [];
    I.forEach(function (m, i) {
      var at = D(m.at, S.a + 0.3 + i * 0.8), y = 470 + i * 160; if (t < at) return;
      popA(t, at, 540, y, function () { kitChip(340, 0, m.day, true, null, 38); kitBubble(-70, 0, m.text, false, 'white', 46); }, .35);
    });
    if (S.replyAt !== null && S.replyAt !== undefined && t >= S.replyAt) {
      kitArrow(540, 860, 540, 930, eo(pr(t, S.replyAt, S.replyAt + 0.3)), ACC, 7);
      popA(t, S.replyAt + 0.2, 540, 1030, function () { kitPerson(-170, 16, 1.3, ACC); kitBubble(70, -20, 'أريد التفاصيل', true, 'acc', 42); }, .35);   // فوق كلمة الكابشن
    }
  },
  sfx: function (S, P) { (S.items || []).forEach(function (m) { P(m.at, 'pop', 1); }); P(S.replyAt, 'ding'); } });

/* 3. العدّاد والشريط: كم واحداً ردّ — يصعد العدّاد ويمتلئ الشريط مع الكلام.
      الحقول: from/to (الأرقام كما قالها المتحدث) · countAt · until · label */
SCENE('replies', { label: 'من ردّ',
  draw: function (t, S) {
    var ca = D(S.countAt, S.a + 0.3), u = D(S.until, ca + 1.4), k = eo(pr(t, ca, u));
    enter(t, S.a + 0.05, function () {
      kitCard(150, 470, 780, 560, 40);
      T(S.label || 'ردّوا', 540, 560, F(40, 800), GRY);
      kitCount(t, ca, u, S.start || 0, S.end || 0, 540, 720, 190, NAV);
      kitBar(230, 880, 620, 34, k * (S.pct || 0.5), ACC);
    }, 30);
  },
  sfx: function (S, P) { P(S.countAt, 'tick'); P(S.until, 'coin', 1); } });

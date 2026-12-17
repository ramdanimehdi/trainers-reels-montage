/* عرض الحركات المختارة من معرض ماجد بهويتنا — كل مثال: n رقمنا · id اسم الحركة FX.<id> · g المجموعة · bg خلفية المثال */
const GROUPS = {
  A: ['حركات النص والهوك', 'العنوان والكلمة المفتاح'],
  B: ['البطاقات والإنفوغرافيك', 'أرقام · قوائم · عروض · واجهات'],
  C: ['حركات الكاميرا', 'على فيديو المتحدث نفسه'],
  D: ['الانتقالات', 'من المتحدث إلى لقطة الشاشة'],
  E: ['فصل الجسم', 'المتحدث مقصوصاً من خلفيته'],
  F: ['أدوات 6.11', 'ديزني · عمق الميدان · فيزياء · خط الشعرة'],
  G: ['حركات 2.11', 'نص · انتقالات · كاميرا · بيانات (83–110)'],
  H: ['الإعلان السريع 2.18', 'لصقة الهوك · مسحة شكل البراند (111–112)'],
};
const V = fx => fx.video, B = () => window.BROLL;
const gray = fx => Y => { Y.save(); Y.filter = 'grayscale(1) brightness(0.72) contrast(0.9)'; fx.video(Y); Y.restore(); };
const pop = fx => Y => { Y.save(); Y.filter = 'saturate(1.25) contrast(1.08) brightness(1.04)'; fx.video(Y); Y.restore(); };
const PR = fx => fx.person, FA = fx => () => fx.faceAt(window.VT), PA = fx => () => fx.palmAt(window.VT);
/* إطار/قصّ بوقت آخر في المختبر: وقت الحركة tt ← وقت الفيديو (الإطارات تدور كل 12 ث) */
const PAT = (fx, lt) => (Y, tt) => fx.personAt(Y, window.VT - (lt - tt)), VAT = (fx, lt) => (Y, tt) => fx.frameAt(Y, window.VT - (lt - tt));
const T = (g, d) => Object.assign({ g, dur: 3.0, bg: 'panel' }, d);
/* ⚠ كل الأرقام والأسماء هنا أمثلة للعرض فقط — في ريلك استعمل أرقام المتحدث الحقيقية فقط */
const DEMOS = [
  /* ── أ) النص والهوك ── */
  T('A', { id: 'riseUp', name: 'طلعة متتابعة', f: (fx, t) => FX.riseUp(fx, t, { text: 'النظام يبيع عنك وأنت نائم', s: 0.2, y: 820, size: 120, accent: [1], out: 2.5 }) }),
  T('A', { id: 'wordSwap', name: 'كلمة تتبدّل', f: (fx, t) => FX.wordSwap(fx, t, { lead: 'المشكلة ليست في', words: ['المحتوى', 'الأدوات', 'الوقت'], s: 0.2, every: 0.8, y: 860, size: 118 }) }),
  T('A', { id: 'focus', name: 'عدسة التركيز', f: (fx, t) => FX.focus(fx, t, { text: 'خبرتك أصل يدرّ عليك دخلاً', s: 0.2, seq: [0, 3], dwell: 1.1, y: 900, size: 110 }) }),
  T('A', { id: 'decrypt', name: 'فك الشفرة', f: (fx, t) => FX.decrypt(fx, t, { text: 'الذكاء الاصطناعي', s: 0.2, y: 960, size: 150 }) }),
  T('A', { id: 'counter', name: 'عدّاد', f: (fx, t) => FX.counter(fx, t, { value: '15', s: 0.2, y: 940, size: 300, plus: false, label: 'سنة خبرة (مثال)' }) }),
  T('A', { id: 'typewriter', name: 'آلة كاتبة', f: (fx, t) => FX.typewriter(fx, t, { text: 'اكتب لي صفحة هبوط لدورتي', s: 0.2, dur: 1.8, x: 980, y: 960, size: 74 }) }),
  T('A', { id: 'kashida', name: 'مطّ الكشيدة', f: (fx, t) => FX.kashida(fx, t, { text: 'نظام', s: 0.2, hold: 1.1, y: 1000, size: 220, w: 900 }) }),
  T('A', { id: 'rubberPop', name: 'فرقعة مطاطية', f: (fx, t) => FX.rubberPop(fx, t, { text: 'توقّف!', s: 0.3, y: 980, size: 240 }) }),
  T('A', { id: 'strokeFill', name: 'خط يرتسم ويتعبّى', f: (fx, t) => FX.strokeFill(fx, t, { text: '30 يوماً', s: 0.2, y: 1000, size: 230 }) }),
  T('A', { id: 'versus', name: 'ضد', f: (fx, t) => FX.versus(fx, t, { a: 'حضوري', b: 'أونلاين', s: 0.2, y: 960, size: 160, win: 1, winAt: 1.7 }) }),
  T('A', { id: 'joinSnap', name: 'حروف تتلاصق', f: (fx, t) => FX.joinSnap(fx, t, { text: 'مبيعات', s: 0.2, at: 1.3, y: 1000, size: 240 }) }),
  T('A', { id: 'redact', name: 'الحقيقة تنكشف', dur: 3.4, f: (fx, t) => FX.redact(fx, t, { text: 'السر ليس في المحتوى بل في النظام', s: 0.2, hide: [3, 6], at: [1.1, 1.9], y: 880, size: 96, stamp: 'الحقيقة' }) }),
  T('A', { id: 'morphWord', name: 'كلمة تذوب بكلمة', f: (fx, t) => FX.morphWord(fx, t, { from: 'فوضى', to: 'نظام', s: 0.2, at: 1.4, y: 1040, size: 300, lead: 'من الفوضى إلى' }) }),
  T('A', { id: 'echoStack', name: 'صدى الكلمة', f: (fx, t) => FX.echoStack(fx, t, { text: 'توقّف', s: 0.2, out: 2.6, size: 150, y: 900 }) }),
  T('A', { id: 'dotMorph', name: 'تحوّل النقاط', dur: 3.6, f: (fx, t) => FX.dotMorph(fx, t, { s: 0.1, out: 3.3, shapes: [{ at: 1.3, text: '15', size: 520, y: 900 }, { at: 2.7, text: 'سنة خبرة', size: 190, y: 920, hi: true }] }) }),
  T('A', { id: 'ijamDrop', name: 'نقاط تنزل', f: (fx, t) => FX.ijamDrop(fx, t, { text: 'خبرتك تستحق', s: 0.2, y: 1000, size: 200, accent: [1] }) }),

  /* ── ب) البطاقات والإنفوغرافيك ── */
  T('B', { th: 'L', id: 'notifs', name: 'إشعارات', dur: 3.4, bg: 'dim', f: (fx, t) => FX.notifs(fx, t, { items: [['اشتراك جديد', 'دورة الذكاء الاصطناعي'], ['تسجيل في الورشة', 'من المغرب العربي'], ['دفعة مكتملة', 'عبر بوابة الدفع']], s: 0.2, every: 0.8, y: 300, tag: 'الآن' }) }),
  T('B', { id: 'highlight', name: 'قلم تحديد', f: (fx, t) => FX.highlight(fx, t, { text: 'العرض هو الذي يبيع', s: 0.2, mark: 1, under: 3, y: 900, size: 120 }) }),
  T('B', { id: 'shine', name: 'لمعة', bg: 'dim', f: (fx, t) => FX.shine(fx, t, { s: 0.3, period: 1.4, draw: Y => { Y.fillStyle = '#E07A2E'; Y.beginPath(); Y.roundRect(190, 380, 700, 170, 85); Y.fill(); FXK.text(Y, 'احجز مقعدك الآن', 540, 492, { family: 'display', size: 76, color: '#fff' }); } }) }),
  T('B', { id: 'lowerThird', name: 'اسم وتعريف', bg: 'video', f: (fx, t) => FX.lowerThird(fx, t, { name: 'اسم المدرب', title: 'مدرب منذ 15 سنة', s: 0.2, out: 2.6, y: 1380 }) }),
  T('B', { id: 'checklist', name: 'قائمة صح', dur: 3.4, f: (fx, t) => FX.checklist(fx, t, { items: ['إعلان', 'صفحة هبوط', 'ويبينار', 'متابعة واتساب'], s: 0.2, every: 0.6, y: 620 }) }),
  T('B', { id: 'priceTag', name: 'بطاقة سعر', f: (fx, t) => FX.priceTag(fx, t, { old: '197', now: '97', s: 0.2, unit: '$', y: 940, label: 'سعر الإطلاق' }) }),
  T('B', { id: 'ctaPulse', name: 'زر ينبض', bg: 'video', f: (fx, t) => FX.ctaPulse(fx, t, { text: 'سجّل الآن', s: 0.2, y: 1300, tap: 1.6 }) }),
  T('B', { id: 'compare', name: 'قبل وبعد', dur: 3.4, bg: 'none', f: (fx, t) => FX.compare(fx, t, { s: 0.2, A: gray(fx), B: pop(fx), labels: ['قبل', 'بعد'] }) }),
  T('B', { id: 'ringStat', name: 'حلقة نسبة', f: (fx, t) => FX.ringStat(fx, t, { value: 29, s: 0.2, y: 860, label: 'شاهدوا أول 3 ثوانٍ' }) }),
  T('B', { id: 'barChart', name: 'أعمدة تكبر', dur: 3.4, f: (fx, t) => FX.barChart(fx, t, { data: [['الورشة', 18.6], ['أوروبا', 21.9], ['العالم', 25.4], ['الملف', 28.6]], hi: 3, s: 0.2, suffix: '%' }) }),
  T('B', { th: 'L', bg: 'light', id: 'beamConnect', name: 'شعاع الربط', dur: 3.6, f: (fx, t) => FX.beamConnect(fx, t, { s: 0.2, hub: { label: 'نظامك', icon: 'spark' }, nodes: [{ label: 'إعلان', icon: 'chat' }, { label: 'صفحة', icon: 'doc' }, { label: 'ويبينار', icon: 'cal' }, { label: 'واتساب', icon: 'mail' }, { label: 'الدفع', icon: 'sheet' }], y: 900 }) }),
  T('B', { id: 'dynamicIsland', name: 'الجزيرة تتمدد', bg: 'video', f: (fx, t) => FX.dynamicIsland(fx, t, { s: 0.2, out: 2.5, video: V(fx), title: 'اشتراك جديد', sub: 'دورة 30 يوماً', value: null, icon: 'check' }) }),
  T('B', { id: 'terminalType', name: 'طرفية', dur: 4.0, f: (fx, t) => FX.terminalType(fx, t, { s: 0.2, out: 3.7, cmd: 'claude "build my funnel"', lines: ['+ landing page', '+ email sequence', '+ checkout'], done: 'Done in 48s', note: '# النظام جاهز', y: 900 }) }),
  T('B', { id: 'lineChartDraw', name: 'خط يرتسم', dur: 3.8, f: (fx, t) => FX.lineChartDraw(fx, t, { s: 0.2, out: 3.5, data: [200, 600, 1500, 3200, 6000, 10000], title: 'المتابعون', sub: 'من 200 إلى 10 آلاف' }) }),
  T('B', { th: 'L', id: 'postCard', name: 'منشور يظهر', dur: 3.6, bg: 'dim', f: (fx, t) => FX.postCard(fx, t, { s: 0.2, out: 3.3, text: 'الخبرة وحدها لا تبيع، النظام هو الذي يبيع', name: 'اسم المدرب', handle: '@yourhandle', likes: 1200, replies: 48, reposts: 210, y: 900 }) }),
  T('B', { id: 'receiptPrint', name: 'فاتورة تُطبع', dur: 4.0, f: (fx, t) => FX.receiptPrint(fx, t, { s: 0.2, out: 3.7, items: [{ name: 'الدورة الكاملة', price: 297 }, { name: 'قوالب جاهزة', price: 97 }, { name: 'جلسة متابعة', price: 150 }], currency: '$', title: 'قيمة العرض', totalLabel: 'القيمة الكلية' }) }),
  T('B', { th: 'L', id: 'searchBar', name: 'بحث وجواب', dur: 4.0, bg: 'dim', f: (fx, t) => FX.searchBar(fx, t, { s: 0.2, out: 3.7, query: 'كيف أبيع دورتي أونلاين؟', suggestions: ['كيف أبيع دورتي أونلاين؟', 'كيف أبني صفحة هبوط', 'كيف أجذب عملاء'], pick: 0, result: { title: 'ابدأ بنظام لا بمحتوى', body: 'إعلان، صفحة، ويبينار، متابعة.' }, y: 520 }) }),
  T('B', { id: 'pointerCursor', name: 'مؤشر ينقر', dur: 3.0, bg: 'none', f: (fx, t) => FX.pointerCursor(fx, t, { s: 0.2, out: 2.8, draw: B(), from: [900, 1500], steps: [{ to: [560, 1010], dur: 0.9, click: true }] }) }),
  T('B', { id: 'pixelList', name: 'قائمة تنكشف', dur: 3.6, bg: 'video', f: (fx, t) => FX.pixelList(fx, t, { title: 'خطة الإطلاق', items: [{ text: 'العرض', at: 0.9 }, { text: 'صفحة الهبوط', at: 1.5 }, { text: 'الإعلان', at: 2.1 }, { text: 'المتابعة', at: 2.7 }], s: 0.2, out: 3.3, y: 140 }) }),
  T('B', { id: 'dotMap', name: 'خريطة نقاط', dur: 4.0, f: (fx, t) => FX.dotMap(fx, t, { s: 0.2, out: 3.6, from: [3.06, 36.75], title: 'من مدينتك إلى العالم العربي', total: { value: 5, label: 'مدن (مثال)' }, cities: [{ name: 'الدوحة', lon: 51.53, lat: 25.29, value: 120, side: 'b' }, { name: 'الرياض', lon: 46.7, lat: 24.7, value: 90, side: 'l' }, { name: 'القاهرة', lon: 31.2, lat: 30.05, value: 60, side: 't' }, { name: 'تونس', lon: 10.18, lat: 36.8, value: 40, side: 't' }, { name: 'الدار البيضاء', lon: -7.6, lat: 33.57, value: 35, side: 'b' }], y: 620 }) }),
  T('B', { id: 'glassType', name: 'كلام زجاجي', bg: 'video', f: (fx, t) => FX.glassType(fx, t, { s: 0.2, out: 2.7, draw: V(fx), text: 'الفكرة', sub: 'تتحول إلى دخل', y: 420, size: 260 }) }),

  /* ── ج) الكاميرا ── */
  T('C', { id: 'pushIn', name: 'دخلة', dur: 2.6, bg: 'none', f: (fx, t) => FX.pushIn(fx, t, { s: 0.2, dur: 1.8, to: 1.14, focus: [540, 820], draw: V(fx) }) }),
  T('C', { id: 'snapZoom', name: 'زوم الضربة', dur: 2.8, bg: 'none', f: (fx, t) => FX.snapZoom(fx, t, { s: 0.6, to: 1.25, focus: [540, 820], back: 2.0, draw: V(fx) }) }),
  T('C', { id: 'shake', name: 'رجّة', dur: 2.2, bg: 'none', f: (fx, t) => FX.shake(fx, t, { s: 0.6, draw: V(fx) }) }),
  T('C', { id: 'handheld', name: 'كاميرا باليد', dur: 2.6, bg: 'none', f: (fx, t) => FX.handheld(fx, t, { s: 0, draw: V(fx) }) }),
  T('C', { id: 'kenBurns', name: 'كين بيرنز', dur: 3.0, bg: 'none', f: (fx, t) => FX.kenBurns(fx, t, { s: 0, dur: 3, from: [540, 960, 1.0], to: [600, 960, 1.35], draw: B() }) }),
  T('C', { id: 'punchCut', name: 'كاميرا ثانية', dur: 3.0, bg: 'none', f: (fx, t) => FX.punchCut(fx, t, { s: 0.5, out: 2.6, draw: V(fx), face: FA(fx), third: 1.6 }) }),
  T('C', { id: 'swishSettle', name: 'سحبة وتستقر', dur: 2.0, bg: 'none', f: (fx, t) => FX.swishSettle(fx, t, { s: 0.3, draw: V(fx) }) }),
  T('C', { id: 'phoneMockup', name: 'الفيديو داخل الجوال', dur: 3.4, bg: 'none', f: (fx, t) => FX.phoneMockup(fx, t, { s: 0.2, out: 2.9, video: V(fx), title: 'ريلز', handle: '@yourhandle' }) }),
  T('C', { id: 'tilt3D', name: 'ميلة الفصل', dur: 3.2, bg: 'none', f: (fx, t) => FX.tilt3D(fx, t, { s: 0.2, out: 2.5, video: V(fx), title: 'المرحلة الثانية', num: '2' }) }),

  /* ── د) الانتقالات (من المتحدث إلى لقطة الشاشة) ── */
  ...[['whip', 'سحبة', {}], ['glitch', 'قلتش', {}], ['slideOver', 'كرت يغطي', {}], ['lightLeak', 'تسريب ضوء', {}], ['iris', 'فتحة دائرية', { at: [540, 1450] }],
     ['crossZoom', 'زوم مدموج', {}], ['flip', 'قلبة', {}], ['scanLine', 'خط المسح', {}], ['pageTurnRTL', 'صفحة كتاب عربي', {}], ['nuqtaCurtain', 'ستارة نقاط القلم', { from: [540, 900] }], ['dipFade', 'غمضة لون', {}]]
    .map(([id, name, o]) => T('D', { id, name, dur: 2.4, bg: 'none', f: (fx, t) => FX[id](fx, t, Object.assign({ s: 0.8, A: V(fx), B: B() }, o)) })),
  /* ── هـ) فصل الجسم (القصّ من bodytrack.py) ── */
  T('E', { id: 'frameBreak', name: 'كسر الإطار', dur: 3.4, bg: 'none', f: (fx, t) => FX.frameBreak(fx, t, { s: 0.2, out: 3.1, person: PR(fx), video: V(fx), text: 'خارج الصندوق' }) }),
  T('E', { id: 'orbit', name: 'مدار', dur: 3.8, bg: 'none', f: (fx, t) => FX.orbit(fx, t, { s: 0.2, out: 3.5, person: PR(fx), video: V(fx), words: ['إعلان', 'صفحة', 'ويبينار', 'متابعة', 'بيع', 'نظام'], hi: 5 }) }),
  T('E', { id: 'lightRays', name: 'أشعة من ورائك', dur: 3.0, bg: 'none', f: (fx, t) => FX.lightRays(fx, t, { s: 0.2, out: 2.7, person: PR(fx), video: V(fx), at: [540, 760] }) }),
  T('E', { id: 'girihBloom', name: 'زخرفة تتفتح خلفك', dur: 3.2, bg: 'none', f: (fx, t) => FX.girihBloom(fx, t, { s: 0.2, out: 2.9, person: PR(fx), video: V(fx), at: [540, 760] }) }),
  T('E', { id: 'rimOutline', name: 'خط حولك', dur: 3.0, bg: 'none', f: (fx, t) => FX.rimOutline(fx, t, { s: 0.2, out: 2.7, person: PR(fx), video: V(fx) }) }),
  T('E', { id: 'doodleBoil', name: 'رسومات ترجف', dur: 3.0, bg: 'none', f: (fx, t) => FX.doodleBoil(fx, t, { s: 0.2, out: 2.7, person: PR(fx), video: V(fx), text: 'انتبه!' }) }),
  T('E', { id: 'uiWorld', name: 'عالم الواجهات', dur: 3.6, bg: 'none', f: (fx, t) => FX.uiWorld(fx, t, { s: 0.2, out: 3.3, person: PR(fx), video: V(fx), panels: [{ type: 'search', text: 'كيف أبدأ؟', x: 540, y: 330, z: 0.55 }, { type: 'stat', text: '+38%', x: 230, y: 640, z: 0.7 }, { type: 'toggle', text: 'النشر التلقائي', x: 820, y: 760, z: 0.8 }, { type: 'chat', text: 'كم سعر الدورة؟', x: 240, y: 1120, z: 1.1 }, { type: 'notif', text: 'اشتراك جديد', x: 830, y: 1260, z: 1.2 }] }) }),
  T('E', { id: 'headlineWall', name: 'جدار العناوين', dur: 3.8, bg: 'none', f: (fx, t) => FX.headlineWall(fx, t, { s: 0.2, out: 3.5, person: PR(fx), video: V(fx), items: ['الذكاء الاصطناعي يغيّر التدريب', 'الدورات المسجّلة تنتشر', 'المدرب يحتاج نظاماً', 'المحتوى وحده لا يكفي', 'من يبدأ الآن يسبق'] }) }),
  T('E', { id: 'coverStory', name: 'غلاف مجلة', dur: 3.6, bg: 'none', f: (fx, t) => FX.coverStory(fx, t, { s: 0.2, out: 3.3, person: PR(fx), video: V(fx), title: 'مسيرة مدرب', issue: 'العدد 1 · نوفمبر 2026', lines: [['15', 'سنة في التدريب (مثال)'], ['5', 'مدن (مثال)'], ['النظام', 'يبيع عنك']], big: 'خبرتك تستحق' }) }),
  T('E', { id: 'couchWall', name: 'جدار المنشورات', dur: 3.8, bg: 'none', f: (fx, t) => FX.couchWall(fx, t, { s: 0.2, out: 3.5, person: PR(fx), video: V(fx), handle: '@yourhandle', posts: [['الخبرة لا تبيع', '12K'], ['السر', '48K'], ['قبل وبعد', '9K'], ['كيف بدأت', '31K'], ['الأداة', '22K'], ['خطئي', '64K'], ['السؤال', '7K'], ['الخطة', '18K'], ['النتيجة', '120K']] }) }),
  T('E', { id: 'greenScreen', name: 'أنت أمام الصفحة', dur: 3.6, bg: 'none', f: (fx, t) => FX.greenScreen(fx, t, { s: 0.2, out: 3.3, person: PR(fx), video: V(fx), source: B(), scroll: 120 }) }),
  T('E', { id: 'paperCut', name: 'قصاصة ورق', dur: 3.2, bg: 'none', f: (fx, t) => FX.paperCut(fx, t, { s: 0.2, out: 2.9, person: PR(fx), video: V(fx), text: 'خبرتك' }) }),
  T('E', { id: 'stickerFreeze', name: 'ستيكر', dur: 3.2, bg: 'none', f: (fx, t) => FX.stickerFreeze(fx, t, { s: 0.3, out: 2.9, person: PR(fx), personAt: PAT(fx, t), video: V(fx), videoAt: VAT(fx, t), text: 'توقّف!' }) }),
  T('E', { id: 'cloneTrio', name: 'نسخ منّي', dur: 3.4, bg: 'none', f: (fx, t) => FX.cloneTrio(fx, t, { s: 0.2, out: 3.1, person: PR(fx), personAt: PAT(fx, t), video: V(fx), videoAt: VAT(fx, t), labels: ['المتردد', 'المستهلك', 'المنفّذ'] }) }),
  T('E', { id: 'motionEcho', name: 'صدى الحركة', dur: 2.0, bg: 'none', f: (fx, t) => FX.motionEcho(fx, t, { s: 0.6, draw: V(fx), videoAt: VAT(fx, t), person: PR(fx), personAt: PAT(fx, t) }) }),
  T('E', { id: 'speechBubble', name: 'فقاعة كلام', dur: 3.2, bg: 'none', f: (fx, t) => { fx.video(fx.X); FX.speechBubble(fx, t, { s: 0.2, out: 2.9, text: 'قلتُ لنفسي: يكفي تأجيلاً', face: FA(fx), accent: [3] }); } }),
  T('E', { id: 'bodyFollow', name: 'الكاميرا تلحقك', dur: 3.0, bg: 'none', f: (fx, t) => FX.bodyFollow(fx, t, { s: 0, draw: V(fx), face: FA(fx) }) }),
  T('E', { id: 'palmHold', name: 'بكفّك', dur: 2.2, bg: 'none', vt: lt => 10.0 + lt * 0.9, f: (fx, t) => FX.palmHold(fx, t, { s: 0, out: 2.1, palm: PA(fx), video: V(fx), value: '97', label: '$' }) }),
  /* ── و) أدوات 6.11: مبادئ ديزني (fx.D) · عمق الميدان (FX.depth) · فيزياء Rapier (fx.physics) · خط الشعرة (FXK.HL) ── */
  T('F', { id: 'D.move', name: 'ديزني: تمهيد وتجاوز', dur: 3.4, f: (fx, t) => { const X = fx.X, D = fx.D, P = fx.P, L = ['العرض', 'الفانل', 'المتابعة'];
    FXK.text(X, 'خطّي', 790, 470, { family: 'body', weight: 700, size: 50, color: P.mut }); FXK.text(X, 'ديزني', 290, 470, { family: 'body', weight: 700, size: 50, color: P.acc });
    X.save(); X.strokeStyle = 'rgba(154,166,189,.25)'; X.lineWidth = 2; X.setLineDash([8, 10]); X.beginPath(); X.moveTo(540, 430); X.lineTo(540, 1500); X.stroke(); X.restore();
    L.forEach((w, i) => { const y = 640 + i * 260;
      const kl = fx.at(t, 0.5 + i * 0.12, 0.5 + i * 0.12 + 0.55, k => k), xl = FXK.lerp(1300, 790, kl);
      const kd = D.move(t, { at: 0.5 + D.stagger(i, 3, { feel: 'playful' }), dur: 0.55, feel: 'playful' }), xd = FXK.lerp(-260, 290, kd), sq = D.squash(t, { at: 0.5 + D.stagger(i, 3, { feel: 'playful' }) + 0.34, amount: 0.12, axis: 'x' });
      [[xl, 1, 1, P.mut], [xd, sq.sx, sq.sy, P.acc]].forEach(([x, sx, sy, c]) => { X.save(); X.translate(x, y); X.scale(sx, sy); X.fillStyle = 'rgba(248,247,244,.07)'; X.strokeStyle = c; X.lineWidth = 4; X.beginPath(); X.roundRect(-200, -80, 400, 160, 30); X.fill(); X.stroke();
        FXK.text(X, w, 0, 22, { family: 'display', size: 64, color: P.ink }); X.restore(); }); }); } }),
  T('F', { id: 'D.squash', name: 'ديزني: ضغط ومط', dur: 3.0, f: (fx, t) => { const X = fx.X, D = fx.D, P = fx.P, hits = [0.85, 1.45, 1.85], fl = 1180;
    const y = fx.kf(t, [[0.3, 300], [0.85, fl, 'quadIn'], [1.15, fl - 300, 'quadOut'], [1.45, fl, 'quadIn'], [1.65, fl - 110, 'quadOut'], [1.85, fl, 'quadIn']]);
    let sq = { sx: 1, sy: 1 }; hits.forEach((h, i) => { if (t >= h - 0.12) sq = D.squash(t, { at: h, amount: [0.28, 0.16, 0.08][i] }); });
    X.save(); X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.ellipse(540, fl + 150, 210 * (0.55 + 0.45 * (y / fl)), 26, 0, 0, Math.PI * 2); X.fill(); X.restore();
    X.save(); X.translate(540, y + 140); X.scale(sq.sx, sq.sy); X.translate(0, -140); X.fillStyle = P.acc; X.beginPath(); X.roundRect(-250, -140, 500, 280, 60); X.fill();
    FXK.text(X, 'أول بيعة!', 0, 38, { family: 'display', size: 104, color: '#0D162A' }); X.restore();
    hits.forEach((h, i) => { if (t >= h) fx.cue('thud', h, { id: 'sq' + i, g: [0.05, 0.03, 0.015][i] }); }); } }),
  T('F', { id: 'D.arc', name: 'ديزني: أقواس ومتابعة', dur: 3.0, f: (fx, t) => { const X = fx.X, D = fx.D, P = fx.P, a = [180, 1350], b = [880, 560];
    X.save(); X.strokeStyle = P.mut; X.lineWidth = 4; X.setLineDash([6, 12]); X.beginPath(); for (let k = 0; k <= 1.001; k += 0.04) { const q = D.arc(a, b, k, 0.3); k ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1]); } X.stroke(); X.restore();
    FXK.text(X, 'عميل', a[0], a[1] + 120, { family: 'body', weight: 700, size: 52, color: P.mut }); FXK.text(X, 'المنتج', b[0], b[1] - 110, { family: 'body', weight: 700, size: 52, color: P.acc });
    for (let i = 6; i >= 0; i--) { const lt = D.lag(t, i, { lag: 0.06 }), k = D.curves.move(fx.prog(lt, 0.4, 1.6)), q = D.arc(a, b, k, 0.3);
      X.save(); X.globalAlpha = 1 - i * 0.12; X.fillStyle = i ? P.hi : P.acc; X.beginPath(); X.arc(q[0], q[1], 46 - i * 5, 0, Math.PI * 2); X.fill(); X.restore(); }
    X.save(); X.strokeStyle = P.acc; X.lineWidth = 6; X.beginPath(); X.arc(b[0], b[1], 70 + 14 * D.secondary(t, 1.6, { amp: 1 }), 0, Math.PI * 2); X.stroke(); X.restore(); } }),
  T('F', { id: 'depth', name: 'عمق الميدان', dur: 3.6, bg: 'none', f: (fx, t) => { const P = fx.P, card = (Y, w, y, s, c, sz) => { Y.save(); Y.translate(540, y); Y.scale(s, s); Y.fillStyle = 'rgba(13,22,42,.92)'; Y.strokeStyle = c; Y.lineWidth = 5; Y.beginPath(); Y.roundRect(-330, -110, 660, 220, 40); Y.fill(); Y.stroke(); FXK.text(Y, w, 0, sz * 0.34, { family: 'display', size: sz, color: P.ink }); Y.restore(); };
    FX.depth(fx, t, { layers: [
      { z: 1.4, draw: Y => { fx.video(Y); Y.fillStyle = 'rgba(13,22,42,.45)'; Y.fillRect(0, 0, 1080, 1920); } },
      { z: 1, name: 'b', draw: Y => card(Y, 'المحتوى', 620, 0.78, P.mut, 92) },
      { z: 0.5, name: 'm', draw: Y => card(Y, 'العرض', 960, 0.9, P.hi, 100) },
      { z: 0, name: 'f', draw: Y => card(Y, 'النظام', 1320, 1.05, P.acc, 112) } ],
      focus: [[0.3, 'b'], [1.2, 'm', 'expoInOut'], [2.3, 'f', 'expoInOut']], aperture: 30 }); } }),
  T('F', { id: 'physics', name: 'فيزياء: المهام تتراكم', dur: 3.8, setup: fx => { const W = ['المحتوى', 'الإعلانات', 'الفانل', 'المتابعة', 'التسليم', 'الأتمتة', 'الرسائل', 'التصميم'];
      return fx.physics({ dur: 4, gravity: [0, 2600], floor: 1640, walls: [80, 1000], bodies: W.map((w, i) => ({ type: 'word', text: w, size: 78, fill: i % 3 === 0 ? fx.P.acc : 'rgba(248,247,244,.12)', color: i % 3 === 0 ? '#0D162A' : fx.P.ink, x: 300 + (i * 173) % 480, y: -150, angle: (i % 2 ? -1 : 1) * 0.25, spin: (i % 2 ? 1.5 : -1.2), at: 0.25 + i * 0.24, restitution: 0.3, squash: 0.14 })) }); },
    f: (fx, t, ph) => { FXK.text(fx.X, 'كل هذا فوقك؟', 540, 400, { family: 'display', size: 120, color: fx.P.ink }); if (ph) { ph.draw(fx.X, t); FXK.physicsCues(fx, ph, 0, { name: 'thud', min: 500 }); } } }),
  T('F', { id: 'HL.solid', name: 'خط الشعرة: مجسّمات', dur: 3.4, th: 'L', bg: 'light', f: (fx, t) => { const X = fx.X, H = FXK.HL, P = fx.P; H.grid(X, { alpha: 0.5 }, fx);
    const Pp = H.iso({ x: 430, y: 1180, scale: 1.15 }), L = [['المحتوى', 0], ['الفانل', 1], ['العرض', 2]];
    L.forEach(([w, i]) => { const k = H.settle(fx.prog(t, 0.3 + H.stagger(i, 0) * 6, 0.3 + H.stagger(i, 0) * 6 + H.DUR)), z0 = i * 70, lift = (1 - k) * 160;
      if (k > 0) H.solid(X, Pp, { x0: -200 + i * 40, y0: -200 + i * 40, x1: 200 - i * 40, y1: 200 - i * 40, z0: z0 + lift, z1: z0 + 56 + lift, r: 26 }, { k, hi: i === 2 ? 'top' : false }, fx);
      const q = Pp(260 - i * 40, 0, z0 + 28); if (k > 0.6) { H.guide(X, [q, [q[0] + 110, q[1]]], { k: fx.prog(t, 1.2 + i * 0.2, 1.7 + i * 0.2) }, fx); FXK.text(X, w, q[0] + 215, q[1] + 18, { family: 'body', weight: 700, size: 50, color: i === 2 ? P.acc : P.ink, alpha: fx.prog(t, 1.4 + i * 0.2, 1.8 + i * 0.2) }); } });
    FXK.text(X, 'النظام طبقات', 540, 430, { family: 'display', size: 110, color: P.ink }); } }),
  T('F', { id: 'HL.ui', name: 'خط الشعرة: واجهة ترتسم', dur: 3.2, th: 'L', bg: 'light', f: (fx, t) => { const X = fx.X, H = FXK.HL, P = fx.P; H.grid(X, { alpha: 0.5 }, fx);
    H.ui(X, H.flat({ x: 330, y: 520 }), { w: 420, h: 860, k: fx.prog(t, 0.2, 2.2), rows: 4, hiRow: 'cta' }, fx);
    const a = fx.prog(t, 2.0, 2.5); FXK.text(X, 'زر واحد واضح', 540, 1560, { family: 'display', size: 96, color: P.ink, alpha: a }); FXK.text(X, 'صفحة البيع', 540, 420, { family: 'body', weight: 700, size: 56, color: P.acc, alpha: fx.prog(t, 0.2, 0.6) }); } }),
  /* ── ز) حركات 2.11: كانت في moves.js بلا مثال ولا رقم عندنا (83–110) ── */
  T('G', { id: 'blurIn', name: 'ضباب يصفى', f: (fx, t) => FX.blurIn(fx, t, { text: 'خبرتك تستحق نظاماً', s: 0.2, y: 900, size: 130, accent: [2], out: 2.6 }) }),
  T('G', { id: 'scrollReveal', name: 'كشف بالقراءة', dur: 3.2, f: (fx, t) => FX.scrollReveal(fx, t, { text: 'كل كلمة تصحو حين تقولها', s: 0.5, step: 0.38, y: 900, size: 110, accent: [1] }) }),
  T('G', { id: 'wordDrop', name: 'كلمات تسقط', f: (fx, t) => FX.wordDrop(fx, t, { text: 'ابدأ اليوم', s: 0.2, y: 940, size: 180, accent: [1], out: 2.6 }) }),
  T('G', { id: 'warpWave', name: 'موجة', f: (fx, t) => FX.warpWave(fx, t, { text: 'تدفق هادئ للعملاء', s: 0.2, out: 2.6, y: 920, size: 130 }) }),
  T('G', { id: 'wordPath', name: 'مسار الكلمات', dur: 3.6, f: (fx, t) => FX.wordPath(fx, t, { words: ['فكرة', 'عرض', 'صفحة', 'بيع'], s: 0.2, every: 0.8, size: 150 }) }),
  T('G', { id: 'qalamWrite', name: 'القلم يكتب', dur: 3.4, f: (fx, t) => FX.qalamWrite(fx, t, { text: 'نظام', s: 0.2, y: 980, size: 260, out: 3.1 }) }),
  T('G', { id: 'kufiGrid', name: 'كوفي مربع', dur: 3.6, f: (fx, t) => FX.kufiGrid(fx, t, { text: 'بيع', s: 0.2, y: 960, out: 3.3 }) }),
  T('G', { id: 'videoText', name: 'الفيديو داخل الكلمة', dur: 3.4, bg: 'none', f: (fx, t) => { fx.X.fillStyle = fx.P.bg; fx.X.fillRect(0, 0, 1080, 1920); if (t < 2.6) FX.videoText(fx, t, { text: 'أنت', s: 0.2, out: 2.0, video: V(fx) }); else fx.video(fx.X); } }),
  ...[['softWipe', 'مسحة ناعمة', {}], ['zoomWipe', 'اندفاع ثم مسح', {}], ['dotZoom', 'زوم داخل النقطة', { dot: [540, 1100] }], ['clockWipe', 'عقرب الساعة', {}], ['slices', 'شرائح', {}],
      ['glassLens', 'عدسة زجاج', {}], ['doorway', 'باب ينفتح', {}], ['lumaMelt', 'ذوبان الضوء', {}], ['bentoCut', 'قص البنتو', {}]]
    .map(([id, name, o]) => T('G', { id, name, dur: 2.8, bg: 'none', f: (fx, t) => FX[id](fx, t, Object.assign({ s: 0.8, A: V(fx), B: B() }, o)) })),
  T('G', { id: 'pullOut', name: 'طلعة للخلف', dur: 2.6, bg: 'none', f: (fx, t) => FX.pullOut(fx, t, { s: 0.2, dur: 1.8, from: 1.3, focus: [540, 760], draw: V(fx) }) }),
  T('G', { id: 'rackFocus', name: 'تحويل الفوكس', dur: 2.6, bg: 'none', f: (fx, t) => FX.rackFocus(fx, t, { s: 0.6, dur: 1.2, to: 'front', back: V(fx), front: Y => { Y.fillStyle = fx.P.acc; Y.beginPath(); Y.roundRect(240, 1300, 600, 170, 85); Y.fill(); FXK.text(Y, 'سجّل الآن', 540, 1410, { family: 'display', size: 80, color: '#fff' }); } }) }),
  T('G', { id: 'parallax', name: 'بارالاكس', dur: 2.8, bg: 'none', f: (fx, t) => FX.parallax(fx, t, { s: 0.1, dur: 2.6, layers: [{ depth: 0.2, draw: V(fx) }, { depth: 1, draw: Y => FXK.text(Y, 'العمق', 540, 520, { family: 'display', size: 170, color: fx.P.ink }) }] }) }),
  T('G', { id: 'dollyZoom', name: 'دولي زوم', dur: 2.8, bg: 'none', f: (fx, t) => FX.dollyZoom(fx, t, { s: 0.3, dur: 2.2, back: B(), front: Y => { Y.fillStyle = fx.P.acc; Y.beginPath(); Y.arc(540, 960, 160, 0, 6.2832); Y.fill(); }, dir: 'in' }) }),
  T('G', { id: 'craneUp', name: 'رافعة', dur: 3.6, bg: 'none', f: (fx, t) => FX.craneUp(fx, t, { s: 0.3, at: 2.4, video: V(fx), cards: [{ label: 'العرض', icon: 'doc' }, { label: 'الصفحة', icon: 'sheet' }, { label: 'المتابعة', icon: 'mail' }, { label: 'الإعلان', icon: 'chat' }, { label: 'الدفع', icon: 'cal' }, { label: 'التسليم', icon: 'check' }, { label: 'الأتمتة', icon: 'spark' }, { label: 'الويبينار', icon: 'cal' }] }) }),
  T('G', { id: 'ramp', name: 'تبطيء الضربة', dur: 3.0, bg: 'none', f: (fx, t) => FX.snapZoom(fx, FX.ramp(t, { hit: 1.2 }), { s: 1.0, to: 1.3, focus: [540, 820], back: 2.4, draw: V(fx) }) }),
  T('G', { id: 'explode', name: 'تفكيك الطبقات', dur: 4.0, f: (fx, t) => FX.explode(fx, t, { s: 0.2, out: 3.6, n: 4, labels: [{ i: 0, text: 'العرض', at: 1.2, side: 'r' }, { i: 2, text: 'المتابعة', at: 1.8, side: 'l' }, { i: 3, text: 'الإعلان', at: 2.4, side: 'r' }] }) }),
  T('G', { id: 'flowLines', name: 'تيار الخطوط', dur: 4.0, f: (fx, t) => FX.flowLines(fx, t, { s: 0.1, out: 3.7, n: 1800, shapes: [{ at: 1.9, text: '30', size: 520, y: 900 }] }) }),
  T('G', { id: 'liquidDrops', name: 'قطرات تنقسم', dur: 4.0, f: (fx, t) => FX.liquidDrops(fx, t, { s: 0.1, out: 3.7, stages: [{ at: 1.0, texts: ['خبرتك'] }, { at: 2.3, texts: ['دورة', 'استشارة', 'عضوية'] }] }) }),
  T('G', { id: 'voxelBuild', name: 'مكعبات تنبني', dur: 4.0, f: (fx, t) => FX.voxelBuild(fx, t, { s: 0.1, out: 3.6, shapes: [{ at: 1.6, text: '97' }] }) }),
  T('G', { id: 'asciiReveal', name: 'حروف ترسم الصورة', dur: 3.6, f: (fx, t) => FX.asciiReveal(fx, t, { s: 0.1, out: 3.4, draw: V(fx), at: 1.4, y: 960, w: 860 }) }),

  /* ── ح) الإعلان السريع 2.18 (من ماجد 6.13) ── */
  T('H', { id: 'hookCrash', name: 'لصقة الهوك', dur: 3.0, bg: 'none', f: (fx, t) => FX.hookCrash(fx, t, { s: 0, punch: 1.4, focus: [540, 900], punchFocus: [540, 760], draw: V(fx) }) }),
  T('H', { id: 'shapeWipe', name: 'مسحة شكل البراند', dur: 2.6, bg: 'none', f: (fx, t) => { if (!FX.shapeWipe(fx, t, { s: 1.3, shape: 'hex', mode: 'up', A: V(fx), B: B() })) (t < 1.3 ? V(fx) : B())(fx.X); } }),
];
DEMOS.forEach((d, i) => d.n = i + 1);

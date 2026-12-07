/* إعداد جاهز: ستايل «لوحة التحقيق» فوق محرّك ad2 (templates/motion-body.ad2.js).
   الاستعمال:  python3 scripts/audio-reel/ad2_style.py board <work>   ← يكتب <work>/body.js = المحرك + هذا الإعداد
   ثم عدّل STYLE في body.js: ضع كلمات الكابشن بدل الثواني، وصورك في <work>/img/ بدل الأيقونات.
   البناء: لوحة فلين لمن تتكلم عنه ← وجه بملصقات ← محادثة على ورق ← بطاقات مثبتة ← لوحة ثانية ← وجه بختم.
   ⚠ الأسماء والنصوص هنا أمثلة وهمية. لا تضع اسم شخص حقيقي أو حسابه أو صورته إلا بإذنه، ولا رقماً لم يقله المتحدث.
   الدليل: references/board-style.md */
var STYLE = {
  hook: ['من هو', 'أفضل مدرب تعرفه؟'],     // هوك الشاشة: 6 كلمات أو أقل، مختلف عن المنطوق
  tr: 'soft',                                // الدافئة ← الدافئة تقفز أفقياً (whip) تلقائياً
  face: { shade: 0.6 },
  capMark: 'pill',
  scenes: [
    /* 1. الوجه + ملصقات حول الرأس تطير حين ينتقل الكلام */
    { type: 'face', zoom: 1.0, items: [{ type: 'stickers', icons: ['chart', 'page', 'check', 'bulb'], at: 2.2, flyAt: 4.6 }] },
    /* 2. لوحة التحقيق: صورة + قصاصة الاسم + ختم، ثم صورة ثانية بكلمات على ورق ممزق، والخيط الأحمر يربطهما */
    { type: 'board', from: 5.0, items: [
      { kind: 'photo', icon: 'user', label: '@example', at: 5.3 },             // لصورة حقيقية: src بمسار صورة داخل img/
      { kind: 'slip', near: true, text: 'المدرب', sub: 'التسويق الرقمي', at: 5.9 },
      { kind: 'stamp', near: true, text: 'تجربة حقيقية', at: 7.0 },
      { kind: 'photo', icon: 'user', label: '@example2', at: 8.2 },
      { kind: 'word', near: true, dy: 470, text: 'يبني', size: 64, at: 8.8 },
      { kind: 'word', near: true, dy: 110, dx: 50, text: 'نظام بيع', tone: 'acc', at: 9.2 },
      { kind: 'word', near: true, dy: 110, dx: -40, text: 'يعمل وحده', size: 64, at: 9.6 }] },
    /* 3. الوجه + صور صغيرة وورقة بسهم */
    { type: 'face', from: 11.0, zoom: 1.12, items: [{ type: 'polaroids', at: 11.4, items: [{ icon: 'user' }, { icon: 'users' }, { icon: 'star' }], note: { text: 'السر هنا', at: 12.2 } }] },
    /* 4. محادثة على ورق برتقالي: رسالة العميل ← «يكتب…» ← رد */
    { type: 'phone', from: 14.0, name: 'عميل محتمل', msgs: [
      { text: 'السلام عليكم', at: 14.8 },
      { text: 'وعليكم السلام، تفضل', me: true, at: 15.9 },
      { text: 'كيف أبدأ دورتي الأولى؟', at: 17.3 },
      { text: 'أرسلت لك الخطوات', me: true, at: 18.6 }] },
    /* 5. بطاقات مثبتة على خطوط: ما يحتاجه المشروع */
    { type: 'pinned', from: 20.0, cards: [
      { icon: 'target', label: 'العرض', at: 20.4 }, { icon: 'mega', label: 'الإعلان', at: 21.3 }, { icon: 'chat', label: 'المتابعة', at: 22.2 }] },
    /* 6. لوحة ثانية قصيرة */
    { type: 'board', from: 23.5, items: [{ kind: 'slip', text: 'الخطوة الأولى', size: 80, at: 23.8 }, { kind: 'note', near: true, dx: 150, dy: 300, text: 'ابدأ اليوم', tone: 'white', at: 24.8 }] },
    /* 7. الوجه + ختم + كلمة كبيرة للإغلاق */
    { type: 'face', from: 26.5, items: [{ type: 'bigword', text: 'ابدأ', at: 27.0, y: 300 }, { type: 'stamp', text: 'جاهز', at: 28.2, x: 820, y: 520, scale: 0.8 }] }
  ],
  cover: { frame: 1, title: ['من هو', 'أفضل مدرب تعرفه؟'] }
};

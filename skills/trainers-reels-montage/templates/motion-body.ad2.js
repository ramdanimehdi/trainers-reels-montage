/* ستايل «الإعلان: وجه + شاشات موشن» لإعلان أو ريل فيه وجه المتحدث — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   يتبادل وجه المتحدث (نحو ثلث المدة) مع شاشات موشن كاملة بخلفيتين تتناوبان (داكنة بتدرّج وبقع ضوء، وفاتحة).
   النص الكبير هو الكابشن: يدخل كلمة كلمة من تمويه، والكلمة المفتاحية على شريحة بلون الهوية.
   أنواع المشاهد: face · switch · cards · hub · steps · tools · shot · profile · notifs · checklist · number · button
                  · chase (تلاحق العملاء واحداً واحداً) · attract (يأتون إليك) · diagram («كيف يشتغل»: قطعة وأجزاء بخطوط إشارة)
                  · board (لوحة تحقيق: بولارويد وقصاصات وختم وخيط أحمر، والكاميرا تقفز بينها) · phone (محادثة في جوال على ورق)
                  · pinned (بطاقات بشريط لاصق تنزلق واحدة واحدة) · endcard (شاشة سوداء «اضغط / الرابط بالأسفل» وأسهم تنزل).
   ستايل «المؤسس يحكي» (إعلان قصة مباشر للكاميرا): STYLE.capStyle='plain' · capWords · hookStyle='boxes' · autoPunch — references/founder-style.md.
   الخلفية bg: 'dark' · 'light' · 'blueprint' (كحلي بشبكة قياس وخطوط بيضاء) · 'hairline' (كريمي، خط رفيع واحد، البرتقالي على الخط المهم فقط)
               · 'cork' (فلين) · 'paper' (ورق برتقالي بفنجان وورقة نبات) · 'stripes' (خطوط صفراء برتقالية) — ستايل «لوحة التحقيق»: references/board-style.md.
   فوق الوجه أيضاً: stickers (أوراق لاصقة حول الرأس، flyAt لتطير) · stamp (ختم يُضرب) · polaroids (صور صغيرة + ورقة بسهم) · bigword (كلمة كبيرة).
   الشاشة المقسومة الحيّة (2.30): look:'night' · head.box · split.pop (الرأس يبرز فوق النافذة، يحتاج face.mask) · مشاهد arc · branch · gauge · versus · wires · spot · notes في templates/ad2-styles/split2.js
   الشاشة المقسومة: split:true على أي مشهد (أو STYLE.splitAll) ← الرسم أعلى والمتحدث في نافذة مستديرة أسفل · head عنوان المشهد · split:{top,h,focus,capY}
               وأنواعها: doc · glass · meter · phones · pills · comment — ستايل «الشاشة المقسومة»: references/split-style.md.
   الاستوديو (2.14): look:'floor' أرضية فاتحة بمنظور · win: wide|card|circle|frame لكل مشهد مع morph:true · head.hl/red/small · tag مؤثر صوتي فوق العنوان
               وأنواعها: wave · pack · level · eq · burst · ring — ستايل «الاستوديو»: references/studio-style.md.
   oneText:true (2.19.1): الكابشن أو كلمات الشاشة، لا الاثنان — يختفي الكابشن آلياً ما دام فوق الوجه عنصر ظاهر.
   الكرسي الأبيض (2.19): seamless (لقطة واحدة) · face.light · cam (كاميرا واحدة بزوم وwhip) · face.mask وعناصر hw · rec · phones · stepper · count · num · vs · ribbon · chart · place · ok · pix · dots · behind
               — ستايل «الكرسي الأبيض»: references/stage-style.md.
   الانتقال tr: soft (الافتراضي) · cut · whip · iris · blinds · slices · clock · flash · dip · glitch · softwipe · zoomwipe.
   رسم اليد: marks:[…] على أي مشهد (دائرة · خط تحت · سهم · صح · خطأ · إطار) ترتسم مع الكلام وترتجف قليلاً كقلم حقيقي،
             وSTYLE.capMark = 'circle' | 'underline' يرسم الكلمة الساخنة في الكابشن بقلم بدل الشريحة.
   مشاهد خاصة بالريل (2.28): SCENE('اسم', {draw, sfx, label}) في <work>/scenes.js + عدّة kitCard · kitChip · kitPerson · kitAd · kitArrow · kitSpin · kitBubble · kitCount · kitBar
               — الستايل نقطة بداية: references/custom-scenes.md.
   الدليل: references/ad2-style.md.
   التوقيت من الكلام: كل حقل at/until/from أو ينتهي بـAt هو كلمة من الكابشن: 'كلمة' · 'كلمة+' (نهايتها) · ['كلمة', بعد-كلمة-أخرى] · أو رقم بالثواني.
   الاستعمال: python3 scripts/audio-reel/ad2_build.py <work>  ثم  node scripts/audio-reel/ad2_render.js <work> preview 0 5 10 …
   النص الافتراضي أدناه إعلان لمنتج وهمي («دليل المدرب») مكتوب ليُجرَّب مع النص التجريبي في الدليل. */
var STYLE = {
  hook: ['ابدأ مشروعك التدريبي', 'في 5 خطوات'],          // هوك الشاشة: سطر عادي ثم سطر داخل شريحة (6 كلمات أو أقل)، يظهر من أول فريم فوق الوجه
  tr: 'soft',            // الانتقال بين المشاهد: 'soft' ترانزيشن قصير (مسح برتقالي · زوم · دفع) — أو 'cut' — أو نوع واحد للكل (whip · iris · blinds…). ويجوز tr لكل مشهد
  face: { shade: 0.72 }, // ظل أعلى الوجه 0..1 (أخفّ مع وجه مرفوع: 0.45) · zoomY مركز الزوم (800؛ 760 مع ad2_lift.py)
  capMark: 'pill',       // الكلمة الساخنة في الكابشن: 'pill' شريحة · 'circle' دائرة بقلم · 'underline' خط بقلم
  jumps: [],             // ثوانٍ قُصّت فيها إعادة داخل لقطة وجه واحدة ← قفزة زوم تخفي القطع
  scenes: [
    /* كل مشهد يبدأ عند كلمة (from) وينتهي حيث يبدأ التالي. المشهد الأول وجه ويبدأ من 0.
       face: items فوق الوجه · bg للمشاهد الكاملة: 'dark' أو 'light' (الافتراضي حسب النوع) */
    { type: 'face', zoom: 1.0, items: [] },
    { type: 'switch', from: 'المشكلة', label: 'النظام', offAt: 'نظام', pill: 'غير موجود', pillAt: 'نظام',
      metersAt: 'جهد', meters: [{ label: 'الجهد', level: 0.95, tone: 'acc', at: 'جهد' }, { label: 'النتيجة', level: 0.06, tone: 'red', at: 'صغيرة' }] },
    { type: 'face', from: 'لهذا', zoom: 1.12, punch: ['كل'], items: [{ type: 'pill', text: 'منتج واحد متكامل', at: 'جمعنا', y: 190, tone: 'light', size: 66 }] },
    { type: 'hub', from: 'منتج', center: { icon: 'book', name: 'دليل المدرب', sub: 'نسخة تجريبية', at: 'منتج', nameAt: 'اسمه', subAt: 'المدرب' },
      parts: [{ icon: 'page', label: 'قوالب', at: 'قوالب' }, { icon: 'gear', label: 'أدوات', at: 'وأدوات' }, { icon: 'video', label: 'دروس', at: 'ودروس' }, { icon: 'users', label: 'مجتمع', at: 'ومجتمع' }], mergeAt: 'كلها' },
    { type: 'number', from: 'وستتعلم', value: '5', label: 'خطوات تتعلمها', at: 'خمس' },
    { type: 'steps', from: 'الأولى', intro: null, steps: [
      { text: 'حدّد فكرتك', at: 'فكرتك', art: { kind: 'icon', icon: 'bulb' } },
      { text: 'اكتب عرضك', at: 'عرضك', art: { kind: 'list', title: 'العرض', rows: ['لمن؟', 'ماذا يحل؟', 'ماذا يستلم؟'] } },
      { text: 'ابنِ صفحتك', at: 'صفحتك', art: { kind: 'pair', cards: [{ label: 'التسجيل', icon: 'user' }, { label: 'البيع', icon: 'chart', tone: 'acc' }] } },
      { text: 'اربط المتابعة', at: 'المتابعة', art: { kind: 'rows', rows: [{ icon: 'mail', label: 'بريد' }, { icon: 'chat', label: 'رسائل' }, { icon: 'check', label: 'تلقائياً' }] } },
      { text: 'أطلق مشروعك', at: 'أطلق', art: { kind: 'icon', icon: 'mega' } }] },
    { type: 'face', from: 'وستكون', zoom: 1.0, items: [{ type: 'cells', label: 'أسبوع', count: 4, at: 'أسابيع', y: 300, step: 0.2 }, { type: 'pill', text: 'وأنت من يطبّق', at: 'تطبّق', y: 470, tone: 'light' }] },
    { type: 'tools', from: 'مع', title: { text: 'أدوات ذكاء اصطناعي', at: 'أدوات' }, tiles: [{ icon: 'pen', label: 'المحتوى', at: 'للمحتوى', onAt: 'للمحتوى' }, { icon: 'chart', label: 'الإعلانات', at: 'والإعلانات', onAt: 'والإعلانات' }, { icon: 'film', label: 'المونتاج', at: 'والمونتاج', onAt: 'والمونتاج' }] },
    { type: 'profile', from: 'كثيرون', name: 'حساب جديد', handle: '@account', stats: [{ label: 'منشورات', end: 0, at: 'فارغ' }, { label: 'متابعون', end: 0, at: 'فارغ' }, { label: 'طلاب', end: 0, at: 'فارغ' }], flag: { text: 'بلا متابعين', at: 'فارغ', tone: 'red' } },
    { type: 'notifs', from: 'ثم', counter: { label: 'طلاب جدد', start: 0, end: 3, at: 'تبدأ', until: 'ويكتمل' }, items: [{ icon: 'user', text: 'تسجيل جديد', sub: 'الآن', at: 'تبدأ' }, { icon: 'chat', text: 'رسالة جديدة', sub: 'الآن', at: 'الرسائل' }, { icon: 'check', text: 'اكتمل الطلب', sub: 'الآن', at: 'ويكتمل' }] },
    { type: 'checklist', from: 'تجنّب', title: { text: 'قبل أن تنشر', at: 'تجنّب' }, rows: [{ text: 'الانتظار حتى الكمال', ok: false, at: 'الانتظار', strikeAt: 'يكتمل' }, { text: 'ابدأ بنسخة بسيطة', ok: true, at: 'ابدأ' }] },
    { type: 'face', from: 'والآن', zoom: 1.12, items: [{ type: 'avatars', count: 5, y: 330, at: 'جاد' }, { type: 'pill', text: 'هل أنت جادّ؟', at: 'سؤال', y: 190, tone: 'light', size: 74 }] },
    { type: 'button', from: 'التفاصيل', text: 'التفاصيل في الرابط', at: 'التفاصيل', tapAt: 'أسفل', sub: 'أسفل الفيديو', subAt: 'أسفل' }
  ],
  cover: { frame: 1, title: ['ابدأ مشروعك التدريبي', 'في 5 خطوات'], name: 'دليل المدرب', pill: 'نسخة تجريبية' }   // frame = رقم فريم الوجه من vfr/ للغلاف · أو src: 'cover_src.jpg' (صورة في مجلد العمل) · dy لإنزالها
};

/* ══════ المحرك — لا تحتاج تعديله ══════ */
var OVER=!!window.__OVERLAY__, CLEAN=!!window.__CLEAN__, FACEONLY=!!window.__FACEONLY__;
var C=document.getElementById('c'), MAIN=C.getContext('2d',{alpha:OVER}), X=MAIN;
var OFFC=document.createElement('canvas');OFFC.width=1080;OFFC.height=1920;var OFFX=OFFC.getContext('2d');
var W_=1080,H=1920;
/* اتجاه النص: يحفظ ترتيب الأرقام والمدى 25–30 داخل النص العربي */
(function(){var P=CanvasRenderingContext2D.prototype;if(P.__cfsBidiFix)return;P.__cfsBidiFix=true;
  var AR=/[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-ﻼ]/;
  var NUM=/[$€£]?[0-9٠-٩]+(?:(?:[.,:\/]|\s?[–—-]\s?[$€£]?)[0-9٠-٩]+)*[%٪$]?/g;
  ['fillText','strokeText','measureText'].forEach(function(name){var fn=P[name];P[name]=function(value){var a=[].slice.call(arguments,1),s=String(value),ar=AR.test(s);
    if(ar&&/[0-9٠-٩]/.test(s))s=s.replace(NUM,'\u2066$&\u2069');
    var od=this.direction,oa=this.textAlign,want=ar?'rtl':'ltr';
    if(od!==want){this.direction=want;if(oa==='start'||oa==='end')this.textAlign=(oa==='start')===(od==='rtl')?'right':'left';}
    try{return fn.apply(this,[s].concat(a));}finally{this.direction=od;this.textAlign=oa;}};});})();
var _T=window.THEME||{}, FONT=window.FXFONT||_T.font||'Cairo';
function rgb(c){c=String(c).replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
function hex(a){return '#'+a.map(function(v){return ('0'+Math.round(v).toString(16)).slice(-2)}).join('')}
function mix(a,b,k){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v+(y[i]-v)*k}))}
function rgba(c,a){return 'rgba('+rgb(c).join(',')+','+a+')'}
function lum(c){var v=rgb(c);return (0.299*v[0]+0.587*v[1]+0.114*v[2])/255}
var NAV=_T.navy||(_T.bg&&lum(_T.bg)<0.35?_T.bg:'#1A2A4A'), ACC=_T.acc||'#E8610A', ACC2=mix(ACC,'#FFFFFF',0.18), PAP='#F8F7F4', PAPER=_T.paper||'#F6F4EF';
var DEEP=mix(NAV,'#000000',0.18), COOL=_T.cool||mix(NAV,_T.mut||'#AAB3C3',0.55), MID=_T.bg2||mix(NAV,COOL,0.22), TINT=mix(ACC,'#FFFFFF',0.7), LINE=mix(PAPER,NAV,0.12);
var RED=_T.red||'#D64533', GRN=_T.green||'#1F9D63', GRY='#8A93A8', ONACC=lum(ACC)>0.62?NAV:'#FFFFFF';
var CAPS=null, TOTAL=30, BODY_END=29;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0,sc:1};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function back(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.70158;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function D(v,d){return v===null||v===undefined?d:v}
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function F(px,w){return (w||900)+' '+Math.round(px)+'px '+FONT}
function T(s,x,y,f,col,al,dir){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction=dir||'rtl';X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(s).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>26&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}
function sh(b,o,a){X.shadowColor=rgba(DEEP,a);X.shadowBlur=b;X.shadowOffsetY=o}
function nsh(){X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0}
/* دخول من تمويه / ظهور بالارتداد */
function enter(t,at,fn,dy,d){if(at===null||at===undefined)at=0;var u=t-at;if(u<=0)return;d=d||.32;dy=dy===undefined?40:dy;var p=eo(u/d);X.save();X.globalAlpha*=cl(u/(d*.6),0,1);var b=(1-p)*14;if(b>0.4)X.filter='blur('+b.toFixed(1)+'px)';X.translate(0,(1-p)*dy);fn();X.restore()}
function popA(t,at,cx,cy,fn,d){if(at===null||at===undefined)at=0;var u=t-at;if(u<=0)return;var s=.55+.45*back(u/(d||.36));X.save();X.globalAlpha*=cl(u/.14,0,1);X.translate(cx,cy);X.scale(s,s);fn();X.restore()}
function tone(n){switch(n){case 'acc':return [ACC,ONACC];case 'light':return [PAP,NAV];case 'white':return ['#fff',NAV];case 'red':return [RED,'#fff'];case 'green':return [GRN,'#fff'];case 'ghost':return [rgba('#ffffff',.14),'#fff'];default:return [NAV,'#fff']}}
function pill(cx,cy,txt,px,tn,maxw){var c=tone(tn),f=fitF(txt,px,(maxw||960)-80,900),w=TW(txt,f)+80,h=px*1.62;X.save();sh(28,12,0.28);X.fillStyle=c[0];rr(cx-w/2,cy-h/2,w,h,h*0.3);X.fill();nsh();X.restore();T(txt,cx,cy+px*0.04,f,c[1]);return w}
function card(x,y,w,h,r,dk){X.save();if(dk){X.fillStyle=rgba('#ffffff',.09);rr(x,y,w,h,r);X.fill();X.strokeStyle=rgba('#ffffff',.16);X.lineWidth=2;rr(x,y,w,h,r);X.stroke();}
  else{sh(60,26,0.16);X.fillStyle='#fff';rr(x,y,w,h,r);X.fill();nsh();}X.restore()}
function mark(x,y,r,ok){X.save();X.translate(x,y);X.fillStyle=ok?GRN:RED;X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();X.strokeStyle='#fff';X.lineWidth=r*0.24;X.lineCap='round';X.lineJoin='round';X.beginPath();
  if(ok){X.moveTo(-r*0.45,0);X.lineTo(-r*0.1,r*0.34);X.lineTo(r*0.48,-r*0.34);}else{X.moveTo(-r*0.36,-r*0.36);X.lineTo(r*0.36,r*0.36);X.moveTo(r*0.36,-r*0.36);X.lineTo(-r*0.36,r*0.36);}X.stroke();X.restore()}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);

/* ══════ الأيقونات (شبكة 24) ══════ */
var IC={
  page:['M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z','M8 8h8M8 12h8M8 16h5'],
  mail:['M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z','m4 7 8 6 8-6'],
  chat:['M4 5h16v11H9l-5 4z'],
  video:['M5 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z','m16 10 5-3v10l-5-3'],
  pen:['M4 20l4-1 11-11-3-3L5 16z'],
  chart:['M4 20V10M10 20V4M16 20v-7M22 20H2'],
  film:['M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z','M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5'],
  check:['m5 12 5 5 9-10'],
  bulb:['M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z'],
  user:['M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0','M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7'],
  users:['M5.5 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0','M2.5 20c0-3.8 2.9-6 6.5-6s6.5 2.2 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.4c2.1.8 3.5 2.7 3.5 5.6'],
  globe:['M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0','M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
  gear:['M8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0','M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1'],
  spark:['M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z'],
  mega:['M3 10v4h4l9 5V5L7 10zM19 9a4 4 0 0 1 0 6M7 14l1.5 6h3'],
  target:['M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0','M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0','M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0'],
  heart:['M12 20S3.5 14.8 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 5.8-8.5 11-8.5 11z'],
  book:['M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z','M8 8h8M8 12h6M6.5 17v4H20'],
  box:['M12 3l8 4v10l-8 4-8-4V7z','M4 7l8 4 8-4M12 11v10'],
  bell:['M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z','M10 21a2 2 0 0 0 4 0'],
  play:['M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0','M10 8.5l6 3.5-6 3.5z'],
  lock:['M6 11h12v9H6z','M8 11V8a4 4 0 0 1 8 0v3'],
  calendar:['M4 6h16v14H4z','M4 10h16M8 3v4M16 3v4'],
  star:['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'],
  cart:['M3 4h3l2.5 11h10l2-8H7','M10 20a1 1 0 1 0 2 0a1 1 0 1 0-2 0','M17 20a1 1 0 1 0 2 0a1 1 0 1 0-2 0'],
  clock:['M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0','M12 7v5l3 2'],
  link:['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1','M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  chev:['m5 8 7 8 7-8'],
  x:['M6 6l12 12M18 6L6 18']
};
var _P={};
function ic(name,cx,cy,s,col,lw){var d=IC[name]||IC.spark;X.save();X.translate(cx,cy);X.scale(s/24,s/24);X.translate(-12,-12);X.strokeStyle=col||'#fff';X.lineWidth=lw||1.9;X.lineCap='round';X.lineJoin='round';
  d.forEach(function(p){var o=_P[p]||(_P[p]=new Path2D(p));X.stroke(o)});X.restore()}
function tile(cx,cy,s,bgc,name,col,r){X.fillStyle=bgc;rr(cx-s/2,cy-s/2,s,s,r===undefined?s*0.28:r);X.fill();ic(name,cx,cy,s*0.6,col||'#fff',2.2)}

/* ══════ الصور الثابتة (لقطات شاشة): تُضمَّن وحدها، لا شبكة ══════ */
var IMGS={};
function img(src){if(!src)return null;var o=IMGS[src];if(!o){o=IMGS[src]={im:new Image(),ok:false};o.p=new Promise(function(res){o.im.onload=function(){o.ok=true;res()};o.im.onerror=function(){res()};});o.im.src=src;}return o.ok?o.im:null}

/* ══════ الخط الزمني من STYLE ══════ */
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}
var TKEY=/^(at|until|from)$|At$/;
function RES(o){if(Array.isArray(o))return o.map(RES);if(o&&typeof o==='object'){var r={};for(var k in o)r[k]=TKEY.test(k)?Q(o[k]):RES(o[k]);return r;}return o}
var DEFBG={wave:'floor',pack:'floor',level:'floor',eq:'floor',burst:'floor',ring:'floor',doc:'black',glass:'black',meter:'black',phones:'black',pills:'black',comment:'black',endcard:'black',board:'cork',phone:'paper',pinned:'stripes',chase:'light',attract:'dark',diagram:'blueprint',switch:'dark',cards:'light',hub:'dark',steps:'light',tools:'light',shot:'light',profile:'light',notifs:'dark',checklist:'light',number:'light',button:'dark'};
var TYPEAR={wave:'خط زمني',pack:'حزمة مؤثرات',level:'مستوى',eq:'إيقاع',burst:'كلمة تنفجر',ring:'نصفان',doc:'ورقة',glass:'قائمة مرقّمة',meter:'شريط الاحتفاظ',phones:'جوالات',pills:'أزرار',comment:'تعليق',endcard:'نهاية',board:'لوحة',phone:'محادثة',pinned:'بطاقات مثبتة',chase:'ملاحقة',attract:'جذب',diagram:'كيف يشتغل',face:'وجه',switch:'مفتاح',cards:'بطاقات',hub:'محور',steps:'خطوات',tools:'أدوات',shot:'لقطة شاشة',profile:'حساب',notifs:'إشعارات',checklist:'قائمة',number:'رقم',button:'زر'};
var _TL=null;
function TL(){if(_TL)return _TL;var S=STYLE.scenes,L={sc:[]},prev=-1;
  if(!S.length||(S[0].type!=='face'&&!(S[0].split||(STYLE.splitAll&&S[0].split!==false))))console.log('⚠ المشهد الأول يجب أن يكون وجه المتحدث (هوك الشاشة فوق الوجه)');
  S.forEach(function(s,i){var r=RES(s);r.i=i;r.id='s'+i;r.type=s.type;r.a=i===0?0:Math.max(0,Q(s.from)-0.06);var bgk=s.bg||STYLE.look||DEFBG[s.type]||'dark';r.split=s.type!=='face'&&s.type!=='endcard'&&(s.split!==undefined?!!s.split:!!STYLE.splitAll);r.look=bgk;r.dark=bgk==='dark'||bgk==='blueprint'||bgk==='black'||bgk==='night'||!!WARM[bgk];r.warm=!!WARM[bgk];
    r.punch=(s.punch||[]).map(function(q){return Q(q)}).concat(s.type==='face'?(STYLE.jumps||[]):[]);
    if(r.a<prev)console.log('⚠ ترتيب المشاهد: «'+(s.from)+'» يسبق المشهد السابق');prev=r.a;
    if(s.type==='shot'||(s.type==='steps')){var ks=function(k){return k.map(function(q){return [Q(q[0]),q[1],q[2],q[3]]})};
      if(s.kf)r.kf=ks(s.kf);(r.steps||[]).forEach(function(st,j){if(st.art&&s.steps[j].art.kf)st.art.kf=ks(s.steps[j].art.kf);});}
    if(!DRAW[s.type])console.log('⚠ نوع مشهد غير معرّف: «'+s.type+'» — عرّفه بـSCENE() في scenes.js');
    L.sc.push(r);});
  L.sc.forEach(function(r,i){r.b=i+1<L.sc.length?L.sc[i+1].a:TOTAL;});
  /* autoPunch: قفزة زوم عند بداية كل جملة (بطاقة كابشن) داخل مشهد الوجه، كقطعات المؤسس الذي يحكي للكاميرا. رقم = أقل فاصل بالثواني (الافتراضي 2.2) */
  if(STYLE.autoPunch&&CAPS){var gap=typeof STYLE.autoPunch==='number'?STYLE.autoPunch:2.2;L.sc.forEach(function(r){if(r.type!=='face')return;var last=r.a;
    CAPS.forEach(function(c){if(c.s>r.a+0.4&&c.s<r.b-0.3&&c.s-last>=gap){r.punch.push(c.s);last=c.s;}});r.punch.sort(function(x,y){return x-y});});}
  _TL=L;return L;}
function sceneAt(t){var L=TL(),i=0;for(var k=0;k<L.sc.length;k++)if(t>=L.sc[k].a-1e-6)i=k;return L.sc[i]}

/* ══════ الخلفيات ══════ */
function bpBg(t){var g=X.createLinearGradient(0,0,W_*0.3,H);g.addColorStop(0,mix(NAV,'#1E4C8F',0.5));g.addColorStop(1,mix(DEEP,'#1E4C8F',0.28));X.fillStyle=g;X.fillRect(0,0,W_,H);
  X.save();X.lineWidth=1.5;X.strokeStyle=rgba('#ffffff',.06);X.beginPath();for(var x=20;x<W_;x+=40){X.moveTo(x,0);X.lineTo(x,H)}for(var y=0;y<H;y+=40){X.moveTo(0,y);X.lineTo(W_,y)}X.stroke();
  X.lineWidth=2;X.strokeStyle=rgba('#ffffff',.13);X.beginPath();for(var x=140;x<W_;x+=200){X.moveTo(x,0);X.lineTo(x,H)}for(var y=0;y<H;y+=200){X.moveTo(0,y);X.lineTo(W_,y)}X.stroke();
  X.strokeStyle=rgba('#ffffff',.35);X.lineWidth=2.5;[[44,44,1,1],[W_-44,44,-1,1],[44,H-44,1,-1],[W_-44,H-44,-1,-1]].forEach(function(c){X.beginPath();X.moveTo(c[0],c[1]+c[3]*60);X.lineTo(c[0],c[1]);X.lineTo(c[0]+c[2]*60,c[1]);X.stroke()});X.restore();
  var cx=820+Math.sin(t*.5)*60,cy=420+Math.cos(t*.4)*80,g2=X.createRadialGradient(cx,cy,0,cx,cy,520);g2.addColorStop(0,rgba(ACC,.16));g2.addColorStop(1,rgba(ACC,0));X.fillStyle=g2;X.fillRect(0,0,W_,H);}
function hlBg(t){X.fillStyle=PAPER;X.fillRect(0,0,W_,H);X.save();X.fillStyle=rgba(NAV,.11);for(var y=27;y<H;y+=54)for(var x=27;x<W_;x+=54){X.beginPath();X.arc(x,y,2.2,0,6.2832);X.fill()}
  X.strokeStyle=rgba(NAV,.12);X.lineWidth=2;X.beginPath();X.moveTo(0,560);X.lineTo(W_,560);X.moveTo(0,1600);X.lineTo(W_,1600);X.moveTo(90,0);X.lineTo(90,H);X.moveTo(W_-90,0);X.lineTo(W_-90,H);X.stroke();X.restore();}
function bgDraw(S,t){if(S.look==='grid')return gridBg();if(S.look==='night')return nightBg();if(S.look==='floor')return floorBg(t);if(S.look==='black'){X.fillStyle='#050608';X.fillRect(0,0,W_,H);return}if(S.look==='blueprint')return bpBg(t);if(S.look==='hairline')return hlBg(t);
  if(S.look==='cork'){if(S.type!=='board')corkBg(t);return}if(S.look==='paper')return paperBg(t,S);if(S.look==='stripes')return stripesBg(t);var dk=S.dark;
  if(dk){var g=X.createLinearGradient(0,0,W_*0.42,H);g.addColorStop(0,DEEP);g.addColorStop(0.55,MID);g.addColorStop(1,DEEP);X.fillStyle=g;}else X.fillStyle=PAPER;X.fillRect(0,0,W_,H);
  var bl=dk?[[ACC,.34,-180,250,620],[COOL,.5,620,900,700],[ACC,.2,80,1500,620]]:[[ACC,.2,640,80,600],[COOL,.3,-220,900,680],[ACC,.14,500,1480,620]];
  bl.forEach(function(b,i){var s=b[4],x=b[2]+Math.sin(t*.6+i*2)*90,y=b[3]+Math.cos(t*.5+i)*110,cx=x+s/2,cy=y+s/2,g2=X.createRadialGradient(cx,cy,0,cx,cy,s*0.62);
    g2.addColorStop(0,rgba(b[0],b[1]));g2.addColorStop(0.55,rgba(b[0],b[1]*0.45));g2.addColorStop(1,rgba(b[0],0));X.fillStyle=g2;X.fillRect(cx-s,cy-s,s*2,s*2);});}

/* ══════ الوجه ══════ */
var FACE=null,FACEURL='',FO=STYLE.face||{};
window.setFrame=function(u){if(!u){FACE=null;FACEURL='';return Promise.resolve();}if(u===FACEURL&&FACE)return Promise.resolve();FACEURL=u;
  return Promise.all([new Promise(function(res){var im=new Image();im.onload=function(){FACE=im;res()};im.onerror=function(){FACE=null;res()};im.src=u;}),typeof loadMask==='function'?loadMask(u):null]);};
var TRS=0.42,OFF2=document.createElement('canvas');OFF2.width=1080;OFF2.height=1920;var OFF2X=OFF2.getContext('2d');
function prevSc(S){var L=TL();return S.i>0?L.sc[S.i-1]:null}
var TRK={cut:1,wipe:1,zoom:1,push:1,whip:1,iris:1,blinds:1,slices:1,clock:1,flash:1,dip:1,glitch:1,softwipe:1,zoomwipe:1};
function trKind(P,S){if(S.tr&&TRK[S.tr])return S.tr;if(STYLE.seamless&&P.type==='face'&&S.type==='face')return 'cut';if(STYLE.tr&&STYLE.tr!=='soft'&&TRK[STYLE.tr])return STYLE.tr;if(P.type==='face')return 'wipe';if(S.type==='face')return 'zoom';if(P.warm&&S.warm)return 'whip';return 'push'}
window.FACEAT=function(t){var S=sceneAt(t);if(S.type==='face'||S.split)return true;var P=prevSc(S);return !!(P&&(P.type==='face'||P.split)&&t-S.a<TRS&&trKind(P,S)!=='cut')};
function faceZoom(t,S){var z=S.zoom||1,alt=z>1.05?1.0:1.12,cuts=(S.punch||[]).filter(function(c){return c!==null&&c>S.a+0.2&&c<=t+1e-6}),last=cuts.length?cuts[cuts.length-1]:S.a;
  return (cuts.length%2?alt:z)+0.018*cl((t-last)/4,0,1)}
function faceDraw(t,S){if(OVER)return;
  if(FO.light||STYLE.cam){var c=STYLE.cam?camAt(t):{z:faceZoom(t,S),x:0,y:0,b:0};CAMNOW={z:c.z,x:c.x,y:c.y,b:c.b,zy:FO.zoomY||800};if(FO.light)sweepBg();else bgDraw({dark:true},t);
    if(FACE){X.save();if(c.b>.5)X.filter='blur('+c.b.toFixed(1)+'px)';camApply(X);faceBlit(X,FACE);X.restore();}return;}
  bgDraw({dark:true},t);
  var gy=700+Math.sin(t*.7)*14,g0=X.createRadialGradient(540,gy,0,540,gy,620);g0.addColorStop(0,rgba(ACC,.34));g0.addColorStop(.45,rgba(ACC,.12));g0.addColorStop(1,rgba(ACC,0));X.fillStyle=g0;X.fillRect(0,0,W_,H);
  var zy=FO.zoomY||800;X.save();var z=faceZoom(t,S);X.translate(540,zy);X.scale(z,z);X.translate(-540,-zy);
  if(FACE){var sc=Math.max(W_/FACE.naturalWidth,H/FACE.naturalHeight),w=FACE.naturalWidth*sc,h=FACE.naturalHeight*sc;X.drawImage(FACE,(W_-w)/2,(H-h)/2,w,h);}
  else if(!FACEONLY){var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(NAV,'#ffffff',0.1));g.addColorStop(1,DEEP);X.fillStyle=g;X.fillRect(0,0,W_,H);
    X.fillStyle=rgba('#ffffff',0.1);X.beginPath();X.arc(540,640,170,0,6.2832);X.fill();X.beginPath();X.moveTo(150,1500);X.quadraticCurveTo(160,950,540,900);X.quadraticCurveTo(920,950,930,1500);X.closePath();X.fill();}
  X.restore();}
function shade(){var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(DEEP,D(FO.shade,.72)));g.addColorStop(.2,rgba(DEEP,.34));g.addColorStop(.33,rgba(DEEP,0));g.addColorStop(.6,rgba(DEEP,0));g.addColorStop(1,rgba(DEEP,.34));X.fillStyle=g;X.fillRect(0,0,W_,H)}

/* ══════ عناصر فوق الوجه ══════ */
function chevrons(t,y,at,col){for(var i=0;i<3;i++){var o=t>at?.35+.65*Math.max(0,Math.sin((t-at)*7-i*1.1)):0;if(o>0.01){X.save();X.globalAlpha*=o;ic('chev',540,y+i*56,80,col||'#fff',4);X.restore();}}}
function faceItem(t,S,it,k){var at=D(it.at,k===0&&S.i===0?0:S.a+0.15+k*0.25),still=it.type==='title'&&S.i===0&&!(it.at>0);
  var wrap=function(fn,cx,cy){if(still)fn();else popA(t,at,cx,cy,function(){X.translate(-cx,-cy);fn()})};
  if(boardFaceItem(t,S,it,at))return;
  if(stageFaceItem(t,S,it,at))return;
  switch(it.type){
  case 'title':{var l=it.lines,y=it.y||170,s=1+0.035*(1-ease((t-(still?0:at))/.5));X.save();X.translate(540,y+120);X.scale(s,s);X.translate(-540,-(y+120));if(!still)X.globalAlpha*=cl((t-at)/.2,0,1);
    X.save();X.shadowColor='rgba(0,0,0,.55)';X.shadowBlur=30;X.shadowOffsetY=8;T(l[0],540,y+8,fitF(l[0],92,960),'#fff');X.restore();
    var f=fitF(l[1],104,900),w=TW(l[1],f)+88,h=156;X.save();X.translate(540,y+150);X.rotate(-0.026);sh(40,18,0.35);X.fillStyle=ACC;rr(-w/2,-h/2,w,h,40);X.fill();nsh();T(l[1],0,6,f,ONACC);X.restore();X.restore();break;}
  case 'pill':wrap(function(){pill(540,it.y||300,it.text,it.size||58,it.tone||'dark',980)},540,it.y||300);break;
  case 'big':{var y=it.y||180;wrap(function(){pill(540,y,it.label,58,it.tone||'dark',980);
      popA(t,D(it.valueAt,at+0.8),540,y+120,function(){X.save();X.shadowColor='rgba(0,0,0,.5)';X.shadowBlur=34;X.shadowOffsetY=10;T(it.value,0,0,F(150),'#fff',null,'ltr');X.restore();});
      if(it.line){var k=eo((t-at-0.15)/1.1);X.fillStyle=ACC;rr(540+350-700*k,y+215,700*k,10,5);X.fill();}},540,y);break;}
  case 'cards':{var n=it.cards.length,cw=n>2?330:440,gap=34,tot=n*cw+(n-1)*gap,y=it.y||170;
    it.cards.forEach(function(c,j){var cx=540+tot/2-cw/2-j*(cw+gap),ca=D(c.at,at+j*0.3);popA(t,ca,cx,y+115,function(){card(-cw/2,-115,cw,230,38,false);
      X.save();X.rotate(c.icon==='gear'||!c.icon?t*0.96:Math.sin(t*3+j)*0.15);ic(c.icon||'gear',0,-6,100,ACC,2);X.restore();T(c.text,0,76,fitF(c.text,46,cw-30),NAV);},.4);});break;}
  case 'chips':{var ws=it.chips.map(function(c){return TW(c.text,fitF(c.text,54,860))+80}),tot=ws.reduce(function(a,b){return a+b},0)+26*(ws.length-1),x=540+tot/2;
    it.chips.forEach(function(c,j){var cx=x-ws[j]/2;x-=ws[j]+26;popA(t,D(c.at,at+j*0.3),cx,it.y||300,function(){pill(0,0,c.text,54,c.tone||'dark',900)});});break;}
  case 'cells':{var n=it.count||6,y=it.y||290,cw=Math.min(190,(930-14*(n-1))/n);
    for(var j=0;j<n;j++){var ca=at+(j+1)*(it.step||0.17),on=t>ca,cx=540+(n*cw+(n-1)*14)/2-cw/2-j*(cw+14);
      X.save();X.translate(cx,y+75);var s=on?.92+.08*back((t-ca)/.3):.92;X.scale(s,s);X.fillStyle=on?ACC:'rgba(255,255,255,.22)';rr(-cw/2,-75,cw,150,26);X.fill();
      T(it.label||'',0,-40,F(Math.min(34,cw*0.2),800),on?ONACC:'#fff');T(String(j+1),0,18,F(Math.min(72,cw*0.42)),on?ONACC:'#fff',null,'ltr');X.restore();}
    break;}
  case 'avatars':{var n=it.count||5,y=it.y||300,cols=[ACC,NAV,TINT,COOL,PAP];for(var j=0;j<n;j++){var cx=540+(n-1)*39-j*78;popA(t,at+j*0.12,cx,y,function(){X.fillStyle=cols[j%cols.length];X.beginPath();X.arc(0,0,43,0,6.2832);X.fill();X.strokeStyle='#fff';X.lineWidth=5;X.stroke();ic('user',0,0,48,j%cols.length===4||j%cols.length===2?NAV:'#fff',2.4);});}break;}
  case 'button':wrap(function(){pill(540,it.y||375,it.text,it.size||62,it.tone||'green',960);},540,it.y||375);
    if(it.arrows)chevrons(t,it.arrowsY||1490,at+0.9);break;
  case 'badge':{var y=it.y||170;wrap(function(){card(110,y,860,220,40,false);X.fillStyle=NAV;rr(150,y+30,160,160,34);X.fill();ic(it.icon||'box',230,y+110,96,'#fff',2);
      T(it.text,860,y+86,fitF(it.text,62,520),NAV,'right');if(it.sub)T(it.sub,860,y+158,fitF(it.sub,38,520),ACC,'right');},540,y+110);break;}
  }}
/* hookStyle 'boxes': سطور الهوك داخل صناديق فاتحة بخط كحلي (شكل نص التطبيق)، تبقى حتى hookUntil ثم تختفي */
function hookEnd(){var u=Q(STYLE.hookUntil);return u===null?TL().sc[0].b:u}
function hookBoxes(t){var l=STYLE.hook,y0=STYLE.hookY||300,u=hookEnd();if(t>u+0.25)return;
  var out=t>u?1-cl((t-u)/0.25,0,1):1,fs=STYLE.hookSize||74,lh=fs*1.5+14;
  l.forEach(function(s,n){var f=fitF(s,fs,900,800),w=TW(s,f)+64,y=y0+n*lh,k=n?cl((t-0.12)/0.2,0,1):1;if(k<=0)return;
    X.save();X.globalAlpha*=out*k;sh(24,8,0.22);X.fillStyle=STYLE.hookBox||'#FFFFFF';rr(540-w/2,y-lh/2+6,w,lh-12,18);X.fill();nsh();T(s,540,y+fs*0.05,f,NAV);X.restore();});}
function dFace(t,S){var items=(S.items||[]).slice();
  if(S.i===0&&STYLE.hook&&STYLE.hookStyle==='boxes'){hookBoxes(t);}
  else if(S.i===0&&STYLE.hook)items.unshift({type:'title',lines:STYLE.hook,y:170,at:null});
  items.forEach(function(it,k){faceItem(t,S,it,S.i===0&&STYLE.hook&&STYLE.hookStyle!=='boxes'?k-1:k)});}

/* ══════ المشاهد الكاملة ══════ */
function txtc(S){return S.dark?'#fff':NAV}
function dSwitch(t,S){var meters=S.meters||[],ph2=meters.length&&S.metersAt!==null&&S.metersAt!==undefined&&t>=S.metersAt-0.001;
  if(!ph2){enter(t,S.a+0.03,function(){card(140,760,800,520,40,S.dark)},40);
    enter(t,S.a+0.06,function(){T(S.label||'',540,860,fitF(S.label||'',84,720),txtc(S))},30);
    var off=S.offAt!==null&&S.offAt!==undefined?ease((t-S.offAt)/.22):0;
    popA(t,S.a+0.08,540,1090,function(){X.fillStyle=mix(GRN,RED,off>.5?1:0);rr(-215,-100,430,200,100);X.fill();X.save();sh(24,10,0.3);X.fillStyle='#fff';X.beginPath();X.arc(lerp(115,-115,off),0,84,0,6.2832);X.fill();nsh();X.restore();});
    if(S.pill)popA(t,D(S.pillAt,S.a+1),540,1390,function(){pill(0,0,S.pill,62,'red',900)});}
  else{var n=meters.length,bw=240,gap=100,tot=n*bw+(n-1)*gap;
    meters.forEach(function(m,i){var x=540+tot/2-bw-i*(bw+gap),a=D(m.at,S.metersAt),lv=cl(m.level===undefined?.5:m.level,0,1)*ease((t-a)/1.3),col=m.tone==='red'?RED:m.tone==='green'?GRN:ACC;
      enter(t,S.metersAt+i*0.06,function(){card(x,760,bw,640,40,S.dark);X.save();rr(x,760,bw,640,40);X.clip();X.fillStyle=col;X.fillRect(x,760+640-640*lv,bw,640*lv+2);X.restore();
        T(m.label,x+bw/2,1470,fitF(m.label,62,bw+80),txtc(S));},60);});}}
function dCards(t,S){var rows=S.rows||[],y0=S.y||720;
  rows.forEach(function(r,i){var y=y0+i*268,a=D(r.at,S.a+0.15+i*0.4);enter(t,a-0.06,function(){card(90,y,900,238,40,false);
    X.fillStyle=r.tone==='acc'||(r.tone===undefined&&i===rows.length-1&&rows.length>2)?ACC:NAV;rr(792,y+46,146,146,40);X.fill();ic(r.icon||'user',865,y+119,96,r.tone==='acc'||(r.tone===undefined&&i===rows.length-1&&rows.length>2)?ONACC:'#fff',1.9);
    var sub=r.sub?D(r.subAt,a+0.4):null;
    if(r.sub){T(r.title,750,y+88,fitF(r.title,70,640),NAV,'right');if(sub!==null&&t>=sub)enter(t,sub,function(){T(r.sub,750,y+170,fitF(r.sub,44,640,800),ACC,'right')},16);}
    else T(r.title,750,y+119,fitF(r.title,70,640),NAV,'right');},70,.36);});}
function dHub(t,S){var parts=S.parts||[],n=parts.length,c=S.center||{},nm=S.mergeAt===null||S.mergeAt===undefined,cy0=nm?1040:1010,g=nm?0:ease((t-S.mergeAt)/.75),named=c.nameAt!==null&&c.nameAt!==undefined&&t>=c.nameAt-0.01,k2=named&&!nm?ease((t-c.nameAt)/.5):0;
  var cy=lerp(cy0,780,k2),sz=nm?400:lerp(330,420,k2),rx=nm?400:(n>4?360:340),ry=nm?360:340;
  parts.forEach(function(p,i){if(g>=1)return;var ang=(-90+i*360/n)*Math.PI/180,ex=540+Math.cos(ang)*rx,ey=cy0+Math.sin(ang)*ry+Math.sin(t*1.6+i*1.3)*8*(1-g);
    var x=lerp(ex,540,g),y=lerp(ey,cy0,g),s=1-g*0.85;popA(t,D(p.at,S.a+0.3+i*0.3),x,y,function(){X.save();X.globalAlpha*=1-g;X.scale(s,s);X.rotate((i-2)*0.087*(1-g));card(-90,-90,180,180,36,false);ic(p.icon||'gear',0,-14,80,NAV,1.9);T(p.label,0,56,fitF(p.label,32,160,800),NAV);X.restore();});});
  popA(t,D(c.at,S.a+0.05),540,cy,function(){X.save();sh(50,22,0.35);X.fillStyle=ACC;rr(-sz/2,-sz/2,sz,sz,sz*0.22);X.fill();nsh();X.restore();
    if(nm&&c.name){ic(c.icon||'box',0,-50,sz*0.34,ONACC,1.8);if(named)enter(t,c.nameAt,function(){T(c.name,0,95,fitF(c.name,50,sz-50),ONACC)},14);}else ic(c.icon||'box',0,0,sz*0.56,ONACC,1.7);},.5);
  if(c.name&&named&&!nm)enter(t,c.nameAt,function(){T(c.name,540,1270,fitF(c.name,112,940),txtc(S))},30);
  if(c.sub&&c.subAt!==null&&c.subAt!==undefined)popA(t,c.subAt,540,nm?1560:1420,function(){T(c.sub,0,0,fitF(c.sub,nm?64:112,940),ACC)});}
function stepsBar(t,S,n,cur){var bw=920,gap=12,sw=(bw-gap*(n-1))/n;for(var i=0;i<n;i++){var x=1000-(i+1)*sw-i*gap,p=i<cur?1:i===cur?ease((t-S.steps[i].at)/.5):0;X.fillStyle=LINE;rr(x,590,sw,22,11);X.fill();if(p>0){X.save();rr(x,590,sw,22,11);X.clip();X.fillStyle=ACC;X.fillRect(x+sw*(1-p),590,sw*p,22);X.restore();}}}
function stepArt(t,S,st,n){var a=st.at,A=st.art||{kind:'icon',icon:'spark'},k=A.kind;
  if(k==='icon'){popA(t,a+0.02,540,1080,function(){X.translate(-540,-1080);card(90,800,900,560,40,false)},.4);
    popA(t,a+0.05,540,1080,function(){X.fillStyle=ACC;X.beginPath();X.arc(0,0,155,0,6.2832);X.fill();ic(A.icon||'spark',0,0,210,ONACC,1.6);},.4);
    for(var i=0;i<6;i++){var g=i*Math.PI/3+t*.9;enter(t,a+0.1,function(){X.fillStyle=i%2?MID:TINT;X.beginPath();X.arc(540+Math.cos(g)*270,1080+Math.sin(g)*205,18,0,6.2832);X.fill()},0,.3);}}
  else if(k==='list'){enter(t,a+0.02,function(){card(190,780,700,640,40,false);T(A.title||'',540,860,fitF(A.title||'',58,600),NAV)},60,.36);
    (A.rows||[]).slice(0,4).forEach(function(r,i){enter(t,a+0.08+i*0.2,function(){var y=960+i*108;X.fillStyle=ACC;rr(760,y-34,68,68,20);X.fill();ic('check',794,y,46,ONACC,3);
      if(typeof r==='string')T(r,730,y+2,fitF(r,48,480),NAV,'right');else{X.fillStyle=LINE;rr(790-[430,360,400,300][i%4]-60,y-14,[430,360,400,300][i%4],28,14);X.fill();}},26);});}
  else if(k==='pair'){(A.cards||[]).slice(0,2).forEach(function(c,i){var x=i?90:560,ca=D(c.at,a+0.05+i*0.35),col=c.tone==='acc'?ACC:NAV;
    popA(t,ca,x+215,1140,function(){X.translate(-215,-350);X.save();sh(60,26,0.16);X.fillStyle='#fff';rr(0,0,430,700,40);X.fill();nsh();X.restore();X.save();rr(0,0,430,700,40);X.clip();X.fillStyle=col;X.fillRect(0,0,430,210);X.restore();
      ic(c.icon||'page',215,105,120,c.tone==='acc'?ONACC:'#fff',1.9);T(c.label,215,290,fitF(c.label,48,380),NAV);
      [320,260,300].forEach(function(w,j){X.fillStyle=LINE;rr(215-w/2,360+j*54,w,24,12);X.fill()});X.fillStyle=col;rr(40,540,350,92,24);X.fill();});});}
  else if(k==='rows'){enter(t,a+0.02,function(){card(130,790,820,660,40,false)},60,.36);
    (A.rows||[]).slice(0,4).forEach(function(r,i){var ra=a+0.15+i*0.3;enter(t,ra,function(){var y=860+i*136;if(i)X.fillStyle=LINE,X.fillRect(190,y-68,700,3);
      X.fillStyle=NAV;rr(790,y-47,94,94,26);X.fill();ic(r.icon||'check',837,y,58,'#fff',1.9);T(r.label,770,y+2,fitF(r.label,56,440),NAV,'right');
      popA(t,ra+0.25,240,y,function(){ic('check',0,0,70,GRN,3.4)});},30);});}
  else if(k==='shot'){winShot(t,S,A,a);}}
function dSteps(t,S){var st=S.steps||[],n=st.length,cur=-1;st.forEach(function(s,i){if(t>=s.at-0.001)cur=i});
  stepsBar(t,S,n,cur);
  if(cur<0){var iv=S.intro===null?null:(S.intro||{value:String(n),label:'خطوات'});if(iv)popA(t,S.a+0.05,540,1020,function(){X.fillStyle=ACC;X.beginPath();X.arc(0,0,215,0,6.2832);X.fill();T(iv.value,0,10,F(280),ONACC,null,'ltr');});
    if(iv)enter(t,S.a+0.2,function(){T(iv.label,540,1340,fitF(iv.label,84,940),NAV)},30);return;}
  var s=st[cur],tx=s.text,f=fitF(tx,tx.length>20?56:66,700),w=TW(tx,f);
  enter(t,s.at,function(){var tot=112+24+w,x=540+tot/2;X.fillStyle=ACC;X.beginPath();X.arc(x-56,700,56,0,6.2832);X.fill();T(String(cur+1),x-56,708,F(70),ONACC,null,'ltr');T(tx,x-112-24,702,f,NAV,'right');},30,.26);
  stepArt(t,S,s,n);}
function dTools(t,S){var tl=S.tiles||[],n=tl.length;
  if(S.title)popA(t,D(S.title.at,S.a+0.05),540,700,function(){pill(0,0,S.title.text,56,'acc',960)});
  var cols=n<=3?n:n===4?2:3,rowsN=Math.ceil(n/cols),tw=(960-(cols-1)*30)/cols,th=n<=3?540:(rowsN>2?300:340),top=n<=3?850:810;
  tl.forEach(function(c,i){var col=i%cols,row=Math.floor(i/cols),x=1020-(col+1)*tw-col*30,y=top+row*(th+30),a=D(c.at,S.a+0.2+i*0.4),on=c.onAt!==null&&c.onAt!==undefined&&t>c.onAt,sc=on?.94+.06*back((t-c.onAt)/.4):.94;
    enter(t,a,function(){X.save();X.translate(x+tw/2,y+th/2);X.scale(sc,sc);X.translate(-tw/2,-th/2);
      X.save();sh(54,24,0.18);X.fillStyle=on?NAV:'#fff';rr(0,0,tw,th,40);X.fill();nsh();X.restore();
      var isz=n<=3?140:100;ic(c.icon||'gear',tw/2,th/2-(n<=3?50:26),isz,on?ACC2:ACC,1.8);
      var parts=String(c.label).split('\n');parts.forEach(function(p,j){T(p,tw/2,th/2+(n<=3?70:50)+j*58,fitF(p,n<=3?50:44,tw-30),on?'#fff':NAV)});X.restore();},60);});}
function winShot(t,S,A,a){var X0=60,Y0=A.y||780,W0=960,H0=A.h||640,im=img(A.src),kf=A.kf||[[a,0,0,1200],[a+2,0,0,1200]];
  var k0=kf[0],k1=kf[kf.length-1],p=k0===k1?0:ease((t-k0[0])/Math.max(0.01,k1[0]-k0[0])),x=lerp(k0[1],k1[1],p),y=lerp(k0[2],k1[2],p),w=lerp(k0[3],k1[3],p),s=W0/w;
  if(kf.length>2){var j=0;while(j+2<kf.length&&t>=kf[j+1][0])j++;var A0=kf[j],B0=kf[j+1],q=ease((t-A0[0])/Math.max(0.01,B0[0]-A0[0]));x=lerp(A0[1],B0[1],q);y=lerp(A0[2],B0[2],q);w=lerp(A0[3],B0[3],q);s=W0/w;}
  enter(t,a,function(){X.save();sh(80,34,0.34);X.fillStyle='#fff';rr(X0,Y0,W0,H0,34);X.fill();nsh();X.restore();
    X.save();rr(X0,Y0,W0,H0,34);X.clip();X.fillStyle='#E9EBF1';X.fillRect(X0,Y0,W0,62);[0,1,2].forEach(function(i){X.fillStyle='#c9cedb';X.beginPath();X.arc(X0+36+i*34,Y0+31,10,0,6.2832);X.fill()});
    X.beginPath();X.rect(X0,Y0+62,W0,H0-62);X.clip();
    if(im){X.save();X.translate(X0-x*s,Y0+62-y*s);X.scale(s,s);X.drawImage(im,0,0);X.restore();}
    else{X.fillStyle='#F2F4F8';X.fillRect(X0,Y0+62,W0,H0-62);X.fillStyle='#E3E7EF';for(var i=0;i<4;i++){rr(X0+60,Y0+120+i*110,W0-120,70,18);X.fill();}}
    X.restore();},90,.4);}
function dShot(t,S){if(S.title)enter(t,D(S.title.at,S.a+0.05),function(){pill(540,690,S.title.text,52,S.title.tone||'dark',960)},24);
  winShot(t,S,S,S.a);(S.chips||[]).forEach(function(c,i){popA(t,D(c.at,S.a+1+i*0.5),540+(S.chips.length>1?(i?-250:250):0),1500,function(){pill(0,0,c.text,52,c.tone||'acc',500)});});}
function cnt(t,s,a,u){var e=ease((t-a)/Math.max(0.2,(u===null||u===undefined?a+1.2:u)-a));return Math.round(lerp(s.start||0,s.end||0,e))}
function dProfile(t,S){enter(t,S.a+0.04,function(){card(100,720,880,760,44,false);
    X.fillStyle=LINE;X.beginPath();X.arc(800,850,95,0,6.2832);X.fill();ic('user',800,850,110,mix(NAV,'#ffffff',0.6),1.8);
    T(S.name||'',680,822,fitF(S.name||'',58,480),NAV,'right');T(S.handle||'',680,892,F(38,700),GRY,'right','ltr');
    var st=S.stats||[];st.forEach(function(s,i){var cx=770-i*230,a=D(s.at,S.a+0.5);T(String(cnt(t,s,a,s.until)),cx,1070,F(92),NAV,null,'ltr');T(s.label,cx,1150,fitF(s.label,40,210,700),GRY);});
    X.strokeStyle=LINE;X.lineWidth=3;X.beginPath();X.moveTo(150,1215);X.lineTo(930,1215);X.stroke();
    X.setLineDash([14,12]);X.strokeStyle=mix(PAPER,NAV,0.25);X.lineWidth=4;for(var i=0;i<3;i++){rr(150+i*265,1250,250,190,24);X.stroke();}X.setLineDash([]);},60,.36);
  if(S.flag)popA(t,D(S.flag.at,S.a+1),540,1560,function(){pill(0,0,S.flag.text,58,S.flag.tone||'red',900)});}
function dNotifs(t,S){var c=S.counter,its=S.items||[],y0=970;
  if(c){enter(t,S.a+0.05,function(){T(String(cnt(t,c,D(c.at,S.a+0.3),c.until)),540,790,F(250),ACC,null,'ltr');T(c.label||'',540,935,fitF(c.label||'',56,900),txtc(S))},40);}
  its.forEach(function(b,i){var a=D(b.at,S.a+0.4+i*0.8),slot=0;its.forEach(function(o,j){if(j>i)slot+=ease((t-D(o.at,S.a+0.4+j*0.8))/.35)});if(slot>2.7)return;var y=y0+120+slot*160;
    enter(t,a,function(){X.save();X.globalAlpha*=cl(1-(slot-2)*1.4,0,1);card(70,y-70,940,140,36,false);X.fillStyle=ACC;rr(110,y-45,90,90,26);X.fill();ic(b.icon||'bell',155,y,56,ONACC,2.2);
      T(b.text,950,y-18,fitF(b.text,46,640),NAV,'right');T(b.sub||'',950,y+32,F(32,700),GRY,'right');X.restore();},-90,.38);});}
function dChecklist(t,S){var rows=S.rows||[];if(S.title)popA(t,D(S.title.at,S.a+0.05),540,690,function(){pill(0,0,S.title.text,56,'dark',960)});
  rows.forEach(function(r,i){var y=790+i*160,a=D(r.at,S.a+0.3+i*0.6),ok=r.ok!==false;popA(t,a,540,y+68,function(){X.translate(-540,-(y+68));card(90,y,900,136,36,false);
    mark(165,y+68,48,ok);var f=fitF(r.text,54,640);T(r.text,930,y+70,f,NAV,'right');
    if(!ok&&r.strikeAt!==null&&r.strikeAt!==undefined){var k=eo((t-r.strikeAt)/.35),w=TW(r.text,f);if(k>0){X.strokeStyle=RED;X.lineWidth=9;X.lineCap='round';X.beginPath();X.moveTo(930,y+70);X.lineTo(930-w*k,y+70);X.stroke();}}},.36);});}
function dNumber(t,S){popA(t,D(S.at,S.a+0.05),540,960,function(){X.save();sh(50,22,0.3);X.fillStyle=ACC;X.beginPath();X.arc(0,0,215,0,6.2832);X.fill();nsh();X.restore();T(String(S.value),0,10,F(S.size||280),ONACC,null,'ltr');});
  if(S.label)enter(t,D(S.at,S.a+0.05)+0.15,function(){T(S.label,540,1290,fitF(S.label,84,940),txtc(S))},30);}
function dButton(t,S){var a=D(S.at,S.a+0.05),tap=D(S.tapAt,a+1.2),press=t>=tap&&t<tap+.22?Math.sin(Math.PI*(t-tap)/.22):0,q=(t-tap)/.45;
  popA(t,a,540,980,function(){var s=1-.04*press;X.scale(s,s);X.save();sh(50,24,0.4);X.fillStyle=mix(GRN,'#000000',0.18*press);rr(-410,-105,820,210,105);X.fill();nsh();X.restore();T(S.text,0,6,fitF(S.text,70,720),'#fff');});
  if(t>=tap&&q<1){X.save();X.globalAlpha*=1-q;X.strokeStyle=GRN;X.lineWidth=8;X.beginPath();X.arc(780,1060,70*(.25+q*1.6),0,6.2832);X.stroke();X.restore();}
  if(t>a+0.3){var k=ease((t-a-0.3)/Math.max(0.2,tap-a-0.3)),cx=lerp(900,780,k),cy=lerp(1400,1060,k);X.save();X.translate(cx,cy);var sc=1-.18*press;X.scale(sc,sc);X.shadowColor='rgba(0,0,0,.45)';X.shadowBlur=14;X.shadowOffsetY=8;
    X.fillStyle=NAV;X.strokeStyle='#fff';X.lineWidth=5;X.lineJoin='round';X.beginPath();X.moveTo(0,0);X.lineTo(0,76);X.lineTo(20,60);X.lineTo(36,98);X.lineTo(54,90);X.lineTo(38,53);X.lineTo(64,50);X.closePath();X.fill();X.stroke();X.restore();}
  if(S.sub)popA(t,D(S.subAt,tap),540,1230,function(){pill(0,0,S.sub,58,S.dark?'light':'dark',900)});
  chevrons(t,1490,tap+0.2,S.dark?'#fff':NAV);}

/* ══════ رسم اليد: قلم يرسم مع الكلام ويرتجف قليلاً (8 مرات في الثانية) — بلون الهوية ══════ */
var _NOW=0;
function nz(i,j){var x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)-0.5}
function hand(pts,k,seed,lw,col,amp){if(k<=0||pts.length<2)return;var fr=Math.floor(_NOW*8),a=amp===undefined?2.6:amp,q=pts.map(function(p,i){return [p[0]+nz(seed+i,fr)*a*2,p[1]+nz(seed+i+71,fr)*a*2]}),L=0,ls=[];
  for(var i=1;i<q.length;i++){var d=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);ls.push(d);L+=d}
  var lim=L*cl(k,0,1),acc=0;X.save();X.strokeStyle=col;X.lineWidth=lw;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(q[0][0],q[0][1]);
  for(var i=1;i<q.length;i++){if(acc+ls[i-1]>=lim){var f=(lim-acc)/Math.max(1e-6,ls[i-1]);X.lineTo(lerp(q[i-1][0],q[i][0],f),lerp(q[i-1][1],q[i][1],f));break}X.lineTo(q[i][0],q[i][1]);acc+=ls[i-1]}X.stroke();X.restore()}
function ellP(cx,cy,w,h,seed){var o=[],a0=-2.5+nz(seed,1)*0.6,rx=w/2+22,ry=h/2+16;for(var i=0;i<=46;i++){var a=a0-i/46*(6.2832+0.55),r=1+0.05*Math.sin(a*3+seed)+(i>40?0.06*(i-40)/6:0);o.push([cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r])}return o}
function undP(x,y,w,seed){var o=[];for(var i=0;i<=18;i++){var f=i/18;o.push([x+w-f*w,y+Math.sin(f*3.1+seed)*4-f*6])}return o}
function arrP(x1,y1,x2,y2,bend){var mx=(x1+x2)/2-(y2-y1)*(bend||0.25),my=(y1+y2)/2+(x2-x1)*(bend||0.25),o=[];for(var i=0;i<=22;i++){var f=i/22;o.push([(1-f)*(1-f)*x1+2*(1-f)*f*mx+f*f*x2,(1-f)*(1-f)*y1+2*(1-f)*f*my+f*f*y2])}return o}
function dMark(t,m,S){var a=D(m.at,S.a+0.3),k=eo((t-a)/(m.dur||0.45));if(k<=0)return;var col=m.color==='white'?'#fff':m.color==='navy'?NAV:ACC,lw=m.w||10,sd=Math.round(a*97)%997;
  X.save();if(m.until!==null&&m.until!==undefined)X.globalAlpha*=1-pr(t,m.until,m.until+0.25);
  switch(m.type){
  case 'circle':hand(ellP(m.x,m.y,m.wd||300,m.ht||120,sd),k,sd,lw,col);break;
  case 'underline':hand(undP(m.x-(m.wd||300)/2,m.y,m.wd||300,sd),k,sd,lw,col);break;
  case 'arrow':{var p=arrP(m.x,m.y,m.x2,m.y2,m.bend),n=p.length,e=p[n-1],b=p[n-4],an=Math.atan2(e[1]-b[1],e[0]-b[0]),hs=m.head||46;hand(p,k/0.8,sd,lw,col);
    if(k>0.8){var kh=(k-0.8)/0.2;hand([[e[0]+Math.cos(an+2.6)*hs,e[1]+Math.sin(an+2.6)*hs],e,[e[0]+Math.cos(an-2.6)*hs,e[1]+Math.sin(an-2.6)*hs]],kh,sd+9,lw,col);}break;}
  case 'check':{var s=m.size||90;hand([[m.x-s*0.5,m.y],[m.x-s*0.12,m.y+s*0.42],[m.x+s*0.55,m.y-s*0.5]],k,sd,lw,col);break;}
  case 'cross':{var s=m.size||90;hand([[m.x-s/2,m.y-s/2],[m.x+s/2,m.y+s/2]],k*2,sd,lw,col);if(k>0.5)hand([[m.x+s/2,m.y-s/2],[m.x-s/2,m.y+s/2]],(k-0.5)*2,sd+5,lw,col);break;}
  case 'box':{var w=m.wd||300,h=m.ht||120,x=m.x-w/2,y=m.y-h/2;hand([[x+w+10,y-4],[x-8,y+3],[x+4,y+h+6],[x+w-3,y+h-2],[x+w+6,y-14]],k,sd,lw,col);break;}
  }X.restore()}

/* ══════ الملاحقة: أنت تمشي إلى العملاء واحداً واحداً، ثم يتسع المشهد إلى آلاف ══════ */
function man(x,y,s,col,al){X.save();X.globalAlpha*=al===undefined?1:al;X.fillStyle=col;X.beginPath();X.arc(x,y-s*0.62,s*0.3,0,6.2832);X.fill();rr(x-s*0.36,y-s*0.26,s*0.72,s*0.62,s*0.3);X.fill();X.restore();}
function gridPos(i){var c=i%10,r=Math.floor(i/10);return [153+c*86,745+r*72]}
var CH_V=[44,17,72,5,58,90,31];
function dChase(t,S){var dk=S.dark,base=dk?'#fff':NAV,a0=S.a+0.35,cr=S.crowd||[],c1=cr[0]||{},c2=cr[1]||{},T1=D(c1.at,null),T2=D(c2.at,null),
    dz=T1===null?0:ease((t-T1+0.1)/0.7),dz2=T2===null?0:ease((t-T2+0.1)/0.7),NV=cl(S.visits||7,1,7),visit=S.visit||1.55,nv=Math.max(0,Math.min(NV,Math.floor((t-a0)/visit)+1)),fade=1-dz;
  if(fade>0.01){X.save();X.translate(540,1050);var zs=1-0.55*dz;X.scale(zs,zs);X.translate(-540,-1050);
    for(var i=0;i<100;i++){var p=gridPos(i),vi=CH_V.indexOf(i),done=vi>=0&&vi<NV&&vi<nv-1,inn=pr(t,a0-0.3+((i*37)%100)/220,a0+0.1+((i*37)%100)/220);
      if(inn<=0)continue;man(p[0],p[1]+(1-eo(inn))*30,54,done?ACC:base,(done?1:0.28)*inn*fade);}
    if(t>a0-0.2){var k=Math.min(NV-1,Math.max(0,Math.floor((t-a0)/visit))),u=(t-a0)/visit-k,from=k===0?[540,1520]:gridPos(CH_V[k-1]),to=gridPos(CH_V[k]),m=ease(cl(u/0.55,0,1));
      var mx=lerp(from[0],to[0],m),my=lerp(from[1],to[1],m)+46,bob=Math.abs(Math.sin(u*Math.PI*6))*(m<1?10:0);
      man(mx,my-bob,84,ACC,fade);X.save();X.globalAlpha*=fade;X.strokeStyle='#fff';X.lineWidth=5;X.beginPath();X.arc(mx,my-bob-52,25,0,6.2832);X.stroke();X.restore();
      if(m>=1&&u<0.95){X.save();X.globalAlpha*=fade*eo((u-0.55)/0.15);X.fillStyle=dk?'#fff':NAV;rr(mx+26,my-150,96,58,26);X.fill();X.fillStyle=dk?NAV:'#fff';[0,1,2].forEach(function(j){X.beginPath();X.arc(mx+52+j*22,my-121,6,0,6.2832);X.fill()});X.restore();}}
    X.restore();
    if(t>a0)enter(t,a0,function(){pill(540,640,Math.min(nv,NV)+' '+(S.of||'من 100'),58,'dark',600)},20);}
  if(dz>0){var n=dz2>0?316:100,sp=lerp(820/100,820/316,dz2);
    X.save();X.globalAlpha*=dz;X.fillStyle=dk?rgba('#ffffff',.55):rgba(NAV,.42);var r=Math.max(1.1,sp*0.32),x0=540-sp*n/2,y0=1080-sp*n/2,step=dz2>0?2:1;
    for(var yy=0;yy<n;yy+=step)for(var xx=0;xx<n;xx+=step){if(Math.hypot(xx-n/2,yy-n/2)/(n/2)>1)continue;X.fillRect(x0+xx*sp,y0+yy*sp,r*step,r*step);}
    X.restore();man(540,1120,lerp(64,30,dz),ACC,1);
    var val=dz2>0.5?(c2.value||''):(c1.value||'');popA(t,T1,540,650,function(){var f=fitF(val,104,860),w=TW(val,f)+120;X.save();sh(40,16,.3);X.fillStyle=ACC;rr(-w/2,-78,w,156,44);X.fill();nsh();X.restore();T(val,0,6,f,ONACC,null,'ltr')},.3);}
  if(S.askAt!==null&&S.askAt!==undefined)popA(t,S.askAt,540,1450,function(){pill(0,0,S.ask,60,'red',960)});}

/* ══════ الجذب: أنت في المركز، والعملاء يأتون من كل الجهات، والعدّاد يصعد ══════ */
function dAttract(t,S){var a=S.a,k=pr(t,a+0.2,S.b-0.2),cx=540,cy=1060,N=70,lc=txtc(S);
  for(var j=0;j<3;j++){var q=((t-a)*0.8+j/3)%1;X.save();X.globalAlpha*=(1-q)*0.55;X.strokeStyle=ACC;X.lineWidth=6;X.beginPath();X.arc(cx,cy-30,110+q*420,0,6.2832);X.stroke();X.restore();}
  var g=X.createRadialGradient(cx,cy-40,0,cx,cy-40,300);g.addColorStop(0,rgba(ACC,.45));g.addColorStop(1,rgba(ACC,0));X.fillStyle=g;X.fillRect(cx-300,cy-340,600,600);
  for(var i=0;i<N;i++){var ang=i*2.39996,per=2.2+(i%5)*0.25,ph=((t-a)/per+(i*0.137)%1)%1;
    var R0=760+(i%7)*40,R=lerp(R0,95,eo(ph)),x=cx+Math.cos(ang)*R,y=cy-30+Math.sin(ang)*R*1.05,al=pr(ph,0,0.12)*(1-pr(ph,0.86,1))*pr(t,a,a+0.4);
    if(al>0.01)man(x,y+18,lerp(46,26,ph),lc,al*0.85);}
  man(cx,cy+28,96,ACC,1);X.save();X.strokeStyle='#fff';X.lineWidth=6;X.beginPath();X.arc(cx,cy-32,28,0,6.2832);X.stroke();X.restore();
  if(S.end){var v=Math.round(lerp(S.start||0,S.end,Math.pow(k,1.6))),txt=v.toLocaleString('en-US');
    popA(t,a+0.1,540,650,function(){var f=F(104),w=Math.max(540,TW(txt,f)+140);X.save();sh(40,16,.3);X.fillStyle=ACC;rr(-w/2,-80,w,160,44);X.fill();nsh();X.restore();T(txt,0,6,f,ONACC,null,'ltr')},.3);}
  if(S.label)enter(t,D(S.labelAt,a+0.3),function(){T(S.label,540,1430,fitF(S.label,62,940,800),lc)},20);
  if(S.reasonAt!==null&&S.reasonAt!==undefined)popA(t,S.reasonAt,540,790,function(){pill(0,0,S.reason,56,S.dark?'light':'dark',960)});}

/* ══════ «كيف يشتغل»: قطعة في الوسط وأجزاؤها بخطوط إشارة ترتسم مع الكلام ══════
   بخلفية blueprint (كحلي بشبكة قياس، خطوط بيضاء) أو hairline (كريمي، خط كحلي رفيع واحد). البرتقالي للجزء المهم (hi) فقط. */
function seg(pts,k,col,lw){if(k<=0)return;var L=0,ls=[];for(var i=1;i<pts.length;i++){var d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);ls.push(d);L+=d}var lim=L*cl(k,0,1),acc=0;
  X.save();X.strokeStyle=col;X.lineWidth=lw;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(pts[0][0],pts[0][1]);
  for(var i=1;i<pts.length;i++){if(acc+ls[i-1]>=lim){var f=(lim-acc)/Math.max(1e-6,ls[i-1]);X.lineTo(lerp(pts[i-1][0],pts[i][0],f),lerp(pts[i-1][1],pts[i][1],f));break}X.lineTo(pts[i][0],pts[i][1]);acc+=ls[i-1]}X.stroke();X.restore()}
function isoCube(cx,cy,s,k,col,lw,hi){var P=function(x,y,z){return [cx+(x-y)*0.866*s,cy+(x+y)*0.5*s-z*s]},E=[[[0,0,1],[1,0,1],[1,1,1],[0,1,1],[0,0,1]],[[1,0,1],[1,0,0],[1,1,0],[0,1,0],[0,1,1]],[[1,1,1],[1,1,0]]];
  E.forEach(function(e,i){var kk=cl(k*E.length-i,0,1);seg(e.map(function(p){return P(p[0]-0.5,p[1]-0.5,p[2]-0.5)}),kk,i===0&&hi?ACC:col,lw)})}
function dDiagram(t,S){var hl=S.look==='hairline',lc=hl?NAV:'#fff',ln=hl?rgba(NAV,.85):rgba('#ffffff',.9),lw=hl?3:3.5,mut=hl?rgba(NAV,.5):rgba('#ffffff',.6),c=S.center||{},cx=540,cy=S.cy||1090,sz=c.size||360,ca=D(c.at,S.a+0.1),kc=eo((t-ca)/0.8),shp=c.shape||(hl?'iso':'box');
  if(S.title)enter(t,D(S.title.at,S.a+0.05),function(){var f=fitF(S.title.text,74,940);T(S.title.text,540,690,f,lc);var w=Math.min(900,TW(S.title.text,f)),kk=eo((t-D(S.title.at,S.a+0.05)-0.2)/0.5);X.save();X.fillStyle=ACC;X.fillRect(540+w/2-w*kk,748,w*kk,hl?4:6);X.restore()},24);
  if(shp==='iso'){isoCube(cx,cy-20,sz*0.62,kc,ln,lw,c.hi);}
  else if(shp==='circle'){X.save();X.strokeStyle=ln;X.lineWidth=lw;X.beginPath();X.arc(cx,cy,sz/2,-1.5708,-1.5708-6.2832*kc,true);X.stroke();X.restore();}
  else{var h2=sz/2;seg([[cx+h2,cy-h2],[cx-h2,cy-h2],[cx-h2,cy+h2],[cx+h2,cy+h2],[cx+h2,cy-h2]],kc,ln,lw);
    if(!hl){X.save();X.setLineDash([10,10]);X.globalAlpha*=kc;X.strokeStyle=rgba('#ffffff',.3);X.lineWidth=2;X.strokeRect(cx-h2+22,cy-h2+22,sz-44,sz-44);X.restore();}}
  if(c.icon&&shp!=='iso')popA(t,ca+0.55,cx,cy-(c.label?30:0),function(){ic(c.icon,0,0,sz*0.4,c.hi?ACC:lc,hl?1.2:1.4)},.4);
  if(c.label)enter(t,ca+0.65,function(){var y=shp==='iso'?cy+sz*0.72:cy+sz*0.33;T(c.label,cx,y,fitF(c.label,shp==='iso'?54:44,shp==='iso'?700:sz-40,800),lc)},14);
  var ps=S.parts||[],rows=Math.ceil(ps.length/2),gap=rows>2?230:280;
  ps.forEach(function(p,i){var right=i%2===0,row=Math.floor(i/2),y=cy-(rows-1)*gap/2+row*gap,pa=D(p.at,S.a+0.6+i*0.5),k=eo((t-pa)/0.5);if(k<=0)return;
    var col=p.hi?ACC:ln,ex=right?cx+sz/2:cx-sz/2,ey=cl(y,cy-sz/2+36,cy+sz/2-36),ux=right?1010:70;
    if(shp==='iso'){ex=right?cx+sz*0.42:cx-sz*0.42;ey=cl(y,cy-sz*0.45,cy+sz*0.3);}
    X.save();X.fillStyle=col;X.beginPath();X.arc(ex,ey,hl?6:8,0,6.2832);X.fill();X.restore();
    var ty=y+44,lx=ex+(right?56:-56);seg([[ex,ey],[lx,ty],[ux,ty]],k,col,p.hi?lw+2:lw);
    enter(t,pa+0.25,function(){var tx=right?1010:70,al=right?'right':'left';var mw=Math.abs(ux-lx)-10;T(p.label,tx,y-4,fitF(p.label,54,mw,800),p.hi?(hl?ACC:ACC2):lc,al);if(p.sub)T(p.sub,tx,y+86,fitF(p.sub,36,mw,700),mut,al)},16);});
  if(S.span){var sa=D(S.span.at,S.a+1),ks=eo((t-sa)/0.6),y=cy+(shp==='iso'?sz*0.95:sz/2+130),x1=cx+sz/2,x0=cx-sz/2;
    if(ks>0){seg([[x1,y-22],[x1,y+22]],ks*3,ln,lw);seg([[x0,y-22],[x0,y+22]],ks*3,ln,lw);var mid=(x0+x1)/2;seg([[mid,y],[lerp(mid,x1,ks),y]],1,ACC,lw);seg([[mid,y],[lerp(mid,x0,ks),y]],1,ACC,lw);
      if(ks>0.6){X.save();X.globalAlpha*=(ks-0.6)/0.4;X.fillStyle=ACC;[[x1,1],[x0,-1]].forEach(function(e){X.beginPath();X.moveTo(e[0],y);X.lineTo(e[0]-e[1]*22,y-12);X.lineTo(e[0]-e[1]*22,y+12);X.closePath();X.fill()});X.restore();
        enter(t,sa+0.35,function(){var f=fitF(S.span.text,44,700,800),w=TW(S.span.text,f)+40;X.fillStyle=hl?PAPER:mix(NAV,'#1E4C8F',0.45);X.fillRect(mid-w/2,y-30,w,60);T(S.span.text,mid,y+2,f,lc)},10);}}}}

/* ══════ ستايل «لوحة التحقيق» (board): فلين ودبابيس وخيط أحمر · ورق برتقالي ومحادثة · خطوط وبطاقات مثبتة ══════
   كل الخامات مرسومة بالكود (لا صور ولا خطوط خارجية). الصور الحقيقية (بولارويد، صورة البروفايل) من مجلد العمل: src بمسار نسبي داخل img/. */
var WARM={cork:1,paper:1,stripes:1},_TEX={},_BLUR=0;
var CORK=_T.cork||'#A8713F',STICKY=_T.sticky||'#F2D25C',PIN=_T.pin||'#D23A2A',CREAM='#FBFAF6';
function rnd(seed){var s=(seed>>>0)||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function texC(key,w,h,fn){if(_TEX[key])return _TEX[key];var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);_TEX[key]=c;return c}
function grain(c,w,h,amt,seed){var R=rnd(seed),d=c.getImageData(0,0,w,h),p=d.data;for(var i=0;i<p.length;i+=4){var n=(R()-0.5)*amt;p[i]+=n;p[i+1]+=n*0.85;p[i+2]+=n*0.7}c.putImageData(d,0,0)}
function dots4(c,w,h,x,y,fn){[[0,0],[-w,0],[0,-h],[-w,-h],[w,0],[0,h]].forEach(function(o){fn(x+o[0],y+o[1])})}
function corkTex(){return texC('cork',640,640,function(c,w,h){c.fillStyle=CORK;c.fillRect(0,0,w,h);grain(c,w,h,34,7);var R=rnd(11);
  for(var k=0;k<3400;k++){var x=R()*w,y=R()*h,r=0.7+R()*3.2,e=0.45+R()*0.6,a=R()*3.14,dk=R()<0.62,al=dk?0.22+R()*0.36:0.16+R()*0.3;c.fillStyle=dk?'rgba(74,42,16,'+al+')':'rgba(236,192,128,'+al+')';
    dots4(c,w,h,x,y,function(px,py){c.beginPath();c.ellipse(px,py,r,r*e,a,0,6.2832);c.fill()})}})}
function paperTex(){return texC('paper',512,512,function(c,w,h){c.fillStyle=_T.paperOrange||mix(ACC,'#F08A2A',0.35);c.fillRect(0,0,w,h);grain(c,w,h,16,5);var R=rnd(3);c.lineCap='round';
  for(var k=0;k<900;k++){var x=R()*w,y=R()*h,l=4+R()*14,a=R()*3.14,al=0.05+R()*0.09;c.strokeStyle=R()<0.5?'rgba(255,228,190,'+al+')':'rgba(120,50,0,'+al+')';c.lineWidth=0.8+R()*1.2;
    dots4(c,w,h,x,y,function(px,py){c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);c.stroke()})}})}
function stripeTex(){return texC('stripe',96,8,function(c,w,h){var g=c.createLinearGradient(0,0,w,0),A=_T.stripeA||mix(ACC,'#F6B93B',0.62),B2=mix(ACC,'#F6B93B',0.25);
  g.addColorStop(0,A);g.addColorStop(0.5,B2);g.addColorStop(1,A);c.fillStyle=g;c.fillRect(0,0,w,h)})}
function vig(a,cy){var g=X.createRadialGradient(540,cy||900,260,540,cy||900,1250);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,12,0,'+a+')');X.fillStyle=g;X.fillRect(0,0,W_,H)}
function corkFill(ox,oy,m){m=m||320;X.save();X.fillStyle=X.createPattern(corkTex(),'repeat');X.fillRect(ox-m,oy-m,W_+2*m,H+2*m);X.restore()}
function corkBg(t){corkFill(0,0);vig(.55)}
function cupProp(x,y,s){X.save();X.translate(x,y);X.scale(s,s);sh(40,22,.35);X.fillStyle='#F2EDE4';X.beginPath();X.arc(0,0,150,0,6.2832);X.fill();nsh();
  X.strokeStyle='rgba(0,0,0,.07)';X.lineWidth=3;X.beginPath();X.arc(0,0,118,0,6.2832);X.stroke();
  X.fillStyle='#fff';X.save();X.translate(118,56);X.rotate(0.45);rr(-14,-22,70,44,22);X.fill();X.restore();
  sh(18,8,.25);X.fillStyle='#FFFFFF';X.beginPath();X.arc(0,0,104,0,6.2832);X.fill();nsh();
  var g=X.createRadialGradient(-20,-24,6,0,0,88);g.addColorStop(0,'#8A5527');g.addColorStop(.5,'#5B3315');g.addColorStop(1,'#3A1F0B');X.fillStyle=g;X.beginPath();X.arc(0,0,86,0,6.2832);X.fill();
  X.strokeStyle='rgba(214,160,100,.55)';X.lineWidth=7;X.beginPath();X.arc(0,0,72,0.4,5.6);X.stroke();X.restore()}
function leafProp(x,y,s,rot,col){X.save();X.translate(x,y);X.rotate(rot);X.scale(s,s);sh(34,18,.3);var g=X.createLinearGradient(0,0,0,-420);g.addColorStop(0,mix(col,'#000',0.35));g.addColorStop(1,col);X.fillStyle=g;
  X.beginPath();X.moveTo(0,0);X.bezierCurveTo(-170,-120,-150,-330,0,-430);X.bezierCurveTo(150,-330,170,-120,0,0);X.fill();nsh();
  X.strokeStyle='rgba(255,255,255,.22)';X.lineWidth=5;X.beginPath();X.moveTo(0,-10);X.quadraticCurveTo(8,-220,0,-410);X.stroke();
  X.lineWidth=3;for(var i=1;i<6;i++){var yy=-i*66;X.beginPath();X.moveTo(0,yy);X.lineTo(-70+i*6,yy-60);X.moveTo(0,yy);X.lineTo(70-i*6,yy-60);X.stroke()}X.restore()}
function paperBg(t,S){X.save();X.fillStyle=X.createPattern(paperTex(),'repeat');X.fillRect(0,0,W_,H);X.restore();
  var g=X.createRadialGradient(560,760,80,560,760,900);g.addColorStop(0,'rgba(255,226,180,.28)');g.addColorStop(1,'rgba(255,226,180,0)');X.fillStyle=g;X.fillRect(0,0,W_,H);
  var sx=Math.sin(t*0.35)*40;X.save();X.globalAlpha=.16;var g2=X.createLinearGradient(0+sx,0,700+sx,700);g2.addColorStop(0,'rgba(70,20,0,0)');g2.addColorStop(.5,'rgba(70,20,0,1)');g2.addColorStop(1,'rgba(70,20,0,0)');
  X.fillStyle=g2;X.beginPath();X.moveTo(-200+sx,1300);X.lineTo(900+sx,-200);X.lineTo(1160+sx,-200);X.lineTo(60+sx,1300);X.closePath();X.fill();X.restore();
  vig(.5);if(S&&S.props!==false){cupProp(40,150,1);leafProp(1010,1930,1.05,-0.5,'#3E7B45');leafProp(1110,1820,0.8,-0.95,'#4C8C4E');}}
function stripesBg(t){X.save();X.fillStyle=X.createPattern(stripeTex(),'repeat');X.fillRect(0,0,W_,H);X.restore();
  var g=X.createRadialGradient(540,620,60,540,620,980);g.addColorStop(0,'rgba(255,240,190,.42)');g.addColorStop(1,'rgba(255,240,190,0)');X.fillStyle=g;X.fillRect(0,0,W_,H);
  var g2=X.createLinearGradient(0,1300,0,H);g2.addColorStop(0,'rgba(150,50,0,0)');g2.addColorStop(1,'rgba(150,50,0,.28)');X.fillStyle=g2;X.fillRect(0,1300,W_,H-1300)}

/* ── قطع اللوحة ── */
function tornPath(x,y,w,h,seed,j){j=j===undefined?4:j;var P=[],st=16;for(var i=0;i<=w;i+=st)P.push([x+i,y+nz(seed,i)*j*2]);for(i=0;i<=h;i+=st)P.push([x+w+nz(seed+3,i)*j*2,y+i]);
  for(i=w;i>=0;i-=st)P.push([x+i,y+h+nz(seed+5,i)*j*2]);for(i=h;i>=0;i-=st)P.push([x+nz(seed+7,i)*j*2,y+i]);X.beginPath();P.forEach(function(p,k){k?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1])});X.closePath()}
function tape(x,y,w,h,rot,seed){X.save();X.translate(x,y);X.rotate(rot);X.globalAlpha*=0.82;sh(6,2,.12);X.fillStyle='rgba(244,236,214,.92)';tornPath(-w/2,-h/2,w,h,seed||1,2.2);X.fill();nsh();
  X.fillStyle='rgba(255,255,255,.25)';X.fillRect(-w/2+6,-h/2+5,w-12,h*0.3);X.restore()}
function pinAt(x,y,k){if(k<=0)return;var s=1+(1-eo(k))*0.9;X.save();X.translate(x,y);X.scale(s,s);X.globalAlpha*=cl(k*3,0,1);
  X.fillStyle='rgba(40,15,0,.35)';X.beginPath();X.ellipse(7,10,15,9,0.5,0,6.2832);X.fill();var g=X.createRadialGradient(-5,-6,2,0,0,17);g.addColorStop(0,mix(PIN,'#fff',0.55));g.addColorStop(.45,PIN);g.addColorStop(1,mix(PIN,'#000',0.4));
  X.fillStyle=g;X.beginPath();X.arc(0,0,16,0,6.2832);X.fill();X.restore()}
function isLatin(s){return !/[؀-ۿ]/.test(String(s||''))}
function wFont(s,px,wt){return isLatin(s)?'italic 500 '+Math.round(px)+'px Georgia, "Times New Roman", serif':F(px,wt||800)}
function wFit(s,px,maxw,wt){while(px>24&&TW(s,wFont(s,px,wt))>maxw)px-=2;return wFont(s,px,wt)}
function photoBox(x,y,w,h,src,icon,dk){var im=img(src);X.save();X.beginPath();X.rect(x,y,w,h);X.clip();
  if(im){var sc=Math.max(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;X.drawImage(im,x+(w-iw)/2,y+(h-ih)*0.3,iw,ih);}
  else{var g=X.createLinearGradient(x,y,x,y+h);g.addColorStop(0,dk?mix(NAV,'#fff',0.12):TINT);g.addColorStop(1,dk?DEEP:mix(TINT,ACC,0.4));X.fillStyle=g;X.fillRect(x,y,w,h);ic(icon||'user',x+w/2,y+h/2,Math.min(w,h)*0.46,dk?ACC:NAV,2);}
  X.restore()}
function polaroid(w,o){var h=w*1.2,m=w*0.065,ph=w-2*m;sh(34,16,.4);X.fillStyle=CREAM;X.fillRect(-w/2,-h/2,w,h);nsh();photoBox(-w/2+m,-h/2+m,ph,ph,o.src,o.icon,true);
  X.fillStyle='rgba(0,0,0,.05)';X.fillRect(-w/2+m,-h/2+m,ph,ph*0.08);if(o.label)T(o.label,0,h/2-(h-ph-m)/2+2,wFit(o.label,w*0.075,w*0.85,600),mix(NAV,'#888',0.3));return h}
function slip(o){var w=o.w||520,h=o.h||(o.sub?210:170),sd=o._sd||5;sh(20,10,.32);X.fillStyle=o.tone==='acc'?ACC:'#F3EEE4';tornPath(-w/2,-h/2,w,h,sd,3);X.fill();nsh();
  var col=o.tone==='acc'?'#fff':NAV;T(o.text||'',0,o.sub?-30:4,wFit(o.text||'',o.size||76,w-60,800),col);if(o.sub)T(o.sub,0,58,wFit(o.sub,40,w-60,600),o.tone==='acc'?'#fff':mix(NAV,'#888',0.4));
  tape(-w/2+40,-h/2+4,150,44,-0.7,sd+9)}
function word(o){var f=wFit(o.text||'',o.size||88,o.maxw||800,800),w=TW(o.text||'',f)+76,h=(o.size||88)*1.5,ac=o.tone==='acc'||o.tone==='red';sh(14,7,.3);
  X.fillStyle=o.tone==='red'?PIN:ac?ACC:o.tone==='dark'?NAV:CREAM;tornPath(-w/2,-h/2,w,h,o._sd||3,3.5);X.fill();nsh();T(o.text||'',0,4,f,ac||o.tone==='dark'?'#fff':NAV)}
function sticky(s,name,txt,col){X.save();sh(16,9,.3);X.fillStyle=col||STICKY;X.beginPath();X.moveTo(-s/2,-s/2);X.lineTo(s/2,-s/2);X.lineTo(s/2,s/2-s*0.12);X.quadraticCurveTo(s/2-s*0.04,s/2,s/2-s*0.16,s/2);X.lineTo(-s/2,s/2);X.closePath();X.fill();nsh();
  X.fillStyle='rgba(0,0,0,.06)';X.fillRect(-s/2,-s/2,s,s*0.16);if(txt)T(txt,0,6,wFit(txt,s*0.2,s*0.86,800),NAV);else ic(name||'chart',0,4,s*0.56,NAV,2.2);X.restore()}
function stampImg(txt,col){col=col||PIN;return texC('stamp:'+txt+col,900,320,function(c,w,h){var f=F(108,900);c.font=f;c.direction='rtl';var tw=Math.min(w-80,c.measureText(txt).width+110),x0=(w-tw)/2;
  c.strokeStyle=col;c.lineWidth=11;c.beginPath();c.roundRect?c.roundRect(x0,40,tw,h-80,26):c.rect(x0,40,tw,h-80);c.stroke();c.lineWidth=4;c.beginPath();c.roundRect?c.roundRect(x0+18,58,tw-36,h-116,16):c.rect(x0+18,58,tw-36,h-116);c.stroke();
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+6);c.globalCompositeOperation='destination-out';var R=rnd(txt.length*31+7);
  for(var k=0;k<1500;k++){c.fillStyle='rgba(0,0,0,'+(0.25+R()*0.75)+')';c.beginPath();c.arc(R()*w,R()*h,0.6+R()*2.6,0,6.2832);c.fill()}
  for(k=0;k<6;k++){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(R()*w,R()*h,40+R()*120,2+R()*3)}})}
function stampAt(t,at,x,y,o){var u=t-at;if(u<=0)return;var k=eo(u/0.16),s=(o.scale||1)*(2.1-1.1*k),im=stampImg(o.text||'',o.tone==='navy'?NAV:o.tone==='acc'?ACC:PIN);
  X.save();X.translate(x,y);X.rotate(D(o.rot,-0.16));X.scale(s*0.62,s*0.62);X.globalAlpha*=cl(u/.08,0,1)*0.92;X.drawImage(im,-450,-160);X.restore()}
function drop(t,at,x,y,rot,fn,d){var u=t-at;if(u<=0)return;var k=cl(u/(d||.42),0,1),e=eo(k),b=Math.max(_BLUR,(1-e)*14);X.save();X.globalAlpha*=cl(u/.12,0,1);
  X.translate(x,y-(1-e)*70);X.rotate((rot||0)+(1-e)*0.24);var s=1+(1-e)*0.34;X.scale(s,s);if(b>0.5)X.filter='blur('+b.toFixed(1)+'px)';fn();X.restore()}

/* ── مشهد اللوحة: القطع تنزل على الفلين واحدة واحدة، والكاميرا تقفز إليها (whip) ويربطها خيط أحمر ── */
var BSTEP=[[1000,140],[0,980],[-1000,140],[0,980]];
function boardLay(S){if(S._lay)return S._lay;var its=S.items||[],g=0,ax=540,ay=1000,px=540,py=1000,qx=540,qy=1000,out=[];
  its.forEach(function(o,i){var r={o:o,k:o.kind||'photo',i:i,at:D(o.at,S.a+0.15+i*0.8)},sd=i*13+7;o._sd=sd;
    if(o.x!==undefined&&o.y!==undefined){r.x=o.x;r.y=o.y;r.cam=D(o.cam,true)}
    else if(o.near&&i>0){var st0=r.k==='stamp';r.x=(st0?qx:px)+(o.dx||0);r.y=(st0?qy:py)+D(o.dy,st0?60:r.k==='word'?150:480);r.cam=D(o.cam,false)}
    else{if(i>0){var st=BSTEP[g%4];ax+=st[0];ay+=st[1];g++;}r.x=ax+(o.dx||0);r.y=ay+(o.dy||0);r.cam=D(o.cam,true)}
    if(r.k!=='stamp'){px=r.x;py=r.y}if(r.k==='photo'||r.k==='note'){qx=r.x;qy=r.y}r.rot=D(o.rot,nz(sd,3)*0.14);r.w=o.w||(r.k==='photo'?620:520);if(r.k==='slip'&&!o.w)o.w=r.w;
    r.pin=D(o.pin,r.k==='photo'||r.k==='note');r.ph=r.k==='photo'?r.w*1.2:r.k==='note'?(o.size||300):0;out.push(r)});
  S._lay=out;return out}
function bTargets(S){if(S._tg)return S._tg;var L=boardLay(S),T0=[];L.forEach(function(r){if(r.cam)T0.push({at:r.at,x:r.x-540,y:r.y+D(S.camDy,150)-1060})});if(!T0.length)T0.push({at:S.a,x:0,y:0});S._tg=T0;return T0}
function bCam(t,S){var T0=bTargets(S),i=-1;for(var k=0;k<T0.length;k++)if(t>=T0[k].at-0.05)i=k;if(i<=0)return [T0[0].x,T0[0].y];
  var p=T0[i-1],c=T0[i],e=ease((t-c.at+0.05)/0.42);return [lerp(p.x,c.x,e),lerp(p.y,c.y,e)]}
function pinPos(r){var lx=0,ly=-r.ph/2+20,c=Math.cos(r.rot),s=Math.sin(r.rot);return [r.x+lx*c-ly*s,r.y+lx*s+ly*c]}
function dBoard(t,S){var L=boardLay(S),c=bCam(t,S),pv=bCam(t-0.034,S),v=Math.hypot(c[0]-pv[0],c[1]-pv[1])/0.034,bl=Math.min(18,v/170),sx=0,sy=0;
  L.forEach(function(r){if(r.k==='stamp'){var u=t-r.at-0.14;if(u>0&&u<0.28){var a=(1-u/0.28)*14;sx+=Math.sin(u*90)*a;sy+=Math.cos(u*70)*a*0.6}}});
  var z=1+0.035*pr(t,S.a,S.b);X.save();X.translate(540,960);X.scale(z,z);X.translate(-540,-960);X.translate(-c[0]+sx,-c[1]+sy);if(bl>0.6)X.filter='blur('+bl.toFixed(1)+'px)';_BLUR=bl>0.6?bl:0;
  corkFill(c[0]-sx,c[1]-sy,420);
  L.forEach(function(r){var o=r.o;if(r.k==='stamp')return;drop(t,r.at,r.x,r.y,r.rot,function(){
    if(r.k==='photo')polaroid(r.w,o);else if(r.k==='slip')slip(o);else if(r.k==='word')word(o);else if(r.k==='note'){sticky(o.size||300,o.icon,o.text,o.tone==='acc'?TINT:o.tone==='white'?CREAM:STICKY)}},o.k==='word'?.3:.42)});
  if(S.string!==false){var pins=L.filter(function(r){return r.pin});X.save();X.filter=_BLUR?'blur('+_BLUR.toFixed(1)+'px)':'none';X.strokeStyle=mix(PIN,'#000',0.15);X.lineWidth=4;X.lineCap='round';
    for(var i=1;i<pins.length;i++){var k=eo((t-pins[i].at-0.3)/0.55);if(k<=0)continue;var A=pinPos(pins[i-1]),B=pinPos(pins[i]),d=Math.hypot(B[0]-A[0],B[1]-A[1]),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2+d*0.14,pts=[];
      for(var q=0;q<=24;q++){var f=q/24;pts.push([(1-f)*(1-f)*A[0]+2*(1-f)*f*mx+f*f*B[0],(1-f)*(1-f)*A[1]+2*(1-f)*f*my+f*f*B[1]])}
      X.shadowColor='rgba(40,10,0,.4)';X.shadowBlur=6;X.shadowOffsetY=5;seg(pts,k,X.strokeStyle,4);}X.restore();
    L.forEach(function(r){if(r.pin){var p=pinPos(r);X.save();if(_BLUR)X.filter='blur('+_BLUR.toFixed(1)+'px)';pinAt(p[0],p[1],(t-r.at-0.28)/0.25);X.restore()}})}
  L.forEach(function(r){if(r.k==='stamp')stampAt(t,r.at,r.x,r.y,Object.assign({scale:1.35},r.o))});
  X.restore();_BLUR=0;vig(.5)}

/* ── المحادثة: جوال على ورق برتقالي، الرسائل تظهر ومعها «يكتب…» ── */
function wrapL(s,f,maxw){var ws=String(s).split(/\s+/),ls=[],cur='';ws.forEach(function(w){var q=cur?cur+' '+w:w;if(cur&&TW(q,f)>maxw){ls.push(cur);cur=w}else cur=q});if(cur)ls.push(cur);return ls}
function dPhone(t,S){var a=S.a,e=eo((t-a-0.02)/0.55),w=600,h=1180,cx=540,cy=1110+(1-e)*1000,msgs=S.msgs||[];
  X.save();X.translate(cx,cy);X.rotate((1-e)*0.14+Math.sin(t*0.6)*0.004);var z=1+0.03*pr(t,a,S.b);X.scale(z,z);
  X.save();sh(70,34,.5);X.fillStyle='#15171C';rr(-w/2,-h/2,w,h,88);X.fill();nsh();X.restore();X.strokeStyle='#3A3E46';X.lineWidth=3;rr(-w/2+2,-h/2+2,w-4,h-4,86);X.stroke();
  var sx=-w/2+16,sy=-h/2+16,sw=w-32,shh=h-32;X.fillStyle='#fff';rr(sx,sy,sw,shh,72);X.fill();X.save();rr(sx,sy,sw,shh,72);X.clip();
  T('9:41',sx+78,sy+46,F(26,700),'#111','center','ltr');X.fillStyle='#000';rr(-66,sy+22,132,40,20);X.fill();
  var hy=sy+132,ax0=sx+sw-72,av=img(S.avatar);X.save();X.beginPath();X.arc(ax0,hy,36,0,6.2832);X.clip();if(av){var s0=72/Math.min(av.naturalWidth,av.naturalHeight);X.drawImage(av,ax0-av.naturalWidth*s0/2,hy-av.naturalHeight*s0/2,av.naturalWidth*s0,av.naturalHeight*s0)}else{X.fillStyle=ACC;X.fillRect(ax0-36,hy-36,72,72);ic('user',ax0,hy,44,'#fff',2.4)}X.restore();
  T(S.name||'العميل',ax0-52,hy-14,F(30,800),'#111','right');T(S.status||'نشط الآن',ax0-52,hy+22,F(22,500),'#8A8F98','right');ic('chev',sx+44,hy,40,'#111',3);
  X.fillStyle='#ECEEF1';X.fillRect(sx,hy+62,sw,2);
  var f=F(36,600),mw=sw*0.7,y=hy+100,lim=sy+shh-140,B=[];
  msgs.forEach(function(m,j){var typ=!m.me&&m.typing!==false,st=m.at-(typ?0.75:0);if(t<st)return;var ls=wrapL(m.text,f,mw),bw=Math.max.apply(null,ls.map(function(l){return TW(l,f)}))+52,bh=ls.length*52+34,isT=typ&&t<m.at;
    var hh=isT?72:bh,k=eo((t-st)/0.28);B.push({m:m,ls:ls,y:y,bw:isT?120:bw,bh:hh,isT:isT,k:isT?k:eo((t-m.at)/0.28)});y+=(hh+18)*k});
  var off=Math.max(0,y-lim);
  B.forEach(function(b){var me=b.m.me,x=me?sx+28:sx+sw-28-b.bw,yy=b.y-off;if(yy+b.bh<hy+64)return;X.save();var ox=me?x:x+b.bw;X.translate(ox,yy+b.bh);X.scale(.6+.4*b.k,.6+.4*b.k);X.translate(-ox,-(yy+b.bh));X.globalAlpha*=cl(b.k*2,0,1);
    X.fillStyle=me?ACC:'#EEF0F3';rr(x,yy,b.bw,b.bh,30);X.fill();
    if(b.isT){for(var q=0;q<3;q++){var bo=Math.max(0,Math.sin(t*9-q*0.9))*8;X.fillStyle='#9AA0A8';X.beginPath();X.arc(x+30+q*30,yy+b.bh/2-bo,8,0,6.2832);X.fill()}}
    else b.ls.forEach(function(l,n){T(l,x+b.bw-26,yy+43+n*52,f,me?ONACC:'#15171C','right')});X.restore()});
  X.fillStyle='#fff';X.fillRect(sx,sy+shh-112,sw,112);X.strokeStyle='#E3E6EA';X.lineWidth=2;rr(sx+26,sy+shh-96,sw-52,64,32);X.stroke();T(S.placeholder||'اكتب رسالة…',sx+sw-60,sy+shh-63,F(24,500),'#A3A8B0','right');
  X.restore();X.restore()}

/* ── البطاقات المثبتة: بطاقات بيضاء بشريط لاصق تنزلق إلى مكانها واحدة واحدة على خطوط صفراء ── */
var PINPOS=[[330,710],[750,940],[330,1240],[750,1470],[330,1770],[750,1790]];
function dPinned(t,S){var cs=S.cards||[];cs.forEach(function(c,i){var p=c.pos||PINPOS[i%PINPOS.length],at=D(c.at,S.a+0.2+i*0.7),u=t-at;if(u<=0)return;var e=eo(u/0.55),rot=D(c.rot,nz(i*7+2,4)*0.14),w=c.w||400,h=c.h||460;
  X.save();X.translate(lerp(p[0]+420,p[0],e),lerp(p[1]+900,p[1],e));X.rotate(rot+(1-e)*0.7);var b=(1-e)*16;if(b>0.5)X.filter='blur('+b.toFixed(1)+'px)';
  sh(30,16,.32);X.fillStyle=CREAM;rr(-w/2,-h/2,w,h,6);X.fill();nsh();var m=26,ih=h*0.58;
  if(c.src)photoBox(-w/2+m,-h/2+m,w-2*m,ih,c.src,c.icon,false);else{X.fillStyle=mix(TINT,'#fff',0.5);X.fillRect(-w/2+m,-h/2+m,w-2*m,ih);ic(c.icon||'spark',0,-h/2+m+ih/2,ih*0.6,c.tone==='navy'?NAV:ACC,2)}
  if(c.label)T(c.label,0,h/2-(h-ih-m)/2+4,wFit(c.label,c.size||58,w-40,800),NAV);X.restore();
  var tk=(u-0.45)/0.2;if(tk>0){X.save();X.translate(p[0],p[1]);X.rotate(rot);X.globalAlpha*=cl(tk,0,1);tape(0,-h/2-4,160,46,nz(i,9)*0.2,i+4);X.restore()}})}

/* ── عناصر لوحة فوق الوجه: ملصقات · ختم · بولارويد · كلمة كبيرة ── */
var STKPOS=[[140,520],[940,520],[120,770],[960,770],[150,1010],[930,1010],[540,1150]];
function boardFaceItem(t,S,it,at){switch(it.type){
  case 'stickers':{var ics=it.icons||['chart','page','check','bulb','target','spark'],P0=it.pos||STKPOS,fa=it.flyAt;
    ics.forEach(function(nm,j){var p=P0[j%P0.length],ca=at+j*0.09,fl=fa!==null&&fa!==undefined?eo((t-fa-j*0.03)/0.45):0;if(t<ca||fl>=1)return;
      var x=p[0]+(p[0]-540)*fl*1.5,y=p[1]+Math.sin(t*2+j)*6-fl*420;popA(t,ca,x,y,function(){X.rotate(nz(j,5)*0.5+fl*2.4);X.globalAlpha*=1-fl;sticky(it.size||130,nm,null,it.tone==='acc'?TINT:STICKY)},.3)});return true}
  case 'stamp':stampAt(t,at,it.x||540,it.y||330,it);return true;
  case 'polaroids':{var ps=it.items||[{},{},{}],n=ps.length,w=it.w||190,y=it.y||260,gap=w*0.92;ps.forEach(function(p,j){var x=it.x!==undefined?it.x-(j-(n-1)/2)*gap:540+((n-1)/2-j)*gap;
      drop(t,at+j*0.14,x,y,nz(j,8)*0.3,function(){polaroid(w,p)},.32)});
    if(it.note){var na=D(it.note.at,at+0.6),nx=it.note.x||880,ny=it.note.y||y+30;popA(t,na,nx,ny,function(){X.rotate(0.08);sticky(170,null,it.note.text,STICKY)},.3);
      var k=eo((t-na-0.25)/0.45);if(k>0)hand(arrP(nx-60,ny+90,D(it.note.toX,640),D(it.note.toY,520),0.3),k,41,8,ACC)}return true}
  case 'bigword':{var y=it.y||300;popA(t,at,540,y,function(){X.save();X.shadowColor='rgba(0,0,0,.45)';X.shadowBlur=30;X.shadowOffsetY=10;X.globalAlpha*=D(it.alpha,.95);T(it.text,0,0,wFit(it.text,it.size||210,1000,900),it.tone==='acc'?ACC:'#fff');X.restore()},.45);return true}
  }return false}

/* ══════ الشاشة المقسومة (split): الرسم في الأعلى، والمتحدث في نافذة مستديرة أسفل الكادر، وكلمة واحدة بينهما ══════
   split:true على أي مشهد غير الوجه (أو STYLE.splitAll:true للكل). المشاهد العادية تُصغَّر داخل المنطقة العليا،
   وأنواع الشاشة المقسومة ترسم فيها مباشرة: doc (ورقة بأقسام تمتلئ) · glass (قائمة مرقّمة تنكشف، والقادم مموّه) · meter (شريط احتفاظ و«تخطي»)
   · phones (جوال إلى أربعة) · pills (أزرار خضراء متتابعة) · comment (تعليق يُكتب: «اكتب كلمة في التعليقات»).
   head:{ text, em, rest, at } عنوان أعلى المشهد: سطر عريض، ثم كلمة رفيعة مائلة (em) وبقية السطر، وخط بلون الهوية تحته. */
var SPL=(function(o){o=o||{};return {top:D(o.top,1290),h:D(o.h,590),x:D(o.x,40),r:D(o.r,44),cy:D(o.cy,760),scale:D(o.scale,0.62),focus:D(o.focus,760),zoom:D(o.zoom,1),capY:D(o.capY,1212),pop:o.pop===true?130:D(o.pop,0)}})(STYLE.split);
var NATIVE={doc:1,glass:1,meter:1,phones:1,pills:1,comment:1,wave:1,pack:1,level:1,eq:1,burst:1,ring:1};
function nightBg(){X.fillStyle='#0B0B0D';X.fillRect(0,0,W_,H);X.save();X.strokeStyle='rgba(255,255,255,.035)';X.lineWidth=2;X.beginPath();for(var x=0;x<=W_;x+=72){X.moveTo(x,0);X.lineTo(x,H)}for(var y=0;y<=H;y+=72){X.moveTo(0,y);X.lineTo(W_,y)}X.stroke();X.restore();
  var v=X.createRadialGradient(540,760,200,540,860,1150);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');X.fillStyle=v;X.fillRect(0,0,W_,H);}
function gridBg(){X.fillStyle='#ECECEE';X.fillRect(0,0,W_,H);X.save();X.strokeStyle='rgba(0,0,0,.05)';X.lineWidth=2;X.beginPath();for(var x=0;x<=W_;x+=72){X.moveTo(x,0);X.lineTo(x,H)}for(var y=0;y<=H;y+=72){X.moveTo(0,y);X.lineTo(W_,y)}X.stroke();X.restore();}
function faceWin(t,S){var g=winGeo(S),P=prevSc(S);
  if(STYLE.morph&&P&&(P.split||P.type==='face')){var g0=winGeo(P),k=eo(cl((t-S.a)/0.42,0,1));if(k<1){var L2=function(p,q){return p+(q-p)*k};g={x:L2(g0.x,g.x),y:L2(g0.y,g.y),w:L2(g0.w,g.w),h:L2(g0.h,g.h),r:L2(g0.r,g.r),b:L2(g0.b,g.b),f:L2(g0.f,g.f),z:L2(g0.z,g.z),k:g.k};}}
  var x=g.x,y=g.y,w=g.w,h=g.h,r=Math.min(g.r,w/2,h/2),b=g.b,m=Math.min(w,h);
  X.save();X.shadowColor='rgba(0,0,0,.45)';X.shadowBlur=40;X.shadowOffsetY=14;X.fillStyle=b>0.5?'#FFFFFF':'#16181D';rr(x-b,y-b,w+2*b,h+2*b,r+b);X.fill();X.restore();
  X.save();rr(x,y,w,h,r);X.clip();
  if(FACE){var fw=FACE.naturalWidth,fh=FACE.naturalHeight,k2=Math.max(w/fw,h/fh)*g.z,cw=w/k2,ch=h/k2,sy=cl(SPL.focus*(fh/1920)-ch/2,0,Math.max(0,fh-ch)),sx=cl((fw-cw)/2,0,Math.max(0,fw-cw));X.drawImage(FACE,sx,sy,cw,ch,x,y,w,h);}
  else{var gg=X.createLinearGradient(0,y,0,y+h);gg.addColorStop(0,mix(NAV,'#ffffff',0.12));gg.addColorStop(1,DEEP);X.fillStyle=gg;X.fillRect(x,y,w,h);X.fillStyle=rgba('#ffffff',.1);X.beginPath();X.arc(x+w/2,y+h*0.42,m*0.2,0,6.2832);X.fill();X.beginPath();X.ellipse(x+w/2,y+h*1.02,m*0.52,m*0.36,0,0,6.2832);X.fill();}
  X.restore();if(b<0.5){X.strokeStyle=S.dark?'rgba(255,255,255,.14)':'rgba(0,0,0,.08)';X.lineWidth=2;rr(x,y,w,h,r);X.stroke();}
  if(SPL.pop&&S.split&&FACE&&MASKIM)popHead(x,y,w,h,r,g.z);
  if(g.f>0.01)frameMarks(x,y,w,h,g.f,t);}
/* الرأس البارز (2.30): split.pop = بكسلات يخرج بها رأس المتحدث فوق حافة النافذة العليا (يحتاج face.mask) */
function popHead(x,y,w,h,r,z){var fw=FACE.naturalWidth,fh=FACE.naturalHeight,k2=Math.max(w/fw,h/fh)*z,cw=w/k2,ch=h/k2,sy=cl(SPL.focus*(fh/1920)-ch/2,0,Math.max(0,fh-ch)),sx=cl((fw-cw)/2,0,Math.max(0,fw-cw)),se=Math.min(SPL.pop/k2,sy),ext=se*k2;if(ext<4)return;
  var mx=MASKIM.naturalWidth/fw,my=MASKIM.naturalHeight/fh;OFF4X.setTransform(1,0,0,1,0,0);OFF4X.clearRect(0,0,W_,H);OFF4X.globalCompositeOperation='source-over';OFF4X.drawImage(MASKIM,sx*mx,(sy-se)*my,cw*mx,(se+r/k2)*my,x,y-ext,w,ext+r);
  OFF4X.globalCompositeOperation='source-in';OFF4X.drawImage(FACE,sx,sy-se,cw,se+r/k2,x,y-ext,w,ext+r);OFF4X.globalCompositeOperation='source-over';X.drawImage(OFF4,0,0);}
function splitHead(t,S){var h=S.head;if(!h)return;if(h.hl!==undefined||h.small!==undefined||h.red!==undefined||STYLE.headStyle==='box')return boxHead(t,S);var a=D(h.at,S.a+0.02),y=h.y||200,lc=S.dark?'#fff':NAV,fs=h.size||84;
  if(h.text)enter(t,a,function(){T(h.text,540,y,fitF(h.text,fs,960,900),lc)},20);
  if(h.em||h.rest){var y2=h.text?y+fs*1.2:y,em=h.em||'',rs=h.rest||'',fz=fs,fe,fr,we,wr,gap,tw;
    for(var g=0;g<16;g++){fe=F(fz,400);fr=F(fz,900);we=em?TW(em,fe)+fz*0.2:0;wr=rs?TW(rs,fr):0;gap=em&&rs?fz*0.28:0;tw=we+wr+gap;if(tw<=960)break;fz-=4}
    enter(t,a+0.12,function(){var x=540+tw/2;if(em){var cx=x-we/2;X.save();X.translate(cx,y2);if(h.box){X.fillStyle=h.box===true?ACC:(h.box==='red'?RED:h.box);X.fillRect(-we/2-8,-fz*0.6,we+16,fz*1.2);}X.transform(1,0,-0.2,1,0,0);T(em,0,0,fe,h.box?'#fff':(h.emColor==='acc'?ACC:lc));X.restore();x-=we+gap;}if(rs)T(rs,x-wr/2,y2,fr,lc);},20);
    var k=eo((t-a-0.35)/0.5);if(k>0&&h.bar!==false){X.fillStyle=h.bar||ACC;X.fillRect(540-tw/2*k,y2+fz*0.62,tw*k,6);}}}
function dDoc(t,S){var a=S.a+0.1,dk=S.dark,ps=S.parts||[{label:'الهوك',lines:3,hi:true},{label:'المحتوى',lines:7},{label:'الدعوة',lines:2}],side=!!S.src,x0=side?560:250,w=side?470:580,y0=S.y||400,hg=S.h||740;
  if(side)enter(t,a,function(){X.save();X.shadowColor='rgba(0,0,0,.4)';X.shadowBlur=30;X.fillStyle='#222';rr(50,y0,470,hg,30);X.fill();X.restore();X.save();rr(50,y0,470,hg,30);X.clip();var im=img(S.src);
    if(im){var sc=Math.max(470/im.naturalWidth,hg/im.naturalHeight),iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;X.drawImage(im,50+(470-iw)/2,y0+(hg-ih)/2,iw,ih);}X.restore();},24);
  enter(t,a+0.1,function(){X.save();X.shadowColor='rgba(0,0,0,.35)';X.shadowBlur=30;X.shadowOffsetY=10;X.fillStyle=dk?'#2B2C31':'#fff';rr(x0,y0,w,hg,18);X.fill();X.restore();
    var y=y0+62;ps.forEach(function(p,i){var pa=D(p.at,a+0.3+i*0.5),hi=p.hi&&t>=D(p.hiAt,pa),ink=dk?'#fff':NAV;
      if(t>=pa-0.05)T(p.label,x0+w-36,y,F(34,900),hi?GRN:ink,'right');y+=48;
      for(var j=0;j<(p.lines||3);j++){var k=eo((t-pa-j*0.07)/0.35),lw=(w-72)*(j%3===2?0.6:j%2?0.84:0.96);if(k>0){X.fillStyle=hi?GRN:(dk?'rgba(255,255,255,.26)':rgba(NAV,.16));rr(x0+w-36-lw*k,y-7,lw*k,14,7);X.fill();}y+=30;}
      y+=34;});},24);}
function dGlass(t,S){var its=S.items||[],y0=S.y||(760-(its.length-1)*75),dk=S.dark;
  its.forEach(function(it,i){var at=it.at,on=at!==null&&at!==undefined&&t>=at-0.02,y=y0+i*150-55,x0=150,w=780,h=110,k=on?eo((t-at)/0.35):0,ap=pr(t,S.a,S.a+0.3);if(ap<=0)return;
    X.save();X.globalAlpha*=ap*(0.42+0.58*k);if(k<0.99)X.filter='blur('+((1-k)*9).toFixed(1)+'px)';X.translate((1-k)*24,0);
    var g=X.createLinearGradient(x0,y,x0+w,y+h);g.addColorStop(0,dk?'rgba(255,255,255,.13)':'#fff');g.addColorStop(1,dk?'rgba(255,255,255,.04)':'#F1F1F4');X.fillStyle=g;rr(x0,y,w,h,18);X.fill();
    X.strokeStyle=dk?'rgba(255,255,255,.2)':'rgba(0,0,0,.08)';X.lineWidth=2;rr(x0,y,w,h,18);X.stroke();X.fillStyle=ACC;rr(x0+w-9,y+16,7,h-32,3.5);X.fill();
    T(it.n||(i<9?'0':'')+(i+1),x0+w-62,y+h/2+2,F(40,500),dk?'rgba(255,255,255,.55)':rgba(NAV,.5),'center','ltr');
    T(it.text,x0+w-112,y+h/2+2,fitF(it.text,46,w-170,800),dk?'#fff':NAV,'right');X.restore();});}
function dMeter(t,S){var a=S.a+0.1,x0=70,y0=S.y||400,w=940,hg=740,dk=S.dark,ink=dk?'#fff':NAV,sk=S.skipAt,ks=sk!==null&&sk!==undefined?eo((t-sk)/0.4):0;
  enter(t,a,function(){X.strokeStyle=dk?'rgba(255,255,255,.55)':rgba(NAV,.4);X.lineWidth=3;rr(x0,y0,w,hg,30);X.stroke();T(S.label||'الهوك',540,y0+95,F(44,700),ink);
    var bw=560,bx=540-bw/2,by=y0+148,k=pr(t,a+0.2,D(S.until,S.b-0.3)),gw=bw*D(S.level,0.8)*k;X.fillStyle=dk?'rgba(255,255,255,.12)':rgba(NAV,.1);rr(bx,by,bw,22,11);X.fill();
    if(gw>1){X.fillStyle=GRN;rr(bx+bw-gw,by,gw,22,11);X.fill();}if(ks>0){var rw=bw*0.14*ks;X.fillStyle=RED;rr(bx+bw-gw-rw-6,by,rw,22,11);X.fill();}
    if(S.text)T(S.text,540,y0+hg/2+20,fitF(S.text,64,820,800),ink);
    else{var cy=y0+hg/2+30,k2=pr(t,a+0.2,D(sk,S.b-0.3));X.save();X.lineWidth=14;X.lineCap='round';X.strokeStyle=dk?'rgba(255,255,255,.12)':rgba(NAV,.1);X.beginPath();X.arc(540,cy,130,0,6.2832);X.stroke();
      X.strokeStyle=ks>0?RED:ACC;X.beginPath();X.arc(540,cy,130,-Math.PI/2,-Math.PI/2+6.2832*k2);X.stroke();X.restore();ic('clock',540,cy,110,ks>0?RED:ink,1.6);}
    X.save();X.globalAlpha*=ks>0?0.65+0.35*Math.abs(Math.sin((t-sk)*5)):0.55;T(S.skip||'تخطي',540,y0+hg-80,F(42,800),ks>0?RED:ink);X.restore();},20);}
function phoneArt(w,h,it){X.save();X.shadowColor='rgba(0,0,0,.5)';X.shadowBlur=30;X.shadowOffsetY=12;X.fillStyle='#0D0E11';rr(-w/2,-h/2,w,h,w*0.16);X.fill();X.restore();X.strokeStyle='rgba(255,255,255,.22)';X.lineWidth=2;rr(-w/2,-h/2,w,h,w*0.16);X.stroke();
  var m=w*0.045,sx=-w/2+m,sy=-h/2+m,sw=w-2*m,sh2=h-2*m,im=img(it.src);X.save();rr(sx,sy,sw,sh2,w*0.12);X.clip();
  if(im){var sc=Math.max(sw/im.naturalWidth,sh2/im.naturalHeight),iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;X.drawImage(im,sx+(sw-iw)/2,sy+(sh2-ih)/2,iw,ih);}
  else{var g=X.createLinearGradient(0,sy,0,sy+sh2);g.addColorStop(0,mix(NAV,'#ffffff',0.16));g.addColorStop(1,DEEP);X.fillStyle=g;X.fillRect(sx,sy,sw,sh2);ic(it.icon||'play',0,-sh2*0.08,sw*0.32,'rgba(255,255,255,.82)',1.8);if(it.text)T(it.text,0,sh2*0.24,fitF(it.text,w*0.11,sw-30,800),'#fff');}
  X.restore();X.fillStyle='#0D0E11';rr(-w*0.14,sy+6,w*0.28,w*0.065,w*0.032);X.fill();}
function dPhones(t,S){var its=S.items||[{},{},{},{}],n=Math.min(4,its.length),cols=n===1?1:2,w=n===1?320:n===2?290:175,h=w*2,gx=n===2?370:420,gy=h+50,cy0=n<=2?780:780-gy/2;
  its.slice(0,4).forEach(function(it,i){var c=i%cols,r=Math.floor(i/cols),cx=cols===1?540:540+(c?-1:1)*gx/2,cy=cy0+r*gy,at=D(it.at,S.a+0.1+i*0.18);
    popA(t,at,cx,cy,function(){phoneArt(w,h,it)},0.4);
    if(it.ok!==undefined&&it.ok!==null)popA(t,D(it.okAt,at+0.5),cx+w/2+4,cy+h/2-18,function(){X.fillStyle=it.ok?GRN:RED;X.beginPath();X.arc(0,0,26,0,6.2832);X.fill();ic(it.ok?'user':'x',0,0,30,'#fff',2.4)},0.3);});}
function dPills(t,S){var its=S.items||[],y0=S.y||(770-(its.length-1)*75),c=tone(S.tone||'green');
  its.forEach(function(it,i){var at=D(it.at,S.a+0.2+i*0.4),y=y0+i*150;enter(t,at,function(){var f=fitF(it.text,46,740,800),w=Math.max(560,Math.min(860,TW(it.text,f)+120));
    X.save();X.shadowColor='rgba(0,0,0,.3)';X.shadowBlur=20;X.shadowOffsetY=8;X.fillStyle=c[0];rr(540-w/2,y-55,w,110,22);X.fill();X.restore();T(it.text,540,y+2,f,c[1]);},24);});}
function dComment(t,S){var a=S.a+0.15,dk=S.dark,ink=dk?'#fff':NAV,word=S.word||'دليل',ca=D(S.typeAt,a+0.6),yy=880;
  enter(t,a,function(){X.save();X.shadowColor='rgba(0,0,0,.22)';X.shadowBlur=40;X.shadowOffsetY=14;X.fillStyle=dk?'#1C1D22':'#fff';rr(80,440,920,600,36);X.fill();X.restore();
    T(S.title||'التعليقات',540,505,F(34,800),ink);X.fillStyle=dk?'rgba(255,255,255,.1)':'rgba(0,0,0,.06)';X.fillRect(80,550,920,2);
    for(var i=0;i<2;i++){var y=630+i*110;X.fillStyle=dk?'rgba(255,255,255,.12)':'#E7E8EC';X.beginPath();X.arc(920,y,30,0,6.2832);X.fill();rr(540,y-24,340,16,8);X.fill();rr(620,y+8,260,14,7);X.fill();}},24);
  enter(t,ca,function(){X.fillStyle=ACC;X.beginPath();X.arc(920,yy,34,0,6.2832);X.fill();ic('user',920,yy,40,'#fff',2.2);
    var f=F(54,900),w=TW(word,f)+80,k=cl((t-ca)/0.5,0,1);X.fillStyle=dk?'#2A2B31':'#F1F2F5';rr(860-w,yy-46,w,92,46);X.fill();
    X.save();X.beginPath();X.rect(860-w*k,yy-50,w*k,100);X.clip();T(word,860-w/2,yy+2,f,ink);X.restore();
    if(t>ca+0.8)popA(t,ca+0.8,160,yy,function(){ic('heart',0,0,52,RED,3.2)},0.3);},14);}

/* ══════ ستايل «الاستوديو» (2.14): أرضية فاتحة بمنظور (bg:'floor')، نافذة المتحدث تتحول بين الأشكال (win: wide · card · circle · frame)
   مع morph:true، عنوان بكلمة داخل علامة بلون الهوية (head.hl) أو حمراء (head.red) وسطر صغير فوقه (head.small)،
   وشارة المؤثر الصوتي فوق العنوان (tag: pop · tap · tick · thud · whoosh · coin · ding) تُسمع في اللحظة نفسها،
   وبطاقات داكنة: wave (خط زمني يضع المؤثرات) · pack (حزمة مؤثرات) · level (مستوى وشريط) · eq (إيقاع) · burst (كلمة تنفجر) · ring (نصفان ونسبتان) ══════ */
var LIME=STYLE.hlColor||ACC, ONLIME=lum(LIME)>0.62?'#111318':'#FFFFFF', INKD='#15171C';
var TAGAR={pop:'فرقعة',tap:'نقرة',tick:'تكّة',thud:'ضربة',whoosh:'انسياب',coin:'عملة',ding:'رنّة'};
function floorBg(t){var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'#F6F6F7');g.addColorStop(.45,'#ECEDEF');g.addColorStop(1,'#DEDFE3');X.fillStyle=g;X.fillRect(0,0,W_,H);
  var vx=540,vy=STYLE.horizon||860;X.save();X.lineWidth=2;
  X.strokeStyle='rgba(0,0,0,.05)';X.beginPath();for(var x=0;x<=W_;x+=90){X.moveTo(x,0);X.lineTo(x,vy)}X.stroke();
  X.strokeStyle='rgba(0,0,0,.11)';X.beginPath();for(var i=-14;i<=14;i++){X.moveTo(vx+i*14,vy);X.lineTo(vx+i*240,H+40)}
  var ph=((t||0)*0.15)%1;for(var j=0;j<14;j++){var u=(j+ph)/14,y=vy+(H-vy)*u*u;X.moveTo(0,y);X.lineTo(W_,y)}X.stroke();
  var hg=X.createLinearGradient(0,vy-140,0,vy+140);hg.addColorStop(0,'rgba(255,255,255,0)');hg.addColorStop(.5,'rgba(255,255,255,.8)');hg.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=hg;X.fillRect(0,vy-140,W_,280);X.restore();}
function winGeo(S){var k=S?(S.win||STYLE.win||'wide'):'wide';if(S&&S.type==='face'&&!S.split)k='full';
  if(k==='full')return {x:0,y:0,w:W_,h:H,r:0,b:0,f:0,z:1,k:k};
  if(k==='circle'){var d=S.winSize||460,cy=S.winY||1525;return {x:540-d/2,y:cy-d/2,w:d,h:d,r:d/2,b:10,f:0,z:S.winZoom||1.7,k:k};}
  if(k==='card'||k==='frame'){var w=S.winSize||640,h=Math.round(w*0.84),cy2=S.winY||1525;return {x:540-w/2,y:cy2-h/2,w:w,h:h,r:k==='frame'?12:44,b:k==='frame'?0:10,f:k==='frame'?1:0,z:S.winZoom||1.3,k:k};}
  return {x:SPL.x,y:SPL.top,w:W_-2*SPL.x,h:SPL.h,r:SPL.r,b:0,f:0,z:SPL.zoom*(S&&S.winZoom||1),k:'wide'};}
function frameMarks(x,y,w,h,a,t){X.save();X.globalAlpha*=a;X.strokeStyle=INKD;X.lineWidth=5;X.lineCap='round';var o=20,l=66;X.beginPath();
  [[x-o,y-o,1,1],[x+w+o,y-o,-1,1],[x-o,y+h+o,1,-1],[x+w+o,y+h+o,-1,-1]].forEach(function(c){X.moveTo(c[0],c[1]+c[3]*l);X.lineTo(c[0],c[1]);X.lineTo(c[0]+c[2]*l,c[1])});X.stroke();
  if(Math.floor(t*2)%2===0){X.fillStyle=RED;X.beginPath();X.arc(x-o+12,y-o-32,9,0,6.2832);X.fill();}T('REC',x-o+30,y-o-31,F(26,800),INKD,'left','ltr');X.restore();}
function hdTokens(s){return String(s||'').match(/[A-Za-z0-9][A-Za-z0-9 .+\-]*[A-Za-z0-9]|[^\sA-Za-z0-9]+|[A-Za-z0-9]/g)||[]}
function boxHead(t,S){var h=S.head,a=D(h.at,S.a+0.02),y=h.y||STYLE.headY||250,fs=h.size||88,ink=S.dark?'#fff':INKD;
  if(h.small)enter(t,a,function(){T(h.small,540,y-fs*0.95,fitF(h.small,Math.round(fs*0.5),900,800),ink)},14);
  var ws=hdTokens(h.text),lst=function(v){var o=[];[].concat(v||[]).forEach(function(q){q=String(q);if(/[A-Za-z0-9]/.test(q))o.push(q);else o=o.concat(q.split(/\s+/))});return o},hl=lst(h.hl),red=lst(h.red);
  var f=fitF(h.text||'',fs,900,900),fz=parseInt(f.split(' ')[1]),pad=fz*0.2,sp=TW(' ',f)+(hl.length?fz*0.12:0),
    widths=ws.map(function(w){return TW(w,f)+(hl.indexOf(w)>=0?pad*2:0)}),tot=widths.reduce(function(s,v){return s+v},0)+sp*Math.max(0,ws.length-1),x=540+tot/2;
  ws.forEach(function(w,i){var ww=widths[i],cx=x-ww/2,at=a+0.06*i,isH=hl.indexOf(w)>=0,isR=red.indexOf(w)>=0,lat=/[A-Za-z0-9]/.test(w);
    enter(t,at,function(){var hk=isH?eo((t-D(h.hlAt,a+0.3))/0.3):0;if(hk>0){X.fillStyle=LIME;rr(cx+ww/2-ww*hk,y-fz*0.64,ww*hk,fz*1.26,fz*0.16);X.fill();}
      T(w,cx,y,f,isH&&hk>0.5?ONLIME:isR?RED:ink,null,lat?'ltr':'rtl');},18,.26);
    x-=ww+sp;});}
function tagPill(t,S){var tx=S.tagText||TAGAR[S.tag]||String(S.tag),hy=(S.head&&S.head.y)||STYLE.headY||250,y=hy-((S.head&&S.head.small)?150:100);
  popA(t,S.a+0.04,540,y,function(){var f=F(26,800),tw=TW(tx,f),w=tw+96;X.fillStyle=LIME;rr(-w/2,-22,w,44,22);X.fill();X.fillStyle=ONLIME;for(var i=0;i<4;i++){X.beginPath();X.arc(-w/2+22+i*11,0,3.2,0,6.2832);X.fill();}T(tx,-w/2+74+tw/2,1,f,ONLIME);},.3);}
function dkCard(x,y,w,h,title,badge){X.save();X.shadowColor='rgba(0,0,0,.35)';X.shadowBlur=36;X.shadowOffsetY=14;X.fillStyle=INKD;rr(x,y,w,h,26);X.fill();X.restore();
  X.save();rr(x,y,w,h,26);X.clip();X.fillStyle='#21242B';X.fillRect(x,y,w,64);X.restore();
  ['#FF5F57','#FEBC2E','#28C840'].forEach(function(c,i){X.fillStyle=c;X.beginPath();X.arc(x+34+i*30,y+32,9,0,6.2832);X.fill();});
  if(title)T(title,x+w-30,y+33,F(26,700),'rgba(255,255,255,.78)','right');
  if(badge){var f=F(22,800),bw=TW(badge,f)+30;X.fillStyle=LIME;rr(x+w/2-bw/2,y+15,bw,34,8);X.fill();T(badge,x+w/2,y+33,f,ONLIME);}}
function waveAmp(i,s){return 0.2+0.8*Math.abs(Math.sin(i*0.37+(s||0))*Math.cos(i*0.113+1+(s||0)*0.5))}
function waveSpan(S){var t0=S.a+0.4;return [t0,Math.max(t0+0.5,D(S.until,S.b-0.15))]}
function hitAt(S,i){var hs=S.hits||[],sp=waveSpan(S);return D(hs[i].at,sp[0]+(i+1)*(sp[1]-sp[0])/(hs.length+1))}
function dWave(t,S){var a=S.a+0.1,cy=S.y||SPL.cy,x0=70,w=940,h=440,y0=cy-h/2,hits=S.hits||[],sp=waveSpan(S),t0=sp[0],t1=sp[1];
  enter(t,a,function(){dkCard(x0,y0,w,h,S.title||'الخط الزمني',S.badge);
    var tx0=x0+40,tw=w-80,my=y0+230,k=cl((t-t0)/(t1-t0),0,1),px=tx0+tw*k,n=Math.floor(tw/12);
    X.fillStyle='rgba(255,255,255,.25)';for(var j=0;j<=20;j++)X.fillRect(tx0+tw*j/20,y0+86,2,j%5?10:20);
    for(var i=0;i<n;i++){var bx=tx0+i*12,am=waveAmp(i)*86;X.fillStyle=bx<=px?LIME:'rgba(255,255,255,.2)';X.fillRect(bx,my-am,6,am*2);}
    var done=0;hits.forEach(function(hh,i){var at=hitAt(S,i),fx=tx0+tw*cl((at-t0)/(t1-t0),0,1);if(t<at)return;done++;var kk=eo((t-at)/0.3);
      X.fillStyle='#fff';X.fillRect(fx-2,my-112,4,224*kk);if(hh.label){var f=F(22,800),cw=TW(hh.label,f)+26;X.save();X.globalAlpha*=kk;X.fillStyle=LIME;rr(fx-cw/2,my+122,cw,38,8);X.fill();T(hh.label,fx,my+141,f,ONLIME);X.restore();}});
    X.fillStyle='#fff';X.fillRect(px-2,y0+108,4,h-160);X.beginPath();X.moveTo(px-13,y0+100);X.lineTo(px+13,y0+100);X.lineTo(px,y0+118);X.closePath();X.fill();
    T(S.label||'وُضعت',x0+w-40,y0+h-34,F(26,800),LIME,'right');T(done+' / '+(S.total||hits.length),x0+40,y0+h-34,F(28,900),LIME,'left','ltr');},24);}
function dPack(t,S){var its=S.items||[],a=S.a+0.1,n=its.length,rh=88,h=118+n*rh,x0=90,w=900,y0=(S.y||SPL.cy)-h/2;
  enter(t,a,function(){dkCard(x0,y0,w,h,null,null);ic('box',x0+w-52,y0+33,30,LIME,2);T(S.title||'حزمة المؤثرات',x0+w-84,y0+33,F(28,800),'#fff','right');
    var cnt=String(S.count||n),f=F(22,800),cw=TW(cnt,f)+40;X.fillStyle=LIME;rr(x0+118,y0+15,cw,34,8);X.fill();T(cnt,x0+118+cw/2,y0+33,f,ONLIME,null,'ltr');
    its.forEach(function(it,i){var nm=it.name||String(it),at=D(it.at,a+0.25+i*0.14),y=y0+90+i*rh;enter(t,at,function(){var on=it.hi&&t>=D(it.hiAt,at);
      X.fillStyle=on?rgba(LIME,.16):'rgba(255,255,255,.05)';rr(x0+24,y,w-48,rh-14,14);X.fill();var my=y+(rh-14)/2;
      T(nm,x0+w-52,my,fitF(nm,32,430,700),'#fff','right');ic('play',x0+64,my,26,on?LIME:'rgba(255,255,255,.6)',2.2);
      for(var j=0;j<30;j++){var am=waveAmp(j,i*1.7)*22;X.fillStyle=on?LIME:rgba(LIME,.5);X.fillRect(x0+100+j*10,my-am,5,am*2);}},14,.24);});},24);}
function dLevel(t,S){var a=S.a+0.1,cy=S.y||SPL.cy,ink=S.dark?'#fff':INKD,lab=S.label||'المستوى',num=String(S.n||'01'),pct=D(S.pct,0.35),f=F(104,900);
  enter(t,a,function(){var wl=TW(lab,f),wn=TW(num,f)+64,tot=wl+wn+34,x=540+tot/2;T(lab,x-wl/2,cy-70,f,ink);var bx=x-wl-34-wn;X.fillStyle=INKD;rr(bx,cy-70-76,wn,152,24);X.fill();T(num,bx+wn/2,cy-64,f,LIME,null,'ltr');
    var bw=720,bxx=540-bw/2,by=cy+80,p=pct*pr(t,a+0.3,D(S.until,S.b-0.2));X.fillStyle=S.dark?'rgba(255,255,255,.12)':'rgba(0,0,0,.07)';rr(bxx,by,bw,38,19);X.fill();X.strokeStyle=ink;X.lineWidth=3;rr(bxx,by,bw,38,19);X.stroke();
    if(p>0.005){X.fillStyle=LIME;rr(bxx+bw-4-(bw-8)*p,by+4,(bw-8)*p,30,15);X.fill();}T(Math.round(p*100)+'%',540,by+96,F(42,800),ink,null,'ltr');
    if(S.sub)T(S.sub,540,cy-200,fitF(S.sub,40,900,700),ink);},26);}
function dEq(t,S){var a=S.a+0.1,cy=S.y||SPL.cy,x0=90,w=900,h=440,y0=cy-h/2,n=S.bars||24,dr=S.dropAt;
  enter(t,a,function(){dkCard(x0,y0,w,h,S.title||'على الإيقاع',S.badge);var bw=(w-80)/n,base=y0+h-44,beat=(t-a)*D(S.bpm,120)/60,pulse=Math.pow(1-(beat%1),3),dk=dr!==undefined&&dr!==null&&t>=dr?eo((t-dr)/0.25):0;
    for(var i=0;i<n;i++){var hh=Math.min(1,(0.2+0.55*Math.abs(Math.sin(i*0.9+t*5.3)*Math.cos(i*0.37-t*3.1))+0.25*pulse)*(1-dk*0.2)+dk*(0.55+0.25*Math.abs(Math.sin(i*1.3+t*9))))*(h-130);X.fillStyle=i%2?LIME:rgba(LIME,.72);X.fillRect(x0+40+i*bw+3,base-hh,bw-6,hh);}
    if(dk>0&&t-dr<0.5){X.save();X.globalAlpha=(1-(t-dr)/0.5)*0.3;X.fillStyle=LIME;rr(x0,y0,w,h,26);X.fill();X.restore();}},24);}
function dBurst(t,S){var at=D(S.at,S.a+0.08),cy=S.y||SPL.cy,word=S.word||'رائع',f=fitF(word,170,800,900),w=TW(word,f)+120,h=230,u=t-at;if(u<=0)return;
  var k=eo(u/0.45);X.save();X.translate(540,cy);X.strokeStyle=LIME;X.lineCap='round';X.globalAlpha=cl(1-(u-0.6)/0.8,0.35,1);
  for(var i=0;i<26;i++){var an=i/26*6.2832+0.12,rx=w*0.56+18,ry=h*0.62+18,len=(50+(i%3)*42)*k;X.lineWidth=i%2?6:10;X.beginPath();X.moveTo(Math.cos(an)*rx,Math.sin(an)*ry);X.lineTo(Math.cos(an)*(rx+len),Math.sin(an)*(ry+len));X.stroke();}X.restore();
  popA(t,at,540,cy,function(){X.rotate(-0.035);X.save();X.shadowColor='rgba(0,0,0,.25)';X.shadowBlur=30;X.shadowOffsetY=12;X.fillStyle=LIME;rr(-w/2,-h/2,w,h,28);X.fill();X.restore();T(word,0,8,f,ONLIME);},.4);
  if(S.sub)enter(t,at+0.15,function(){T(S.sub,540,cy-h/2-90,fitF(S.sub,52,900,800),S.dark?'#fff':INKD)},14);}
function dRing(t,S){var a=S.a+0.1,cy=S.y||SPL.cy,R=240,L=S.left||{label:'الصورة',from:50,to:50},Rt=S.right||{label:'الصوت',from:0,to:50},fa=D(S.fillAt,a+0.3),k=pr(t,fa,fa+1.2),ink=S.dark?'#fff':INKD;
  enter(t,a,function(){X.save();X.beginPath();X.moveTo(540,cy);X.arc(540,cy,R,Math.PI/2,Math.PI*1.5);X.closePath();X.clip();
      if(FACE&&S.face!==false){var fw=FACE.naturalWidth,fh=FACE.naturalHeight,kk=Math.max(2*R/fw,2*R/fh)*1.6,cw=2*R/kk,ch=2*R/kk,sy=cl(SPL.focus*(fh/1920)-ch/2,0,Math.max(0,fh-ch));X.filter='grayscale(1)';X.drawImage(FACE,(fw-cw)/2,sy,cw,ch,540-R,cy-R,2*R,2*R);X.filter='none';}
      else{X.fillStyle='rgba(0,0,0,.12)';X.fillRect(540-R,cy-R,R,2*R);}X.restore();
    X.save();X.beginPath();X.moveTo(540,cy);X.arc(540,cy,R,-Math.PI/2,Math.PI/2);X.closePath();X.fillStyle=INKD;X.fill();X.clip();X.strokeStyle=LIME;X.lineWidth=5;
      for(var i=0;i<40;i++){var an=-Math.PI/2+Math.PI*(i+0.5)/40,rl=R*(0.2+0.75*k*(0.55+0.45*Math.abs(Math.sin(i*1.7+t*6))));X.beginPath();X.moveTo(540+Math.cos(an)*26,cy+Math.sin(an)*26);X.lineTo(540+Math.cos(an)*rl,cy+Math.sin(an)*rl);X.stroke();}X.restore();
    X.strokeStyle=ink;X.lineWidth=4;X.beginPath();X.moveTo(540,cy-R-24);X.lineTo(540,cy+R+24);X.stroke();
    var lv=Math.round(L.from+(L.to-L.from)*k),rv=Math.round(Rt.from+(Rt.to-Rt.from)*k);
    T(L.label,540-R-24,cy-R+30,F(42,800),ink,'right');T(lv+'%',540-R-24,cy-R+86,F(48,900),ink,'right','ltr');
    T(Rt.label,540+R+24,cy-R+30,F(42,800),ink,'left');T(rv+'%',540+R+24,cy-R+86,F(48,900),LIME,'left','ltr');
    if(S.quote)enter(t,D(S.quoteAt,a+0.6),function(){var f=fitF(S.quote,32,820,700),qw=TW(S.quote,f)+70;X.fillStyle=INKD;rr(540-qw/2,cy+R+50,qw,74,18);X.fill();T(S.quote,540,cy+R+88,f,'#fff');},14);},24);}

/* endcard: شاشة سوداء بكلمة كبيرة وسطر رفيع وخط فاصل وأسهم تنزل نحو زر الرابط */
function dEndcard(t,S){var a=D(S.at,S.a+0.05),y=S.y||820,big=S.text||'اضغط',sub=S.sub||'الرابط بالأسفل';
  enter(t,a,function(){T(big,540,y,fitF(big,150,900,900),'#fff')},30);
  enter(t,a+0.25,function(){T(sub,540,y+150,fitF(sub,70,900,300),rgba('#ffffff',.82))},20);
  var k=eo((t-a-0.4)/0.5);if(k>0){X.fillStyle=rgba('#ffffff',.55);X.fillRect(540-330*k,y+225,660*k,3);if(S.accent!==false){X.fillStyle=ACC;X.fillRect(540-60*k,y+222,120*k,9);}}
  chevrons(t,y+330,a+0.7,S.chevColor||'#fff');}
var DRAW={wave:dWave,pack:dPack,level:dLevel,eq:dEq,burst:dBurst,ring:dRing,doc:dDoc,glass:dGlass,meter:dMeter,phones:dPhones,pills:dPills,comment:dComment,endcard:dEndcard,board:dBoard,phone:dPhone,pinned:dPinned,chase:dChase,attract:dAttract,diagram:dDiagram,face:dFace,switch:dSwitch,cards:dCards,hub:dHub,steps:dSteps,tools:dTools,shot:dShot,profile:dProfile,notifs:dNotifs,checklist:dChecklist,number:dNumber,button:dButton};

/* ══════ مشاهد خاصة بالريل (2.28): الستايل نقطة بداية، والمشهد يُخترع للفكرة ══════
   في <work>/scenes.js (يضمّه a05_build.py بعد body.js تلقائياً) أو في آخر body.js:
     SCENE('mirror', { label: 'المرآة', draw: function(t,S){ … }, sfx: function(S,P){ P(S.meAt,'pop') } });
   ثم في STYLE.scenes: { type: 'mirror', from: 'كلمة', meAt: 'أنا', head: {…} }.
   - draw(t,S): ارسم في إحداثيات الكادر 1080×1920. S.a بداية المشهد وS.b نهايته، وكل حقل at/until/from أو ينتهي بـAt صار ثانية (أو null).
   - في الشاشة المقسومة والاستوديو يُرسم المشهد بحجمه في المنطقة العليا (y 400–1180 تقريباً)، و native:false يصغّره كبقية مشاهد المحرك.
   - sfx(S,P): المؤثرات. P(ثانية, 'pop'|'tap'|'tick'|'thud'|'whoosh'|'coin'|'ding', الأولوية 0|1|2) · bg: خلفية المشهد إن لم يكن STYLE.look.
   - عدّة الرسم kit* أدناه، ودوال المحرك: T F TW fitF rr sh nsh pill ic enter popA pr eo back lerp cl mix rgba، والألوان ACC NAV GRY RED GRN PAP. */
var SCN={};
window.SCENE=function(name,def){if(typeof def==='function')def={draw:def};SCN[name]=def;DRAW[name]=def.draw;
  if(def.native!==false)NATIVE[name]=1;TYPEAR[name]=def.label||name;if(def.bg)DEFBG[name]=def.bg;_TL=null;TBL=null;};

/* ══════ عدّة الرسم المشتركة (2.28): قطع صغيرة تُبنى منها المشاهد الجديدة ══════ */
/* بطاقة بيضاء بظل */
function kitCard(x,y,w,h,r,fill){r=D(r,30);X.save();sh(40,16,.16);X.fillStyle=fill||'#fff';rr(x,y,w,h,r);X.fill();nsh();X.restore();X.save();X.strokeStyle='rgba(0,0,0,.06)';X.lineWidth=2;rr(x,y,w,h,r);X.stroke();X.restore();}
/* شريحة نص صغيرة (on = بلون الهوية) — تعيد عرضها */
function kitChip(cx,cy,txt,on,col,px){var f=F(px||36,800),w=TW(txt,f)+56,h=(px||36)*1.78;X.fillStyle=col||(on?ACC:'#EEF0F4');rr(cx-w/2,cy-h/2,w,h,h/2);X.fill();T(txt,cx,cy+2,f,on||col?'#fff':NAV);return w;}
/* شخص رمزي (رأس وكتفان) — s مقياس (1 ≈ 76 بكسل عرضاً) */
function kitPerson(x,y,s,col){X.save();X.translate(x,y);X.scale(s,s);X.fillStyle=col||NAV;X.beginPath();X.arc(0,-34,22,0,6.2832);X.fill();X.beginPath();X.moveTo(-38,30);X.quadraticCurveTo(-38,-6,0,-6);X.quadraticCurveTo(38,-6,38,30);X.closePath();X.fill();X.restore();}
/* إعلان أو منشور مصغّر: صورة بشخص، وسطر عنوان (hl = بلون الهوية) */
function kitAd(x,y,w,h,title,hl){X.save();sh(20,8,.14);X.fillStyle='#fff';rr(x,y,w,h,16);X.fill();nsh();X.restore();
  X.save();rr(x,y,w,h,16);X.clip();var g=X.createLinearGradient(0,y,0,y+h*0.62);g.addColorStop(0,mix(NAV,'#fff',0.25));g.addColorStop(1,NAV);X.fillStyle=g;X.fillRect(x,y,w,h*0.62);X.restore();
  kitPerson(x+w/2,y+h*0.47,w/150,'rgba(255,255,255,.85)');
  X.fillStyle=hl?ACC:'#E3E6EC';rr(x+10,y+h*0.68,w-20,h*0.13,8);X.fill();if(title)T(title,x+w/2,y+h*0.745,fitF(title,Math.round(w*0.12),w-30,800),hl?'#fff':NAV);
  X.fillStyle='#E3E6EC';rr(x+w*0.3,y+h*0.86,w*0.6,h*0.06,6);X.fill();}
/* سهم يرتسم من (x1,y1) إلى (x2,y2) بنسبة k من 0 إلى 1 */
function kitArrow(x1,y1,x2,y2,k,col,lw){if(k<=0)return;k=cl(k,0,1);var x=lerp(x1,x2,k),y=lerp(y1,y2,k),a=Math.atan2(y2-y1,x2-x1);col=col||ACC;X.save();X.strokeStyle=col;X.lineWidth=lw||6;X.lineCap='round';X.beginPath();X.moveTo(x1,y1);X.lineTo(x,y);X.stroke();
  X.fillStyle=col;X.translate(x,y);X.rotate(a);X.beginPath();X.moveTo(6,0);X.lineTo(-18,-13);X.lineTo(-18,13);X.closePath();X.fill();X.restore();}
/* دائرة انتظار تدور */
function kitSpin(cx,cy,r,t,col){var st=Math.floor(t*12)%12;X.save();X.translate(cx,cy);for(var i=0;i<12;i++){X.save();X.rotate(i*Math.PI/6);X.fillStyle=rgba(col||NAV,((i-st+12)%12)/12*0.85+0.1);rr(-r*0.11,-r,r*0.22,r*0.45,r*0.11);X.fill();X.restore();}X.restore();}
/* فقاعة كلام (left = الذيل يساراً) */
function kitBubble(cx,cy,txt,left,tn,px){var c=tone(tn||'white'),f=fitF(txt,px||38,760,800),w=TW(txt,f)+64,h=(px||38)*2;X.save();sh(24,10,.16);X.fillStyle=c[0];rr(cx-w/2,cy-h/2,w,h,h*0.42);X.fill();
  X.beginPath();var bx=left?cx-w/2+46:cx+w/2-46;X.moveTo(bx-14,cy+h/2-4);X.lineTo(bx+(left?-22:22),cy+h/2+26);X.lineTo(bx+14,cy+h/2-4);X.closePath();X.fill();nsh();X.restore();T(txt,cx,cy+2,f,c[1]);}
/* عدّاد رقم يصعد من a إلى b بين ثانيتين */
function kitCount(t,t0,t1,a,b,cx,cy,px,col,suffix){var k=eo(pr(t,t0,t1));if(t<t0)return;T(Math.round(lerp(a,b,k)).toLocaleString('en-US')+(suffix||''),cx,cy,F(px||120,900),col||NAV,'center','ltr');}
/* شريط يمتلئ */
function kitBar(x,y,w,h,k,col,bg){X.fillStyle=bg||'#E3E6EC';rr(x,y,w,h,h/2);X.fill();if(k>0){X.fillStyle=col||ACC;rr(x,y,Math.max(h,w*cl(k,0,1)),h,h/2);X.fill();}}

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],P=function(t,ty,low){if(t!==null&&t!==undefined)E.push({t:+Math.max(0,t).toFixed(3),ty:ty,low:low||0})};
  camKeys().forEach(function(k){if(k.whip)P(k.at,'whoosh',1)});
  L.sc.forEach(function(S,i){if(i&&!S.tag&&!(STYLE.seamless&&S.type==='face'))P(S.a,'whoosh');if(S.tag&&TAGAR[S.tag])P(S.a+0.04,S.tag,1);var ty=S.type;
    if(ty==='wave')(S.hits||[]).forEach(function(h,j){P(hitAt(S,j),'tick',1)});
    if(ty==='pack')(S.items||[]).forEach(function(c,j){P(D(c.at,S.a+0.35+j*0.14),'tap',2)});
    if(ty==='burst')P(D(S.at,S.a+0.08),'thud');
    if(ty==='eq')P(S.dropAt,'thud');
    if(ty==='level')P(S.a+0.1,'pop',1);
    if(ty==='ring')P(D(S.fillAt,S.a+0.4),'whoosh',1);
    if(ty==='face')(S.items||[]).forEach(function(it){if(it.sfx===false)return;if(it.type in STAGE_SFX){var sx=it.sfx||STAGE_SFX[it.type];if(sx)P(D(it.at,S.a+0.15),sx,1);if(it.strikeAt!==undefined)P(it.strikeAt,'tick',1);return;}if(it.type!=='title')P(it.at,it.type==='stamp'?'thud':'pop',1);if(it.flyAt!==undefined)P(it.flyAt,'whoosh',1);});
    if(ty==='switch'){P(S.offAt,'thud');P(S.pillAt,'pop',1);(S.meters||[]).forEach(function(m){P(m.at,'tick',2)});}
    if(ty==='cards')(S.rows||[]).forEach(function(r){P(r.at,'pop',1)});
    if(ty==='hub'){(S.parts||[]).forEach(function(p){P(p.at,'pop',1)});P(S.mergeAt,'whoosh',1);if(S.center)P(S.center.nameAt,'ding');}
    if(ty==='steps')(S.steps||[]).forEach(function(s){P(s.at,'tick')});
    if(ty==='tools')(S.tiles||[]).forEach(function(c){P(c.onAt,'pop',1)});
    if(ty==='notifs')(S.items||[]).forEach(function(b){P(b.at,'pop',1)});
    if(ty==='checklist')(S.rows||[]).forEach(function(r){P(r.at,r.ok===false?'thud':'ding',1);P(r.strikeAt,'tap',2)});
    if(ty==='number')P(D(S.at,S.a+0.05),'pop');
    if(ty==='endcard')P(D(S.at,S.a+0.05)+0.7,'ding',1);
    if(ty==='chase'){for(var v=0;v<4;v++)P(S.a+0.35+v*(S.visit||1.55)+0.55,'tick',2);(S.crowd||[]).forEach(function(c){P(c.at,'whoosh',1)});P(S.askAt,'thud',1);}
    if(ty==='attract'){P(S.a+0.1,'ding');P(S.reasonAt,'pop',1);if(S.end)P(S.b-0.3,'coin',1);}
    if(ty==='diagram'){if(S.center)P(D(S.center.at,S.a+0.1),'whoosh',1);(S.parts||[]).forEach(function(p){P(p.at,p.hi?'ding':'tick',p.hi?1:2)});if(S.span)P(S.span.at,'tick',2);}
    if(ty==='board')boardLay(S).forEach(function(r){if(r.k==='stamp')P(r.at+0.12,'thud');else if(r.cam&&r.i)P(r.at-0.05,'whoosh',1);else P(r.at+0.3,'tap',2)});
    if(ty==='phone')(S.msgs||[]).forEach(function(m){P(m.at,'pop',1)});
    if(ty==='pinned')(S.cards||[]).forEach(function(c){P(c.at,'whoosh',1)});
    if(ty==='glass')(S.items||[]).forEach(function(c){P(c.at,'tick',1)});
    if(ty==='pills'||ty==='phones')(S.items||[]).forEach(function(c){P(c.at,'pop',1)});
    if(ty==='meter')P(S.skipAt,'thud',1);
    if(ty==='comment')P(S.typeAt,'pop',1);
    (S.marks||[]).forEach(function(m){P(m.at,'tap',2)});
    if(ty==='button'&&S.tapAt!==null&&S.tapAt!==undefined){P(S.tapAt,'tap');P(S.tapAt+0.1,'ding',1);}
    if(ty==='profile'&&S.flag)P(S.flag.at,'thud',1);
    if(SCN[ty]&&SCN[ty].sfx)SCN[ty].sfx(S,P);});
  P(0.03,'thud');
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1)});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}})};

var TBL=null;
function tbl(){if(TBL)return TBL;var L=TL();TBL=L.sc.map(function(S){return [S.id,(S.i+1)+' · '+(TYPEAR[S.type]||S.type),S,S.a,S.b,S.type==='face'?300:1000]});
  window.GFXLIST=TBL.map(function(e){return {id:e[0],label:'مشهد '+e[1],a:e[3],b:Math.min(e[4],TOTAL)}});
  window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0}});return TBL}
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1]}

/* ══════ الكابشن: كلمات كبيرة تدخل من تمويه، والمفتاحية على شريحة ══════ */
function capCard(t){if(CLEAN||FACEONLY||!CAPS)return null;var c=null;for(var i=CAPS.length-1;i>=0;i--){if(t>=CAPS[i].s-1e-6){c=CAPS[i];break}}if(!c||t>c.e+0.02||t>=TOTAL)return null;return c}
function capLay(words,fs,maxW,gap){var f=F(fs,900),its=words.map(function(w){var tx=w.t.replace(/[،,.:]+$/,''),wd=TW(tx,f)+(w.hot?44:12);return {w:w,tx:tx,ww:wd}}),lines=[[]],rw=0;
  its.forEach(function(o){var cur=lines[lines.length-1];if(cur.length&&rw+gap+o.ww>maxW){lines.push([]);rw=0;cur=lines[lines.length-1]}rw+=(cur.length?gap:0)+o.ww;cur.push(o)});
  return {f:f,lines:lines,widths:lines.map(function(l){return l.reduce(function(a,b){return a+b.ww},0)+gap*(l.length-1)})}}
/* capStyle 'plain': بلا صندوق، أبيض عريض بظل، بلا شريحة (الكلمة الساخنة بلون الهوية فقط)، وcapWords يعرض مجموعة صغيرة من الكلمات (1–3) لا الجملة كلها */
function capPlain(t,S,card){var ws=card.w,n=STYLE.capWords||3,cur=0;for(var i=0;i<ws.length;i++)if(t>=ws[i].s-0.04)cur=i;if(t<ws[0].s-0.06)return;
  var g0=Math.floor(cur/n)*n,grp=ws.slice(g0,g0+n),face=S.type==='face'||S.split,fs=(S.split?(STYLE.splitCapSize||72):(STYLE.capSize||(face?78:90)))+(CAPOFF.fs||0),lay=capLay(grp,fs,(face?900:960)+(CAPOFF.mw||0),18),lh=fs*1.3;
  var cy0=(S.split?SPL.capY:(STYLE.capY||(face?1170:1500)))+(CAPOFF.dy||0)-(lay.lines.length-1)*lh/2,cx0=540+(CAPOFF.dx||0),p=eo((t-grp[0].s+0.06)/0.16),s=0.9+0.1*p;
  X.save();X.translate(cx0,cy0);X.scale(s,s);X.translate(-cx0,-cy0);X.globalAlpha*=cl(p*1.4,0,1);
  lay.lines.forEach(function(line,k){var px=cx0+lay.widths[k]/2,cy=cy0+k*lh;line.forEach(function(o){var cx=px-o.ww/2;px-=o.ww+18;
    var lt=S.split&&!S.dark;X.save();if(!lt){X.shadowColor='rgba(0,0,0,.75)';X.shadowBlur=22;X.shadowOffsetY=5;}T(o.tx,cx,cy+fs*0.04,lay.f,o.w.hot&&STYLE.capHot!=='none'?(lt?ACC:ACC2):(lt?INKD:'#fff'));X.restore();});});
  X.restore();}
var DECO={pix:1,dots:1,rec:1};
function caption(t,S){if(STYLE.capStyle==='none')return;
  /* oneText: الكابشن أو كلمات الشاشة، لا الاثنان — يختفي الكابشن ما دام فوق الوجه عنصر ظاهر (الزخارف لا تُحسب) */
  if(STYLE.oneText&&S.type==='face'&&((S.i===0&&STYLE.hook)||(S.items||[]).some(function(it){var a=it.at;if(a===null||a===undefined)a=S.a;return !DECO[it.type]&&a<=t+0.02})))return;var card=capCard(t);if(!card)return;if(S.type==='endcard'&&!S.caps)return;if(STYLE.hookStyle==='boxes'&&STYLE.hookCaps===false&&S.i===0&&t<hookEnd())return;if(STYLE.capStyle==='plain')return capPlain(t,S,card);var face=S.type==='face',fs=(face?76:94)+(CAPOFF.fs||0),mw=(face?940:1000)+(CAPOFF.mw||0),lay=capLay(card.w,fs,mw,20),lh,
    sc=CAPOFF.sc===undefined?1:CAPOFF.sc;
  if(!face)for(var g=0;g<20&&lay.lines.length*(fs*1.38+8)>340;g++){fs-=3;lay=capLay(card.w,fs,mw,20)}
  lh=fs*1.38+8;var top=(face?1255:215)+(CAPOFF.dy||0),H0=lay.lines.length*lh,cx0=540+(CAPOFF.dx||0);
  if(face){if(t<card.w[0].s-0.06)return;var bw=Math.max.apply(null,lay.widths)+60;X.save();sh(40,16,0.3*sc);X.fillStyle=rgba(DEEP,.86*sc);rr(cx0-bw/2,top,bw,H0+30,30);X.fill();nsh();X.restore();top+=15;}
  lay.lines.forEach(function(line,n){var px=cx0+lay.widths[n]/2,cy=top+n*lh+lh/2;
    line.forEach(function(o){var w=o.w,nx=card.w.indexOf(w)+1<card.w.length?card.w[card.w.indexOf(w)+1].s:card.e+1,cur=t>=w.s-.03&&t<nx-.03,said=t>=w.s-.06,p=eo((t-w.s+.06)/.22),cx=px-o.ww/2,yy=cy+(face?0:(1-p)*26);
      var al=face?(said?1:.42):cl((t-w.s+.06)/.12,0,1);px-=o.ww+20;if(al<=0.01)return;
      X.save();X.globalAlpha*=al;if(!face&&p<.98)X.filter='blur('+((1-p)*12).toFixed(1)+'px)';
      var cm=STYLE.capMark&&STYLE.capMark!=='pill'?STYLE.capMark:null,pl=w.hot&&!cm,wm=!face&&S.warm;
      if(pl){X.fillStyle=wm?NAV:ACC;rr(cx-o.ww/2,yy-lh/2+4,o.ww,lh-8,18);X.fill();}
      if(wm&&!pl){X.shadowColor='rgba(40,12,0,.45)';X.shadowBlur=18;X.shadowOffsetY=5;}
      T(o.tx,cx,yy+fs*0.04,lay.f,pl?(wm?'#fff':ONACC):(cur||(w.hot&&cm))?(wm?'#FFE6BF':face||S.dark?ACC2:ACC):(face||S.dark)?'#fff':NAV);nsh();
      if(w.hot&&cm&&said){var kk=eo((t-w.s+.06)/.4),sd=Math.round(w.s*97)%997;if(cm==='circle')hand(ellP(cx,yy,o.ww-30,lh-26,sd),kk,sd,7,ACC);else hand(undP(cx-o.ww/2+6,yy+lh*0.36,o.ww-12,sd),kk,sd,8,ACC);}
      X.restore();});});}

/* ══════ ستايل «الكرسي الأبيض» (2.19): لقطة واحدة للمتحدث جالساً بكامل جسمه على خلفية فاتحة، والرسوم في النصف العلوي ══════
   STYLE.seamless=true: الوجه لا يقفز بين المشاهد، والعناصر وحدها تتبدل (تخرج بتلاشٍ قصير) · STYLE.face.light=true: أرضية بيضاء بلا توهج ولا ظل
   STYLE.cam:[{at, z, x, y, d, whip}] كاميرا واحدة للريل كله: زوم وانزياح ينسابان (d ثوانٍ)، وwhip قفزة سريعة بتمويه حركة
   STYLE.face.mask='mask': مجلد أقنعة الشخص (mask/%05d.png، أبيض = الشخص) ← behind تمر خلف الرأس
   عناصر فوق الوجه: hw (كلمة داكنة + كلمة ساخنة ممدودة بالكشيدة ومتوهجة) · rec (إطار تصوير) · phones (جوالات مائلة) · stepper (مراحل 01 02 03)
   · count (دائرة عدّاد) · num (رقم كبير) · vs (رقمان متقابلان وكلمة بينهما) · ribbon (شريط مائل، strikeAt يشطبه) · chart (خط يصعد)
   · place (بطاقة مكان بدبوس، strike سطر مشطوب) · ok (علامة صح بنص) · pix (مربعات بكسل) · dots (نقاط نصف ظل في زاوية) · behind (كلمة ضخمة خلف الرأس)
   الدليل: references/stage-style.md */
var STG_INK=_T.stageInk||NAV, STG_HOT=STYLE.hotColor||ACC, NJ='اأإآدذرزوؤءة';
function stripH(s){return String(s||'').replace(/[ً-ْٰ]/g,'')}
function kash(w,n){var a=Array.from(stripH(w));n=n===undefined?3:n;if(!n)return a.join('');
  for(var i=a.length-2;i>=0;i--){if(/[ب-ي]/.test(a[i])&&NJ.indexOf(a[i])<0&&/[ء-ي]/.test(a[i+1])&&a[i+1]!=='ء'&&!(a[i]==='ل'&&'اأإآ'.indexOf(a[i+1])>=0)){a.splice(i+1,0,'ـ'.repeat(n));return a.join('')}}return a.join('')}
function hotText(s,x,y,f,al){X.save();for(var i=7;i>0;i--)T(s,x,y+i*1.3,f,mix(STG_HOT,'#2A0A00',0.5),al);X.shadowColor=rgba(STG_HOT,.55);X.shadowBlur=38;T(s,x,y,f,STG_HOT,al);X.shadowBlur=0;
  X.globalAlpha*=0.16;X.save();X.beginPath();X.rect(-W_,y-400,3*W_,400-(parseInt(f.split(' ')[1])||100)*0.12);X.clip();T(s,x,y,f,'#FFFFFF',al);X.restore();X.restore()}
function stgOut(t,S){if(!STYLE.seamless)return 1;var L=TL(),nx=L.sc[S.i+1];if(!nx||t<S.b-0.24)return 1;return cl((S.b-t)/0.24,0,1)}
/* الكاميرا الواحدة */
var _CAM=null;function camKeys(){if(_CAM)return _CAM;var K=(STYLE.cam||[]).map(function(k){return {at:Q(k.at),z:D(k.z,1),x:D(k.x,0),y:D(k.y,0),d:k.whip?0.26:D(k.d,0.7),whip:!!k.whip}}).filter(function(k){return k.at!==null}).sort(function(a,b){return a.at-b.at});_CAM=K;return K}
function camAt(t){var K=camKeys(),p={z:1,x:0,y:0},b=0;for(var i=0;i<K.length;i++){var k=K[i];if(t<k.at)break;var e=ease((t-k.at)/k.d);
    if(k.whip&&t<k.at+k.d)b=Math.sin(Math.PI*cl((t-k.at)/k.d,0,1))*16;p={z:lerp(p.z,k.z,e),x:lerp(p.x,k.x,e),y:lerp(p.y,k.y,e)};}return {z:p.z,x:p.x,y:p.y,b:b}}
var CAMNOW={z:1,x:0,y:0,b:0,zy:800};
function sweepBg(){var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'#F7F5F3');g.addColorStop(.62,'#EDEAE7');g.addColorStop(1,'#E2DED9');X.fillStyle=g;X.fillRect(0,0,W_,H);
  var r=X.createRadialGradient(540,900,40,540,900,900);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=r;X.fillRect(0,0,W_,H);}
function faceBlit(ctx,im){var sc=Math.max(W_/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*sc,h=im.naturalHeight*sc;ctx.drawImage(im,(W_-w)/2,(H-h)/2,w,h)}
function camApply(ctx){var c=CAMNOW;ctx.translate(540+c.x,c.zy+c.y);ctx.scale(c.z,c.z);ctx.translate(-540,-c.zy)}
var MASKIM=null,MASKURL='',OFF4=document.createElement('canvas');OFF4.width=1080;OFF4.height=1920;var OFF4X=OFF4.getContext('2d');
function loadMask(u){if(!FO.mask||!u){MASKIM=null;return Promise.resolve()}var m=u.replace(/\/[^\/]+\/(\d{5})\.\w+$/,'/'+FO.mask+'/$1.png');if(m===MASKURL&&MASKIM)return Promise.resolve();MASKURL=m;
  return new Promise(function(res){var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var g=c.getContext('2d');g.drawImage(im,0,0);
    var d=g.getImageData(0,0,c.width,c.height),p=d.data;for(var i=0;i<p.length;i+=4){p[i+3]=p[i];p[i]=p[i+1]=p[i+2]=255}g.putImageData(d,0,0);c.naturalWidth=c.width;c.naturalHeight=c.height;MASKIM=c;res()};im.onerror=function(){MASKIM=null;res()};im.src=m;})}
function personOnTop(){if(!FACE||!MASKIM)return false;OFF4X.setTransform(1,0,0,1,0,0);OFF4X.clearRect(0,0,W_,H);OFF4X.save();camApply(OFF4X);OFF4X.globalCompositeOperation='source-over';faceBlit(OFF4X,MASKIM);
  OFF4X.globalCompositeOperation='source-in';faceBlit(OFF4X,FACE);OFF4X.restore();OFF4X.globalCompositeOperation='source-over';X.save();if(CAMNOW.b>.5)X.filter='blur('+CAMNOW.b.toFixed(1)+'px)';X.drawImage(OFF4,0,0);X.restore();return true}
/* العناصر */
function hwLine(t,it,at){var y=it.y||330,fs=it.size||132,hot=String(it.hot||'').split(/\s+/).filter(Boolean),ws=String(it.text||'').split(/\s+/).filter(Boolean),gap=fs*0.22,
    tk=ws.map(function(w){var h=hot.indexOf(w)>=0||hot.indexOf(stripH(w))>=0,s=h?kash(w,D(it.kash,3)):w,f=h?F(fs,900):F(Math.round(fs*0.6),700);return {s:s,h:h,f:f,w:TW(s,f)}}),
    tot=tk.reduce(function(a,o){return a+o.w},0)+gap*(tk.length-1),sc=tot>980?980/tot:1,x=540+tot*sc/2;
  X.save();X.translate(540,y);X.scale(sc,sc);X.translate(-540,-y);x=540+tot/2;
  tk.forEach(function(o,j){var cx=x-o.w/2;x-=o.w+gap;enter(t,at+j*0.14,function(){if(o.h)hotText(o.s,cx,y,o.f);else T(o.s,cx,y+fs*0.08,o.f,STG_INK)},34,.38)});X.restore()}
function recFrame(t,it,at){var k=cl((t-at)/.3,0,1);if(k<=0)return;X.save();X.globalAlpha*=k;X.strokeStyle=rgba(STG_INK,.55);X.lineWidth=4;X.lineCap='round';var o=46,l=54;X.beginPath();
  [[o,o+60,1,1],[W_-o,o+60,-1,1],[o,H-o-120,1,-1],[W_-o,H-o-120,-1,-1]].forEach(function(c){X.moveTo(c[0],c[1]+c[3]*l);X.lineTo(c[0],c[1]);X.lineTo(c[0]+c[2]*l,c[1])});X.stroke();
  if(Math.floor(t*2)%2===0){X.fillStyle=RED;X.beginPath();X.arc(o+14,o+24,9,0,6.2832);X.fill();}T('REC  ·  '+(it.fps||'30FPS'),o+34,o+25,'700 26px ui-monospace, Menlo, monospace',rgba(STG_INK,.8),'left','ltr');
  var s=Math.max(0,t-at),fr=Math.floor((s%1)*30),tc='00:00:'+('0'+Math.floor(s)).slice(-2)+':'+('0'+fr).slice(-2);T(tc,W_-o,o+25,'600 26px ui-monospace, Menlo, monospace',rgba(STG_INK,.6),'right','ltr');X.restore()}
function phoneCard(o,w,h){var dk=o.dark!==false;X.save();sh(40,22,.28);X.fillStyle=dk?'#15171C':'#ECEBEA';rr(-w/2,-h/2,w,h,w*0.14);X.fill();nsh();X.strokeStyle=dk?'#2B2E36':'#FFFFFF';X.lineWidth=5;rr(-w/2,-h/2,w,h,w*0.14);X.stroke();
  var ink=dk?'#FFFFFF':STG_INK,ix=-w/2+22,iw=w-44;if(o.src){photoBox(ix,-h/2+120,iw,h*0.42,o.src,o.icon||'play',dk)}
  else{X.fillStyle=dk?'#23262E':'#DEDCDA';rr(ix,-h/2+120,iw,h*0.42,18);X.fill();ic(o.icon||'play',0,-h/2+120+h*0.21,70,dk?rgba('#fff',.55):rgba(STG_INK,.45),2.2);}
  if(o.title)T(o.title,w/2-24,-h/2+62,fitF(o.title,40,iw,900),ink,'right');if(o.hot)T(o.hot,w/2-24,-h/2+102,fitF(o.hot,34,iw,900),STG_HOT,'right');
  if(o.sub)T(o.sub,0,h/2-70,fitF(o.sub,30,iw,700),dk?rgba('#fff',.7):rgba(STG_INK,.7));X.fillStyle=STG_HOT;rr(-w/2+22,h/2-30,60,8,4);X.fill();X.restore()}
function phones(t,it,at){var cs=it.cards||[],P=[[200,300,-0.13],[880,320,0.11],[540,290,0]];cs.slice(0,3).forEach(function(o,j){var p=o.pos||P[cs.length===1?2:j],a=D(o.at,at+j*0.2),u=t-a;if(u<=0)return;
    var e=back(u/.5),fl=Math.sin(t*1.6+j*1.7)*8;X.save();X.globalAlpha*=cl(u/.15,0,1);X.translate(p[0],p[1]+fl+(1-cl(u/.5,0,1))*60);X.rotate(p[2]+Math.sin(t*1.1+j)*0.015);X.scale(.6+.4*e,.6+.4*e);phoneCard(o,o.w||270,o.h||460);X.restore();});}
function stepper(t,it,at){var st=it.items||[],n=st.length,y=it.y||330,bw=it.w||840,x0=540+bw/2,dx=n>1?bw/(n-1):0,k=cl((t-at)/.35,0,1),cur=-1;if(k<=0)return;
  st.forEach(function(s,i){if(s.at!==null&&s.at!==undefined&&t>=s.at-0.001)cur=i});X.save();X.globalAlpha*=k;
  X.fillStyle='#FFFFFF';sh(30,10,.12);rr(540-bw/2-60,y-34,bw+120,68,34);X.fill();nsh();X.fillStyle='#DCD8D4';rr(540-bw/2,y-5,bw,10,5);X.fill();
  if(cur>=0){var c=st[cur],pp=cur+1<n?0:0,fx=x0-dx*cur-(cur<n-1?dx*0:0),gx=x0-dx*Math.max(0,cur-1)-(cur>0?dx*ease((t-c.at)/.45):0);X.save();X.shadowColor=rgba(STG_HOT,.6);X.shadowBlur=18;X.fillStyle=STG_HOT;rr(gx,y-5,x0-gx,10,5);X.fill();X.restore();}
  st.forEach(function(s,i){var cx=x0-dx*i,on=i<=cur,now=i===cur;X.save();if(now){X.shadowColor=rgba(STG_HOT,.7);X.shadowBlur=24+8*Math.sin(t*6)}X.fillStyle=on?STG_HOT:'#FFFFFF';X.beginPath();X.arc(cx,y,22,0,6.2832);X.fill();X.restore();
    X.strokeStyle=on?STG_HOT:'#C9C4BF';X.lineWidth=4;X.beginPath();X.arc(cx,y,22,0,6.2832);X.stroke();if(on){X.save();X.strokeStyle='#fff';X.lineWidth=5;X.lineCap='round';X.beginPath();X.moveTo(cx-9,y+1);X.lineTo(cx-2,y+8);X.lineTo(cx+10,y-7);X.stroke();X.restore();}
    T(s.n||('0'+(i+1)).slice(-2),cx,y-56,'700 24px ui-monospace, Menlo, monospace',on?STG_HOT:'#A8A29C',null,'ltr');T(s.label||'',cx,y+66,F(40,on?900:700),on?STG_INK:'#A8A29C');});
  if(it.note&&it.noteAt!==undefined&&t>=it.noteAt)enter(t,it.noteAt,function(){T(it.note,x0-dx*Math.max(0,cur),y+126,F(38,900),STG_HOT)},16);X.restore()}
function counter(t,it,at){var x=it.x||540,y=it.y||360,r=it.r||120,u=D(it.until,at+1.4),e=ease((t-at)/Math.max(.3,u-at)),v=Math.round(lerp(D(it.start,0),D(it.end,0),e)),k=cl((t-at)/.3,0,1);if(k<=0)return;
  X.save();X.globalAlpha*=k;X.translate(x,y);X.scale(.85+.15*back((t-at)/.4),.85+.15*back((t-at)/.4));X.fillStyle='#FFFFFF';sh(40,14,.16);X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();nsh();
  X.strokeStyle='#E6E1DC';X.lineWidth=12;X.beginPath();X.arc(0,0,r-16,0,6.2832);X.stroke();X.save();X.shadowColor=rgba(STG_HOT,.6);X.shadowBlur=16;X.strokeStyle=STG_HOT;X.lineCap='round';X.beginPath();X.arc(0,0,r-16,-Math.PI/2,-Math.PI/2+6.2832*Math.max(.001,e));X.stroke();X.restore();
  for(var i=0;i<24;i++){var a=i/24*6.2832;X.strokeStyle=rgba(STG_INK,.18);X.lineWidth=2;X.beginPath();X.moveTo(Math.cos(a)*(r+10),Math.sin(a)*(r+10));X.lineTo(Math.cos(a)*(r+20),Math.sin(a)*(r+20));X.stroke();}
  T((it.prefix||'')+v+(it.suffix||''),0,-8,F(r*0.62,900),STG_HOT,null,'ltr');if(it.label)T(it.label,0,r*0.42,fitF(it.label,30,r*1.5,800),STG_INK);X.restore()}
function bigNum(t,x,y,v,lab,at,fs,col){var k=cl((t-at)/.3,0,1);if(k<=0)return;var s=.7+.3*back((t-at)/.42),f=fitF(v,fs||190,it_mw||900,900);X.save();X.globalAlpha*=k;X.translate(x,y);X.scale(s,s);
  X.save();sh(30,14,.18);T(v,0,0,f,col||STG_INK,null,'ltr');X.restore();var w=TW(v,f),lk=eo((t-at-0.2)/.5);X.fillStyle=STG_HOT;rr(-w/2,(fs||190)*0.48,w*lk,9,4);X.fill();
  if(lab)T(lab,0,(fs||190)*0.48+44,F(34,700),rgba(STG_INK,.75));X.restore()}
var it_mw=900;
function ribbon(t,it,at){var x=it.x||540,y=it.y||360,u=t-at;if(u<=0)return;var e=eo(u/.42),f=F(it.size||96,900),w=TW(it.text,f)+130,h=(it.size||96)*1.6,sx=it.side==='left'?-1:1,st=it.strikeAt;
  X.save();X.translate(x+(1-e)*sx*900,y);X.rotate(it.rot===undefined?-0.06:it.rot);X.transform(1,0,-0.18,1,0,0);var g=X.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,mix(STG_HOT,'#FFFFFF',0.18));g.addColorStop(1,mix(STG_HOT,'#5A1500',0.25));
  X.shadowColor=rgba(STG_HOT,.5);X.shadowBlur=36;X.fillStyle=g;X.fillRect(-w/2,-h/2,w,h);X.shadowBlur=0;X.transform(1,0,0.18,1,0,0);T(it.text,0,6,f,'#FFFFFF');
  if(st!==null&&st!==undefined&&t>=st){var k=eo((t-st)/.3);X.fillStyle='rgba(240,238,236,'+(.45*k)+')';X.fillRect(-w/2-30,-h/2,w+60,h);X.strokeStyle=STG_INK;X.lineWidth=12;X.lineCap='round';X.beginPath();X.moveTo(w/2+10,-h*0.05);X.lineTo(w/2+10-(w+20)*k,h*0.12);X.stroke();}
  X.restore()}
function chart(t,it,at){var x0=it.x0||300,y0=it.y0||620,x1=it.x1||820,y1=it.y1||220,k=eo((t-at)/D(it.dur,1.1));if(k<=0)return;var pts=[];for(var i=0;i<=40;i++){var f=i/40;pts.push([lerp(x0,x1,f),lerp(y0,y1,Math.pow(f,1.7))+Math.sin(f*9)*10*(1-f)])}
  X.save();X.shadowColor=rgba(STG_HOT,.6);X.shadowBlur=22;seg(pts,k,STG_HOT,9);X.restore();X.fillStyle=STG_INK;X.beginPath();X.arc(x0,y0,11,0,6.2832);X.fill();if(it.start)T(it.start,x0,y0+48,F(40,900),STG_INK,null,'ltr');
  var n=Math.max(1,Math.floor(k*40)),p=pts[n];if(k>0.05){X.save();X.shadowColor=rgba(STG_HOT,.8);X.shadowBlur=26;X.fillStyle=STG_HOT;X.beginPath();X.arc(p[0],p[1],16,0,6.2832);X.fill();X.restore();}
  if(it.end&&t>=at+D(it.dur,1.1))popA(t,at+D(it.dur,1.1),x1,y1-58,function(){pill(0,0,it.end,40,'acc',600)},.3)}
function place(t,it,at){var y=it.y||330,w=it.w||760,h=it.sub?220:170;popA(t,at,540,y,function(){card(-w/2,-h/2,w,h,40,false);var px=w/2-90;X.save();X.shadowColor=rgba(STG_HOT,.5);X.shadowBlur=20;X.fillStyle=STG_HOT;X.beginPath();X.arc(px,-14,38,Math.PI*0.85,Math.PI*2.15);X.lineTo(px,48);X.closePath();X.fill();X.restore();
    X.fillStyle='#fff';X.beginPath();X.arc(px,-16,14,0,6.2832);X.fill();T(it.title||'',px-70,it.sub?-38:0,fitF(it.title||'',66,w-200,900),STG_INK,'right');if(it.sub)T(it.sub,px-70,42,fitF(it.sub,38,w-200,700),STG_HOT,'right');},.42);
  if(it.strike){var sa=D(it.strike.at,at+0.8),sy=y+h/2+70;enter(t,sa-0.3,function(){T(it.strike.text,540,sy,F(46,800),rgba(STG_INK,.6))},16);if(t>=sa){var k=eo((t-sa)/.3),sw=TW(it.strike.text,F(46,800))+40;X.save();X.strokeStyle=STG_HOT;X.lineWidth=8;X.lineCap='round';X.beginPath();X.moveTo(540+sw/2,sy+4);X.lineTo(540+sw/2-sw*k,sy-2);X.stroke();X.restore();}}}
function okBadge(t,it,at){var y=it.y||340,f=F(it.size||70,900),tw=it.text?TW(it.text,f):0,cx=540+(tw+130)/2-50;popA(t,at,540,y,function(){X.save();X.shadowColor=rgba(STG_HOT,.6);X.shadowBlur=30;X.fillStyle=STG_HOT;X.beginPath();X.arc(cx-540,0,50,0,6.2832);X.fill();X.restore();
    X.strokeStyle='#fff';X.lineWidth=11;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(cx-540-20,2);X.lineTo(cx-540-5,18);X.lineTo(cx-540+22,-16);X.stroke();if(it.text)T(it.text,cx-540-80,6,f,STG_INK,'right');},.42)}
var PIXP=[[0,0,1],[1,0,.55],[2,0,.25],[0,1,.7],[1,1,1],[0,2,.3],[2,1,.5],[1,2,.75]];
function pix(t,it,at){var k=cl((t-at)/.3,0,1);if(k<=0)return;var s=it.s||22,x=it.x||900,y=it.y||150;PIXP.forEach(function(p,i){var on=cl((t-at-i*0.04)/.2,0,1)*(0.8+0.2*Math.sin(t*3+i));X.save();X.globalAlpha*=k*on*p[2];X.fillStyle=STG_HOT;X.fillRect(x-p[0]*(s+3),y+p[1]*(s+3),s,s);X.restore();})}
function dots(t,it,at){var k=cl((t-at)/.45,0,1)*D(it.alpha,.55);if(k<=0)return;var side=it.side||'left',y0=it.y0||0,y1=it.y1||H,st=26;X.save();X.globalAlpha*=k;X.fillStyle=STG_HOT;
  for(var y=y0;y<y1;y+=st)for(var x=13;x<W_;x+=st){var d=side==='left'?x/W_:side==='right'?1-x/W_:side==='bottom'?(H-y)/(y1-y0):Math.min(x,W_-x)/(W_/2),r=6*Math.max(0,1-d*2.4);if(r>0.6){X.beginPath();X.arc(x,y,r,0,6.2832);X.fill();}}X.restore()}
function behind(t,it,at){var y=it.y||560,s=kash(it.text,D(it.kash,3)),f=wFit(s,it.size||250,1040,900);popA(t,at,540,y,function(){hotText(s,0,0,f)},.5);personOnTop()}
function stageFaceItem(t,S,it,at){var o=stgOut(t,S);if(o<=0)return true;var go=function(fn){X.save();X.globalAlpha*=o;fn();X.restore();return true};
  switch(it.type){
  case 'hw':return go(function(){hwLine(t,it,at)});
  case 'rec':return go(function(){recFrame(t,it,at)});
  case 'phones':return go(function(){phones(t,it,at)});
  case 'stepper':return go(function(){stepper(t,it,at)});
  case 'count':return go(function(){counter(t,it,at)});
  case 'num':return go(function(){it_mw=it.maxw||900;bigNum(t,it.x||540,it.y||330,it.value,it.label,at,it.size)});
  case 'vs':return go(function(){it_mw=420;bigNum(t,it.ax||790,it.y||300,it.a,it.aLabel,D(it.aAt,at),it.size||150);bigNum(t,it.bx||300,it.y||300,it.b,it.bLabel,D(it.bAt,at+0.5),it.size||150);
      if(it.mid)hwLine(t,{text:it.mid,hot:it.midHot||it.mid,y:(it.y||300)+190,size:it.midSize||120},D(it.midAt,at+1));it_mw=900});
  case 'ribbon':return go(function(){ribbon(t,it,at)});
  case 'chart':return go(function(){chart(t,it,at)});
  case 'place':return go(function(){place(t,it,at)});
  case 'ok':return go(function(){okBadge(t,it,at)});
  case 'pix':return go(function(){pix(t,it,at)});
  case 'dots':return go(function(){dots(t,it,at)});
  case 'behind':return go(function(){behind(t,it,at)});
  }return false}
var STAGE_SFX={hw:'pop',phones:'pop',stepper:'tick',count:'tick',num:'pop',vs:'pop',ribbon:'thud',chart:'whoosh',place:'pop',ok:'ding',behind:'thud',rec:null,pix:null,dots:null};

/* ══════ الرسم ══════ */
window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;_CAM=null;TBL=null;tbl();
  var ps=[];(function walk(o){if(!o||typeof o!=='object')return;if(Array.isArray(o))return o.forEach(walk);for(var k in o){if((k==='src'||k==='avatar')&&typeof o[k]==='string'){img(o[k]);ps.push(IMGS[o[k]].p)}else walk(o[k])}})(STYLE.scenes);
  return Promise.all(ps).then(function(){return document.fonts&&document.fonts.ready})};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
function stage(t,S){
  if(S.split){bgDraw(S,t);if(!FACEONLY){splitHead(t,S);if(S.tag)tagPill(t,S);var e0=tbl()[S.i],g0=GO(e0[0]);X.save();X.translate(540+g0[0],SPL.cy+g0[1]);X.scale(g0[2],g0[2]);
    if(NATIVE[S.type])X.translate(-540,-SPL.cy);else{var ks=S.splitScale||SPL.scale;X.scale(ks,ks);X.translate(-540,-e0[5]);}DRAW[S.type](t,S);X.restore();(S.marks||[]).forEach(function(m){dMark(t,m,S)});}faceWin(t,S);return}
  if(S.type==='face'){if(!OVER)faceDraw(t,S)}
  else if(FACEONLY){X.fillStyle=NAV;X.fillRect(0,0,W_,H)}
  else bgDraw(S,t);
  if(FACEONLY)return;
  if(S.type==='face'&&!FO.light)shade();
  var e=tbl()[S.i],g=GO(e[0]);X.save();X.translate(540+g[0],e[5]+g[1]);X.scale(g[2],g[2]);X.translate(-540,-e[5]);DRAW[S.type](t,S);X.restore();
  (S.marks||[]).forEach(function(m){dMark(t,m,S)})}
/* الانتقال: مسح بشريط برتقالي مائل (وجه← شاشة) · زوم (شاشة← وجه) · دفع عمودي (شاشة← شاشة) · cut القديم
   وأنواع 2.11 تُختار بـtr: whip (قفزة أفقية بتمويه حركة) · iris (دائرة تتسع) · blinds (شرائح أفقية) · slices (أعمدة بحافة برتقالية)
   · clock (عقرب ساعة) · flash (ومضة بيضاء) · dip (غطسة إلى الكحلي) · glitch (تشويش قصير) · softwipe (مسح بحافة ناعمة) · zoomwipe (اندفاع ثم مسح) */
var OFF3=document.createElement('canvas');OFF3.width=1080;OFF3.height=1920;var OFF3X=OFF3.getContext('2d');
function clipNew(M,fn){M.save();M.beginPath();fn(M);M.clip();M.drawImage(OFF2,0,0);M.restore()}
function trans(kind,k){var M=MAIN;
  if(kind==='whip'){var d=Math.round(W_*k),bl=Math.sin(k*Math.PI)*34;M.save();if(bl>.5)M.filter='blur('+bl.toFixed(1)+'px)';M.drawImage(OFFC,d,0);M.drawImage(OFF2,d-W_,0);M.restore();return}
  if(kind==='iris'){M.drawImage(OFFC,0,0);var r=1150*k*k;clipNew(M,function(c){c.arc(540,960,r,0,6.2832)});M.save();M.strokeStyle=ACC;M.lineWidth=14*(1-k)+2;M.beginPath();M.arc(540,960,r,0,6.2832);M.stroke();M.restore();return}
  if(kind==='blinds'){M.drawImage(OFFC,0,0);var n=10,bh=H/n;clipNew(M,function(c){for(var i=0;i<n;i++){var q=cl(k*1.6-i*0.06,0,1);c.rect(0,i*bh,W_,bh*q)}});return}
  if(kind==='slices'){M.drawImage(OFFC,0,0);var n2=7,sw=W_/n2;clipNew(M,function(c){for(var i=0;i<n2;i++){var q=ease(cl(k*1.5-(n2-1-i)*0.07,0,1));c.rect(i*sw,H*(1-q),sw+1,H*q)}});
    M.save();M.fillStyle=ACC;for(var i=0;i<n2;i++){var q=ease(cl(k*1.5-(n2-1-i)*0.07,0,1));if(q>0&&q<1)M.fillRect(i*sw,H*(1-q)-10,sw+1,10)}M.restore();return}
  if(kind==='clock'){M.drawImage(OFFC,0,0);var a0=-Math.PI/2,a1=a0+k*6.2832;clipNew(M,function(c){c.moveTo(540,960);c.arc(540,960,1300,a0,a1);c.closePath()});
    M.save();M.strokeStyle=ACC;M.lineWidth=10;M.beginPath();M.moveTo(540,960);M.lineTo(540+Math.cos(a1)*1300,960+Math.sin(a1)*1300);M.stroke();M.restore();return}
  if(kind==='flash'||kind==='dip'){M.drawImage(k<.5?OFFC:OFF2,0,0);M.save();M.globalAlpha=1-Math.abs(k-.5)*2;M.fillStyle=kind==='flash'?'#FFFFFF':DEEP;M.fillRect(0,0,W_,H);M.restore();return}
  if(kind==='glitch'){var src=k<.5?OFFC:OFF2,amp=Math.sin(k*Math.PI);M.drawImage(src,0,0);if(amp>.05){var R=rnd(Math.floor(k*24)+1);for(var i=0;i<9;i++){var y=R()*H,h=20+R()*140,dx=(R()-.5)*160*amp;M.drawImage(src,0,y,W_,h,dx,y,W_,h)}
      M.save();M.globalCompositeOperation='screen';M.globalAlpha=.35*amp;M.drawImage(src,14*amp,0);M.restore();M.save();M.globalAlpha=.25*amp;M.fillStyle=ACC;M.fillRect(0,R()*H,W_,6+R()*10);M.restore();}return}
  if(kind==='softwipe'||kind==='zoomwipe'){var kk=kind==='zoomwipe'?cl((k-.35)/.65,0,1):k;
    if(kind==='zoomwipe'){var s=1+ease(cl(k/.5,0,1))*.18;M.save();M.translate(540,960);M.scale(s,s);M.translate(-540,-960);M.filter='blur('+(cl(k/.5,0,1)*8).toFixed(1)+'px)';M.drawImage(OFFC,0,0);M.restore();}else M.drawImage(OFFC,0,0);
    if(kk>0){var fe=260,x=lerp(W_+fe,-fe,kk);OFF3X.clearRect(0,0,W_,H);OFF3X.globalCompositeOperation='source-over';OFF3X.drawImage(OFF2,0,0);OFF3X.globalCompositeOperation='destination-in';
      var g=OFF3X.createLinearGradient(x-fe,0,x+fe,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');OFF3X.fillStyle=g;OFF3X.fillRect(0,0,W_,H);OFF3X.globalCompositeOperation='source-over';M.drawImage(OFF3,0,0);}return}
  if(kind==='zoom'){M.save();M.translate(540,960);var s=1+k*.22;M.scale(s,s);M.translate(-540,-960);M.filter='blur('+(k*14).toFixed(1)+'px)';M.drawImage(OFFC,0,0);M.restore();
    M.save();M.globalAlpha=k;M.translate(540,960);var s2=.9+.1*k;M.scale(s2,s2);M.translate(-540,-960);M.filter='blur('+((1-k)*10).toFixed(1)+'px)';M.drawImage(OFF2,0,0);M.restore();}
  else if(kind==='push'){var d=Math.round(H*k),bl=Math.sin(k*Math.PI)*16;M.save();if(bl>.5)M.filter='blur('+bl.toFixed(1)+'px)';M.drawImage(OFFC,0,-d);M.drawImage(OFF2,0,H-d);M.restore();}
  else{M.drawImage(OFFC,0,0);var sl=420,x=lerp(W_+sl+120,-160,k);
    M.save();M.beginPath();M.moveTo(x,0);M.lineTo(W_+sl+400,0);M.lineTo(W_+sl+400,H);M.lineTo(x-sl,H);M.closePath();M.clip();M.drawImage(OFF2,0,0);M.restore();
    M.save();M.shadowColor=rgba(DEEP,.4);M.shadowBlur=40;M.fillStyle=ACC;M.beginPath();M.moveTo(x-90,0);M.lineTo(x+10,0);M.lineTo(x+10-sl,H);M.lineTo(x-90-sl,H);M.closePath();M.fill();M.restore();}}
window.draw=function(t){var S=sceneAt(t);tbl();_NOW=t;
  if(OVER)MAIN.clearRect(0,0,W_,H);
  var P=prevSc(S),u=t-S.a,kind=P?trKind(P,S):'cut';
  if(P&&!OVER&&kind!=='cut'&&u<TRS){var k=ease(u/TRS);X=OFFX;OFFX.clearRect(0,0,W_,H);stage(t,P);X=OFF2X;OFF2X.clearRect(0,0,W_,H);stage(t,S);X=MAIN;trans(kind,k);}
  else{var e=S.i===0||STYLE.seamless||(S.split&&P&&(P.split||STYLE.morph))?1:ease(u/.24);
    if(e<.999){X=OFFX;OFFX.clearRect(0,0,W_,H);stage(t,S);X=MAIN;
      MAIN.save();MAIN.translate(540,960);var sc=1+(1-e)*.07;MAIN.scale(sc,sc);MAIN.translate(-540,-960);MAIN.filter='blur('+((1-e)*16).toFixed(1)+'px)';MAIN.drawImage(OFFC,0,0);MAIN.restore();}
    else stage(t,S);}
  caption(t,S);};
/* موضع الكابشن بالنسبة المئوية من الأعلى (لتصدير OpenFilm) */
window.capLine=function(){return STYLE.capStyle==='plain'?{face:+((STYLE.capY||1170)/19.2).toFixed(1),full:+((STYLE.splitAll?SPL.capY:(STYLE.capY||1500))/19.2).toFixed(1)}:{face:65.4,full:11.2}};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 (العنوان داخل قصّ الشبكة 4:5) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var c=STYLE.cover||{};
  return new Promise(function(res){var im=new Image(),go=function(ok){X=MAIN;var S={dark:true,type:'cover'};
    bgDraw(S,0);if(ok){var sc=Math.max(W_/im.naturalWidth,H/im.naturalHeight)*(c.zoom||1),w=im.naturalWidth*sc,h=im.naturalHeight*sc;X.drawImage(im,(W_-w)/2,(H-h)/2+(c.dy||0),w,h);}else bgDraw(S,0);
    var g1=X.createLinearGradient(0,0,0,740);g1.addColorStop(0,DEEP);g1.addColorStop(.12,rgba(DEEP,.9));g1.addColorStop(.6,rgba(DEEP,.6));g1.addColorStop(1,rgba(DEEP,0));X.fillStyle=g1;X.fillRect(0,0,W_,740);
    var g2=X.createLinearGradient(0,1150,0,1920);g2.addColorStop(0,rgba(DEEP,0));g2.addColorStop(.38,rgba(DEEP,.86));g2.addColorStop(1,DEEP);X.fillStyle=g2;X.fillRect(0,1150,W_,770);
    if(c.title){T(c.title[0],540,380,fitF(c.title[0],96,960),'#fff');var f=fitF(c.title[1],112,900),w2=TW(c.title[1],f)+100;X.save();sh(34,13,0.35);X.fillStyle=ACC;rr(540-w2/2,455,w2,168,32);X.fill();nsh();X.restore();T(c.title[1],540,545,f,ONACC);}
    if(c.name)T(c.name,540,1390,fitF(c.name,100,940),'#fff');
    if(c.pill)pill(540,1545,c.pill,50,'light',940);
    res(C.toDataURL('image/jpeg',0.92));};
    if(c.frame||c.src){im.onload=function(){go(true)};im.onerror=function(){go(false)};im.src=c.src||('vfr/'+String(c.frame).padStart(5,'0')+'.jpg');}else go(false);});};

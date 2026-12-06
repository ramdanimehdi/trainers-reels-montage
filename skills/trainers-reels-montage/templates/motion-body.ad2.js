/* ستايل «الإعلان: وجه + شاشات موشن» لإعلان أو ريل فيه وجه المتحدث — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   يتبادل وجه المتحدث (نحو ثلث المدة) مع شاشات موشن كاملة بخلفيتين تتناوبان (داكنة بتدرّج وبقع ضوء، وفاتحة).
   النص الكبير هو الكابشن: يدخل كلمة كلمة من تمويه، والكلمة المفتاحية على شريحة بلون الهوية.
   أنواع المشاهد: face · switch · cards · hub · steps · tools · shot · profile · notifs · checklist · number · button.
   الدليل: references/ad2-style.md.
   التوقيت من الكلام: كل حقل at/until/from أو ينتهي بـAt هو كلمة من الكابشن: 'كلمة' · 'كلمة+' (نهايتها) · ['كلمة', بعد-كلمة-أخرى] · أو رقم بالثواني.
   الاستعمال: python3 scripts/audio-reel/ad2_build.py <work>  ثم  node scripts/audio-reel/ad2_render.js <work> preview 0 5 10 …
   النص الافتراضي أدناه إعلان لمنتج وهمي («دليل المدرب») مكتوب ليُجرَّب مع النص التجريبي في الدليل. */
var STYLE = {
  hook: ['ابدأ مشروعك التدريبي', 'في 5 خطوات'],          // هوك الشاشة: سطر عادي ثم سطر داخل شريحة (6 كلمات أو أقل)، يظهر من أول فريم فوق الوجه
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
  cover: { frame: 1, title: ['ابدأ مشروعك التدريبي', 'في 5 خطوات'], name: 'دليل المدرب', pill: 'نسخة تجريبية' }   // frame = رقم فريم الوجه من vfr/ للغلاف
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
    if(ar&&/[0-9٠-٩]/.test(s))s=s.replace(NUM,'⁦$&⁩');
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
var DEFBG={switch:'dark',cards:'light',hub:'dark',steps:'light',tools:'light',shot:'light',profile:'light',notifs:'dark',checklist:'light',number:'light',button:'dark'};
var TYPEAR={face:'وجه',switch:'مفتاح',cards:'بطاقات',hub:'محور',steps:'خطوات',tools:'أدوات',shot:'لقطة شاشة',profile:'حساب',notifs:'إشعارات',checklist:'قائمة',number:'رقم',button:'زر'};
var _TL=null;
function TL(){if(_TL)return _TL;var S=STYLE.scenes,L={sc:[]},prev=-1;
  if(!S.length||S[0].type!=='face')console.log('⚠ المشهد الأول يجب أن يكون وجه المتحدث (هوك الشاشة فوق الوجه)');
  S.forEach(function(s,i){var r=RES(s);r.i=i;r.id='s'+i;r.type=s.type;r.a=i===0?0:Math.max(0,Q(s.from)-0.06);r.dark=(s.bg||DEFBG[s.type]||'dark')==='dark';
    if(r.a<prev)console.log('⚠ ترتيب المشاهد: «'+(s.from)+'» يسبق المشهد السابق');prev=r.a;
    if(s.type==='shot'||(s.type==='steps')){var ks=function(k){return k.map(function(q){return [Q(q[0]),q[1],q[2],q[3]]})};
      if(s.kf)r.kf=ks(s.kf);(r.steps||[]).forEach(function(st,j){if(st.art&&s.steps[j].art.kf)st.art.kf=ks(s.steps[j].art.kf);});}
    L.sc.push(r);});
  L.sc.forEach(function(r,i){r.b=i+1<L.sc.length?L.sc[i+1].a:TOTAL;});
  _TL=L;return L;}
function sceneAt(t){var L=TL(),i=0;for(var k=0;k<L.sc.length;k++)if(t>=L.sc[k].a-1e-6)i=k;return L.sc[i]}

/* ══════ الخلفيات ══════ */
function bgDraw(S,t){var dk=S.dark;
  if(dk){var g=X.createLinearGradient(0,0,W_*0.42,H);g.addColorStop(0,DEEP);g.addColorStop(0.55,MID);g.addColorStop(1,DEEP);X.fillStyle=g;}else X.fillStyle=PAPER;X.fillRect(0,0,W_,H);
  var bl=dk?[[ACC,.34,-180,250,620],[COOL,.5,620,900,700],[ACC,.2,80,1500,620]]:[[ACC,.2,640,80,600],[COOL,.3,-220,900,680],[ACC,.14,500,1480,620]];
  bl.forEach(function(b,i){var s=b[4],x=b[2]+Math.sin(t*.6+i*2)*90,y=b[3]+Math.cos(t*.5+i)*110,cx=x+s/2,cy=y+s/2,g2=X.createRadialGradient(cx,cy,0,cx,cy,s*0.62);
    g2.addColorStop(0,rgba(b[0],b[1]));g2.addColorStop(0.55,rgba(b[0],b[1]*0.45));g2.addColorStop(1,rgba(b[0],0));X.fillStyle=g2;X.fillRect(cx-s,cy-s,s*2,s*2);});}

/* ══════ الوجه ══════ */
var FACE=null,FACEURL='';
window.setFrame=function(u){if(!u){FACE=null;FACEURL='';return Promise.resolve();}if(u===FACEURL&&FACE)return Promise.resolve();FACEURL=u;
  return new Promise(function(res){var im=new Image();im.onload=function(){FACE=im;res()};im.onerror=function(){FACE=null;res()};im.src=u;});};
window.FACEAT=function(t){return sceneAt(t).type==='face'};
function faceZoom(t,S){var z=S.zoom||1,alt=z>1.05?1.0:1.12,cuts=(S.punch||[]).filter(function(c){return c!==null&&c>S.a+0.2&&c<=t+1e-6}),last=cuts.length?cuts[cuts.length-1]:S.a;
  return (cuts.length%2?alt:z)+0.018*cl((t-last)/4,0,1)}
function faceDraw(t,S){if(OVER)return;X.save();var z=faceZoom(t,S);X.translate(540,800);X.scale(z,z);X.translate(-540,-800);
  if(FACE){var sc=Math.max(W_/FACE.naturalWidth,H/FACE.naturalHeight),w=FACE.naturalWidth*sc,h=FACE.naturalHeight*sc;X.drawImage(FACE,(W_-w)/2,(H-h)/2,w,h);}
  else if(!FACEONLY){var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(NAV,'#ffffff',0.1));g.addColorStop(1,DEEP);X.fillStyle=g;X.fillRect(0,0,W_,H);
    X.fillStyle=rgba('#ffffff',0.1);X.beginPath();X.arc(540,640,170,0,6.2832);X.fill();X.beginPath();X.moveTo(150,1500);X.quadraticCurveTo(160,950,540,900);X.quadraticCurveTo(920,950,930,1500);X.closePath();X.fill();}
  X.restore();}
function shade(){var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(DEEP,.72));g.addColorStop(.2,rgba(DEEP,.34));g.addColorStop(.33,rgba(DEEP,0));g.addColorStop(.6,rgba(DEEP,0));g.addColorStop(1,rgba(DEEP,.34));X.fillStyle=g;X.fillRect(0,0,W_,H)}

/* ══════ عناصر فوق الوجه ══════ */
function chevrons(t,y,at,col){for(var i=0;i<3;i++){var o=t>at?.35+.65*Math.max(0,Math.sin((t-at)*7-i*1.1)):0;if(o>0.01){X.save();X.globalAlpha*=o;ic('chev',540,y+i*56,80,col||'#fff',4);X.restore();}}}
function faceItem(t,S,it,k){var at=D(it.at,k===0&&S.i===0?0:S.a+0.15+k*0.25),still=it.type==='title'&&S.i===0&&!(it.at>0);
  var wrap=function(fn,cx,cy){if(still)fn();else popA(t,at,cx,cy,function(){X.translate(-cx,-cy);fn()})};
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
function dFace(t,S){var items=(S.items||[]).slice();
  if(S.i===0&&STYLE.hook)items.unshift({type:'title',lines:STYLE.hook,y:170,at:null});
  items.forEach(function(it,k){faceItem(t,S,it,S.i===0&&STYLE.hook?k-1:k)});}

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
var DRAW={face:dFace,switch:dSwitch,cards:dCards,hub:dHub,steps:dSteps,tools:dTools,shot:dShot,profile:dProfile,notifs:dNotifs,checklist:dChecklist,number:dNumber,button:dButton};

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],P=function(t,ty,low){if(t!==null&&t!==undefined)E.push({t:+Math.max(0,t).toFixed(3),ty:ty,low:low||0})};
  L.sc.forEach(function(S,i){if(i)P(S.a,'whoosh');var ty=S.type;
    (S.items||[]).forEach(function(it){if(it.type!=='title')P(it.at,'pop',1);});
    if(ty==='switch'){P(S.offAt,'thud');P(S.pillAt,'pop',1);(S.meters||[]).forEach(function(m){P(m.at,'tick',2)});}
    if(ty==='cards')(S.rows||[]).forEach(function(r){P(r.at,'pop',1)});
    if(ty==='hub'){(S.parts||[]).forEach(function(p){P(p.at,'pop',1)});P(S.mergeAt,'whoosh',1);if(S.center)P(S.center.nameAt,'ding');}
    if(ty==='steps')(S.steps||[]).forEach(function(s){P(s.at,'tick')});
    if(ty==='tools')(S.tiles||[]).forEach(function(c){P(c.onAt,'pop',1)});
    if(ty==='notifs')(S.items||[]).forEach(function(b){P(b.at,'pop',1)});
    if(ty==='checklist')(S.rows||[]).forEach(function(r){P(r.at,r.ok===false?'thud':'ding',1);P(r.strikeAt,'tap',2)});
    if(ty==='number')P(D(S.at,S.a+0.05),'pop');
    if(ty==='button'&&S.tapAt!==null&&S.tapAt!==undefined){P(S.tapAt,'tap');P(S.tapAt+0.1,'ding',1);}
    if(ty==='profile'&&S.flag)P(S.flag.at,'thud',1);});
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
function caption(t,S){var card=capCard(t);if(!card)return;var face=S.type==='face',fs=(face?76:94)+(CAPOFF.fs||0),mw=(face?940:1000)+(CAPOFF.mw||0),lay=capLay(card.w,fs,mw,20),lh,
    sc=CAPOFF.sc===undefined?1:CAPOFF.sc;
  if(!face)for(var g=0;g<20&&lay.lines.length*(fs*1.38+8)>340;g++){fs-=3;lay=capLay(card.w,fs,mw,20)}
  lh=fs*1.38+8;var top=(face?1255:215)+(CAPOFF.dy||0),H0=lay.lines.length*lh,cx0=540+(CAPOFF.dx||0);
  if(face){if(t<card.w[0].s-0.06)return;var bw=Math.max.apply(null,lay.widths)+60;X.save();sh(40,16,0.3*sc);X.fillStyle=rgba(DEEP,.86*sc);rr(cx0-bw/2,top,bw,H0+30,30);X.fill();nsh();X.restore();top+=15;}
  lay.lines.forEach(function(line,n){var px=cx0+lay.widths[n]/2,cy=top+n*lh+lh/2;
    line.forEach(function(o){var w=o.w,nx=card.w.indexOf(w)+1<card.w.length?card.w[card.w.indexOf(w)+1].s:card.e+1,cur=t>=w.s-.03&&t<nx-.03,said=t>=w.s-.06,p=eo((t-w.s+.06)/.22),cx=px-o.ww/2,yy=cy+(face?0:(1-p)*26);
      var al=face?(said?1:.42):cl((t-w.s+.06)/.12,0,1);px-=o.ww+20;if(al<=0.01)return;
      X.save();X.globalAlpha*=al;if(!face&&p<.98)X.filter='blur('+((1-p)*12).toFixed(1)+'px)';
      if(w.hot){X.fillStyle=ACC;rr(cx-o.ww/2,yy-lh/2+4,o.ww,lh-8,18);X.fill();}
      T(o.tx,cx,yy+fs*0.04,lay.f,w.hot?ONACC:cur?(face?ACC2:ACC):(face||S.dark)?'#fff':NAV);X.restore();});});}

/* ══════ الرسم ══════ */
window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;TBL=null;tbl();
  var ps=[];STYLE.scenes.forEach(function(s){[s,s.art].concat((s.steps||[]).map(function(x){return x.art})).forEach(function(q){if(q&&q.src){img(q.src);ps.push(IMGS[q.src].p)}})});
  return Promise.all(ps).then(function(){return document.fonts&&document.fonts.ready})};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
function stage(t,S){
  if(S.type==='face'){if(!OVER)faceDraw(t,S)}
  else if(FACEONLY){X.fillStyle=NAV;X.fillRect(0,0,W_,H)}
  else bgDraw(S,t);
  if(FACEONLY)return;
  if(S.type==='face')shade();
  var e=tbl()[S.i],g=GO(e[0]);X.save();X.translate(540+g[0],e[5]+g[1]);X.scale(g[2],g[2]);X.translate(-540,-e[5]);DRAW[S.type](t,S);X.restore()}
window.draw=function(t){var S=sceneAt(t);tbl();
  var e=S.i===0?1:ease((t-S.a)/.24);
  if(OVER)MAIN.clearRect(0,0,W_,H);
  if(e<.999){X=OFFX;OFFX.clearRect(0,0,W_,H);stage(t,S);X=MAIN;
    MAIN.save();MAIN.translate(540,960);var sc=1+(1-e)*.07;MAIN.scale(sc,sc);MAIN.translate(-540,-960);MAIN.filter='blur('+((1-e)*16).toFixed(1)+'px)';MAIN.drawImage(OFFC,0,0);MAIN.restore();}
  else stage(t,S);
  caption(t,S);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 (العنوان داخل قصّ الشبكة 4:5) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var c=STYLE.cover||{};
  return new Promise(function(res){var im=new Image(),go=function(ok){X=MAIN;var S={dark:true,type:'cover'};
    if(ok){var sc=Math.max(W_/im.naturalWidth,H/im.naturalHeight)*(c.zoom||1),w=im.naturalWidth*sc,h=im.naturalHeight*sc;X.drawImage(im,(W_-w)/2,(H-h)/2+(c.dy||0),w,h);}else bgDraw(S,0);
    var g1=X.createLinearGradient(0,0,0,740);g1.addColorStop(0,DEEP);g1.addColorStop(.12,rgba(DEEP,.9));g1.addColorStop(.6,rgba(DEEP,.6));g1.addColorStop(1,rgba(DEEP,0));X.fillStyle=g1;X.fillRect(0,0,W_,740);
    var g2=X.createLinearGradient(0,1150,0,1920);g2.addColorStop(0,rgba(DEEP,0));g2.addColorStop(.38,rgba(DEEP,.86));g2.addColorStop(1,DEEP);X.fillStyle=g2;X.fillRect(0,1150,W_,770);
    if(c.title){T(c.title[0],540,380,fitF(c.title[0],96,960),'#fff');var f=fitF(c.title[1],112,900),w2=TW(c.title[1],f)+100;X.save();sh(34,13,0.35);X.fillStyle=ACC;rr(540-w2/2,455,w2,168,32);X.fill();nsh();X.restore();T(c.title[1],540,545,f,ONACC);}
    if(c.name)T(c.name,540,1390,fitF(c.name,100,940),'#fff');
    if(c.pill)pill(540,1545,c.pill,50,'light',940);
    res(C.toDataURL('image/jpeg',0.92));};
    if(c.frame){im.onload=function(){go(true)};im.onerror=function(){go(false)};im.src='vfr/'+String(c.frame).padStart(5,'0')+'.jpg';}else go(false);});};

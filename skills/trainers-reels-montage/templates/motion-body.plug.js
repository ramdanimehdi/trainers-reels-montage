/* ستايل «لوحة التوصيل» — ريل موشن من الصوت (بلا تصوير) يشرح أدوات أو أجزاء نظام، واحدة واحدة. انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   الكادر على ورق فاتح بشبكة خفيفة، وطبقاته ثابتة:
   · عنوان كبير أعلى الشاشة هو الكابشن نفسه: الكلمات تظهر داكنة مع النطق، والقادمة باهتة، والكلمة الساخنة بلون الهوية مائلة وتحتها خط بقلم.
   · بطاقة بيضاء في الوسط تعرض الأداة الحالية (card.kind): browser (صفحة في متصفح، وعين تنظر، وخانة خطأ) · stack (قاعدة عملاء وصفوف تمتلئ)
     · terminal (شاشة داكنة تُكتب فيها الأوامر) · graph (فريق مساعدين حول نقطة واحدة) · list (قائمة بعلامات صح) · profile (بطاقة حساب وزر متابعة)
     · blank (بطاقة فارغة) · intro (بلا بطاقة: اللوحة وحدها في الوسط، لأول مشهد).
   · «اللوحة» أسفل اليسار: مقابس فارغة تمتلئ واحداً واحداً مع كل أداة (plug)، وكابل يصعد من المقبس إلى البطاقة، وعدّاد 0/4 ← 4/4.
   · رأس المتحدث «ملصقاً» أسفل اليمين بحافة بيضاء، يتحرك قليلاً وهو يتكلم: صورتك مقصوصة الخلفية (avatar: img/me.png داخل مجلد العمل)
     تتحول إلى أبيض وأسود عالي التباين — أو رأس كرتوني مرسوم بالكود إن لم توجد صورة.
   ⚠ لا رقم ولا نتيجة لم يقلها المتحدث. النصوص فصحى مبسطة، والكابشن يتبع المنطوق.
   الدليل: references/plug-style.md
   الرسم: python3 scripts/audio-reel/ad2_build.py <work>  ثم  node scripts/audio-reel/ad2_render.js <work> preview 0.5 4 8 …  (المحرك نفسه، بلا فريمات وجه) */
var STYLE = {
  hub: { name: 'نظام البيع', label: 'الأدوات', slots: 4 },   // اللوحة: اسمها، وكلمة العدّاد أعلى اليسار، وعدد المقابس (2–6)
  accent: null,            // لون الكلمة الساخنة والكابل الحالي · null = لون الهوية · '#3C6FE0' أزرق كالأصل
  avatar: null,            // صورة رأسك مقصوصة الخلفية داخل مجلد العمل، مثل img/me.png · null = رأس كرتوني مرسوم
  titleSize: 92,           // حجم العنوان (يصغر وحده حتى يبقى سطرين)
  scenes: [
    /* كل مشهد يبدأ عند كلمة (from) ويستمر حتى التالي، والأول من 0. label: السطر الصغير أعلى اليمين.
       plug: أداة تدخل اللوحة في هذا المشهد { icon, name, at } (at اختياري، الافتراضي بعد بداية المشهد بربع ثانية).
       الأيقونات: page mail chat video pen chart film check bulb user users globe gear spark mega target heart book box bell play lock calendar star cart clock link */
    { label: '00 — قبل أن نبدأ', card: { kind: 'intro' } },
    { from: 'الأولى', label: '01 — صفحة الهبوط', plug: { icon: 'page', name: 'الصفحة' },
      card: { kind: 'browser', url: 'my-course.com', site: 'دورتي', button: 'سجّل الآن', eyeAt: 'يرى' } },
    { from: 'الثانية', label: '02 — قائمة العملاء', plug: { icon: 'users', name: 'العملاء' },
      card: { kind: 'stack', title: 'قائمة العملاء', rows: [{ text: 'تسجيل جديد', at: 'سجّل' }, { text: 'حضر الورشة', at: 'ومن' }, { text: 'اشترى الدورة', at: 'اشترى' }] } },
    { from: 'الثالثة', label: '03 — المتابعة', plug: { icon: 'mail', name: 'المتابعة' },
      card: { kind: 'terminal', title: 'أتمتة', lines: [{ text: '> أرسل رسالة الترحيب', at: 'ترسل' }, { text: '✓ أُرسلت' }, { text: '> ذكّره بالورشة', at: 'بدلاً' }, { text: '✓ مجدولة' }] } },
    { from: 'الرابعة', label: '04 — المساعدون', plug: { icon: 'spark', name: 'المساعدون' },
      card: { kind: 'graph', title: 'فريق مساعدين', sub: 'يكتبون ويراجعون معك', nodes: 12, icon: 'user' } },
    { from: 'ولو', label: '05 — تابع', card: { kind: 'profile', handle: '@trainer', name: 'اسم المدرب', button: 'تابِع', done: 'متابَع', followAt: 'تابعني' } }
  ],
  cover: { title: ['4 أدوات', 'تُكمل نظام بيعك'] }   // الغلاف: سطران (الثاني بلون الهوية) + اللوحة ممتلئة + الملصق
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


/* ══════ محرك «لوحة التوصيل» ══════ */
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}
var TKEY=/^(at|until|from)$|At$/;
function RES(o){if(Array.isArray(o))return o.map(RES);if(o&&typeof o==='object'){var r={};for(var k in o)r[k]=TKEY.test(k)?Q(o[k]):RES(o[k]);return r;}return o}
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
var INK='#141A26', BGC=STYLE.paper||'#EEF0F3', AC=STYLE.accent||ACC, MONO='ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
var HUB=STYLE.hub||{}, NSL=cl(HUB.slots||4,1,6), SW=84, SG=18, INFO=250, HW=INFO+NSL*(SW+SG)+10, HH=130;
var CX=80, CY=560, CW=920, CH=680;   /* البطاقة */
var IMGS={};
function img(src){if(!src)return null;var o=IMGS[src];if(!o){o=IMGS[src]={im:new Image(),ok:false};o.p=new Promise(function(res){o.im.onload=function(){o.ok=true;res()};o.im.onerror=function(){res()};});o.im.src=src;}return o.ok?o.im:null}
var _TL=null;
function TL(){if(_TL)return _TL;var L=[],pi=0;(STYLE.scenes||[]).forEach(function(s,i){var a=i===0?0:Math.max(0,Q(s.from)-0.08);if(a===null||isNaN(a))a=0;
    if(L.length&&a<L[L.length-1].a)console.log('⚠ ترتيب المشاهد: «'+s.from+'» يسبق المشهد السابق');
    var r={s:s,a:a,i:i,id:'s'+i,c:RES(s.card||{kind:'blank'})};r.c.kind=r.c.kind||'blank';
    if(s.plug){var pa=Q(s.plug.at);r.plug={icon:s.plug.icon||'spark',name:s.plug.name||'',slot:pi++,at:pa===null?a+0.25:pa};}
    L.push(r);});
  L.forEach(function(r,i){r.b=i+1<L.length?L[i+1].a:TOTAL});
  if(pi>NSL)console.log('⚠ عدد الأدوات ('+pi+') أكبر من hub.slots ('+NSL+')');
  _TL=L;return L}
function sceneIx(t){var L=TL(),k=0;for(var i=0;i<L.length;i++)if(t>=L[i].a-1e-6)k=i;return k}
function plugs(){return TL().filter(function(r){return r.plug}).map(function(r){return r.plug})}
function nPlugged(t){return plugs().filter(function(p){return t>=p.at}).length}

/* ── الورق والرأس الصغير ── */
function paper(){X.fillStyle=BGC;X.fillRect(0,0,W_,H);X.save();X.strokeStyle=rgba(INK,.045);X.lineWidth=2;X.beginPath();
  for(var x=0;x<=W_;x+=60){X.moveTo(x,0);X.lineTo(x,H)}for(var y=0;y<=H;y+=60){X.moveTo(0,y);X.lineTo(W_,y)}X.stroke();X.restore();}
function header(t,r){var n=nPlugged(t),cnt=n+'/'+NSL,fm='800 30px '+MONO;X.save();X.globalAlpha*=0.92;
  T(cnt,70,86,fm,AC,'left','ltr');T(HUB.label||'الأدوات',70+TW(cnt,fm)+14,88,F(28,700),rgba(INK,.42),'left');
  if(r.s.label)T(r.s.label,1010,88,F(28,600),rgba(INK,.42),'right');X.restore();}

/* ── العنوان = الكابشن: المنطوق داكن، والقادم باهت، والساخنة مائلة بلون الهوية وخط بقلم ── */
function lastCard(t){if(CLEAN||!CAPS)return null;var c=null;for(var i=CAPS.length-1;i>=0;i--)if(t>=CAPS[i].s-0.05){c=CAPS[i];break}return t>=TOTAL?null:c}
function tLay(ws,fs,mw){var its=ws.map(function(w){var tx=w.t.replace(/[،,.:]+$/,''),f=w.hot?F(fs,500):F(fs,900);return {w:w,tx:tx,f:f,ww:TW(tx,f)+(w.hot?fs*0.12:0)}}),gap=fs*0.26,lines=[[]],lw=0;
  its.forEach(function(o){var cur=lines[lines.length-1];if(cur.length&&lw+gap+o.ww>mw){lines.push([]);lw=0;cur=lines[lines.length-1]}lw+=(cur.length?gap:0)+o.ww;cur.push(o)});return {lines:lines,gap:gap}}
function title(t){var c=lastCard(t);if(!c)return;var fs=(STYLE.titleSize||92)+(CAPOFF.fs||0),mw=920+(CAPOFF.mw||0),lay;
  for(var g=0;g<16;g++){lay=tLay(c.w,fs,mw);if(lay.lines.length<=2)break;fs-=4}
  var lh=fs*1.3,x0=1010+(CAPOFF.dx||0),y0=(STYLE.titleY||220)+(CAPOFF.dy||0),fin=cl((t-c.w[0].s+0.1)/0.2,0,1);
  X.save();X.globalAlpha*=fin;
  lay.lines.forEach(function(line,k){var px=x0,cy=y0+k*lh;line.forEach(function(o){var cx=px-o.ww/2;px-=o.ww+lay.gap;
    var p=cl((t-o.w.s+0.04)/0.14,0,1),col=o.w.hot?AC:INK;
    X.save();if(o.w.hot){X.translate(cx,cy);X.transform(1,0,-0.16,1,0,0);X.translate(-cx,-cy);}
    if(p<1)T(o.tx,cx,cy,o.f,rgba(INK,.14));if(p>0){X.globalAlpha*=p;T(o.tx,cx,cy,o.f,col);}X.restore();
    if(o.w.hot&&p>0){var k2=eo((t-o.w.s)/0.45),sd=Math.round(o.w.s*97)%997;if(k2>0)ink([[cx+o.ww/2,cy+fs*0.56],[cx,cy+fs*0.62],[cx-o.ww/2,cy+fs*0.5]],k2,6,AC,sd)}});});
  X.restore();}
function nz(i,j){var x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)-0.5}
function ink(pts,k,lw,col,seed){var n=24,P=[];for(var i=0;i<=n;i++){var f=i/n,a=pts[0],b=pts[1],c=pts[2];P.push([(1-f)*(1-f)*a[0]+2*(1-f)*f*b[0]+f*f*c[0]+nz(seed+i,1)*2,(1-f)*(1-f)*a[1]+2*(1-f)*f*b[1]+f*f*c[1]+nz(seed+i,2)*2])}
  var m=Math.max(1,Math.round(n*cl(k,0,1)));X.save();X.strokeStyle=col;X.lineWidth=lw;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(P[0][0],P[0][1]);for(var j=1;j<=m;j++)X.lineTo(P[j][0],P[j][1]);X.stroke();X.restore();}

/* ── اللوحة والمقابس والكابلات ── */
function hubPose(t){var L=TL(),p0=null;for(var i=0;i<L.length;i++)if(L[i].c.kind!=='intro'){p0=L[i].a;break}
  var dock={x:60,y:1430,s:1},mid={s:1.3,x:540-HW*1.3/2,y:960-HH*1.3/2};if(p0===null)return mid;if(p0<=0.01)return dock;
  var k=ease((t-p0)/0.6);return {x:lerp(mid.x,dock.x,k),y:lerp(mid.y,dock.y,k),s:lerp(mid.s,1,k)}}
function slotXY(P,i){return [P.x+P.s*(INFO+i*(SW+SG)+SW/2),P.y+P.s*23]}
function hubDraw(t,P,full){var n=full?NSL:nPlugged(t),pl=plugs();X.save();X.translate(P.x,P.y);X.scale(P.s,P.s);
  X.save();X.shadowColor=rgba(INK,.12);X.shadowBlur=30;X.shadowOffsetY=12;X.fillStyle='#fff';rr(0,0,HW,HH,26);X.fill();X.restore();
  X.strokeStyle=INK;X.lineWidth=4;rr(0,0,HW,HH,26);X.stroke();
  X.fillStyle=n?AC:'#9AA1AE';X.beginPath();X.arc(34,46,9,0,6.2832);X.fill();
  T(HUB.name||'النظام',54,47,fitF(HUB.name||'النظام',30,INFO-70,800),INK,'left');
  T(n+'/'+NSL,26,94,'800 38px '+MONO,AC,'left','ltr');
  for(var i=0;i<NSL;i++){var x=INFO+i*(SW+SG),p=pl[i],on=p&&(full||t>=p.at),k=on&&!full?back((t-p.at)/0.35):1;
    if(on){X.save();X.translate(x+SW/2,23+SW/2);X.scale(0.7+0.3*k,0.7+0.3*k);X.fillStyle=INK;rr(-SW/2,-SW/2,SW,SW,18);X.fill();ic(p.icon,0,-4,40,'#fff',2.2);X.fillStyle=AC;X.beginPath();X.arc(0,26,4.5,0,6.2832);X.fill();X.restore();}
    else{X.strokeStyle=INK;X.lineWidth=3.5;rr(x,23,SW,SW,18);X.stroke();X.fillStyle=INK;rr(x+SW/2-17,23+SW/2-15,9,30,4.5);X.fill();rr(x+SW/2+8,23+SW/2-15,9,30,4.5);X.fill();}}
  X.restore();}
function tags(t,P,full){var pl=plugs();pl.forEach(function(p,i){if(!full&&t<p.at+0.15)return;var xy=slotXY(P,i),y=xy[1]-(i%2?62:30)*P.s,f=F(22*P.s,700),w=TW(p.name,f)+24*P.s;
  X.save();X.globalAlpha*=full?1:cl((t-p.at-0.15)/0.2,0,1);X.fillStyle='#fff';rr(xy[0]-w/2,y-17*P.s,w,34*P.s,8*P.s);X.fill();X.strokeStyle=INK;X.lineWidth=2;X.stroke();T(p.name,xy[0],y+1,f,INK);X.restore();});}
function cables(t,P,full,top){var pl=plugs(),last=-1;pl.forEach(function(p,i){if(full||t>=p.at)last=i});
  pl.forEach(function(p,i){if(!full&&t<p.at)return;var xy=slotXY(P,i),k=full?1:eo((t-p.at)/0.6),y1=top||CY-110,y=lerp(xy[1],y1,k);
    X.save();X.strokeStyle=i===last?AC:INK;X.lineWidth=5;X.beginPath();X.moveTo(xy[0],xy[1]);X.lineTo(xy[0],y);X.stroke();X.restore();});}

/* ── الملصق: صورتك أبيض وأسود بحافة بيضاء، أو رأس كرتوني مرسوم ── */
var STK=null;
function stickerCanvas(){if(STK)return STK;var w=420,h=460,c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d'),im=img(STYLE.avatar);
  if(im){var sc=Math.min(380/im.naturalWidth,420/im.naturalHeight),iw=im.naturalWidth*sc,ih=im.naturalHeight*sc,x=(w-iw)/2,y=h-ih-16,s=document.createElement('canvas');s.width=w;s.height=h;var sg=s.getContext('2d');
    sg.drawImage(im,x,y,iw,ih);sg.globalCompositeOperation='source-in';sg.fillStyle='#fff';sg.fillRect(0,0,w,h);
    for(var a=0;a<20;a++)g.drawImage(s,Math.cos(a/20*6.2832)*12,Math.sin(a/20*6.2832)*12);
    g.save();g.filter='grayscale(1) contrast(1.75) brightness(1.06)';g.drawImage(im,x,y,iw,ih);g.restore();}
  else{var o=function(){g.beginPath();g.ellipse(210,200,128,150,0,0,6.2832);g.moveTo(80,460);g.quadraticCurveTo(90,330,210,320);g.quadraticCurveTo(330,330,340,460);g.closePath()};
    g.save();g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=26;g.lineJoin='round';o();g.fill();g.stroke();g.restore();
    g.fillStyle=INK;g.beginPath();g.moveTo(92,460);g.quadraticCurveTo(100,345,210,336);g.quadraticCurveTo(320,345,328,460);g.closePath();g.fill();
    g.fillStyle='#F4F1EC';g.strokeStyle=INK;g.lineWidth=7;g.fillRect(186,290,48,56);g.strokeRect(186,290,48,56);
    g.beginPath();g.ellipse(210,215,104,124,0,0,6.2832);g.fill();g.stroke();
    g.beginPath();g.ellipse(104,228,16,26,0,0,6.2832);g.fill();g.stroke();g.beginPath();g.ellipse(316,228,16,26,0,0,6.2832);g.fill();g.stroke();
    g.fillStyle=INK;g.beginPath();g.moveTo(102,206);g.quadraticCurveTo(92,96,170,80);g.lineTo(166,58);g.lineTo(198,74);g.lineTo(206,46);g.lineTo(232,72);g.lineTo(256,52);g.lineTo(262,82);g.quadraticCurveTo(330,92,318,206);g.quadraticCurveTo(300,140,236,138);g.quadraticCurveTo(170,140,130,158);g.quadraticCurveTo(110,170,102,206);g.closePath();g.fill();
    g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(150,190);g.quadraticCurveTo(170,180,190,188);g.moveTo(230,188);g.quadraticCurveTo(250,180,270,190);g.stroke();
    g.beginPath();g.ellipse(172,222,9,12,0,0,6.2832);g.ellipse(248,222,9,12,0,0,6.2832);g.fill();
    g.beginPath();g.moveTo(205,236);g.quadraticCurveTo(198,262,214,266);g.stroke();
    g.beginPath();g.moveTo(166,290);g.quadraticCurveTo(210,322,254,290);g.stroke();
    g.strokeStyle=rgba(INK,.5);g.lineWidth=3;for(var i=0;i<9;i++){var xx=150+i*14,yy=304+Math.abs(i-4)*3;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+3,yy+10);g.stroke()}}
  STK=c;return c}
function talking(t){var c=lastCard(t);if(!c)return false;for(var i=0;i<c.w.length;i++)if(t>=c.w[i].s&&t<=c.w[i].e+0.05)return true;return false}
function sticker(t,cx,by,s){var c=stickerCanvas(),k=back(t/0.4),tk=talking(t)?1:0,bob=tk*Math.sin(t*15)*0.018,rot=tk*Math.sin(t*7.5)*0.03;
  X.save();X.translate(cx,by);X.rotate(rot-0.03);X.scale(s*(0.6+0.4*k)*(1+bob),s*(0.6+0.4*k)*(1-bob*0.5));X.shadowColor=rgba(INK,.22);X.shadowBlur=26;X.shadowOffsetY=10;X.drawImage(c,-210,-460);X.restore();}

/* ── البطاقة وأنواعها ── */
function box(dark){X.save();X.shadowColor=rgba(INK,.14);X.shadowBlur=50;X.shadowOffsetY=22;X.fillStyle=dark?'#0F1522':'#fff';rr(CX,CY,CW,CH,34);X.fill();X.restore();
  X.fillStyle=INK;rr(500,CY+CH-12,80,24,12);X.fill();}
function head2(c,y){if(c.title)T(c.title,CX+CW-60,y||CY+80,fitF(c.title,44,CW-140,900),INK,'right');if(c.sub)T(c.sub,CX+CW-60,(y||CY+80)+50,F(28,500),rgba(INK,.5),'right');}
function cBrowser(t,r,c){var a=r.a+0.1,x0=CX+40,y0=CY+40,w=CW-80,h=CH-80;
  X.fillStyle='#F5F6F8';rr(x0,y0,w,h,22);X.fill();X.strokeStyle=rgba(INK,.1);X.lineWidth=2;rr(x0,y0,w,h,22);X.stroke();
  ['#E4E6EB','#E4E6EB','#E4E6EB'].forEach(function(col,i){X.fillStyle=col;X.beginPath();X.arc(x0+36+i*28,y0+36,9,0,6.2832);X.fill()});
  X.fillStyle='#fff';rr(x0+130,y0+18,420,36,18);X.fill();T(c.url||'example.com',x0+150,y0+37,'500 20px '+MONO,rgba(INK,.45),'left','ltr');
  X.fillStyle=rgba(INK,.08);X.fillRect(x0,y0+72,w,2);
  enter(t,a+0.1,function(){X.fillStyle=INK;rr(x0+w-90,y0+110,52,52,12);X.fill();if(c.site)T(c.site,x0+w-110,y0+137,F(32,800),INK,'right');},16);
  enter(t,a+0.25,function(){X.fillStyle=INK;rr(x0+w-480,y0+205,440,30,15);X.fill();rr(x0+w-380,y0+252,340,30,15);X.fill();X.fillStyle=rgba(INK,.25);rr(x0+w-420,y0+305,380,16,8);X.fill();},16);
  enter(t,a+0.4,function(){var bw=Math.max(220,TW(c.button||'ابدأ',F(28,800))+70);X.fillStyle=INK;rr(x0+w-40-bw,y0+350,bw,66,33);X.fill();T(c.button||'ابدأ',x0+w-40-bw/2,y0+384,F(28,800),'#fff');},16);
  enter(t,a+0.55,function(){for(var i=0;i<3;i++){X.fillStyle='#E4E7EE';rr(x0+40+i*((w-100)/3+10),y0+460,(w-100)/3-10,100,14);X.fill();}},16);
  enter(t,a+0.3,function(){X.fillStyle='#E9ECF2';rr(x0+40,y0+110,330,300,18);X.fill();ic('play',x0+205,y0+260,70,rgba(INK,.35),2);},16);
  if(c.flag){var fa=D(c.flagAt,a+1);popA(t,fa,x0+205,y0+260,function(){X.save();X.fillStyle=rgba(RED,.08);rr(-170,-155,340,310,18);X.fill();X.setLineDash([12,9]);X.strokeStyle=RED;X.lineWidth=4;rr(-170,-155,340,310,18);X.stroke();X.restore();ic('x',0,-20,80,RED,3);T(c.flag,0,90,fitF(c.flag,30,300,800),RED);});}
  if(c.eyeAt!==undefined&&c.eyeAt!==null)popA(t,c.eyeAt,540,CY+330,function(){var pu=1+0.06*Math.sin((t-c.eyeAt)*6);X.save();X.shadowColor=rgba(INK,.25);X.shadowBlur=30;X.fillStyle='#fff';X.beginPath();X.moveTo(-230,0);X.quadraticCurveTo(0,-190,230,0);X.quadraticCurveTo(0,190,-230,0);X.closePath();X.fill();X.restore();
    X.strokeStyle=INK;X.lineWidth=12;X.stroke();X.save();X.clip();X.fillStyle=AC;X.beginPath();X.arc(0,0,82*pu,0,6.2832);X.fill();X.fillStyle=INK;X.beginPath();X.arc(0,0,38*pu,0,6.2832);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(-24,-26,14,0,6.2832);X.fill();X.restore();},0.4);}
function cStack(t,r,c){var a=r.a+0.1,rows=c.rows||[],cx=CX+215,cy=CY+400,ew=230,eh=64,tint=mix(AC,'#ffffff',0.82);head2(c,CY+80);
  popA(t,a+0.1,cx,cy,function(){for(var i=2;i>=0;i--){var y=(i-1)*104;X.fillStyle=tint;X.strokeStyle=INK;X.lineWidth=5;X.fillRect(-ew/2,y-48,ew,96);X.beginPath();X.moveTo(-ew/2,y-48);X.lineTo(-ew/2,y+48);X.moveTo(ew/2,y-48);X.lineTo(ew/2,y+48);X.stroke();
      X.beginPath();X.ellipse(0,y+48,ew/2,eh/2,0,0,Math.PI);X.fill();X.stroke();X.beginPath();X.ellipse(0,y-48,ew/2,eh/2,0,0,6.2832);X.fill();X.stroke();
      X.fillStyle=INK;for(var d=0;d<3;d++){X.beginPath();X.arc(ew/2-34-d*16,y+12,4.5,0,6.2832);X.fill()}}},0.4);
  rows.forEach(function(rw,i){var at=D(rw.at,a+0.5+i*0.7),y=CY+230+i*130,x1=CX+CW-60,x2=CX+420;
    var k=eo((t-at)/0.4);if(k>0){X.save();X.strokeStyle=rgba(INK,.5);X.lineWidth=3;X.setLineDash([8,8]);X.beginPath();X.moveTo(cx+ew/2+8,cy);X.lineTo(lerp(cx+ew/2+8,x2-20,k),lerp(cy,y,k));X.stroke();X.restore();}
    enter(t,at,function(){X.fillStyle='#F5F6F8';rr(x2,y-48,x1-x2,96,20);X.fill();X.strokeStyle=rgba(INK,.12);X.lineWidth=2;rr(x2,y-48,x1-x2,96,20);X.stroke();
      X.fillStyle=INK;rr(x1-76,y-28,56,56,14);X.fill();ic(rw.icon||'user',x1-48,y,32,'#fff',2.2);
      T(rw.text,x1-96,y,fitF(rw.text,32,x1-x2-190,800),INK,'right');
      if(t>at+0.35)popA(t,at+0.35,x2+48,y,function(){mark(0,0,24,rw.ok!==false)},0.3);},14);});}
function cTerm(t,r,c){var a=r.a+0.15,x0=CX+44,ls=c.lines||[];
  [['#FF5F57'],['#FEBC2E'],['#28C840']].forEach(function(col,i){X.fillStyle=col[0];X.beginPath();X.arc(CX+60+i*30,CY+50,9,0,6.2832);X.fill()});
  T(c.title||'',540,CY+51,'600 22px '+MONO,rgba('#ffffff',.45));X.fillStyle=rgba('#ffffff',.08);X.fillRect(CX,CY+88,CW,2);
  var prev=a,cur=null;ls.forEach(function(ln,i){var o=typeof ln==='string'?{text:ln}:ln,at=D(o.at,i?prev+0.7:a+0.2);prev=at;if(t<at)return;
    var s=o.text,ar=/[؀-ۿ]/.test(s),y=CY+160+i*72,ok=/^✓/.test(s),col=ok?'#3DDC84':/^>/.test(s)?'#fff':rgba('#ffffff',.72),f=ar?F(36,ok?700:600):'600 34px '+MONO,shown;
    if(ar){var ws=s.split(' '),nw=Math.min(ws.length,Math.floor((t-at)/0.16)+1);shown=ws.slice(0,nw).join(' ');}else shown=s.slice(0,Math.min(s.length,Math.floor((t-at)*30)+1));
    if(ar)T(shown,CX+CW-60,y,f,col,'right');else T(shown,x0+16,y,f,col,'left','ltr');cur={y:y,ar:ar,w:TW(shown,f)};});
  X.strokeStyle=rgba('#ffffff',.18);X.lineWidth=2;rr(x0,CY+CH-120,CW-88,66,14);X.stroke();T('>',x0+28,CY+CH-87,'700 30px '+MONO,rgba('#ffffff',.6),'left','ltr');
  if(Math.floor(t*2.4)%2===0){X.fillStyle=rgba('#ffffff',.8);X.fillRect(x0+56,CY+CH-104,16,34);}}
function cGraph(t,r,c){var a=r.a+0.1,n=cl(c.nodes||12,3,16),ox=540,oy=CY+CH-110,ins=Math.min(5,Math.floor(n/2.4)),pts=[];head2(c,CY+80);
  for(var i=0;i<n;i++){var ring=i<ins?0:1,m=ring?n-ins:ins,j=ring?i-ins:i,rad=ring?380:220,ang=Math.PI*(1.12+0.76*(m>1?j/(m-1):0.5));pts.push([ox+Math.cos(ang)*rad*1.05,oy+Math.sin(ang)*rad*1.02])}
  pts.forEach(function(p,i){var at=a+0.3+i*0.1,k=eo((t-at)/0.35);if(k<=0)return;X.save();X.strokeStyle=rgba(INK,.28);X.lineWidth=2.5;X.beginPath();X.moveTo(ox,oy);X.lineTo(lerp(ox,p[0],k),lerp(oy,p[1],k));X.stroke();X.restore();});
  pts.forEach(function(p,i){var at=a+0.45+i*0.1;popA(t,at,p[0],p[1],function(){var bo=Math.sin((t-at)*3+i)*3;X.translate(0,bo);X.save();X.shadowColor=rgba(AC,.35);X.shadowBlur=16;tile(0,0,70,AC,c.icon||'user','#fff',18);X.restore();},0.3);});
  popA(t,a+0.15,ox,oy,function(){X.fillStyle=INK;X.beginPath();X.arc(0,0,22,0,6.2832);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(0,0,8,0,6.2832);X.fill();},0.3);}
function cList(t,r,c){var a=r.a+0.1;head2(c,CY+80);(c.rows||[]).forEach(function(rw,i){var o=typeof rw==='string'?{text:rw}:rw,at=D(o.at,a+0.4+i*0.6),y=CY+230+i*112;
  enter(t,at,function(){X.fillStyle='#F5F6F8';rr(CX+60,y-44,CW-120,88,20);X.fill();T(o.text,CX+CW-110,y,fitF(o.text,34,CW-280,800),INK,'right');popA(t,at+0.3,CX+120,y,function(){mark(0,0,24,o.ok!==false)},0.3);},14);});}
function cProfile(t,r,c){var a=r.a+0.1,cy=CY+235,fa=c.followAt;
  popA(t,a,540,cy,function(){X.save();X.beginPath();X.arc(0,0,128,0,6.2832);X.fillStyle='#E9ECF2';X.fill();X.clip();var s=stickerCanvas();X.drawImage(s,-150,-140,300,328);X.restore();
    X.save();X.rotate(t*0.6);X.setLineDash([14,12]);X.strokeStyle=AC;X.lineWidth=6;X.beginPath();X.arc(0,0,146,0,6.2832);X.stroke();X.restore();},0.4);
  enter(t,a+0.2,function(){T(c.handle||'@trainer',540,CY+440,fitF(c.handle||'@trainer',64,CW-120,900),INK,'center','ltr');if(c.name)T(c.name,540,CY+500,F(32,500),rgba(INK,.5));},18);
  enter(t,a+0.35,function(){var done=fa!==null&&fa!==undefined&&t>=fa,pr2=done?Math.sin(Math.PI*cl((t-fa)/0.25,0,1)):0;X.save();X.translate(540,CY+590);X.scale(1-0.08*pr2,1-0.08*pr2);
    X.fillStyle=done?'#E9ECF2':INK;rr(-170,-46,340,92,46);X.fill();T(done?'✓ '+(c.done||'متابَع'):(c.button||'تابِع'),0,2,F(34,800),done?INK:'#fff');X.restore();},18);}
var KIND={browser:cBrowser,stack:cStack,terminal:cTerm,graph:cGraph,list:cList,profile:cProfile,blank:function(){}};
function cardLayer(t,r){var c=r.c;if(c.kind==='intro')return;var L=TL(),pv=r.i>0?L[r.i-1]:null,first=!pv||pv.c.kind==='intro',dk=c.kind==='terminal',g=GFXOFF[r.id]||{},u=t-r.a;
  X.save();X.translate(g.dx||0,g.dy||0);
  if(first){var k=back(u/0.45);X.globalAlpha*=cl(u/0.2,0,1);X.translate(540,CY+CH/2);X.scale(0.88+0.12*k,0.88+0.12*k);X.translate(-540,-CY-CH/2);}
  var pdk=pv&&pv.c.kind==='terminal';if(!first&&pdk!==dk&&u<0.3){box(pdk);X.save();X.globalAlpha*=ease(u/0.3);box(dk);X.restore();}else box(dk);
  X.save();rr(CX,CY,CW,CH,34);X.clip();if(!first&&u<0.3){X.globalAlpha*=ease(u/0.3);X.translate(0,(1-ease(u/0.3))*24);}(KIND[c.kind]||KIND.blank)(t,r,c);X.restore();
  X.restore();}

/* ── الرسم ── */
window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;STK=null;TL();
  window.GFXLIST=TL().map(function(r){return {id:r.id,label:'مشهد '+(r.i+1)+' · '+(r.s.label||r.c.kind),a:r.a,b:Math.min(r.b,TOTAL)}});
  window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0}});
  var ps=[];if(STYLE.avatar){img(STYLE.avatar);ps.push(IMGS[STYLE.avatar].p)}
  return Promise.all(ps).then(function(){return document.fonts&&document.fonts.ready})};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.FACEAT=function(){return false};
window.capLine=function(){var y=(STYLE.titleY||220)/19.2;return {face:+y.toFixed(1),full:+y.toFixed(1)}};
window.draw=function(t){X=MAIN;var L=TL(),r=L[sceneIx(t)],P=hubPose(t);
  paper();header(t,r);cables(t,P);cardLayer(t,r);
  X.save();X.globalAlpha*=cl((t-0.1)/0.3,0,1);hubDraw(t,P);tags(t,P);X.restore();
  sticker(t,915,1748,0.8);if(_T.handle)T(_T.handle,70,1800,F(30,700),rgba(INK,.4),'left','ltr');
  title(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};
/* المؤثرات: نقرة عند كل مقبس، ونفَس عند تبدّل البطاقة، ورنّة عند زر المتابعة */
window.sfxEvents=function(){var E=[{t:0.03,ty:'thud'}];TL().forEach(function(r,i){if(i)E.push({t:+r.a.toFixed(3),ty:'whoosh'});if(r.plug)E.push({t:+r.plug.at.toFixed(3),ty:'pop'});
    if(r.c.kind==='profile'&&r.c.followAt!==null&&r.c.followAt!==undefined)E.push({t:+r.c.followAt.toFixed(3),ty:'ding'});});
  return E.sort(function(a,b){return a.t-b.t})};
/* الغلاف 1080×1920: سطرا العنوان داخل قصّ الشبكة 4:5، واللوحة ممتلئة، والملصق */
window.cover=function(){var c=STYLE.cover||{},tt=c.title||['',''];X=MAIN;paper();
  T(tt[0],540,520,fitF(tt[0],150,940,900),INK);
  X.save();X.translate(540,690);X.transform(1,0,-0.16,1,0,0);T(tt[1]||'',0,0,fitF(tt[1]||'',120,900,500),AC);X.restore();
  var w2=Math.min(900,TW(tt[1]||'',fitF(tt[1]||'',120,900,500)));ink([[540+w2/2,775],[540,790],[540-w2/2,770]],1,9,AC,7);
  var P={s:1.25,x:540-HW*1.25/2,y:1010};cables(99,P,true,880);hubDraw(99,P,true);tags(99,P,true);
  sticker(9,880,1560,0.85);
  return Promise.resolve(C.toDataURL('image/jpeg',0.92))};

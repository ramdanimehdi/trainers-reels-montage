/* ستايل «جولة المنصة» — ريل موشن من الصوت يعرض منصة أو موقعاً أو نظاماً ميزةً ميزة.
   كل مشهد ميزة: عنوان أبيض عريض بكلمة برتقالية + إطار متصفح بلقطة حقيقية تتحرك ببطء + شرائح تظهر مع الكلام.
   أول فريم: المتحدث وحوله شرائح عائمة تُشطب ثم تنصهر في رمز المنصة، وفوقه هوك الشاشة. ثم «سرّ» يُفتح في الآخر.
   انسخه إلى <work>/body.src.js وعدّل كائن STYLE فقط، ثم: python3 scripts/audio-reel/tour_imgs.py <work> يكتب body.js.
   اللقطات في <work>/shots/<اسم>.jpg|png (المفتاح = اسم الملف)، والمتحدث المقصوص في shots/me.png، والشعار في shots/logo.png.
   الأزمنة بعد القص: رقم ثوانٍ أو كلمة من الكابشن بين علامتين مثل 'مجتمع' أو 'قيمة+' (نهاية الكلمة). الدليل: references/tour-style.md.
   ⚠ المثال أدناه عام لا يصلح للتسليم: اكتب مشاهد صاحب الريل بكلامه، ولقطات حقيقية من منصته (تُخفى أسماء الأعضاء وبياناتهم). */
var STYLE = {
  hook: ['3 أدوات', 'رابط واحد'],           // هوك الشاشة: 6 كلمات أو أقل، ظاهر من الفريم الأول. نصان ← «أ ← ب»، أو نص واحد
  scenes: [
    /* ── 1 · الهوك: المتحدث + شرائح عائمة تُشطب ثم تنصهر في رمز المنصة ── */
    { id: 'hook', label: 'الهوك', type: 'hook', a: 0, b: 5.9,
      portrait: 'me',                                              // shots/me.png: المتحدث مقصوص بخلفية شفافة (يتلاشى أسفله آلياً)
      chips: [                                                     // 3 إلى 6 شرائح. at = لحظة شطبها. k: wa tg dr sh pg (أيقونات وصفية) أو بلا k فتُرسم دائرة بحرف أول l ولون c
        { l: 'واتساب', k: 'wa', at: 3.1 }, { l: 'جدول', k: 'sh', at: 3.8 }, { l: 'ملفات', k: 'dr', at: 4.4 }
      ],
      badge: { text: 'دخل مستمر', at: 1.8, icon: 'dollar' },      // اختياري: شارة تظهر مع كلمة مهمة (تغيّر بصري قبل الثانية 3)
      mergeAt: 5.2,                                                // تنصهر الشرائح في shots/mark.png (رمز المنصة)
      mark: 'mark' },
    /* ── 2 · احفظ الريل + تلميح السرّ (يُغلق في مشهد reveal قرب النهاية) ── */
    { id: 'save', label: 'احفظ الريل', type: 'save', a: 5.9, b: 9.5,
      icon: 'bookmark', title: 'احفظ *الريل*', titleAt: 6.1,
      card: { at: 7.2, icon: 'lock', title: 'سرٌّ في آخر الريل', sub: 'لا تغادر قبل النهاية' } },
    /* ── 3… · مشاهد الميزات: عنوان + إطار متصفح + شرائح ── */
    { id: 'f1', label: 'الميزة الأولى', type: 'feat', a: 9.5, b: 15.5,
      title: 'أول *ميزة* هنا',                                      // النجمة قبل الكلمة تجعلها برتقالية. مصفوفة نصوص = أكثر من سطر
      parts: [{ img: 'home', url: 'example.com',                     // لقطة من shots/home.jpg وشريط العنوان
                s0: 0.8, s1: 0.9, c0: [900, 330], c1: [900, 400],   // تكبير البداية/النهاية ومركز النافذة (بإحداثيات الصورة)
                ring: { r: [100, 200, 500, 260], at: 11.5 },        // اختياري: إطار برتقالي يتنفس حول منطقة (x1,y1,x2,y2 بإحداثيات الصورة)
                pills: [{ s: 'كلمة', at: 10.5 }, { s: 'كلمة ثانية', at: 11.2 }, { s: 'خلاصة', at: 12.4 }] }] },
    /* ── منصة: بطاقة الشعار ── */
    { id: 'logo', label: 'المنصة', type: 'brand', a: 15.5, b: 17.0, logo: 'logo', pill: { text: 'example.com', at: 16.0 } },
    /* ── «بلا كذا»: أيقونة كبيرة مشطوبة + عنوان ── */
    { id: 'nocode', label: 'بلا برمجة', type: 'icon', a: 17.0, b: 18.8, icon: 'code', strikeAt: 17.9, title: 'بلا *مبرمج*', titleAt: 18.0 },
    /* ── السرّ: قفل يُفتح ── */
    { id: 'secret', label: 'السرّ', type: 'reveal', a: 18.8, b: 21.5, openAt: 20.0, title: 'هذا هو *السرّ*', titleAt: 19.3, sub: 'الذي وعدتك به', subAt: 20.8 },
    /* ── مشهد ميزة بلقطة تتغير في منتصفه + بدائل مشطوبة ── */
    { id: 'f2', label: 'السرّ مشروحاً', type: 'feat', a: 21.5, b: 26.0,
      title: ['اشرح *السرّ*', 'في سطرين'],
      parts: [{ img: 'home', url: 'example.com', s0: 1.5, s1: 1.6, c0: [900, 500], c1: [900, 500], ring: { r: [600, 450, 1000, 520], at: 22.3 } }],
      chipsX: [{ l: 'Stripe', x: 330, y: 1252, at: 23.5, strikeAt: 24.2 }, { l: 'PayPal', x: 750, y: 1252, at: 23.5, strikeAt: 24.8 }] },
    /* ── النهاية: رقم كبير + عنوان + شعار + زر الرابط ── */
    { id: 'end', label: 'النهاية', type: 'end', a: 26.0, b: 99,
      num: '14', numAt: 26.1, title: 'يوماً *مجاناً*', titleAt: 26.6, sub: 'جرّب دون دفع', subAt: 27.3,
      logo: 'logo', logoAt: 27.7, pill: { text: 'الرابط في البايو', icon: 'link', at: 28.6 } }
  ],
  cover: { title: ['ابنِ *مشروعك* الآن', 'في *رابط* واحد'], portrait: 'me', logo: 'logo' },   // الغلاف 1080×1920 من a13_cover.js --engine
  sfxExtra: []                                                     // اختياري: [{t: ثوانٍ, ty: 'pop'|'tick'|'thud'|'whoosh'|'ding'|'coin'}] تُضاف إلى المؤثرات التلقائية
};

/* ══════ المحرك — لا تحتاج تعديله ══════ */
var OVER=!!window.__OVERLAY__, CLEAN=!!window.__CLEAN__;
var C=document.getElementById('c'), X=C.getContext('2d',{alpha:OVER});
var W_=1080,H=1920;
var _T=window.THEME||{};
var BG0=_T.bg||'#0B1428', BG1=_T.bg2||'#18284A', PAP=_T.ink||'#F8F7F4', NAV=_T.navy||'#0B1428', ACC=_T.acc||'#E07A2E', RED='#E5484D', GRN='#2FBF71',
    GRY=_T.mut||'#AAB3C3', FONT=window.FXFONT||_T.font||'Cairo';
var CAPS=null, TOTAL=60, BODY_END=null, CX=540;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function ei(k){k=cl(k,0,1);return k*k*k}
function back(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.70158;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function sh(b,o,a,col){X.shadowColor=col||('rgba(0,0,0,'+a+')');X.shadowBlur=b;X.shadowOffsetY=o}
function nsh(){X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0}
/* الأرقام داخل النص العربي تُعزل (LRI/PDI) حتى لا ينقلب ترتيبها («3 أيام»، «25–30») */
var _NUM=/[$€£]?[0-9٠-٩]+(?:(?:[.,:\/]|\s?[–—-]\s?[$€£]?)[0-9٠-٩]+)*[%٪$]?/g;
function bd(s){s=String(s);return (/[؀-ۿ]/.test(s)&&/[0-9٠-٩]/.test(s))?s.replace(_NUM,'\u2066$&\u2069'):s}
function T(s,x,y,f,col,al,dir){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction=dir||'rtl';X.fillText(bd(s),x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(bd(s)).width;X.restore();return w}
function fitF(s,wt,base,maxw){var fs=base;while(fs>26&&TW(s,wt+' '+fs+'px '+FONT)>maxw)fs-=2;return wt+' '+fs+'px '+FONT}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=k;fn();X.restore();}
function env(t,a,b,fi,fo){return eo(pr(t,a,a+fi))*(1-pr(t,b-fo,b))}
function rgbaA(c,a){c=String(c).replace('#','');return 'rgba('+parseInt(c.substr(0,2),16)+','+parseInt(c.substr(2,2),16)+','+parseInt(c.substr(4,2),16)+','+a+')'}

/*@@WORDAT@@*/
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}
function Qd(c,d){var v=Q(c);return v===null?d:v}

/*@@IMGS@@*/
if(typeof IMGSRC==='undefined')var IMGSRC={};
var IM={};
function loadImgs(){var ks=Object.keys(IMGSRC);return Promise.all(ks.map(function(k){return new Promise(function(res){var i=new Image();i.onload=function(){IM[k]=i;res();};i.onerror=function(){console.log('⚠ img '+k);res();};i.src=IMGSRC[k];});}));}

/* ══════ مكان كل مشهد في المحرر (سحب/تحجيم/حذف) ══════ */
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
function SC(id,t,a,b,fn,cy){ if(t<a-0.05||t>b+0.05)return; var g=GO(id); cy=cy||960;
  X.save();X.translate(540+g[0],cy+g[1]);X.scale(g[2],g[2]);X.translate(-540,-cy);fn(t);X.restore();}

/* ══════ الخلفية ══════ */
function bg(t,glow){
  var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,BG1);g.addColorStop(0.5,BG0);g.addColorStop(1,'#070D1C');
  X.fillStyle=g;X.fillRect(0,0,W_,H);
  var hx=540+Math.sin(t*0.23)*160, hy=(glow?900:760)+Math.cos(t*0.19)*120;
  var r=X.createRadialGradient(hx,hy,30,hx,hy,glow?820:700);r.addColorStop(0,rgbaA(ACC,glow?0.30:0.10));r.addColorStop(1,rgbaA(ACC,0));
  X.fillStyle=r;X.fillRect(0,0,W_,H);
}

/* ══════ أيقونات صغيرة ══════ */
function ic(n,cx,cy,s,col){
  X.save();X.translate(cx,cy);X.scale(s,s);X.strokeStyle=col;X.fillStyle=col;X.lineWidth=5;X.lineCap='round';X.lineJoin='round';
  if(n==='bookmark'){X.beginPath();X.moveTo(-17,-26);X.lineTo(17,-26);X.lineTo(17,26);X.lineTo(0,12);X.lineTo(-17,26);X.closePath();X.fill();}
  else if(n==='lock'||n==='unlock'){var o=n==='unlock'?1:0;X.save();X.translate(o*15,-o*9);X.beginPath();X.moveTo(-14,-4);X.lineTo(-14,-16);X.arc(0,-16,14,Math.PI,0);X.lineTo(14,-4);X.stroke();X.restore();rr(-23,-6,46,35,8);X.fill();
    X.fillStyle=NAV;X.beginPath();X.arc(0,9,4.6,0,6.2832);X.fill();X.fillRect(-1.8,9,3.6,10);}
  else if(n==='code'){X.lineWidth=7;X.beginPath();X.moveTo(-12,-18);X.lineTo(-30,0);X.lineTo(-12,18);X.moveTo(12,-18);X.lineTo(30,0);X.lineTo(12,18);X.stroke();X.beginPath();X.moveTo(5,-24);X.lineTo(-5,24);X.stroke();}
  else if(n==='dollar'){X.beginPath();X.arc(0,0,24,0,6.2832);X.stroke();X.font='900 32px '+FONT;X.textAlign='center';X.textBaseline='middle';X.fillText('$',0,2);}
  else if(n==='bank'){X.beginPath();X.moveTo(-26,-8);X.lineTo(0,-26);X.lineTo(26,-8);X.closePath();X.stroke();for(var i=-1;i<=1;i++){X.beginPath();X.moveTo(i*14,-4);X.lineTo(i*14,16);X.stroke();}X.beginPath();X.moveTo(-28,24);X.lineTo(28,24);X.stroke();}
  else if(n==='link'){X.lineWidth=6;rr(-30,-11,32,22,11);X.stroke();rr(-2,-11,32,22,11);X.stroke();X.beginPath();X.moveTo(-10,0);X.lineTo(10,0);X.stroke();}
  else if(n==='arrowup'){X.lineWidth=8;X.beginPath();X.moveTo(0,22);X.lineTo(0,-20);X.moveTo(-17,-3);X.lineTo(0,-22);X.lineTo(17,-3);X.stroke();}
  else if(n==='check'){X.lineWidth=8;X.beginPath();X.moveTo(-18,2);X.lineTo(-5,15);X.lineTo(19,-14);X.stroke();}
  else if(n==='gift'){rr(-24,-6,48,32,5);X.stroke();rr(-28,-18,56,13,4);X.stroke();X.beginPath();X.moveTo(0,-18);X.lineTo(0,26);X.stroke();}
  X.restore();
}
/* شعار الأداة في شريحة الهوك: دائرة بلون + رمز بسيط (وصفي، ليس شعاراً رسمياً). بلا k: دائرة بلون c وحرف أول من l */
function toolIcon(c,cx,cy,r){
  var k=c.k;X.save();X.translate(cx,cy);
  if(k==='wa'){X.fillStyle='#25D366';X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();X.strokeStyle='#fff';X.lineWidth=r*0.14;X.lineCap='round';X.beginPath();X.arc(0,-r*0.04,r*0.5,0.9*Math.PI,2.5*Math.PI);X.stroke();
    X.fillStyle='#fff';X.beginPath();X.moveTo(-r*0.5,r*0.58);X.lineTo(-r*0.46,r*0.2);X.lineTo(-r*0.2,r*0.44);X.closePath();X.fill();}
  else if(k==='tg'){X.fillStyle='#2AABEE';X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();X.fillStyle='#fff';X.beginPath();X.moveTo(-r*0.56,-r*0.04);X.lineTo(r*0.56,-r*0.4);X.lineTo(r*0.22,r*0.52);X.lineTo(-r*0.04,r*0.12);X.closePath();X.fill();}
  else if(k==='dr'){var q=r*0.9;X.fillStyle='#FBBC04';X.beginPath();X.moveTo(0,-q);X.lineTo(q*0.62,-q*0.0);X.lineTo(-q*0.0,q*0.0);X.closePath();X.fill();
    X.fillStyle='#34A853';X.beginPath();X.moveTo(0,-q);X.lineTo(-q*1.0,q*0.62);X.lineTo(-q*0.5,q*0.8);X.lineTo(q*0.5,-q*0.1);X.closePath();X.fill();
    X.fillStyle='#4285F4';X.beginPath();X.moveTo(-q*0.9,q*0.62);X.lineTo(q*0.9,q*0.62);X.lineTo(q*0.55,q*0.95);X.lineTo(-q*0.55,q*0.95);X.closePath();X.fill();}
  else if(k==='sh'){X.fillStyle='#1E8E4A';rr(-r*0.8,-r*0.9,r*1.6,r*1.8,r*0.2);X.fill();X.strokeStyle='#fff';X.lineWidth=r*0.11;X.beginPath();X.moveTo(-r*0.5,-r*0.2);X.lineTo(r*0.5,-r*0.2);X.moveTo(-r*0.5,r*0.25);X.lineTo(r*0.5,r*0.25);X.moveTo(0,-r*0.55);X.lineTo(0,r*0.6);X.stroke();}
  else if(k==='pg'){X.fillStyle='#4F46E5';X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();X.fillStyle='#fff';rr(-r*0.55,-r*0.5,r*1.1,r*1.0,r*0.14);X.fill();X.fillStyle='#4F46E5';X.fillRect(-r*0.55,-r*0.5,r*1.1,r*0.24);X.fillRect(-r*0.34,-r*0.1,r*0.68,r*0.1);X.fillRect(-r*0.34,r*0.14,r*0.46,r*0.1);}
  else{X.fillStyle=c.c||'#6B7385';X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();T(String(c.l||'?').charAt(0),0,r*0.06,'900 '+Math.round(r*1.1)+'px '+FONT,'#fff','center');}
  X.restore();
}

/* ══════ مكونات الستايل ══════ */
/* سطر عنوان: 'لستَ خبيراً *تقنياً*؟' ← النجمة قبل الكلمة تجعلها برتقالية */
function R(s){return String(s).split(/\s+/).filter(Boolean).map(function(w){return w.indexOf('*')>=0?{t:w.replace(/\*/g,''),h:1}:{t:w}})}
function TR(x){return (Array.isArray(x)?x:[x]).map(R)}
function titleRows(rows,cy,fs0,a){
  var n=rows.length,lh=fs0*1.18;
  rows.forEach(function(row,ri){var fs=fs0,f,tot,gap;
    do{f='900 '+fs+'px '+FONT;gap=fs*0.26;tot=0;row.forEach(function(w){tot+=TW(w.t,f)});tot+=gap*(row.length-1);if(tot<=950)break;fs-=4;}while(fs>40);
    var y=cy+(ri-(n-1)/2)*lh, xr=540+tot/2;
    X.save();X.globalAlpha*=a;sh(18,6,0.45);
    row.forEach(function(w){var ww=TW(w.t,f);T(w.t,xr,y,f,w.h?ACC:'#fff','right');xr-=ww+gap;});
    nsh();X.restore();});
}
function pill(cx,cy,txt,fs,fill,fg,icon){
  var f='800 '+fs+'px '+FONT, tw=TW(txt,f), iw=icon?fs*1.15:0, w=tw+fs*1.25+iw, h=fs*1.95;
  X.save();sh(20,8,0.38);X.fillStyle=fill;rr(cx-w/2,cy-h/2,w,h,h/2);X.fill();nsh();
  var tx=cx+w/2-fs*0.62; T(txt,tx,cy+fs*0.04,f,fg,'right');
  if(icon)ic(icon,cx-w/2+fs*0.62+iw*0.28,cy,fs*0.02,fg);
  X.restore();return w;
}
/* صف/شبكة شرائح تظهر واحدة بعد أخرى في مواضعها النهائية؛ الأحدث برتقالية */
function pills(t,items,y,fs,maxW){
  var f='800 '+fs+'px '+FONT,gap=16,rows=[],cur=[],cw=0;maxW=maxW||960;
  items.forEach(function(it){var w=TW(it.s,f)+fs*1.25+(it.i?fs*1.15:0);if(cur.length&&cw+gap+w>maxW){rows.push(cur);cur=[];cw=0;}cur.push({it:it,w:w});cw+=(cur.length>1?gap:0)+w;});
  if(cur.length)rows.push(cur);
  var last=-1;items.forEach(function(it,i){if(t>=Q(it.at))last=i;});
  var lh=fs*2.2;
  rows.forEach(function(row,ri){var tot=row.reduce(function(a,o){return a+o.w},0)+gap*(row.length-1),xr=540+tot/2,yy=y+ri*lh;
    row.forEach(function(o){var it=o.it,idx=items.indexOf(it),k=back(pr(t,Q(it.at),Q(it.at)+0.28)),cx=xr-o.w/2;xr-=o.w+gap;
      if(k<=0)return;var cur2=(idx===last);
      X.save();X.globalAlpha*=Math.min(1,k*3);X.translate(cx,yy);X.scale(k,k);X.translate(-cx,-yy);
      pill(cx,yy,it.s,fs,cur2?ACC:'rgba(255,255,255,0.16)',cur2?'#fff':PAP,it.i);X.restore();});});
}
/* إطار متصفح بلقطة حقيقية. o:{img,x,y,w,h,url,a,b (زمن الحركة),s0,s1,c0,c1 (مركز النافذة بإحداثيات الصورة),over(P,s,t)} */
function browser(t,o){
  var x=o.x||60,y=o.y,w=o.w||960,hc=o.h||650,hb=58,im=IM[o.img]; if(!im)return;
  var url=o.url||'';
  X.save();sh(50,22,0.55);X.fillStyle='#EDEEF2';rr(x,y,w,hb+hc,26);X.fill();nsh();
  rr(x,y,w,hb+hc,26);X.clip();
  X.fillStyle='#E6E8EE';X.fillRect(x,y,w,hb);
  [['#FF5F57',36],['#FEBC2E',68],['#28C840',100]].forEach(function(d){X.fillStyle=d[0];X.beginPath();X.arc(x+d[1],y+hb/2,9,0,6.2832);X.fill();});
  var uw=w-310;X.fillStyle='#fff';rr(x+150,y+12,uw,34,17);X.fill();
  T(url,x+150+uw/2+14,y+hb/2+1,'700 22px '+FONT,'#4A5266','center','ltr');
  var lx=x+150+uw/2-TW(url,'700 22px '+FONT)/2-14;X.strokeStyle='#4A5266';X.lineWidth=2.4;X.beginPath();X.arc(lx,y+hb/2-3,5,Math.PI,0);X.stroke();X.fillStyle='#4A5266';rr(lx-7,y+hb/2-3,14,11,2.5);X.fill();
  X.beginPath();X.rect(x,y+hb,w,hc);X.clip();
  var k=ease(pr(t,o.a,o.b)),iw=im.width,ih=im.height,smin=Math.max(w/iw,hc/ih),s=Math.max(smin,lerp(o.s0,o.s1,k)),
      cx=lerp(o.c0[0],o.c1[0],k),cy=lerp(o.c0[1],o.c1[1],k),ww=w/s,hh=hc/s;
  cx=cl(cx,ww/2,iw-ww/2);cy=cl(cy,hh/2,ih-hh/2);var sx=cx-ww/2,sy=cy-hh/2;
  X.drawImage(im,sx,sy,ww,hh,x,y+hb,w,hc);
  if(o.over)o.over(function(px,py){return [x+(px-sx)*s,y+hb+(py-sy)*s]},s,t);
  X.restore();
}
/* إطار مميّز يتنفس حول منطقة من الصورة (إحداثيات الصورة) */
function ring(P,s,t,r0,a0,pad){if(t<a0)return;var p1=P(r0[0],r0[1]),p2=P(r0[2],r0[3]),k=back(pr(t,a0,a0+0.3)),pu=0.5+0.5*Math.sin((t-a0)*7);pad=pad||10;
  X.save();X.globalAlpha=Math.min(1,k*2);X.strokeStyle=ACC;X.lineWidth=7+3*pu;sh(26,0,0,rgbaA(ACC,0.5+0.4*pu));
  var cx=(p1[0]+p2[0])/2,cy=(p1[1]+p2[1])/2,w=(p2[0]-p1[0])+2*pad,h=(p2[1]-p1[1])+2*pad;X.translate(cx,cy);X.scale(0.9+0.1*k,0.9+0.1*k);rr(-w/2,-h/2,w,h,16);X.stroke();nsh();X.restore();}
function arrowL(cx,cy,len,col,lw){X.save();X.strokeStyle=col;X.lineWidth=lw;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(cx+len/2,cy);X.lineTo(cx-len/2,cy);X.moveTo(cx-len/2+lw*1.5,cy-lw*1.7);X.lineTo(cx-len/2,cy);X.lineTo(cx-len/2+lw*1.5,cy+lw*1.7);X.stroke();X.restore();}
function logoCard(cx,cy,sc,wCard,hCard,wLogo,key,rad){var lg=IM[key];if(!lg)return;X.save();X.translate(cx,cy);X.scale(sc,sc);sh(40,14,0.5);X.fillStyle='#fff';rr(-wCard/2,-hCard/2,wCard,hCard,rad||50);X.fill();nsh();
  var iw=wLogo,ih=iw*lg.height/lg.width;X.drawImage(lg,-iw/2,-ih/2,iw,ih);X.restore();}

/* ══════ المتحدث المقصوص: يتلاشى أسفله بقناع (يُحسب مرة) ══════ */
var _ME={};
function meImg(key){key=key||'me';if(_ME[key]||!IM[key])return _ME[key];var im=IM[key],w=700,h=Math.round(w*im.height/im.width),o=document.createElement('canvas');o.width=w;o.height=h;var c=o.getContext('2d');
  c.drawImage(im,0,0,w,h);c.globalCompositeOperation='destination-in';var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#000');g.addColorStop(0.70,'#000');g.addColorStop(0.90,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  return (_ME[key]={c:o,w:w,h:h});}
function drawMe(key,x,y,sc,al){var m=meImg(key);if(!m)return;X.save();X.globalAlpha*=al;X.translate(x,y);X.scale(sc,sc);X.drawImage(m.c,-m.w/2,0);X.restore();}

/* ══════ المشاهد (تُبنى من STYLE.scenes) ══════ */
var FT=330, FY=470;
function sceneOut(t,S){return 1-pr(t,S._b-0.14,S._b-0.06)}

/* hook: المتحدث + شرائح عائمة */
function sHook(t,S){
  var chips=S.chips||[],n=chips.length,mg0=Qd(S.mergeAt,5.5),hkEnd=Qd(S.hookUntil,mg0-0.3),porY=S.portraitY||236;
  A(sceneOut(t,S),function(){
    bg(t,true);
    if(S.portrait)drawMe(S.portrait,540,porY,1+0.05*ease(pr(t,0,mg0)),1);
    chips.forEach(function(c,i){
      var x0=c.x!==undefined?c.x:(i%2?822:268), y0=c.y!==undefined?c.y:(n>1?600+i*(640/(n-1)):800), ph=c.ph!==undefined?c.ph:(i*1.3),
          bob=Math.sin(t*1.7+ph)*9, at=Qd(c.at,99), st=eo(pr(t,at,at+0.22)), mg=ei(pr(t,mg0,mg0+0.30)),
          x=lerp(x0,540,mg), y=lerp(y0+bob,1010,mg), sc=(1-0.7*mg)*(1-0.05*st), al=1-mg*0.9, cw=330,ch=98;
      X.save();X.globalAlpha*=Math.max(0,al)*(1-0.42*st);X.translate(x,y);X.rotate(x0<540?-0.035:0.035);X.scale(sc,sc);
      sh(26,10,0.45);X.fillStyle='#fff';rr(-cw/2,-ch/2,cw,ch,ch/2);X.fill();nsh();
      toolIcon(c,cw/2-ch/2,0,32);
      var f='900 44px '+FONT;T(c.l,cw/2-ch/2-48,3,f,NAV,'right');
      if(st>0){X.strokeStyle=RED;X.lineWidth=8;X.lineCap='round';X.beginPath();X.moveTo(cw/2-ch/2-48+8,6);X.lineTo(cw/2-ch/2-48+8-(TW(c.l,f)+16)*st,6);X.stroke();}
      X.restore();});
    var b=S.badge;
    if(b){var ba=Qd(b.at,2.6),bu=Qd(b.until,mg0-0.5),bq=back(pr(t,ba,ba+0.33))*(1-pr(t,bu,bu+0.3));
      if(bq>0){X.save();X.translate(b.x||790,b.y||470);X.rotate(-0.05);X.scale(bq,bq);pill(0,0,b.text,50,ACC,'#fff',b.icon);X.restore();}}
    var mk=back(pr(t,mg0+0.02,mg0+0.30));
    if(mk>0&&S.mark&&IM[S.mark]){var M=IM[S.mark];X.save();X.translate(540,1010);X.scale(mk,mk);sh(36,12,0.5);X.fillStyle='#fff';rr(-170,-98,340,196,42);X.fill();nsh();var iw=250,ih=iw*M.height/M.width;X.drawImage(M,-iw/2,-ih/2,iw,ih);X.restore();}
    hookPill(t,hkEnd);
  });
}
/* شريحة هوك الشاشة: نصان ← «أ ← ب»، أو نص واحد */
function hookPill(t,until){
  var h=STYLE.hook;if(!h)return;var hk=1-pr(t,until,until+0.22);if(hk<=0)return;
  X.save();X.globalAlpha*=hk;X.translate(540,170);var s=1+0.012*Math.sin(t*2.4);X.scale(s,s);sh(30,12,0.5);X.fillStyle=ACC;
  var ph=124;
  if(Array.isArray(h)&&h.length>1){
    var f=fitF(h[0],'900',66,420),f2=fitF(h[1],'900',66,420),w1=TW(h[0],f),w2=TW(h[1],f2),pw=w1+w2+380;
    rr(-pw/2,-ph/2,pw,ph,ph/2);X.fill();nsh();
    T(h[0],pw/2-60,5,f,'#fff','right');T(h[1],-pw/2+60,5,f2,'#fff','left');arrowL((w2-w1)/2,3,96,'#fff',11);
  }else{
    var tx=Array.isArray(h)?h[0]:h,f3=fitF(tx,'900',66,860),pw2=TW(tx,f3)+120;
    rr(-pw2/2,-ph/2,pw2,ph,ph/2);X.fill();nsh();T(tx,0,5,f3,'#fff','center');
  }
  X.restore();
}
/* save: دائرة أيقونة + عنوان + بطاقة تلميح */
function sSave(t,S){
  var a=S._a,b=S._b,k=env(t,a,b,0.2,0.12);if(k<=0)return;X.save();X.globalAlpha*=k;
  var e=back(pr(t,a,a+0.36)),pul=1+0.04*Math.sin((t-a-0.06)*6);
  X.save();X.translate(540,600);X.scale(e*pul,e*pul);sh(50,18,0.5);X.fillStyle=ACC;X.beginPath();X.arc(0,0,150,0,6.2832);X.fill();nsh();ic(S.icon||'bookmark',0,0,3.3,'#fff');X.restore();
  var ta=Qd(S.titleAt,a+0.16);
  if(S.title)A(eo(pr(t,ta,ta+0.35)),function(){X.save();X.translate(0,(1-eo(pr(t,ta,ta+0.35)))*30);titleRows(TR(S.title),900,120,1);X.restore();});
  var cd=S.card;
  if(cd){var ca=Qd(cd.at,a+1.3),q=back(pr(t,ca,ca+0.39));
    if(q>0){X.save();X.translate(540,1170);X.scale(q,q);X.globalAlpha*=Math.min(1,q*2);sh(40,16,0.5);X.fillStyle=rgbaA(NAV,0.96);rr(-440,-120,880,240,44);X.fill();nsh();X.strokeStyle=ACC;X.lineWidth=5;rr(-440,-120,880,240,44);X.stroke();
      X.save();X.translate(330,0);X.fillStyle=ACC;X.beginPath();X.arc(0,0,72,0,6.2832);X.fill();ic(cd.icon||'lock',0,0,1.5,'#fff');X.restore();
      T(cd.title,-30,-26,fitF(cd.title,'900',68,600),'#fff','center');
      if(cd.sub)T(cd.sub,-30,52,'700 40px '+FONT,GRY,'center');X.restore();}}
  X.restore();
}
/* feat: عنوان + إطار متصفح + شرائح (+ شرائح بدائل مشطوبة) */
function chipX(cx,cy,lbl,showAt,strikeAt,t){
  var sa=eo(pr(t,showAt,showAt+0.3));if(sa<=0)return;
  var st=eo(pr(t,strikeAt,strikeAt+0.22)),f='900 46px '+FONT,w=TW(lbl,f)+84,h=88;
  X.save();X.globalAlpha*=sa*(1-0.45*st);X.translate(cx,cy);sh(22,8,0.4);X.fillStyle='#fff';rr(-w/2,-h/2,w,h,h/2);X.fill();nsh();T(lbl,0,4,f,NAV,'center','ltr');
  if(st>0){X.strokeStyle=RED;X.lineWidth=9;X.lineCap='round';X.beginPath();X.moveTo(w/2-16,6);X.lineTo(w/2-16-(w-32)*st,6);X.stroke();}X.restore();
}
function sFeat(t,S){
  var a=S._a,b=S._b,k=env(t,a,b,0.28,0.12);if(k<=0)return;
  var parts=S.parts||[S],P=parts[0];
  for(var i=0;i<parts.length;i++){if(t>=Qd(parts[i].from,a))P=parts[i];}
  var hc=P.h||650,e=eo(pr(t,a,a+0.3)),fk=back(pr(t,a,a+0.36));
  X.save();X.globalAlpha*=k;
  X.save();X.translate(0,(1-e)*-34);titleRows(TR(S.title),FT,92,1);X.restore();
  var sc=0.93+0.07*fk,cy0=FY+(58+hc)/2;X.save();X.translate(540,cy0);X.scale(sc,sc);X.translate(-540,-cy0);
  var fr={img:P.img,url:P.url,y:FY,h:hc,x:P.x,w:P.w,a:Qd(P.a,Qd(P.from,a)+0.1),b:Qd(P.b,b-0.3),s0:P.s0||0.9,s1:P.s1||P.s0||0.9,c0:P.c0||[0,0],c1:P.c1||P.c0||[0,0]};
  if(P.ring)fr.over=function(Pf,s,tt){ring(Pf,s,tt,P.ring.r,Q(P.ring.at),P.ring.pad||8);};
  browser(t,fr);X.restore();
  if(P.pills)pills(t,P.pills,P.pillsY||1250,P.pillsFs||44,P.pillsW);
  (S.chipsX||[]).forEach(function(c){chipX(c.x,c.y||1252,c.l,Qd(c.at,a+1),Qd(c.strikeAt,a+2),t);});
  X.restore();
}
/* brand: بطاقة الشعار + زر نصي */
function sBrand(t,S){
  var a=S._a,b=S._b,k=env(t,a,b,0.12,0.12);if(k<=0)return;X.save();X.globalAlpha*=k;
  var e=back(pr(t,a+0.02,a+0.36)),pu=0.5+0.5*Math.sin((t-a-0.1)*6);
  X.save();X.translate(540,880);X.scale(e,e);
  X.save();X.globalAlpha*=0.35+0.2*pu;X.strokeStyle=ACC;X.lineWidth=6;rr(-470,-215,940,430,72);X.stroke();X.restore();
  sh(60,22,0.55);X.fillStyle='#fff';rr(-440,-190,880,380,60);X.fill();nsh();
  var lg=IM[S.logo||'logo'];if(lg){var iw=780,ih=iw*lg.height/lg.width;X.drawImage(lg,-iw/2,-ih/2,iw,ih);}
  X.restore();
  if(S.pill){var pa=Qd(S.pill.at,a+0.4);A(eo(pr(t,pa,pa+0.3)),function(){pill(540,1180,S.pill.text,46,ACC,'#fff',S.pill.icon);});}
  X.restore();
}
/* icon: أيقونة كبيرة داخل دائرة، مشطوبة اختيارياً، وتحتها عنوان */
function sIcon(t,S){
  var a=S._a,b=S._b,k=env(t,a,b,0.14,0.1);if(k<=0)return;X.save();X.globalAlpha*=k;
  var e=back(pr(t,a+0.05,a+0.4));
  X.save();X.translate(540,700);X.scale(e,e);X.strokeStyle='rgba(255,255,255,0.9)';X.lineWidth=12;X.beginPath();X.arc(0,0,190,0,6.2832);X.stroke();ic(S.icon||'code',0,0,3.6,'#fff');
  if(S.strikeAt!==undefined){var sa=Q(S.strikeAt),sl=eo(pr(t,sa,sa+0.3));if(sl>0){X.strokeStyle=RED;X.lineWidth=22;X.lineCap='round';X.beginPath();X.moveTo(-150,-150);X.lineTo(-150+300*sl,-150+300*sl);X.stroke();}}
  X.restore();
  var ta=Qd(S.titleAt,a+0.4);if(S.title)A(eo(pr(t,ta,ta+0.3)),function(){X.save();X.translate(0,(1-eo(pr(t,ta,ta+0.3)))*30);titleRows(TR(S.title),1100,170,1);X.restore();});
  X.restore();
}
/* reveal: قفل يهتز ثم يُفتح مع موجة، وعنوان وسطر تحته */
function sReveal(t,S){
  var a=S._a,b=S._b,k=env(t,a,b,0.14,0.1);if(k<=0)return;X.save();X.globalAlpha*=k;
  var oa=Qd(S.openAt,a+1.2),op=t>=oa,shk=(!op)?Math.sin(t*38)*5*pr(t,a+0.4,oa-0.03):0,e=back(pr(t,a+0.05,a+0.4));
  X.save();X.translate(540+shk,740);X.scale(e*2.7,e*2.7);ic(op?'unlock':'lock',0,0,1,ACC);X.restore();
  if(op){var bk=pr(t,oa,oa+0.52);X.save();X.globalAlpha*=(1-bk)*0.9;X.strokeStyle=ACC;X.lineWidth=14*(1-bk)+2;X.beginPath();X.arc(540,740,120+330*eo(bk),0,6.2832);X.stroke();X.restore();}
  var ta=Qd(S.titleAt,a+0.6);if(S.title)A(eo(pr(t,ta,ta+0.35)),function(){X.save();X.translate(0,(1-eo(pr(t,ta,ta+0.35)))*30);titleRows(TR(S.title),1120,150,1);X.restore();});
  var sa=Qd(S.subAt,a+2);if(S.sub)A(eo(pr(t,sa,sa+0.3)),function(){T(S.sub,540,1300,'800 56px '+FONT,GRY,'center');});
  X.restore();
}
/* end: رقم كبير + عنوان + سطر + شعار + زر الرابط */
function sEnd(t,S){
  var a=S._a,k=eo(pr(t,a,a+0.28));if(k<=0)return;X.save();X.globalAlpha*=k;
  var na=Qd(S.numAt,a+0.04),e=back(pr(t,na,na+0.44));
  if(S.num){X.save();X.translate(540,600);X.scale(e,e);sh(50,0,0,rgbaA(ACC,0.55));T(S.num,0,0,'900 400px '+FONT,ACC,'center');nsh();X.restore();}
  var ta=Qd(S.titleAt,a+0.4);if(S.title)A(eo(pr(t,ta,ta+0.35)),function(){X.save();X.translate(0,(1-eo(pr(t,ta,ta+0.35)))*30);titleRows(TR(S.title),870,130,1);X.restore();});
  var sa=Qd(S.subAt,a+1.1);if(S.sub)A(eo(pr(t,sa,sa+0.3)),function(){T(S.sub,540,985,'800 50px '+FONT,GRY,'center');});
  var la=Qd(S.logoAt,a+1.5),lg=back(pr(t,la,la+0.4));
  if(lg>0&&S.logo)logoCard(540,1120,lg*0.5,880,300,700,S.logo);
  if(S.pill){var pa=Qd(S.pill.at,a+2.5),bk=back(pr(t,pa,pa+0.38));
    if(bk>0){X.save();X.translate(540,1262);X.scale(bk,bk);pill(0,0,S.pill.text,50,ACC,'#fff',S.pill.icon);X.restore();}}
  X.restore();
}
var FN={hook:sHook,save:sSave,feat:sFeat,brand:sBrand,icon:sIcon,reveal:sReveal,end:sEnd};

/* ══════ جدول المشاهد من STYLE (الأزمنة تُحل من الكابشن عند init) ══════ */
var TBL=[];
function buildTbl(){
  var sc=STYLE.scenes||[];TBL=[];
  sc.forEach(function(S,i){S._a=Qd(S.a,i?sc[i-1]._b:0);});
  sc.forEach(function(S,i){S._b=Qd(S.b,i+1<sc.length?sc[i+1]._a:TOTAL+1);});
  sc.forEach(function(S,i){var f=FN[S.type];if(!f){console.log('⚠ نوع مشهد غير معروف: '+S.type);return;}
    TBL.push([S.id||('s'+i),(i+1)+' · '+(S.label||S.type),function(t){f(t,S)},S._a,S._b]);});
  window.GFXLIST=TBL.map(function(e){return {id:e[0],label:'مشهد '+e[1],a:e[3],b:Math.min(e[4],TOTAL)};});
  window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});
}

/* ══════ المؤثرات: تلقائية من STYLE (+ sfxExtra) ══════ */
window.sfxEvents=function(){
  var E=[],P=function(t,ty){if(t!==null&&t!==undefined&&isFinite(t))E.push({t:+Math.max(0,t).toFixed(3),ty:ty});};
  (STYLE.scenes||[]).forEach(function(S,i){var a=S._a;if(a===undefined)return;
    if(i>0)P(a-0.02,'whoosh');
    if(S.type==='hook'){P(0.03,'thud');var mg0=Qd(S.mergeAt,5.5);(S.chips||[]).forEach(function(c){P(Qd(c.at,null),'tick');});
      if(S.badge){var ba=Qd(S.badge.at,2.6);P(ba,'pop');P(ba+0.04,'coin');}P(mg0,'whoosh');P(mg0+0.2,'pop');}
    else if(S.type==='save'){P(Qd(S.titleAt,a+0.16),'pop');if(S.card)P(Qd(S.card.at,a+1.3),'pop');}
    else if(S.type==='feat'){(S.parts||[S]).forEach(function(p,pi){if(pi>0)P(Qd(p.from,a),'whoosh');(p.pills||[]).forEach(function(x){P(Qd(x.at,null),'pop');});if(p.ring)P(Qd(p.ring.at,null),'ding');});
      (S.chipsX||[]).forEach(function(c){P(Qd(c.strikeAt,null),'tick');});}
    else if(S.type==='brand'){P(a+0.12,'thud');}
    else if(S.type==='icon'){if(S.strikeAt!==undefined){var sa=Q(S.strikeAt);P(sa,'tick');P(sa+0.05,'thud');}}
    else if(S.type==='reveal'){P(Qd(S.openAt,a+1.2),'ding');}
    else if(S.type==='end'){P(a+0.04,'thud');if(S.logo)P(Qd(S.logoAt,a+1.5),'pop');if(S.pill)P(Qd(S.pill.at,a+2.5),'ding');}
  });
  (STYLE.sfxExtra||[]).forEach(function(e){P(Q(e.t),e.ty);});
  return E.sort(function(a,b){return a.t-b.t});
};

/* ══════ الكابشن: أبيض عريض، الكلمة الآن برتقالية، والساخنة بشريحة ══════ */
function capLines(words,fs,maxW){
  X.font='900 '+fs+'px '+FONT;
  var gap=fs*0.34, wds=words.map(function(w){return X.measureText(w.t).width}), lines=[], cur=[], cw=0;
  for(var i=0;i<wds.length;i++){var add=(cur.length?gap:0)+wds[i];
    if(cw+add>maxW&&cur.length){lines.push(cur);cur=[];cw=0;add=wds[i];}
    cur.push({w:words[i],wd:wds[i]});cw+=add;}
  if(cur.length)lines.push(cur);
  if(lines.length===2&&lines[1].length===1&&lines[0].length>2)lines[1].unshift(lines[0].pop());
  lines.forEach(function(L){var tot=L.reduce(function(a,b){return a+b.wd},0)+gap*(L.length-1);var x=tot/2;
    L.forEach(function(o){o.x=x-o.wd/2;x-=o.wd+gap});L.tot=tot;});
  return lines;
}
function caption(t){
  if(CLEAN||!CAPS||!CAPS.length||(BODY_END&&t>=BODY_END-0.3))return;
  var card=null;for(var i=0;i<CAPS.length;i++){var c=CAPS[i];if(t>=c.s-0.12&&t<=c.e+0.14){card=c;break;}}
  if(!card)return;
  var Ak=(t<0.12?1:ease(pr(t,card.s-0.12,card.s+0.06)))*(1-pr(t,card.e,card.e+0.14)); if(Ak<=0)return;
  var fs=58+(CAPOFF.fs||0), lh=Math.round(fs*1.32), lines=capLines(card.w,fs,780+(CAPOFF.mw||0));
  var y0=1420-(lines.length-1)*lh+(CAPOFF.dy||0), cx=CX+(CAPOFF.dx||0);
  X.save();X.globalAlpha=Ak;
  var sc=t<0.12?1:lerp(0.95,1,back(pr(t,card.s-0.12,card.s+0.12)));X.translate(cx,y0);X.scale(sc,sc);X.translate(-cx,-y0);
  lines.forEach(function(L,li){var y=y0+li*lh;
    L.forEach(function(o){var live=t>=o.w.s-0.02&&t<=o.w.e+0.05, said=t>o.w.e;
      if(o.w.hot&&(live||said)){var mk=ease(cl((t-o.w.s)/0.16,0,1)),w=(o.wd+24)*mk;X.fillStyle=ACC;rr(cx+o.x+o.wd/2+12-w,y-lh*0.50,w,lh*0.96,16);X.fill();}});});
  lines.forEach(function(L,li){var y=y0+li*lh;
    L.forEach(function(o){var live=t>=o.w.s-0.02&&t<=o.w.e+0.05, said=t>o.w.e;
      var boxed=o.w.hot&&(live||said)&&ease(cl((t-o.w.s)/0.16,0,1))>0.55;
      var col=boxed?'#fff':(live?ACC:(said?PAP:'rgba(248,247,244,0.45)'));
      X.save();if(!boxed){X.shadowColor='rgba(0,0,0,0.7)';X.shadowBlur=14;X.shadowOffsetY=4;}
      T(o.w.t,cx+o.x,y+2,'900 '+fs+'px '+FONT,col);X.restore();});});
  X.restore();
}

/* ══════ الغلاف 1080×1920 (المهم داخل القص الأوسط) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){
  var c=STYLE.cover||{};
  bg(2,true);
  if(c.portrait){var m=meImg(c.portrait);if(m){X.save();X.translate(540,690);X.scale(0.98,0.98);X.drawImage(m.c,-m.w/2,0);X.restore();}}
  var rows=(c.title||[STYLE.hook||'']);if(!Array.isArray(rows))rows=[rows];
  X.save();sh(26,8,0.6);titleRows(rows.map(R),440,120,1);nsh();X.restore();
  if(c.logo&&IM[c.logo])logoCard(540,1450,1,780,250,640,c.logo,48);
  return C.toDataURL('image/jpeg',0.92);
};

/* ══════ عقد المحرك والمحرر ══════ */
window.GFXLIST=[];
window.init=function(o){CAPS=o.cards||[];TOTAL=o.total;BODY_END=(o.bodyEnd!==undefined&&o.bodyEnd!==null&&o.bodyEnd>0)?o.bodyEnd:null;_WCACHE={};_ME={};
  return loadImgs().then(function(){buildTbl();});};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(src){return Promise.resolve();};
window.draw=function(t){
  if(OVER)X.clearRect(0,0,W_,H);
  bg(t,false);
  TBL.forEach(function(e){SC(e[0],t,e[3],e[4],e[2]);});
  caption(t);
};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

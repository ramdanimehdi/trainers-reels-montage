/* ستايل «الحكاية السينمائية» — ريل أو إعلان بصوت راوٍ يحكي قصة غامضة، بلا وجه. انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   الكادر ثلاث طبقات ثابتة: عنوان أبيض على شريط أسود أعلى الشاشة طوال الريل (هوك الشاشة + سطر يكمله)
   · لوحة مربعة في الوسط فيها مشاهد سينمائية دافئة بإضاءة خافتة وحركة كاميرا بطيئة وذوبان بين المشاهد وحبيبات فيلم
   · سطر ترجمة أصفر دافئ أسفلها، كلمات قليلة في كل مرة · ثم ملصق نهاية «سجّل الآن» بغلافين للمنتج.
   المشاهد: صورك أنت (img: 'img/1.jpg' داخل مجلد العمل: لقطة، صفحة، مكان) يُطبَّق عليها اللون الدافئ — أو رسوم جاهزة بالكود (art):
     page (ورقة تتوهج) · shelf (رف كتب وكتاب واحد مضيء) · clock (ساعة حائط وضوء نافذة) · vault (باب خزنة يدور)
     · lights (جمهور بأضواء صغيرة كثيرة) · stage (منصة وبقعة ضوء وظل شخص) · desk (مكتب ومصباح وورقة) · door (باب يتسرب منه الضوء).
   الحركة move: in (اقتراب) · out (ابتعاد) · left · right · up · down.
   ⚠ صورة مولّدة بالذكاء الاصطناعي واقعية = وسم AI في إنستغرام. الرسوم الجاهزة هنا أسلوب فني واضح فلا تحتاجه.
   ⚠ لا رقم ولا قصة ولا نتيجة لم يقلها المتحدث. العنوان والترجمة فصحى مبسطة.
   الدليل: references/story-style.md
   الرسم: python3 scripts/audio-reel/ad2_build.py <work>  ثم  node scripts/audio-reel/ad2_render.js <work> preview 0 5 10 …  (المحرك نفسه، بلا فريمات وجه) */
var STYLE = {
  headline: ['ورقة واحدة غيّرت كل شيء', 'كتبها مدرب قبل سنوات ولم يشرحها لأحد… حتى الآن'],  // السطر الأول = هوك الشاشة (6 كلمات أو أقل) · الثاني اختياري أصغر
  grade: 'sepia',          // 'sepia' بنّي دافئ كالأصل · 'navy' بألوان الهوية (كحلي وبرتقالي)
  subColor: '#F2C75C',     // لون الترجمة (أصفر دافئ) · capWords كم كلمة معاً
  capWords: 4,
  xfade: 0.7,              // مدة الذوبان بين المشاهد بالثواني
  scenes: [
    /* كل مشهد يبدأ عند كلمة (from) ويستمر حتى التالي. الأول يبدأ من 0. ['ورقة','أبداً'] = أول «ورقة» بعد «أبداً». title: نص صغير مكتوب داخل الرسم (عنوان الكتاب أو الورقة) */
    { art: 'shelf', move: 'in', title: 'الدليل' },
    { from: 'سنوات', art: 'clock', move: 'left' },
    { from: 'يشرحها', art: 'vault', move: 'in' },
    { from: ['ورقة', 'أبداً'], art: 'page', move: 'in', title: 'الخطة' },
    { from: 'واليوم', art: 'lights', move: 'up' },
    { from: 'سأشرحها', art: 'stage', move: 'in' },
    { from: 'سجّل', end: true, title: 'سجّل الآن', sub: 'دليل المدرب', book: 'دليل المدرب' }   // ملصق النهاية: عنوان كبير + غلافان
  ],
  cover: { art: 'page', title: ['ورقة واحدة', 'غيّرت كل شيء'] }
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

/* ══════ محرك «الحكاية السينمائية» ══════ */
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}
function R(seed){var s=(seed>>>0)||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
var PY=430,PH=1080,SUBY=1610;   /* اللوحة 1080×1080 بين الشريطين، والترجمة تحتها داخل منطقة الأمان */
var PAL=STYLE.grade==='navy'?{bg:mix(DEEP,'#000000',0.35),mid:NAV,warm:mix(ACC,COOL,0.25),hi:mix(ACC,'#FFFFFF',0.55),glow:ACC}
                             :{bg:'#120D08',mid:'#3A2A1B',warm:'#B98A55',hi:'#F3DDB0',glow:'#F0B565'};
var SUBC=STYLE.subColor||'#F2C75C';
var IMGS={};
function img(src){if(!src)return null;var o=IMGS[src];if(!o){o=IMGS[src]={im:new Image(),ok:false};o.p=new Promise(function(res){o.im.onload=function(){o.ok=true;res()};o.im.onerror=function(){res()};});o.im.src=src;}return o.ok?o.im:null}
var _TL=null;
function TL(){if(_TL)return _TL;var L=[];(STYLE.scenes||[]).forEach(function(s,i){var a=i===0?0:Math.max(0,Q(s.from)-0.1);if(a===null||isNaN(a))a=0;
    if(L.length&&a<L[L.length-1].a)console.log('⚠ ترتيب المشاهد: «'+s.from+'» يسبق المشهد السابق');L.push({s:s,a:a,i:i,id:'s'+i});});
  L.forEach(function(r,i){r.b=i+1<L.length?L[i+1].a:TOTAL});_TL=L;return L}
function sceneIx(t){var L=TL(),k=0;for(var i=0;i<L.length;i++)if(t>=L[i].a-1e-6)k=i;return k}
var PC=document.createElement('canvas');PC.width=1080;PC.height=1080;var PX=PC.getContext('2d');
var PC2=document.createElement('canvas');PC2.width=1080;PC2.height=1080;var PX2=PC2.getContext('2d');
var NZ=document.createElement('canvas');NZ.width=256;NZ.height=256;(function(){var g=NZ.getContext('2d'),d=g.createImageData(256,256),r=R(7);for(var i=0;i<d.data.length;i+=4){var v=Math.round(r()*255);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)})();

/* ── عناصر الرسم (داخل لوحة 1080×1080) ── */
function glow(x,y,r,a,col){var g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col||PAL.glow,a));g.addColorStop(1,rgba(col||PAL.glow,0));X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)}
function room(top){var g=X.createLinearGradient(0,0,0,1080);g.addColorStop(0,mix(PAL.bg,PAL.mid,top||0.35));g.addColorStop(1,PAL.bg);X.fillStyle=g;X.fillRect(0,0,1080,1080)}
function beam(x0,y0,x1,y1,w0,w1,a){X.save();X.globalCompositeOperation='lighter';var g=X.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,rgba(PAL.hi,a));g.addColorStop(1,rgba(PAL.hi,0));X.fillStyle=g;
  var an=Math.atan2(y1-y0,x1-x0)+Math.PI/2,c=Math.cos(an),s=Math.sin(an);X.beginPath();X.moveTo(x0+c*w0,y0+s*w0);X.lineTo(x1+c*w1,y1+s*w1);X.lineTo(x1-c*w1,y1-s*w1);X.lineTo(x0-c*w0,y0-s*w0);X.closePath();X.fill();X.restore()}
function sil(cx,base,h,col){X.fillStyle=col;var hw=h*0.2;X.beginPath();X.arc(cx,base-h*0.86,h*0.11,0,6.2832);X.fill();X.beginPath();X.moveTo(cx-hw,base);X.quadraticCurveTo(cx-hw*1.05,base-h*0.62,cx,base-h*0.7);X.quadraticCurveTo(cx+hw*1.05,base-h*0.62,cx+hw,base);X.closePath();X.fill()}
function bookC(cx,cy,w,h,title,tilt){X.save();X.translate(cx,cy);X.rotate(tilt||0);sh(30,14,0.5);X.fillStyle=mix(PAL.hi,PAL.warm,0.35);X.fillRect(-w/2,-h/2,w,h);nsh();
  X.fillStyle=rgba(PAL.bg,.18);X.fillRect(-w/2,-h/2,w*0.07,h);X.strokeStyle=rgba(PAL.bg,.5);X.lineWidth=3;X.strokeRect(-w/2+w*0.12,-h/2+h*0.08,w*0.76,h*0.84);
  if(title)T(title,w*0.03,-h*0.12,fitF(title,w*0.2,w*0.68,900),PAL.bg);X.fillStyle=STYLE.grade==='navy'?ACC:'#9C3B22';X.fillRect(-w*0.25,h*0.1,w*0.56,h*0.05);X.restore()}
var ART={
  page:function(t,u,s){room(0.15);var gl=0.85+0.15*Math.sin(t*2.1);glow(540,560,620,0.55*gl);
    for(var i=0;i<9;i++){var a=-1.3+i*0.33+Math.sin(t*0.4+i)*0.03;beam(540,560,540+Math.cos(a)*900,560+Math.sin(a)*900,6,90,0.10*gl)}
    X.save();X.translate(540,560);X.rotate(-0.05+Math.sin(t*0.6)*0.01);sh(70,0,0.4);X.fillStyle=PAL.hi;X.fillRect(-210,-280,420,560);nsh();
    X.fillStyle=rgba(PAL.bg,.28);for(var j=0;j<9;j++)X.fillRect(-160,-200+j*48,j===8?190:320,10);if(s.title)T(s.title,0,-238,F(40,900),PAL.bg);X.restore();
    X.fillStyle=rgba(PAL.bg,.85);X.beginPath();X.ellipse(330,860,150,70,-0.5,0,6.2832);X.fill();X.beginPath();X.ellipse(760,880,150,70,0.5,0,6.2832);X.fill();},
  shelf:function(t,u,s){room(0.3);beam(980,-40,420,1080,40,330,0.16);X.fillStyle=mix(PAL.mid,PAL.bg,0.3);X.fillRect(0,610,1080,34);X.fillRect(0,900,1080,30);
    var r=R(3),x=60;while(x<1000){var w=26+r()*34,h=150+r()*110;X.fillStyle=mix(PAL.mid,PAL.warm,r()*0.45);if(x>420&&x<640){x+=8;continue}X.fillRect(x,610-h,w,h);if(r()<.3){X.fillRect(x,900-h*0.8,w,h*0.8)}x+=w+4;}
    glow(540,470,300,0.45+0.1*Math.sin(t*1.6));bookC(540,480,190,260,s.title||'',0.02);
    X.fillStyle=rgba(PAL.hi,.10);X.fillRect(0,644,1080,4);},
  clock:function(t,u,s){room(0.25);X.fillStyle=rgba(PAL.hi,.08);X.fillRect(80,150,300,420);beam(230,150,820,1080,150,420,0.13);
    X.save();X.strokeStyle=rgba(PAL.bg,.9);X.lineWidth=16;X.strokeRect(80,150,300,420);X.beginPath();X.moveTo(230,150);X.lineTo(230,570);X.moveTo(80,360);X.lineTo(380,360);X.stroke();X.restore();
    var cx=720,cy=380;X.fillStyle=mix(PAL.mid,PAL.warm,0.3);X.beginPath();X.arc(cx,cy,170,0,6.2832);X.fill();X.fillStyle=mix(PAL.hi,PAL.warm,0.3);X.beginPath();X.arc(cx,cy,145,0,6.2832);X.fill();
    X.strokeStyle=PAL.bg;X.lineCap='round';for(var i=0;i<12;i++){var a=i*Math.PI/6;X.lineWidth=i%3?4:8;X.beginPath();X.moveTo(cx+Math.cos(a)*118,cy+Math.sin(a)*118);X.lineTo(cx+Math.cos(a)*134,cy+Math.sin(a)*134);X.stroke()}
    var m=t*0.9,hh=t*0.075;X.lineWidth=10;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(hh-1.6)*72,cy+Math.sin(hh-1.6)*72);X.stroke();X.lineWidth=6;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(m-1.6)*112,cy+Math.sin(m-1.6)*112);X.stroke();
    X.fillStyle=mix(PAL.mid,PAL.bg,0.4);X.fillRect(560,760,480,30);X.fillRect(600,790,24,290);X.fillRect(980,790,24,290);bookC(760,725,150,50,'',0);},
  vault:function(t,u,s){room(0.1);X.fillStyle=mix(PAL.mid,PAL.bg,0.5);for(var y=0;y<1080;y+=90)for(var x=(y/90)%2?0:-60;x<1080;x+=120)X.fillRect(x+4,y+4,112,82);
    var cx=540,cy=540,a=Math.sin(u*0.7)*0.5+u*0.25;glow(cx,cy,560,0.25);X.fillStyle=mix(PAL.mid,PAL.warm,0.25);X.beginPath();X.arc(cx,cy,380,0,6.2832);X.fill();
    X.strokeStyle=rgba(PAL.bg,.8);X.lineWidth=14;X.beginPath();X.arc(cx,cy,330,0,6.2832);X.stroke();
    for(var i=0;i<16;i++){var b=i*Math.PI/8;X.fillStyle=mix(PAL.hi,PAL.warm,0.5);X.beginPath();X.arc(cx+Math.cos(b)*355,cy+Math.sin(b)*355,13,0,6.2832);X.fill()}
    X.save();X.translate(cx,cy);X.rotate(a);X.strokeStyle=mix(PAL.hi,PAL.warm,0.4);X.lineWidth=26;X.lineCap='round';for(var k=0;k<6;k++){var c=k*Math.PI/3;X.beginPath();X.moveTo(Math.cos(c)*40,Math.sin(c)*40);X.lineTo(Math.cos(c)*190,Math.sin(c)*190);X.stroke()}
    X.lineWidth=18;X.beginPath();X.arc(0,0,200,0,6.2832);X.stroke();X.fillStyle=PAL.bg;X.beginPath();X.arc(0,0,48,0,6.2832);X.fill();X.restore();},
  lights:function(t,u,s){room(0.05);glow(540,120,700,0.35);X.fillStyle=rgba(PAL.hi,.08);X.beginPath();X.ellipse(540,160,600,90,0,0,6.2832);X.fill();
    var r=R(11);for(var row=0;row<14;row++){var y=300+row*row*4.2+row*22,sp=10+row*5,n=Math.round(1080/sp)+4,sz=1.6+row*0.55;
      for(var i=0;i<n;i++){var x=-40+i*sp+(r()-.5)*sp*0.8,yy=y+(r()-.5)*14,f=0.5+0.5*Math.sin(t*(1.5+r()*2)+i);X.fillStyle=rgba(PAL.hi,0.35+0.55*f);X.beginPath();X.arc(x,yy,sz*(0.7+r()*0.6),0,6.2832);X.fill();}}
    X.fillStyle=rgba(PAL.bg,.55);X.fillRect(0,1000,1080,80);},
  stage:function(t,u,s){room(0.05);var r=R(5);for(var row=0;row<6;row++)for(var i=0;i<22;i++){X.fillStyle=rgba(PAL.mid,0.9);X.beginPath();X.arc(20+i*50+(row%2)*25,880+row*36,20+row*2,Math.PI,0);X.fill()}
    beam(540,-60,540,820,30,300,0.30+0.04*Math.sin(t*3));glow(540,800,330,0.5);X.fillStyle=rgba(PAL.hi,.25);X.beginPath();X.ellipse(540,810,260,46,0,0,6.2832);X.fill();
    sil(540,810,430,PAL.bg);
    for(var k=0;k<30;k++){var px=380+r()*320,py=(r()*900+u*20*(0.5+r()))%820;X.fillStyle=rgba(PAL.hi,0.25*r());X.fillRect(px,py,3,3)}},
  desk:function(t,u,s){room(0.2);X.fillStyle=mix(PAL.mid,PAL.bg,0.2);X.fillRect(0,700,1080,380);beam(330,260,430,760,20,330,0.22);glow(420,720,380,0.45);
    X.save();X.translate(460,770);X.rotate(0.08);X.fillStyle=PAL.hi;X.fillRect(-170,-110,340,220);X.fillStyle=rgba(PAL.bg,.3);for(var j=0;j<5;j++)X.fillRect(-130,-70+j*32,j===4?140:260,8);if(s.title)T(s.title,0,-88,F(28,900),PAL.bg);X.restore();
    X.strokeStyle=PAL.bg;X.lineWidth=18;X.lineCap='round';X.beginPath();X.moveTo(160,700);X.lineTo(230,420);X.lineTo(320,260);X.stroke();X.fillStyle=PAL.bg;X.beginPath();X.moveTo(260,230);X.lineTo(400,290);X.lineTo(340,330);X.closePath();X.fill();
    X.fillStyle=mix(PAL.mid,PAL.warm,0.3);X.fillRect(760,640,110,130);X.beginPath();X.ellipse(815,640,55,14,0,0,6.2832);X.fill();
    for(var i=0;i<3;i++){X.strokeStyle=rgba(PAL.hi,0.18);X.lineWidth=5;X.beginPath();var yy=600-((u*40+i*50)%150);X.moveTo(805+i*10,620);X.quadraticCurveTo(780+Math.sin(u+i)*30,yy+40,815,yy);X.stroke()}},
  door:function(t,u,s){room(0.15);X.fillStyle=mix(PAL.bg,'#000000',0.3);X.fillRect(0,0,1080,1080);var o=0.35+0.2*Math.min(1,u/3);
    X.fillStyle=PAL.hi;X.fillRect(410,180,260,700);X.fillStyle=mix(PAL.mid,PAL.bg,0.2);X.save();X.translate(670,180);X.transform(1,0.12*o,0,1,0,0);X.fillRect(0,0,-260*(1-o),700);X.restore();
    beam(540,880,540,1100,130,520,0.35);glow(540,520,520,0.35);sil(540,880,330,rgba(PAL.bg,.92));}
};

/* ── اللوحة: رسم أو صورة + حركة كاميرا + لون + حبيبات + غبار ── */
function moveT(m,k){var z=1.06,dx=0,dy=0;switch(m){case 'out':z=1.16-0.1*k;break;case 'left':z=1.12;dx=40-80*k;break;case 'right':z=1.12;dx=-40+80*k;break;case 'up':z=1.12;dy=40-80*k;break;case 'down':z=1.12;dy=-40+80*k;break;default:z=1.02+0.1*k}return [z,dx,dy]}
function panel(ctx,t,r){var s=r.s,u=t-r.a,k=cl(u/Math.max(1,r.b-r.a+0.8),0,1),m=moveT(s.move||'in',ease(k)*0.6+k*0.4),keep=X;X=ctx;ctx.save();ctx.clearRect(0,0,1080,1080);
  ctx.translate(540+m[1],540+m[2]);ctx.scale(m[0],m[0]);ctx.translate(-540,-540);
  if(s.end)endPoster(t,u,s);else if(s.img){var im=img(s.img);room(0.2);if(im){var sc=Math.max(1080/im.naturalWidth,1080/im.naturalHeight),w=im.naturalWidth*sc,h=im.naturalHeight*sc;
      ctx.filter=STYLE.grade==='navy'?'saturate(.55) contrast(1.08) brightness(.82)':'sepia(.72) saturate(1.15) contrast(1.1) brightness(.8)';ctx.drawImage(im,(1080-w)/2,(1080-h)/2,w,h);ctx.filter='none';
      if(STYLE.grade==='navy'){ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle=rgba(mix(NAV,'#FFFFFF',0.55),1);ctx.fillRect(0,0,1080,1080);ctx.restore();}}}
  else(ART[s.art]||ART.page)(t,u,s);
  ctx.restore();
  /* لون نهائي: تظليل الأطراف + حبيبات + غبار */
  var v=ctx.createRadialGradient(540,520,260,540,540,780);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.72)');ctx.fillStyle=v;ctx.fillRect(0,0,1080,1080);
  ctx.save();ctx.globalAlpha=0.07;ctx.globalCompositeOperation='overlay';var ox=Math.floor(t*30*37)%256,oy=Math.floor(t*30*53)%256;ctx.translate(-ox,-oy);ctx.fillStyle=ctx.createPattern(NZ,'repeat');ctx.fillRect(0,0,1080+256,1080+256);ctx.restore();
  var rd=R(r.i*31+5);ctx.save();ctx.globalCompositeOperation='lighter';for(var i=0;i<26;i++){var x=(rd()*1080+t*(8+rd()*14))%1080,y=(rd()*1080-t*(5+rd()*10)+1080*4)%1080,a=0.08+0.18*rd();ctx.fillStyle=rgba(PAL.hi,a);ctx.beginPath();ctx.arc(x,y,1.2+rd()*2.4,0,6.2832);ctx.fill()}ctx.restore();
  X=keep;}
function endPoster(t,u,s){room(0.1);var r=R(9);for(var i=0;i<40;i++){var x=r()*1080,y=1080-((u*60*(0.5+r())+r()*1080)%1080);X.fillStyle=rgba(PAL.glow,0.2+0.5*r());X.beginPath();X.arc(x,y,1.5+r()*3,0,6.2832);X.fill()}
  glow(540,1080,700,0.45);var k=eo(u/0.6);X.save();X.globalAlpha*=k;var tl=s.title||'سجّل الآن',f=fitF(tl,190,820,900);X.save();X.shadowColor='rgba(0,0,0,.7)';X.shadowBlur=30;X.shadowOffsetY=10;T(tl,540,430-(1-k)*30,f,PAL.hi);X.restore();
  if(s.sub){X.fillStyle=rgba(PAL.hi,.6);X.fillRect(280,575,520,3);T(s.sub,540,630,fitF(s.sub,50,700,700),PAL.hi);}X.restore();
  if(s.book!==false){var b=eo((u-0.4)/0.6);if(b>0){bookC(190-(1-b)*120,820,230,320,s.book||'',-0.06);bookC(890+(1-b)*120,820,230,320,s.book||'',0.06);}}}

/* ── العنوان الثابت والترجمة ── */
function headline(){var l=STYLE.headline||[];X.fillStyle='#000';X.fillRect(0,0,1080,PY);if(!l.length)return;
  var f0=fitF(l[0],80,960,900),y=l.length>1?225:280;T(l[0],540,y,f0,'#fff');
  if(l[1]){var words=l[1].split(' '),lines=[''],f1=F(50,700);words.forEach(function(w){var c=lines[lines.length-1];if(c&&TW(c+' '+w,f1)>940)lines.push(w);else lines[lines.length-1]=c?c+' '+w:w});
    lines.slice(0,2).forEach(function(s,i){T(s,540,y+88+i*64,f1,rgba('#ffffff',.86))});}}
function capCard(t){if(CLEAN||!CAPS)return null;var c=null;for(var i=CAPS.length-1;i>=0;i--){if(t>=CAPS[i].s-1e-6){c=CAPS[i];break}}if(!c||t>c.e+0.05||t>=TOTAL)return null;return c}
function subtitle(t){var c=capCard(t);if(!c)return;var ws=c.w,n=STYLE.capWords||4,cur=-1;for(var i=0;i<ws.length;i++)if(t>=ws[i].s-0.04)cur=i;if(cur<0)return;
  var g0=Math.floor(cur/n)*n,grp=ws.slice(g0,g0+n).map(function(w){return w.t.replace(/[،,.:]+$/,'')}).join(' '),fs=(STYLE.subSize||62)+(CAPOFF.fs||0),f=fitF(grp,fs,980+(CAPOFF.mw||0),800);
  X.save();X.globalAlpha*=cl((t-ws[g0].s+0.06)/0.12,0,1);X.shadowColor='rgba(0,0,0,.8)';X.shadowBlur=14;T(grp,540+(CAPOFF.dx||0),SUBY+(CAPOFF.dy||0),f,SUBC);X.restore();}

/* ── الرسم ── */
window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;TL();
  window.GFXLIST=TL().map(function(r){return {id:r.id,label:'مشهد '+(r.i+1)+' · '+(r.s.end?'النهاية':(r.s.img?'صورة':r.s.art||'رسم')),a:r.a,b:Math.min(r.b,TOTAL)}});
  window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0}});
  var ps=[];(STYLE.scenes||[]).forEach(function(s){if(s.img){img(s.img);ps.push(IMGS[s.img].p)}});
  return Promise.all(ps).then(function(){return document.fonts&&document.fonts.ready})};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.FACEAT=function(){return false};
window.capLine=function(){return {face:+(SUBY/19.2).toFixed(1),full:+(SUBY/19.2).toFixed(1)}};
window.draw=function(t){X=MAIN;var L=TL(),k=sceneIx(t),r=L[k],xf=STYLE.xfade||0.7;
  X.fillStyle='#000';X.fillRect(0,0,W_,H);
  panel(PX,t,r);var g=GFXOFF[r.id]||{};
  if(k>0&&t-r.a<xf){panel(PX2,t,L[k-1]);X.drawImage(PC2,0,PY);X.save();X.globalAlpha=ease((t-r.a)/xf);X.drawImage(PC,(g.dx||0),PY+(g.dy||0));X.restore();}
  else X.drawImage(PC,(g.dx||0),PY+(g.dy||0));
  if(t<0.5&&k===0){X.save();X.globalAlpha=1-t/0.5;X.fillStyle='#000';X.fillRect(0,PY,W_,PH);X.restore();}
  headline();X.fillStyle='#000';X.fillRect(0,PY+PH,W_,H-PY-PH);subtitle(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};
/* المؤثرات: نفَس خفيف عند كل مشهد، وضربة عند الملصق */
window.sfxEvents=function(){var E=[];TL().forEach(function(r,i){if(i)E.push({t:+r.a.toFixed(3),ty:r.s.end?'thud':'whoosh'})});if(TL().length)E.unshift({t:0.03,ty:'thud'});return E};
/* الغلاف 1080×1920: الشريط والعنوان فوق مشهد الغلاف */
window.cover=function(){var c=STYLE.cover||{};X=MAIN;X.fillStyle='#000';X.fillRect(0,0,W_,H);
  panel(PX,2.5,{s:{art:c.art||'page',img:c.src,move:'in',title:c.bookTitle},a:0,b:6,i:0});X.drawImage(PC,0,PY);
  var keep=STYLE.headline;if(c.title)STYLE.headline=c.title;headline();STYLE.headline=keep;X.fillStyle='#000';X.fillRect(0,PY+PH,W_,H-PY-PH);
  return Promise.resolve(C.toDataURL('image/jpeg',0.92))};

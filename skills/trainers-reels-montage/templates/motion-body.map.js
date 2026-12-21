/* ستايل «الخريطة» — وجه المتحدث بالتناوب مع خريطة مطبوعة يرسمها قلم رقمياً، وكاميرا تتنقل فوقها من الأعلى.
   انسخه إلى <work>/body.js وعدّل كائن STYLE فقط. الدليل: references/map-style.md.
   يعمل بنمطين: (1) مع وجه المتحدث: فريمات <work>/vfr/%05d.jpg ويرسمها scripts/audio-reel/a06f_render_face.js،
   (2) بلا وجه (تعليق صوتي فوق الخريطة): اترك face فارغاً وارسم بـ a06_render.js كأي ريل موشن.
   التوقيت من الكلام: كل «at» كلمة من الكابشن، أو ['كلمة', بعد-كلمة-أخرى]، أو رقم بالثواني. «كلمة+» = نهاية الكلمة. */
var STYLE = {
  hook: ['ارسم مشروعك', 'في 3 مراحل'],          // هوك الشاشة: 6 كلمات أو أقل، ظاهر من الفريم الأول
  hookUntil: 'معايا+',                          // ينتهي الهوك عند نهاية هذه الكلمة
  map: { title: 'خريطة المشروع', sub: '' },      // عنوان مطبوع أعلى الورقة (sub اختياري، اتركه فارغاً إن لم تحتجه)
  start: {                                       // اختياري: الشخص في أعلى الخريطة (العميل، أو صاحب الفكرة…). احذفه أو null
    title: 'الفكرة: ما هي بالضبط؟', at: 'الفكرة',
    sub: 'شيء واحد · لشخص واحد', subAt: 'واحد', circleTo: 1.3
    /* circleTo: متى تكتمل الدائرة حول الأيقونة (ثوانٍ أو كلمة). arrowAt: لحظة السهم إلى النقطة الأولى (افتراضياً قبلها بنصف ثانية) */
  },
  points: [                                      // من 2 إلى 5 نقاط بالترتيب (من الأعلى إلى الأسفل)
    { name: 'التحضير', at: 'التحضير', icon: 'target',
      detail: 'هدف · جدول · أدوات', detailAt: ['هدف', 'جدول', 'أدوات'], underlineAt: 'أدوات+' },
    { name: 'التنفيذ', at: 'التنفيذ', icon: 'check',
      detail: 'خطوة واحدة كل يوم', detailAt: ['خطوة'], note: 'من فكرة إلى عمل', noteAt: 'عمل' },
    { name: 'المراجعة', at: 'المراجعة', icon: 'chart',
      detail: 'ما نجح وما لم ينجح', detailAt: ['نجح'] }
    /* الحقول: name · at · nameTo · detail (أجزاؤها تُفصل بـ « · » أو «:») · detailAt (كلمة لكل جزء) · underlineAt · note · noteAt · icon · arrowAt
       الأيقونات: eye page card chat target check star calendar gift mail flag bulb chart user */
  ],
  paths: [                                       // اختياري: طريق متقطع بين نقطتين متتاليتين (يحلّ محل السهم بينهما)
    { from: 1, text: 'التعديل: أسبوعياً · شهرياً', at: 'نعدل', textAt: ['نعدل', 'أسبوعياً', 'شهرياً'] }
    /* from: رقم النقطة (يبدأ من 0) · at: بدء رسم الطريق · textAt: كلمة لكل جزء من النص */
  ],
  finish: { text: 'ارسم خريطتك في 10 دقائق' },     // اختياري: لوحة في أسفل الخريطة. بلا at تظهر في الذيل بعد آخر كلمة بـ0.4 ث
  face: [                                        // مقاطع ظهور الوجه: {from, to, zoom:[من,إلى]}. to بلا قيمة = حتى نهاية الكلام. فارغة = بلا وجه
    { from: 'وفي', to: 'صغير+', zoom: [1.0, 1.05] },
    { from: 'وما', to: 'وحدة+', zoom: [1.14, 1.16] },
    { from: 'بصح', to: 'تنساش+', zoom: [1.05, 1.1] },
    { from: 'والآن', zoom: [1.14, 1.19] }
  ],
  faceFilter: 'brightness(1.06) contrast(1.02)', // تعديل خفيف على صورة المتحدث
  tail: 2.6,                                     // ثوانٍ في آخر الريل بلا وجه والخريطة كاملة (إن لم يحدّد caps.json قيمة bodyEnd)
  cover: { title: ['ارسم مشروعك', 'في 3 مراحل'], frame: 0 }   // frame: رقم فريم الوجه من vfr للغلاف (0 = خريطة فقط بلا وجه)
};

/* ══════ المحرك — لا تحتاج تعديله ══════ */
var OVER=!!window.__OVERLAY__, CLEAN=!!window.__CLEAN__;
var C=document.getElementById('c'), X=C.getContext('2d');
var W_=1080,H=1920,MW=1358,MH=1920;
var _T=window.THEME||{}, FONT=window.FXFONT||_T.font||'Cairo';
function rgb(c){c=String(c).replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
function hex(a){return '#'+a.map(function(v){return ('0'+Math.round(v).toString(16)).slice(-2)}).join('')}
function mix(a,b,k){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v+(y[i]-v)*k}))}
function rgba(c,a){return 'rgba('+rgb(c).join(',')+','+a+')'}
function lum(c){var v=rgb(c);return (0.299*v[0]+0.587*v[1]+0.114*v[2])/255}
function hslOf(c){var v=rgb(c).map(function(x){return x/255}),mx=Math.max(v[0],v[1],v[2]),mn=Math.min(v[0],v[1],v[2]),l=(mx+mn)/2,s=0,h=0,d=mx-mn;
  if(d){s=d/(1-Math.abs(2*l-1));h=mx===v[0]?((v[1]-v[2])/d+6)%6:mx===v[1]?(v[2]-v[0])/d+2:(v[0]-v[1])/d+4;h*=60;}return [h,s,l];}
function fromHsl(h,s,l){var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,k=Math.floor(h/60)%6,t=[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][k];return hex(t.map(function(v){return (v+m)*255}));}
/* كل الألوان من theme.json: الكحلي (bg) للمكتب والكابشن، acc للتركيز، والحبر والجزر مشتقّان من درجة الكحلي نفسها */
var NAV=_T.navy||(_T.bg&&lum(_T.bg)<0.35?_T.bg:'#14213D'), ACC=_T.acc||'#E07A2E', PAPER=_T.paper||'#FBFAF6';
var HS=hslOf(NAV), SA=Math.min(HS[1],0.7);
var INK1=_T.pen||fromHsl(HS[0],Math.max(SA,0.35),0.30), INK2=mix(ACC,'#000000',0.12);
var ISL_FILL=fromHsl(HS[0],SA*0.45+0.05,0.92), ISL_STROKE=fromHsl(HS[0],SA*0.35+0.05,0.66), ISL_RING=fromHsl(HS[0],SA*0.3+0.03,0.8), ICON_C=fromHsl(HS[0],SA*0.4+0.04,0.72), FRAME_C=mix(NAV,'#FFFFFF',0.1);
var CAPS=null, TOTAL=30, BODY_END=null;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0,sc:1};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function F(px,w){return (w||900)+' '+Math.round(px)+'px '+FONT}
/* الأرقام داخل النص العربي تُعزل (LRI/PDI) حتى لا ينقلب ترتيب «25–30» في RTL */
var _NUM=/[$€£]?[0-9٠-٩]+(?:(?:[.,:\/]|\s?[–—-]\s?[$€£]?)[0-9٠-٩]+)*[%٪$]?/g;
function bd(s){s=String(s);return (/[؀-ۿ]/.test(s)&&/[0-9٠-٩]/.test(s))?s.replace(_NUM,'\u2066$&\u2069'):s}
function T(c,s,x,y,f,col,al,dir){c.save();c.font=f;c.fillStyle=col;c.textAlign=al||'center';c.textBaseline='middle';c.direction=dir||'rtl';c.fillText(bd(s),x,y);c.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(bd(s)).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>24&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}
function Qd(c,d){var v=Q(c);return v===null?d:v}

/* ══════ مسارات الرسم: نقاط مُعاينة بالطول، يُرسم منها جزء بنسبة التقدّم ══════ */
function cub(p0,c1,c2,p3,n){var o=[];for(var i=0;i<=n;i++){var t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*p3[1]]);}return o}
function rot2(x,y,r){return [x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)]}
function arrow(P0,tip){var dx=tip[0]-P0[0],dy=tip[1]-P0[1],c1=[P0[0]+dx*.56,P0[1]+dy*.30],c2=[P0[0]+dx*.92,P0[1]+dy*.65];
  var ux=tip[0]-c2[0],uy=tip[1]-c2[1],l=Math.hypot(ux,uy)||1,b1=rot2(-ux/l,-uy/l,0.62),b2=rot2(-ux/l,-uy/l,-0.62);
  return [{pts:cub(P0,c1,c2,tip,28)},{pts:[[tip[0]+b1[0]*44,tip[1]+b1[1]*44],tip,[tip[0]+b2[0]*44,tip[1]+b2[1]*44]],solid:true}]}
function bowline(x1,y1,x2,y2,b){b=b===undefined?1:b;return [{pts:cub([x1,y1],[x1+(x2-x1)*.3,y1+16*b],[x1+(x2-x1)*.64,y1+(y2-y1)+8*b],[x2,y2],20)}]}
function scrib(cx,cy,r){var P=[],n=46;for(var i=0;i<=n;i++){var a=-1.25+i/n*6.95,k=1-0.08*(i/n)+0.035*Math.sin(i*1.9);P.push([cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*k*0.97]);}return [{pts:P}]}
function loopSubs(S,E){var g=E[1]-S[1],bl=cl(1190-S[0],70,180),f=bl/180,M=[S[0]+40*f,S[1]+.69*g];
  var a=cub(S,[S[0]+150*f,S[1]+.19*g],[S[0]+bl,S[1]+.5*g],M,22),b=cub(M,[S[0]-100*f,S[1]+.88*g],[E[0]+35,E[1]-.19*g],E,22);
  var ux=E[0]-(E[0]+35),uy=E[1]-(E[1]-.19*g),l=Math.hypot(ux,uy)||1,b1=rot2(-ux/l,-uy/l,0.62),b2=rot2(-ux/l,-uy/l,-0.62);
  return {subs:[{pts:a.concat(b.slice(1))},{pts:[[E[0]+b1[0]*40,E[1]+b1[1]*40],E,[E[0]+b2[0]*40,E[1]+b2[1]*40]],solid:true}],M:M}}
function blobPts(cx,cy,rx,ry,seed){var P=[];for(var i=0;i<18;i++){var a=i/18*6.2832,k=1+.09*Math.sin(i*2.3+seed)+.06*Math.cos(i*5.1+seed*2);P.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k]);}return P}
function blobPath(c,P){var n=P.length,z=P[n-1],p=P[0],q;c.beginPath();c.moveTo((z[0]+p[0])/2,(z[1]+p[1])/2);for(var i=0;i<n;i++){p=P[i];q=P[(i+1)%n];c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}c.closePath()}

/* ══════ أيقونات الخريطة (24×24، بخط رفيع) ══════ */
var ICONS={
  eye:['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z','M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0'],
  page:['M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2H6a2 2 0 0 1 -2 -2V5a2 2 0 0 1 2 -2z','M8 8h8M8 12h8M8 16h5'],
  card:['M5 6h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2H5a2 2 0 0 1 -2 -2V8a2 2 0 0 1 2 -2z','M3 10h18M16 15h2'],
  chat:['M21 12a8 8 0 0 1 -11.5 7.2L4 20.5l1.4 -4.6A8 8 0 1 1 21 12z'],
  target:['M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0','M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0','M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0'],
  check:['M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0','M8 12.5l3 3L16.5 9'],
  star:['M12 3l2.8 5.8 6.2 .9 -4.5 4.4 1.1 6.2L12 17.3 6.4 20.3l1.1 -6.2L3 9.7l6.2 -.9z'],
  calendar:['M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2H5a2 2 0 0 1 -2 -2V7a2 2 0 0 1 2 -2z','M3 10h18M8 3v4M16 3v4'],
  gift:['M4 11h16v9H4z','M3 7h18v4H3z','M12 7v13','M12 7c-2 -4 -6 -3 -5 0','M12 7c2 -4 6 -3 5 0'],
  mail:['M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2H5a2 2 0 0 1 -2 -2V7a2 2 0 0 1 2 -2z','M3 7l9 6 9 -6'],
  flag:['M5 21V4','M5 4h12l-2 4 2 4H5'],
  bulb:['M9 18h6','M10 21h4','M12 3a6 6 0 0 0 -4 10.5c.8 .8 1 1.5 1 2.5h6c0 -1 .2 -1.7 1 -2.5A6 6 0 0 0 12 3z'],
  chart:['M4 20V4','M4 20h16','M8 16v-5','M12 16V8','M16 16v-3'],
  user:['M8 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0','M4 21c0 -4.5 3.5 -7 8 -7s8 2.5 8 7']};
var ICON_ORDER=['eye','page','card','target','chat'];
function drawIcon(c,name,x,y,s,col){var P=ICONS[name]||ICONS.star;c.save();c.translate(x-12*s,y-12*s);c.scale(s,s);c.strokeStyle=col;c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';P.forEach(function(d){c.stroke(new Path2D(d))});c.restore()}

/* ══════ الهندسة والخط الزمني من STYLE ══════ */
var _TL=null;
function splitParts(s){var m=String(s||'').match(/[^·:]+[·:]?\s*/g)||[String(s||'')];return m}
function partKeys(s,times,t0,tEnd){var parts=splitParts(s),n=parts.length,tot=0,cum=[],keys=[];parts.forEach(function(p){tot+=p.length;cum.push(tot)});
  for(var i=0;i<n;i++){var ts=times&&times[i]!==undefined&&times[i]!==null?times[i]:null;if(ts===null)ts=n===1?t0:t0+(tEnd-t0)*i/n;
    var nx=times&&times[i+1]!==undefined&&times[i+1]!==null?times[i+1]:ts+0.7,te=Math.max(ts+0.3,Math.min(nx,ts+0.9));
    keys.push([ts,te,i?cum[i-1]/tot:0,cum[i]/tot]);}
  return keys}
function TL(){if(_TL)return _TL;var S=STYLE,L={},P=S.points||[],N=P.length,hasS=!!S.start,hasF=!!S.finish;
  L.end=BODY_END!==null?BODY_END:Math.max(1,TOTAL-(S.tail===undefined?2.6:S.tail));
  L.hookEnd=Qd(S.hookUntil,3);
  L.faces=(S.face||[]).map(function(f,i){var z=f.zoom||(i%2?[1.12,1.16]:[1.0,1.05]),a=Math.max(0,Q(f.from)-0.06),b=f.to===undefined||f.to===null?L.end:Math.min(L.end,Q(f.to)+0.04);return {a:a,b:b,z0:z[0],z1:z[1]};}).filter(function(f){return f.b>f.a}).sort(function(a,b){return a.a-b.a});
  /* هندسة الجزر: من الأعلى إلى الأسفل، تتبادل الشارة يميناً ويساراً */
  var y0=hasS?400:280,y1=hasF?1740:(N>=4?1760:1840),sp=(y1-y0)/Math.max(N,1),ry0=Math.min(190,sp*0.4),xs=[670,610,745,640,715],rxs=[420,405,385,410,395],seeds=[1,4,7,2,5];
  var G=P.map(function(p,i){var cx=xs[i%5],rx=rxs[i%5],cy=y0+sp*(i+0.5),ry=ry0*(i%2?1.02:1),side=i%2?-1:1;
    return {cx:cx,cy:cy,rx:rx,ry:ry,side:side,seed:seeds[i%5],bx:cx+side*rx*0.97,by:cy-ry*0.78,ix:cx-side*rx*0.82,iy:cy+ry*0.38,icon:p.icon||ICON_ORDER[i%5]};});
  L.geo=G;L.sp=sp;
  var E=[];
  function addP(subs,col,w,keys,o){var len=0;subs.forEach(function(s){var c=[0];for(var i=1;i<s.pts.length;i++)c.push(c[i-1]+Math.hypot(s.pts[i][0]-s.pts[i-1][0],s.pts[i][1]-s.pts[i-1][1]));s.cum=c;s.len=c[c.length-1];len+=s.len;});
    E.push({ty:'p',subs:subs,len:len,col:col,w:w,keys:keys,dash:o&&o.dash,kind:o&&o.kind||''});}
  function addT(s,x,y,size,col,rotD,keys,o){E.push({ty:'t',s:s,x:x,y:y,size:size,col:col,rot:(rotD||0)*Math.PI/180,keys:keys,maxW:(o&&o.maxW)||800,wt:(o&&o.wt)||700,kind:o&&o.kind||''});}
  function dur(s){return cl(0.3+0.075*String(s).length,0.7,1.6)}
  var px=260,py=270;
  if(hasS){var st=S.start,ta=Qd(st.at,0.5),ct=Qd(st.circleTo,1.3);
    addP(scrib(px,py,88),INK1,9,[[0,0.0001,0,0.12],[0,Math.max(ct,0.3),0.12,1]],{kind:'circle'});
    if(st.title)addT(st.title,750,272,62,INK1,-2,[[ta,Qd(st.titleTo,ta+dur(st.title)),0,1]],{maxW:780,kind:'title'});
    if(st.sub){var sa=Qd(st.subAt,ta+1);addT(st.sub,750,346,44,INK2,1,partKeys(st.sub,[sa],sa,sa+dur(st.sub)),{maxW:780,kind:'sub'});}}
  P.forEach(function(p,i){var g=G[i],a=Qd(p.at,0),na=Qd(p.nameTo,a+dur(p.name||'')),name=p.name||'';
    var hasPath=(S.paths||[]).some(function(h){return h.from===i-1&&(h.to===undefined||h.to===i)});
    var arrA=Qd(p.arrowAt,Math.max(0,a-0.5));
    if(i===0&&hasS){var tip0=[g.cx-g.rx*0.47,g.cy-g.ry*0.93];addP(arrow([px+40,py+122],tip0),INK1,9,[[arrA,arrA+0.8,0,1]],{kind:'arrow'});}
    else if(i>0&&!hasPath){var q=G[i-1],P0=[q.cx+g.side*q.rx*0.8,q.cy+q.ry*0.85],tip=[g.bx,g.by-54];addP(arrow(P0,tip),INK1,9,[[arrA,arrA+0.8,0,1]],{kind:'arrow'});}
    var jx=[10,-5,0,8,-8][i%5],maxW=g.rx*1.55,nSz=cl(g.ry*0.49,40,92),dSz=cl(g.ry*0.30,30,56),oSz=cl(g.ry*0.215,26,40);
    var rows=[{k:'name',sz:nSz,h:nSz*1.05}];if(p.detail)rows.push({k:'detail',sz:dSz,h:dSz*1.12});if(p.note)rows.push({k:'note',sz:oSz,h:oSz*1.12});
    var gap=g.ry*0.1,tot=rows.reduce(function(s,r){return s+r.h},0)+gap*(rows.length-1),y=g.cy-tot/2+g.ry*0.02;
    rows.forEach(function(r){r.y=y+r.h/2;y+=r.h+gap;});
    var by={};rows.forEach(function(r){by[r.k]=r});
    addT(name,g.cx+jx,by.name.y,nSz,INK1,-2,[[a,na,0,1]],{maxW:maxW,wt:700,kind:'name'});
    if(p.detail){var da=p.detailAt===undefined?[na+0.1]:[].concat(p.detailAt).map(function(w){return Q(w)}),d0=da[0]===null||da[0]===undefined?na+0.1:da[0];
      addT(p.detail,g.cx+jx*2,by.detail.y,dSz,INK1,-2,partKeys(p.detail,da,d0,d0+dur(p.detail)),{maxW:maxW,kind:'detail'});
      if(p.underlineAt!==undefined&&p.underlineAt!==null){var ua=Q(p.underlineAt),uw=Math.min(maxW,String(p.detail).length*dSz*0.46),uy=by.detail.y+dSz*0.78;
        addP(bowline(g.cx+jx*2-uw/2,uy,g.cx+jx*2+uw/2,uy-8*cl(dSz/56,0.5,1),cl(dSz/56,0.5,1)),INK2,cl(dSz/7,5,8),[[ua,ua+0.55,0,1]],{kind:'underline'});}}
    if(p.note){var oa=Qd(p.noteAt,na+0.8);addT(p.note,g.cx+jx*3,by.note.y,oSz,INK2,1,[[oa,oa+dur(p.note),0,1]],{maxW:maxW,kind:'note'});}});
  L.paths=[];
  (S.paths||[]).forEach(function(h){var i=h.from,j=h.to===undefined?i+1:h.to,a=G[i],b=G[j];if(!a||!b)return;
    var Sx=[a.cx+a.rx*0.93,a.cy+a.ry*0.4],Ex=[b.cx,b.cy-b.ry*(0.72+0.08*Math.max(0,N-3))],lp=loopSubs(Sx,Ex),ta=Qd(h.at,0),ymid=((a.cy+a.ry)+(b.cy-b.ry))/2;
    addP(lp.subs,INK2,10,[[ta,ta+1.1,0,1]],{dash:[26,24],kind:'path'});
    if(h.text){var tz=h.textAt===undefined?null:[].concat(h.textAt).map(function(w){return Q(w)}),t0=tz&&tz[0]!==null?tz[0]:ta+0.8,sz=Math.min(46,Math.max(30,((b.cy-b.ry)-(a.cy+a.ry))*0.5));
      addT(h.text,lp.M[0]-500,ymid,sz,INK2,-3,partKeys(h.text,tz,t0,t0+dur(h.text)),{maxW:760,kind:'ptext'});}
    L.paths.push({a:ta});});
  L.ink=E;
  L.fin=hasF?{a:Qd(S.finish.at,L.end+0.4),text:S.finish.text}:null;
  /* الكاميرا: تبدأ بالخريطة كاملة، ثم تنتقل إلى كل عنصر قبل رسمه بقليل، وتعود إلى الكاملة عند نهاية الكلام */
  var K=[[0,CAMFULL]];
  function focus(y,wd){var hv=wd*16/9,top=cl(y-0.40*hv,-110,MH-hv+220);return [679,top+hv*0.42,wd,0.42];}
  if(hasS){K.push([Math.max(L.hookEnd,0.6)-0.35,focus(330,1050)]);}
  P.forEach(function(p,i){var g=G[i],a=Qd(p.at,0),arrA=Qd(p.arrowAt,Math.max(0,a-0.5));K.push([Math.max(0.2,Math.min(a-0.35,arrA)),focus(g.cy,[1050,970,990,1000,980][i%5])]);
    var hp=(S.paths||[]).filter(function(h){return h.from===i;})[0];
    if(hp&&G[i+1]){K.push([Math.max(0.2,Qd(hp.at,a)-0.25),focus((g.cy+G[i+1].cy)/2,1020)]);}});
  K.sort(function(a,b){return a[0]-b[0]});
  var KK=[K[0]];for(var i=1;i<K.length;i++){if(K[i][0]<=KK[KK.length-1][0]+0.3)KK.pop();KK.push(K[i]);}
  KK.push([L.end,CAMFULL]);L.cam=KK;
  /* حدود التبديل بين الوجه والخريطة (لمعة خفيفة وصوت whoosh) */
  L.bounds=[];L.faces.forEach(function(f){L.bounds.push(f.a);if(f.b<L.end)L.bounds.push(f.b)});L.bounds.push(L.end);
  _TL=L;return L}
var CAMFULL=[679,960,1080,0.5];
function camAt(t){var K=TL().cam,i=0;while(i+1<K.length&&t>=K[i+1][0])i++;var cur=K[i][1];
  if(!i){var c0=cur.slice();c0[2]*=1-0.02*cl(t/2,0,1);return c0}
  var prev=K[i-1][1],k=ease((t-K[i][0])/0.85),c=cur.map(function(v,j){return prev[j]+(v-prev[j])*k});c[2]*=1-0.028*cl((t-K[i][0])/6,0,1);return c}
function faceAt(t){var f=TL().faces;for(var i=0;i<f.length;i++)if(t>=f[i].a&&t<f[i].b)return f[i];return null}

/* ══════ الورقة المطبوعة (تُرسم مرة وتُخزَّن بدقة 1.5×) ══════ */
var PS=1.5, _PAPER=null, _INK=null, _WOB=null, _SVGF=false;
function paper(){if(_PAPER)return _PAPER;var S=STYLE,L=TL(),cv=document.createElement('canvas');cv.width=MW*PS;cv.height=MH*PS;var c=cv.getContext('2d');c.scale(PS,PS);
  c.fillStyle=PAPER;c.fillRect(0,0,MW,MH);
  c.strokeStyle=mix(PAPER,NAV,0.07);c.lineWidth=2;
  for(var x=79;x<MW;x+=150){c.beginPath();c.moveTo(x,0);c.lineTo(x,MH);c.stroke();}for(var y=60;y<MH;y+=150){c.beginPath();c.moveTo(0,y);c.lineTo(MW,y);c.stroke();}
  c.strokeStyle=FRAME_C;c.lineWidth=5;c.strokeRect(34,34,1290,1852);c.lineWidth=2;c.strokeRect(50,50,1258,1820);
  L.geo.forEach(function(g,i){
    blobPath(c,blobPts(g.cx,g.cy,g.rx+26,g.ry+24,g.seed));c.save();c.setLineDash([3,12]);c.strokeStyle=ISL_RING;c.lineWidth=3;c.lineCap='round';c.stroke();c.restore();
    blobPath(c,blobPts(g.cx,g.cy,g.rx,g.ry,g.seed));c.fillStyle=ISL_FILL;c.fill();c.strokeStyle=ISL_STROKE;c.lineWidth=4;c.stroke();
    c.fillStyle=ACC;c.beginPath();c.arc(g.bx,g.by,44,0,6.2832);c.fill();T(c,String(i+1),g.bx,g.by+3,F(56,900),lum(ACC)>0.62?NAV:'#fff');
    drawIcon(c,g.icon,g.ix,g.iy,4,ICON_C);});
  /* بوصلة */
  var cmp=(!S.finish&&L.geo.length>=4);c.save();c.translate(262,cmp?1838:1712);if(cmp)c.scale(0.55,0.55);c.strokeStyle=ISL_STROKE;c.lineWidth=3;c.beginPath();c.arc(0,0,62,0,6.2832);c.stroke();
  c.fillStyle=ISL_FILL;c.beginPath();[[0,-84],[14,-14],[84,0],[14,14],[0,84],[-14,14],[-84,0],[-14,-14]].forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.closePath();c.fill();c.stroke();
  c.fillStyle=ACC;c.beginPath();c.arc(0,0,9,0,6.2832);c.fill();c.restore();
  if(S.start){c.save();c.translate(260,270);c.strokeStyle=ISL_STROKE;c.lineWidth=4;c.beginPath();c.arc(0,-20,30,0,6.2832);c.stroke();c.beginPath();c.moveTo(-52,66);c.quadraticCurveTo(-52,10,0,10);c.quadraticCurveTo(52,10,52,66);c.stroke();c.restore();}
  var M=S.map||{};
  if(M.title)T(c,M.title,1180,118,fitF(M.title,46,820,900),NAV,'right');
  if(M.sub)T(c,M.sub,1180,164,fitF(M.sub,28,820,700),ACC,'right');
  _PAPER=cv;return cv}
/* لفحة اليد: فلتر SVG على طبقة الحبر بمقياس الخريطة (لا بمقياس الشاشة)، فلا «تسبح» الخطوط مع حركة الكاميرا */
function wobbleSetup(){if(_SVGF)return;_SVGF=true;if(!document.getElementById('map-wob')){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('style','position:absolute;left:-9999px');
  s.innerHTML='<filter id="map-wob" filterUnits="userSpaceOnUse" x="0" y="0" width="'+MW*PS+'" height="'+MH*PS+'"><feTurbulence type="fractalNoise" baseFrequency="'+(0.025/PS).toFixed(4)+'" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="'+(4.5*PS)+'"/></filter>';
  (document.body||document.documentElement).appendChild(s);}}
function inkLayers(){if(_INK)return;_INK=document.createElement('canvas');_INK.width=MW*PS;_INK.height=MH*PS;_WOB=document.createElement('canvas');_WOB.width=MW*PS;_WOB.height=MH*PS;wobbleSetup();}

/* ══════ الحبر والقلم ══════ */
function progOf(e,t){var p=0,on=false;e.keys.forEach(function(k){if(t>=k[0]){p=Math.max(p,k[2]+(k[3]-k[2])*cl((t-k[0])/Math.max(.05,k[1]-k[0]),0,1));if(t<k[1]&&k[1]-k[0]>.05)on=true;}});return {p:p,on:on}}
function strokePath(c,e,p){var done=e.len*p,acc=0,end=null;c.save();c.strokeStyle=e.col;c.lineWidth=e.w;c.lineCap='round';c.lineJoin='round';
  e.subs.forEach(function(s){if(acc>=done-0.001)return;var take=Math.min(s.len,done-acc);c.setLineDash(e.dash&&!s.solid?e.dash:[]);c.beginPath();c.moveTo(s.pts[0][0],s.pts[0][1]);end=s.pts[0];
    for(var i=1;i<s.pts.length;i++){if(s.cum[i]<=take){c.lineTo(s.pts[i][0],s.pts[i][1]);end=s.pts[i];}else{var k=(take-s.cum[i-1])/Math.max(0.001,s.cum[i]-s.cum[i-1]),x=lerp(s.pts[i-1][0],s.pts[i][0],k),y=lerp(s.pts[i-1][1],s.pts[i][1],k);c.lineTo(x,y);end=[x,y];break;}}
    c.stroke();acc+=s.len;});c.restore();return end}
function inkText(c,e,p,t){var f=fitF(e.s,e.size,e.maxW,e.wt),w=TW(e.s,f),pad=16,wd=(w+pad*2)*p,pen=null;
  c.save();c.translate(e.x,e.y);c.rotate(e.rot);
  c.beginPath();c.rect(w/2+pad-wd,-e.size*0.95,wd+(p>=1?pad:0),e.size*1.9);c.clip();
  T(c,e.s,0,0,f,e.col,'center');c.restore();
  if(p<1){var lx=w/2+pad-wd,ly=e.size*(0.05+0.16*Math.sin(t*23)),co=Math.cos(e.rot),si=Math.sin(e.rot);pen=[e.x+lx*co-ly*si,e.y+lx*si+ly*co];}
  return pen}
function penDraw(c,x,y,col,sc){c.save();c.translate(x,y);c.rotate(58*Math.PI/180);c.scale(0.82*sc,0.82*sc);
  c.globalAlpha=0.13;c.fillStyle='#000';c.beginPath();c.ellipse(200,34,200,20,0,0,6.2832);c.fill();c.globalAlpha=1;
  c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(34,-9);c.lineTo(34,9);c.closePath();c.fill();
  c.fillStyle='#c9cfda';c.beginPath();c.moveTo(32,-14);c.lineTo(78,-26);c.lineTo(78,26);c.lineTo(32,14);c.closePath();c.fill();
  c.fillStyle=mix(NAV,'#FFFFFF',0.08);rr(c,76,-31,330,62,14);c.fill();c.fillStyle=col;c.fillRect(130,-31,150,62);rr(c,396,-33,52,66,16);c.fill();
  c.globalAlpha=0.28;c.fillStyle='#fff';rr(c,90,-22,300,9,4);c.fill();c.restore()}
function inkAt(t,sc){inkLayers();var L=TL(),c=_INK.getContext('2d'),pen=null;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,_INK.width,_INK.height);c.setTransform(PS,0,0,PS,0,0);
  L.ink.forEach(function(e){var r=progOf(e,t);if(r.p<=0)return;var pp=null;
    if(e.ty==='p'){var end=strokePath(c,e,r.p);if(r.on&&r.p<1&&end)pp=end;}else{pp=inkText(c,e,r.p,t);if(!(r.on&&r.p<1))pp=null;}
    if(pp)pen={x:pp[0],y:pp[1],c:e.col};});
  c.setTransform(1,0,0,1,0,0);
  var w=_WOB.getContext('2d');w.setTransform(1,0,0,1,0,0);w.clearRect(0,0,_WOB.width,_WOB.height);
  try{w.filter='url(#map-wob)';}catch(e){}
  w.drawImage(_INK,0,0);w.filter='none';
  return pen}

/* ══════ طبقة الخريطة بالكاميرا ══════ */
function mapLayer(t){var L=TL(),cm=camAt(t),s=W_/cm[2],hv=cm[2]*16/9,vx=cm[0]-cm[2]/2,vy=cm[1]-hv*cm[3];
  X.fillStyle=NAV;X.fillRect(0,0,W_,H);
  X.save();X.setTransform(s,0,0,s,-vx*s,-vy*s);X.imageSmoothingQuality='high';
  X.save();X.shadowColor='rgba(0,0,0,0.5)';X.shadowBlur=30*s;X.shadowOffsetY=22*s;X.fillStyle=PAPER;X.fillRect(0,0,MW,MH);X.restore();
  X.drawImage(paper(),0,0,MW,MH);
  var pen=inkAt(t,s);X.drawImage(_WOB,0,0,MW,MH);
  if(L.fin&&t>=L.fin.a){var k=eo((t-L.fin.a)/0.4),sc=1+0.2*(1-k),g=GO('finish');X.save();X.globalAlpha=k;X.translate(735+g[0],1808+g[1]);X.scale(sc*g[2],sc*g[2]);
    var f=fitF(L.fin.text,62,740,700),w=Math.max(TW(L.fin.text,f)+80,520);X.fillStyle=PAPER;X.strokeStyle=INK1;X.lineWidth=7;rr(X,-w/2,-56,w,112,18);X.fill();X.stroke();T(X,L.fin.text,0,3,f,INK1);X.restore();}
  if(pen)penDraw(X,pen.x,pen.y,pen.c,1);
  X.restore()}

/* ══════ الوجه والهوك واللمعة ══════ */
var FACE=null, FACEURL=null;
function drawFace(t,sg){var f=pr(t,sg.a,sg.b),z=lerp(sg.z0,sg.z1,f);
  if(!FACE){X.fillStyle='#1b1f2a';X.fillRect(0,0,W_,H);T(X,'وجه المتحدث',540,900,F(70,800),'#8a93a8');return;}
  X.save();try{X.filter=STYLE.faceFilter||'none';}catch(e){}X.translate(540,710);X.scale(z,z);X.translate(-540,-710);X.drawImage(FACE,0,0,W_,H);X.restore();}
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1]}
function sHook(t){var L=TL(),h=STYLE.hook;if(!h||t>=L.hookEnd)return;var o=cl((L.hookEnd-t)/0.2,0,1),g=GO('hook'),
    s=(t<0.35?1.06-0.06*ease(t/0.35):1)*g[2],f=fitF(h[0],94,880,900),f2=h[1]?fitF(h[1],94,880,900):f,lh=94*1.25,n=h[1]?2:1,bh=n*lh+64;
  X.save();X.globalAlpha=o;X.translate(540+g[0],900+bh/2+g[1]);X.scale(s,s);
  X.save();X.shadowColor='rgba(0,0,0,0.42)';X.shadowBlur=50;X.shadowOffsetY=18;X.fillStyle=ACC;rr(X,-480,-bh/2,960,bh,30);X.fill();X.restore();
  var col=lum(ACC)>0.62?NAV:'#fff';T(X,h[0],0,-bh/2+24+lh*0.5+4,f,col);if(h[1])T(X,h[1],0,-bh/2+24+lh*1.5+4,f2,col);X.restore()}
function flash(t){var L=TL(),a=0;L.bounds.forEach(function(b){var d=t-b;if(d>=0&&d<0.14)a=Math.max(a,0.28*(1-d/0.14));});if(a>0){X.save();X.globalAlpha=a;X.fillStyle='#fff';X.fillRect(0,0,W_,H);X.restore();}}
function sceneAt(t){var sg=faceAt(t);if(sg)drawFace(t,sg);else mapLayer(t);sHook(t);flash(t)}

/* ══════ الكابشن: بطاقة داكنة، الكلمة الجارية بلون الهوية، والساخنة على شريحة ══════ */
function caption(t){
  if(CLEAN||!CAPS)return;var q=null;for(var i=0;i<CAPS.length;i++){if(t>=CAPS[i].s)q=CAPS[i];}
  if(!q||t>q.e+0.02||q.hide)return;
  var fs=64+(CAPOFF.fs||0),gap=17,max=940+(CAPOFF.mw||0),sc=CAPOFF.sc===undefined||CAPOFF.sc===null?1:CAPOFF.sc;
  X.save();X.direction='rtl';X.textAlign='center';X.textBaseline='middle';X.font=F(fs,900);
  var rows=[[]],rw=0;
  q.w.forEach(function(w,i){var tx=w.t.replace(/[،,.:]+$/,''),ww=X.measureText(bd(tx)).width+(w.hot?40:10);
    if(rows[rows.length-1].length&&rw+gap+ww>max){rows.push([]);rw=0}rw+=(rows[rows.length-1].length?gap:0)+ww;rows[rows.length-1].push({w:w,t:tx,ww:ww,i:i})});
  var lh=fs*1.38+8,top=1335+(CAPOFF.dy||0),Hh=rows.length*lh,cx0=540+(CAPOFF.dx||0);
  var widths=rows.map(function(r){return r.reduce(function(a,b){return a+b.ww},0)+gap*(r.length-1)});
  var bw=Math.max.apply(null,widths)+60;X.fillStyle=rgba(NAV,0.9*sc);rr(X,cx0-bw/2,top,bw,Hh+28,30);X.fill();top+=14;
  var hotTxt=lum(ACC)>0.62?NAV:'#fff';
  rows.forEach(function(r,n){var px=cx0+widths[n]/2,cy=top+n*lh+lh/2;
    r.forEach(function(o){var w=o.w,nx=o.i+1<q.w.length?q.w[o.i+1].s:q.e+1,cur=t>=w.s-0.03&&t<nx-0.03,said=t>=w.s-0.06;
      X.globalAlpha=said?1:0.45;var cx=px-o.ww/2;
      if(w.hot){X.fillStyle=ACC;rr(X,cx-o.ww/2,cy-lh/2+4,o.ww,lh-8,18);X.fill();}
      X.fillStyle=w.hot?hotTxt:cur?mix(ACC,'#FFFFFF',0.2):'#fff';X.fillText(bd(o.t),cx,cy);px-=o.ww+gap;});});
  X.restore();}

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],P=function(t,ty,low){if(t!==null&&t!==undefined&&isFinite(t))E.push({t:+Math.max(0,t).toFixed(3),ty:ty,low:low||0});};
  P(0.03,'thud');L.bounds.forEach(function(b){P(b,'whoosh')});
  L.ink.forEach(function(e){var a=e.keys[e.keys.length-1][0];if(faceAt(a))return;if(e.kind==='name')P(a,'pop',1);else if(e.kind==='arrow'||e.kind==='path'||e.kind==='circle')P(a,'tick',2);});
  if(L.fin)P(L.fin.a,'ding');
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1);});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}})};

/* ══════ عقد المحرك والمحرر ══════ */
window.init=function(o){CAPS=o.cards;TOTAL=o.total;BODY_END=(o.bodyEnd!==undefined&&o.bodyEnd!==null&&o.bodyEnd>0)?o.bodyEnd:null;_WCACHE={};_TL=null;_PAPER=null;
  window.GFXLIST=OVER?[]:[{id:'hook',label:'مشهد 1 · الهوك',a:0,b:Math.min(TL().hookEnd,TOTAL)}].concat(TL().fin?[{id:'finish',label:'مشهد 2 · لوحة النهاية',a:TL().fin.a,b:TOTAL}]:[]);
  window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});return Promise.resolve();};
window.GFXLIST=[];
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(u){if(!u){FACE=null;FACEURL=null;return Promise.resolve();}if(u===FACEURL)return Promise.resolve();
  return new Promise(function(res){var im=new Image();im.onload=function(){FACE=im;FACEURL=u;res();};im.onerror=function(){console.log('⚠ setFrame: لا أستطيع قراءة '+u);res();};im.src=u;});};
window.needFace=function(t){return !OVER&&!!faceAt(t)};
window.drawScene=function(t){if(OVER){X.clearRect(0,0,W_,H);return;}sceneAt(t)};
window.drawCaption=function(t){caption(t)};
/* في المحرر (__OVERLAY__) الفيديو تحته هو الفريمات النظيفة (--clean) فيرسم المحرك الكابشن وحده على لوحة شفافة */
window.draw=function(t){if(OVER){X.clearRect(0,0,W_,H);caption(t);return;}sceneAt(t);caption(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 — node a13_cover.js <work> --engine ══════
   cover.frame رقم فريم من vfr يُرسم تحت العنوان ومعه خريطة مصغّرة مائلة؛ وبلا frame تُرسم الخريطة نفسها كاملة. */
function loadImg(u){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=u})}
window.cover=async function(){var c=STYLE.cover||{},ttl=c.title||STYLE.hook||['',''],fr=c.frame,img=null,L=TL();
  var cvm=document.createElement('canvas');cvm.width=W_;cvm.height=H;
  var keep=X;X=cvm.getContext('2d');mapLayer(L.end+2);X=keep;   // الخريطة بعد اكتمالها
  if(fr)img=await loadImg('vfr/'+String(fr).padStart(5,'0')+'.jpg');
  if(img){X.fillStyle=NAV;X.fillRect(0,0,W_,H);X.save();try{X.filter='brightness(1.1) contrast(1.04)';}catch(e){}X.translate(540,710);X.scale(1.06,1.06);X.translate(-540,-710);X.drawImage(img,0,0,W_,H);X.restore();
    var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(NAV,0.8));g.addColorStop(0.22,rgba(NAV,0));g.addColorStop(0.54,rgba(NAV,0));g.addColorStop(0.74,rgba(NAV,0.9));g.addColorStop(1,NAV);X.fillStyle=g;X.fillRect(0,0,W_,H);
    X.save();X.translate(190,860);X.rotate(-8*Math.PI/180);X.shadowColor='rgba(0,0,0,0.7)';X.shadowBlur=60;X.shadowOffsetY=26;X.fillStyle='#F8F7F4';rr(X,-134,-240,268,480,16);X.fill();X.shadowColor='transparent';
    X.save();rr(X,-125,-231,250,462,12);X.clip();X.drawImage(cvm,-125,-231,250,462);X.restore();X.restore();
    var m=(STYLE.map||{}).title;if(m){var f=fitF(m,46,820,900),w=TW(m,f)+68;X.fillStyle='#F8F7F4';rr(X,540-w/2,312,w,88,40);X.fill();T(X,m,540,358,f,NAV);}
  }else{X.fillStyle=NAV;X.fillRect(0,0,W_,H);var gg=X.createRadialGradient(540,700,100,540,900,1300);gg.addColorStop(0,rgba(mix(NAV,'#FFFFFF',0.12),1));gg.addColorStop(1,rgba(mix(NAV,'#000000',0.35),1));X.fillStyle=gg;X.fillRect(0,0,W_,H);
    X.save();X.translate(540,700);X.rotate(-2*Math.PI/180);X.shadowColor='rgba(0,0,0,0.6)';X.shadowBlur=50;X.shadowOffsetY=24;X.fillStyle=PAPER;rr(X,-330,-585,660,1170,18);X.fill();X.shadowColor='transparent';
    X.save();rr(X,-324,-579,648,1158,14);X.clip();X.drawImage(cvm,-324,-579,648,1158);X.restore();X.restore();}
  var f1=fitF(ttl[0],108,960,900);X.save();X.shadowColor='rgba(0,0,0,0.6)';X.shadowBlur=26;X.shadowOffsetY=6;T(X,ttl[0],540,fr?1250:1440,f1,'#fff');X.restore();
  if(ttl[1]){var f2=fitF(ttl[1],112,860,900),w2=TW(ttl[1],f2)+88;X.save();X.translate(540,fr?1400:1590);X.rotate(-1.5*Math.PI/180);X.shadowColor='rgba(0,0,0,0.4)';X.shadowBlur=30;X.shadowOffsetY=10;X.fillStyle=ACC;rr(X,-w2/2,-80,w2,160,30);X.fill();X.restore();
    X.save();X.translate(540,fr?1400:1590);X.rotate(-1.5*Math.PI/180);T(X,ttl[1],0,6,f2,lum(ACC)>0.62?NAV:'#fff');X.restore();}
  return C.toDataURL('image/jpeg',0.92);};

/* ستايل «القائمتان المتقابلتان» — عمودان من شرائح بيضاء متقابلة فوق فيديو خلفية: عمود أول يمين (تفعله بيدك) وعمود ثانٍ يسار (يفعله النظام).
   كل صف: شريحة العمود الأول تُشطب وتخفت حين تهبط مقابلتها في العمود الثاني بعلامة ✓. ينتهي بكرت نهاية.
   انسخه إلى <work>/body.js وعدّل كائن STYLE فقط. الدليل: references/compare-style.md.
   ريل فيه خلفية فيديو: فريمات <work>/vfr/%05d.jpg (فريم لكل 1/30 ث) ويرسمه scripts/audio-reel/a06f_render_face.js (لا a06_render.js).
   يعمل بلا كلام (وبكلام أيضاً: أي حقل توقيت يقبل كلمة من الكابشن): caps.json فيه cards فارغة وtotal وbodyEnd بالثواني، وكل التوقيت أرقام ثوانٍ (أو كلمات من الكابشن إن وُجد). */
var STYLE = {
  hook: 'أعمالك اليدوية وبديلها',                // هوك الشاشة: 6 كلمات أو أقل، ظاهر من الفريم الأول (شريحة بلون الهوية)
  headers: [                                     // ترويستا العمودين: الأول يمين الشاشة (RTL) ثم الثاني يسارها
    { text: 'تفعله بيدك', color: '#E5484D' },
    { text: 'يفعله النظام', color: '#1F9D61' }
  ],
  rows: [                                        // من 3 إلى 7 صفوف. right = شريحة العمود الأول (يمين الشاشة) · left = مقابلتها في العمود الثاني (يسار)
    { right: 'ترد على كل رسالة',     left: 'رد آلي فوري' },     /* ⚠ مثال عام لا يصلح للتسليم: اكتب صفوف صاحب الريل بكلامه فقط */
    { right: 'تذكّر كل عميل',        left: 'تذكير تلقائي' },
    { right: 'ترسل الملفات يدوياً',  left: 'تسليم تلقائي' },
    { right: 'تلاحق من تردّد',       left: 'متابعة بعد أيام' }
  ],
  start: 2.6,                                    // لحظة هبوط أول صف في العمود الثاني (ثوانٍ أو كلمة من الكابشن). قبلها يعيش العمود الأول وحده
  every: 1.2,                                    // الفاصل بين الصفوف (ثوانٍ). أو landAt: [..] بأزمنة صريحة لكل صف
  /* landAt: [2.6, 3.8, …]  اختياري: يغلب على start/every */
  pulseGap: 0.25,                                // نبض العمود الأول قبل الهبوط: فاصل بين صف وصف
  pulseEvery: 1.75,                              // يتكرر النبض على الصف كل كذا ثانية حتى يهبط مقابله
  endAt: 8.0,                                    // يخفت كل شيء ويظهر كرت النهاية، ويغيب الهوك. اجعل total في caps.json = endAt + 3.8 تقريباً
  end: { title: ['أعمال يدوية', 'نظام واحد'],   // «A ← B»
         sub: 'احفظ الريل لوقت لاحق' },
  layout: { colW: 390, gap: 200, headerTop: 250, headerH: 125, chipsTop: 410, chipsBottom: 1620, font: 48 },  // gap: فراغ الوسط للمتحدث
  cover: { title: ['أعمالك اليدوية', 'وبديلها'], frame: 1, headers: true }   // frame: رقم فريم من vfr تحت العنوان · headers: ترويستان صغيرتان تحت المتحدث
};

/* ══════ المحرك — لا تحتاج تعديله ══════ */
var OVER=!!window.__OVERLAY__, CLEAN=!!window.__CLEAN__;
var C=document.getElementById('c'), X=C.getContext('2d');
var W_=1080,H=1920;
var _T=window.THEME||{}, FONT=window.FXFONT||_T.font||'Cairo';
function rgb(c){c=String(c).replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
function hex(a){return '#'+a.map(function(v){return ('0'+Math.round(v).toString(16)).slice(-2)}).join('')}
function mix(a,b,k){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v+(y[i]-v)*k}))}
function rgba(c,a){return 'rgba('+rgb(c).join(',')+','+a+')'}
function lum(c){var v=rgb(c);return (0.299*v[0]+0.587*v[1]+0.114*v[2])/255}
var NAV=_T.navy||(_T.bg&&lum(_T.bg)<0.35?_T.bg:'#0B1428'), ACC=_T.acc||'#E07A2E', PAPER=_T.paper||'#F8F7F4';
var CAPS=null, TOTAL=16, BODY_END=null;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0,sc:1};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function back(k){k=cl(k,0,1);var c=2.2;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}   // تتجاوز 1 قليلاً ثم تستقر (overshoot)
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function F(px,w){return (w||900)+' '+Math.round(px)+'px '+FONT}
/* الأرقام داخل النص العربي تُعزل (LRI/PDI) حتى لا ينقلب ترتيب «3 أيام» أو «25–30» في RTL */
var _NUM=/[$€£]?[0-9٠-٩]+(?:(?:[.,:\/]|\s?[–—-]\s?[$€£]?)[0-9٠-٩]+)*[%٪$]?/g;
function bd(s){s=String(s);return (/[؀-ۿ]/.test(s)&&/[0-9٠-٩]/.test(s))?s.replace(_NUM,'\u2066$&\u2069'):s}
function T(c,s,x,y,f,col,al,dir){c.save();c.font=f;c.fillStyle=col;c.textAlign=al||'center';c.textBaseline='middle';c.direction=dir||'rtl';c.fillText(bd(s),x,y);c.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(bd(s)).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>24&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}

/*@@WORDAT@@*/
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}
function Qd(c,d){var v=Q(c);return v===null?d:v}

/* ══════ الهندسة والخط الزمني من STYLE (تُحسب مرة) ══════ */
var _L=null;
/* رموز النص: رقم لاتيني يلتصق بكلمته التالية («3 أيام») فلا ينفصلان بين سطرين */
function toks(s){var w=String(s).split(/\s+/).filter(Boolean),o=[];for(var i=0;i<w.length;i++){if(/^[0-9٠-٩]+([.,:\/–-][0-9٠-٩]+)*[%٪]?$/.test(w[i])&&i+1<w.length){o.push(w[i]+' '+w[i+1]);i++;}else o.push(w[i]);}return o}
/* سطران متوازنان (أقل أقصى عرض) بالحجم px؛ يعيد {lines, wd} */
function wrap2(s,px,wt){var t=toks(s),f=F(px,wt);if(t.length<2)return {lines:[t.join(' ')],wd:TW(t.join(' '),f)};
  var best=null;for(var k=1;k<t.length;k++){var a=t.slice(0,k).join(' '),b=t.slice(k).join(' '),m=Math.max(TW(a,f),TW(b,f));if(!best||m<best.wd-0.5)best={lines:[a,b],wd:m};}return best}
function layout(){if(_L)return _L;var S=STYLE,Lo=S.layout||{},colW=Lo.colW||400,gap=Lo.gap||180,padX=26,padY=15,maxTxt=colW-2*padX,fs0=Lo.font||48,wt=800;
  var rows=S.rows||[],N=rows.length,fs=fs0;
  rows.forEach(function(r){[r.right,r.left].forEach(function(s){var px=fs0;while(px>34&&wrap2(s,px,wt).wd>maxTxt)px-=1;fs=Math.min(fs,px);});});   // حجم واحد لكل الشرائح (أصغر ما يلزم)
  var xs=[540+gap/2+colW/2, 540-gap/2-colW/2], top=Lo.chipsTop||410, bot=Lo.chipsBottom||1620, pitch=(bot-top)/Math.max(N,1), lh=fs*1.2;
  var R=rows.map(function(r,i){var cy=top+pitch*(i+0.5);
    function chip(s,cx){var w=wrap2(s,fs,wt),n=w.lines.length,h=n*lh+2*padY,cw=Math.min(colW,w.wd+2*padX);return {cx:cx,cy:cy,w:cw,h:h,lines:w.lines,lw:w.lines.map(function(l){return TW(l,F(fs,wt))}),n:n};}
    return {a:chip(r.right,xs[0]),b:chip(r.left,xs[1])};});
  var land=S.landAt?S.landAt.map(function(v,i){return Qd(v,0)}):R.map(function(r,i){return Qd(S.start,3)+i*(S.every||1.35)});
  var L={fs:fs,lh:lh,wt:wt,colW:colW,gap:gap,xs:xs,rows:R,land:land,pitch:pitch,hdr:{top:Lo.headerTop||250,h:Lo.headerH||125},
    end:Qd(S.endAt,12.4),pg:S.pulseGap===undefined?0.25:S.pulseGap,pe:S.pulseEvery||1.75};
  _L=L;return L}
/* نبض صف: أكبر قيمة بين نبضاته قبل هبوط مقابله */
function pulseOf(t,i,L){var best=0,k=0;for(;k<40;k++){var t0=L.pg*i+k*L.pe;if(t0>L.land[i])break;var u=(t-t0)/0.55;if(u>=0&&u<=1)best=Math.max(best,Math.sin(Math.PI*u));}return best}

/* ══════ مكونات الرسم ══════ */
function chipBody(c,ch,fill,alpha,sc,glowCol,glow){c.save();c.globalAlpha=alpha;c.translate(ch.cx,ch.cy);c.scale(sc,sc);
  c.shadowColor=glowCol&&glow>0?rgba(glowCol,0.55*glow):'rgba(0,0,0,0.38)';c.shadowBlur=glowCol&&glow>0?10+36*glow:16;c.shadowOffsetY=glowCol&&glow>0?0:6;
  c.fillStyle=fill;rr(c,-ch.w/2,-ch.h/2,ch.w,ch.h,12);c.fill();c.restore()}
function chipText(c,ch,L,alpha,sc,col){c.save();c.globalAlpha=alpha;c.translate(ch.cx,ch.cy);c.scale(sc,sc);var f=F(L.fs,L.wt),y0=-(ch.n-1)*L.lh/2;
  for(var i=0;i<ch.n;i++)T(c,ch.lines[i],0,y0+i*L.lh+2,f,col||NAV,'center');c.restore()}
function strike(c,ch,L,p,alpha,col){if(p<=0)return;c.save();c.globalAlpha=alpha;c.strokeStyle=col;c.lineWidth=6;c.lineCap='round';var y0=ch.cy-(ch.n-1)*L.lh/2;
  for(var i=0;i<ch.n;i++){var w=ch.lw[i]+22,xr=ch.cx+w/2,y=y0+i*L.lh+4;c.beginPath();c.moveTo(xr,y);c.lineTo(xr-w*p,y);c.stroke();}c.restore()}
function check(c,x,y,r,p){c.save();c.translate(x,y);c.scale(p,p);c.fillStyle=(STYLE.headers[1]||{}).color||'#1F9D61';c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(0,0,r,0,6.2832);c.fill();c.stroke();
  c.strokeStyle='#fff';c.lineWidth=5.5;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-r*0.38,r*0.02);c.lineTo(-r*0.1,r*0.32);c.lineTo(r*0.4,-r*0.28);c.stroke();c.restore()}
function header(c,h,cx,L,alpha){var w=L.colW,top=L.hdr.top,ht=L.hdr.h;c.save();c.globalAlpha=alpha;c.shadowColor='rgba(0,0,0,0.4)';c.shadowBlur=18;c.shadowOffsetY=7;c.fillStyle=h.color;rr(c,cx-w/2,top,w,ht,16);c.fill();c.restore();
  c.save();c.globalAlpha=alpha*0.16;c.fillStyle='#fff';rr(c,cx-w/2+6,top+5,w-12,ht*0.42,12);c.fill();c.restore();
  c.save();c.globalAlpha=alpha;T(c,h.text,cx,top+ht/2+4,fitF(h.text,78,w-44,900),'#fff');c.restore()}
function hookPill(c,t,L){var h=STYLE.hook;if(!h)return;var a=1-pr(t,L.end,L.end+0.25);if(a<=0)return;var f=fitF(h,64,880,900),w=TW(h,f)+110,hh=116,cy=150,s=1+0.012*Math.sin(t*2.4);
  c.save();c.globalAlpha=a;c.translate(540,cy);c.scale(s*(0.96+0.04*a),s*(0.96+0.04*a));c.shadowColor='rgba(0,0,0,0.45)';c.shadowBlur=26;c.shadowOffsetY=10;c.fillStyle=ACC;rr(c,-w/2,-hh/2,w,hh,hh/2);c.fill();c.shadowColor='transparent';
  T(c,h,0,5,f,lum(ACC)>0.62?NAV:'#fff');c.restore()}

/* ══════ المشهد ══════ */
var FACE=null, FACEURL=null;
function drawBg(){if(FACE)X.drawImage(FACE,0,0,W_,H);else{X.fillStyle='#10141f';X.fillRect(0,0,W_,H);T(X,'فيديو الخلفية',540,900,F(70,800),'#8a93a8');}}
function sceneAt(t){var L=layout(),S=STYLE,hd=S.headers||[],dim=eo(pr(t,L.end,L.end+0.4)),colA=1-0.88*dim,hdA=1-0.72*dim,GREEN=(hd[1]||{}).color||'#1F9D61',RED=(hd[0]||{}).color||'#E5484D';
  drawBg();
  header(X,hd[0]||{text:'',color:RED},L.xs[0],L,hdA);header(X,hd[1]||{text:'',color:GREEN},L.xs[1],L,hdA);
  L.rows.forEach(function(r,i){var ls=L.land[i],a=r.a,b=r.b;
    /* العمود الأول: نبض قبل الهبوط، ثم شطب وخفوت إلى 55% */
    var pl=pulseOf(t,i,L),dm=eo(pr(t,ls+0.1,ls+0.4)),al=lerp(1,0.55,dm)*colA,sc=1+0.05*pl;
    chipBody(X,a,'#fff',al,sc,RED,pl);
    if(pl>0){X.save();X.globalAlpha=0.55*pl*colA;X.strokeStyle=RED;X.lineWidth=5;X.translate(a.cx,a.cy);X.scale(sc,sc);rr(X,-a.w/2,-a.h/2,a.w,a.h,12);X.stroke();X.restore();}
    chipText(X,a,L,al,sc);
    strike(X,a,L,eo(pr(t,ls+0.12,ls+0.42)),al,RED);
    /* العمود الثاني: شبح فارغ حتى الهبوط، ثم pop مع overshoot وعلامة ✓ */
    var u=pr(t,ls,ls+0.25),gh=(1-eo(pr(t,ls,ls+0.12)))*colA;
    if(gh>0.01){X.save();X.globalAlpha=gh;X.translate(b.cx,b.cy);X.fillStyle='rgba(255,255,255,0.06)';rr(X,-b.w/2,-b.h/2,b.w,b.h,12);X.fill();X.strokeStyle='rgba(255,255,255,0.34)';X.lineWidth=3;X.stroke();X.restore();}
    if(t>=ls){var s2=0.55+0.45*back(u),al2=Math.min(1,u*4)*colA,gl=Math.max(0,1-(t-ls)/0.7);
      chipBody(X,b,'#fff',al2,s2,GREEN,gl);chipText(X,b,L,al2,s2);
      check(X,b.cx-b.w/2+6,b.cy-b.h/2+3,25,Math.min(1,back(pr(t,ls+0.08,ls+0.33)))*colA);}
  });
  /* كرت النهاية */
  if(t>=L.end){var e=S.end||{},u=pr(t,L.end,L.end+0.4),s=(0.88+0.12*back(u))*(1+0.012*Math.sin((t-L.end)*1.7)),al=Math.min(1,u*3),cw=900,ch=330,cy=540;
    X.save();X.globalAlpha=al;X.translate(540,cy);X.scale(s,s);
    X.shadowColor='rgba(0,0,0,0.6)';X.shadowBlur=50;X.shadowOffsetY=20;X.fillStyle=rgba(NAV,0.96);rr(X,-cw/2,-ch/2,cw,ch,40);X.fill();X.shadowColor='transparent';
    X.strokeStyle=rgba(ACC,0.95);X.lineWidth=4;rr(X,-cw/2,-ch/2,cw,ch,40);X.stroke();
    var ta=(e.title||['','']),f=fitF(ta[0]+'      '+ta[1],96,cw-110,900),wA=TW(ta[0],f),wB=TW(ta[1],f),ga=120,tot=wA+ga+wB,xr=tot/2,ty=-ch/2+112;
    T(X,ta[0],xr,ty,f,'#fff','right');T(X,ta[1],xr-wA-ga,ty,f,ACC,'right');
    /* سهم ← مرسوم بين الجزأين (لا حرف، حتى لا تتلاصق الأطراف) */
    var ax=xr-wA-ga/2;X.save();X.strokeStyle=ACC;X.lineWidth=11;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(ax+32,ty+2);X.lineTo(ax-32,ty+2);X.moveTo(ax-8,ty-22);X.lineTo(ax-32,ty+2);X.lineTo(ax-8,ty+26);X.stroke();X.restore();
    X.fillStyle=ACC;rr(X,-70,ty+74,140,9,5);X.fill();
    if(e.sub){var f2=fitF(e.sub,48,cw-190,700),w2=TW(e.sub,f2),ic=30,gp=16,gw=ic+gp+w2,x0=gw/2,sy=ch/2-68;
      T(X,e.sub,x0-ic-gp,sy,f2,PAPER,'right');
      X.save();X.translate(x0-ic,sy-20);X.fillStyle=ACC;X.beginPath();X.moveTo(0,0);X.lineTo(ic,0);X.lineTo(ic,40);X.lineTo(ic/2,29);X.lineTo(0,40);X.closePath();X.fill();X.restore();}
    X.restore();}
  hookPill(X,t,L);
}

/* ══════ المؤثرات ══════ */
window.sfxEvents=function(){var L=layout(),E=[],P=function(t,ty){if(t!==null&&t!==undefined&&isFinite(t))E.push({t:+Math.max(0,t).toFixed(3),ty:ty});};
  P(L.land[0]-0.08,'whoosh');L.land.forEach(function(t){P(t,'pop');P(t+0.07,'tick');});
  P(L.end-0.1,'whoosh');P(L.end,'ding');
  return E.sort(function(a,b){return a.t-b.t})};

/* ══════ عقد المحرك والمحرر ══════ */
window.init=function(o){CAPS=o.cards||[];TOTAL=o.total;BODY_END=(o.bodyEnd!==undefined&&o.bodyEnd!==null&&o.bodyEnd>0)?o.bodyEnd:null;_WCACHE={};_L=null;window.GFXLIST=[];return Promise.resolve();};
window.GFXLIST=[];
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(u){if(!u){FACE=null;FACEURL=null;return Promise.resolve();}if(u===FACEURL)return Promise.resolve();
  return new Promise(function(res){var im=new Image();im.onload=function(){FACE=im;FACEURL=u;res();};im.onerror=function(){console.log('⚠ setFrame: لا أستطيع قراءة '+u);res();};im.src=u;});};
window.needFace=function(t){return !OVER};
window.drawScene=function(t){if(OVER){X.clearRect(0,0,W_,H);return;}sceneAt(t)};
window.drawCaption=function(t){};          // لا كلام ولا كابشن في هذا الستايل
/* في المحرر (__OVERLAY__) الفيديو تحته هو الفريمات النظيفة (--clean) فلا يُرسم فوقها شيء */
window.draw=function(t){if(OVER){X.clearRect(0,0,W_,H);return;}sceneAt(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 — node a13_cover.js <work> --engine ══════
   عنوان من سطرين فوق فريم الخلفية (cover.frame من vfr)، وتحت المتحدث ترويستا العمودين. بلا كابشن. أهم المحتوى داخل مركز 4:5 (y 285–1635). */
function loadImg(u){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=u})}
window.cover=async function(){var c=STYLE.cover||{},ttl=c.title||[STYLE.hook||'',''],fr=c.frame||1,img=await loadImg('vfr/'+String(fr).padStart(5,'0')+'.jpg'),L=layout(),hd=STYLE.headers||[];
  X.fillStyle=NAV;X.fillRect(0,0,W_,H);if(img)X.drawImage(img,0,0,W_,H);
  var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(NAV,0.88));g.addColorStop(0.18,rgba(NAV,0.55));g.addColorStop(0.42,rgba(NAV,0));g.addColorStop(0.72,rgba(NAV,0.1));g.addColorStop(0.9,rgba(NAV,0.85));g.addColorStop(1,NAV);X.fillStyle=g;X.fillRect(0,0,W_,H);
  var f1=fitF(ttl[0],200,940,900);X.save();X.shadowColor='rgba(0,0,0,0.7)';X.shadowBlur=30;X.shadowOffsetY=8;T(X,ttl[0],540,430,f1,'#fff');X.restore();
  if(ttl[1]){var f2=fitF(ttl[1],128,820,900),w2=TW(ttl[1],f2)+100;X.save();X.translate(540,615);X.rotate(-1.5*Math.PI/180);X.shadowColor='rgba(0,0,0,0.5)';X.shadowBlur=30;X.shadowOffsetY=10;X.fillStyle=ACC;rr(X,-w2/2,-95,w2,190,38);X.fill();X.shadowColor='transparent';T(X,ttl[1],0,6,f2,lum(ACC)>0.62?NAV:'#fff');X.restore();}
  if(c.headers!==false&&hd.length>1){var bw=440,bh=118,y=1360;[[hd[0],540+20+bw/2],[hd[1],540-20-bw/2]].forEach(function(p){X.save();X.shadowColor='rgba(0,0,0,0.55)';X.shadowBlur=24;X.shadowOffsetY=8;X.fillStyle=p[0].color;rr(X,p[1]-bw/2,y-bh/2,bw,bh,18);X.fill();X.shadowColor='transparent';T(X,p[0].text,p[1],y+4,fitF(p[0].text,70,bw-40,900),'#fff');X.restore();});}
  return C.toDataURL('image/jpeg',0.92);};

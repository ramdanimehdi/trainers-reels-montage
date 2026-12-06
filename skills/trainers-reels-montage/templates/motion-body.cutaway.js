/* ستايل «المقطع الجانبي» لريل الموشن من الصوت — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   رسمة مقطعية ثنائية الأبعاد واحدة متصلة: أنبوب يجري من مصدر (يمين) إلى هدف (يسار) داخل خندق، وفيه من 2 إلى 8 «ثغرات»
   يتسرّب منها الناس. تتنقل الكاميرا إلى كل ثغرة عند ذكرها، فيهبط مشبك يسدّها عند كلمة الحل، ثم تعود الكاميرا إلى المشهد العام.
   الدليل: references/cutaway-style.md.
   التوقيت من الكلام: كل «at» كلمة من الكابشن، أو ['كلمة', بعد-كلمة-أخرى]، أو رقم بالثواني. */
var STYLE = {
  hook: ['4 ثغرات تُفرغ', 'طلبات متجرك'],        // هوك الشاشة: سطر داخل شريحة ثم سطر عادي (6 كلمات أو أقل)
  startAt: 'خذ',                                  // الكلمة التي ينتهي عندها الهوك ويبدأ القلم برسم المسار
  warnAt: 'ثغرات',                                // اختياري: تظهر عندها علامات التحذير المرقّمة على كل الثغرات
  draw: { text: 'خذ ورقة وارسم معي' },            // اختياري (null يحذفه): شريحة + قلم يرسم المسار
  source: { label: 'الزيارة', icon: 'tank' },     // بداية المسار: icon = tank | phone
  target: { label: 'الطلب', icon: 'shop' },       // نهايته: icon = house | shop
  unit: ['الثغرة', 'من'],                         // شارة «الثغرة 2 من 4»؛ أو unit: null بلا شارة
  spots: [                                         // الثغرات بترتيب الكلام (2 إلى 8): الأولى والأخيرة على الجدارين والبقية في القاع
    { name: 'صفحة المنتج', at: 'الأولى', fixAt: 'بالنتيجة', fix: 'وصف يبدأ بالنتيجة',
      lines: [{ at: 'يشاهد', text: 'زار المنتج ولم يشترِ' }],
      items: [{ type: 'swap', at: ['لأن', 'يشاهد'], label: 'وصف المنتج', wrong: ['يتحدث عن متجرك', 'لا عن حاجته'], right: ['النتيجة التي يريدها', 'هي أول سطر'], swapAt: 'بالنتيجة' }] },
    { name: 'السلة', at: 'الثانية', fixAt: 'تذكير', fix: 'تذكير آلي بعد ساعة',
      lines: [{ at: 'أضاف', text: 'أضاف للسلة… ثم نسي' }, { at: 'ذكّره', text: 'ذكّره قبل أن ينسى' }],
      items: [{ type: 'msg', at: 'برسالة', text: 'رسالة تذكير', icon: 'bell' }, { type: 'msg', at: 'ساعة', text: 'بعد ساعة واحدة', icon: 'mail' }] },
    { name: 'الدفع', at: 'الثالثة', fixAt: 'المعروفة', fix: 'طرق دفع يعرفها',
      lines: [{ at: 'وصل', text: 'وصل للدفع… وغادر' }],
      items: [{ type: 'bubble', at: ['لأن', 'وصل'], until: 'اعرض', text: 'طريقة دفع غريبة', sub: 'فغادر', ok: false },
              { type: 'bubble', at: 'اعرض', text: 'الطرق المعروفة', sub: 'يُكمل الدفع', ok: true }] },
    { name: 'ما بعد الشراء', at: 'الرابعة', fixAt: 'تأكيد', fix: 'تأكيد وتتبّع للطلب',
      lines: [{ at: 'اشترى', text: 'اشترى… ولا يعرف ماذا بعد' }],
      items: [{ type: 'speech', at: 'ماذا', until: 'أرسل', text: 'هل وصل طلبي؟' },
              { type: 'flow', nodes: [{ at: 'رسالة', text: 'شراء', icon: 'person' }, { at: 'تأكيد', text: 'تأكيد', icon: 'check', tone: 'acc' }, { at: 'وتتبع', text: 'تتبّع', icon: 'step', tone: 'navy' }] }],
      recover: { at: 'وتتبع' } }                  // اختياري، للثغرة الأولى والأخيرة فقط: أنبوب يرجّع المتسرّبين
  ],
  asides: [                                        // مشاهد جانبية اختيارية بين الثغرات (أو أخيرة): نفس lines وitems
    { from: 'لن', cam: 'hold',                    // cam: 'hold' تبقى الكاميرا، 'wide' تعود إلى المشهد العام
      lines: [{ at: 'لن', until: 'ركب', text: 'لن تراسل كل زائر بيدك' }, { at: 'ركب', text: 'الأتمتة ترسل مكانك' }],
      items: [{ type: 'gears', at: 'ركب' }, { type: 'chip', at: 'تعمل', text: 'تعمل وأنت مشغول' }] },
    { from: 'هكذا', cam: 'wide',
      lines: [],
      items: [{ type: 'chip', at: 'هكذا', until: 'بل', text: 'ليس ساعات وتنتهي', size: 64, y: 320 },
              { type: 'chip', at: 'بل', text: 'نظام يعمل', size: 80, tone: 'acc', y: 310 },
              { type: 'chip', at: 'قبل', text: 'قبل الطلب', x: 790, y: 455, size: 46 },
              { type: 'chip', at: 'وبعده', text: 'وبعده', x: 290, y: 455, size: 46 }] }
  ],
  night: { from: 'بل', back: 'احفظ' },            // اختياري: يهبط الليل بين الكلمتين ثم يعود النهار قبل لقطة الحفظ
  save: { at: 'احفظ', title: 'احفظ الرسمة', altAt: null, alt: '', rows: null },   // rows: null = نص fix من كل ثغرة، أو قائمة نصوص
  cover: { title: ['4 ثغرات', 'تُفرغ طلبات متجرك'], pill: 'احفظ الرسمة قبل متجرك' }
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
var NAV=_T.navy||(_T.bg&&lum(_T.bg)<0.35?_T.bg:'#1A2A4A'), ACC=_T.acc||'#E8610A', ACC2=mix(ACC,'#FFFFFF',0.18), PAP='#F8F7F4', RED='#E5484D', GRN='#22A565', YEL='#FFC83D';
/* ألوان العالم: من theme.json (اختيارياً water وsky وearth وgrass) وإلا مشتقة من الهوية */
var WATER=_T.water||'#4FA9E0', SKYT=_T.sky||mix(WATER,'#FFFFFF',0.9), SKYB=mix(SKYT,WATER,0.16), EARTH=_T.earth||mix(ACC,'#B8895C',0.8), GRASS=_T.grass||'#97CF7C';
var CASE=mix(NAV,WATER,0.5), PPL=mix(NAV,WATER,0.2), NIGHT0=mix(NAV,'#000000',0.15), NIGHT1=mix(NAV,'#5577C0',0.22);
var CAPS=null, TOTAL=30, BODY_END=29;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function back(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.70158;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function hsh(a,b){var h=Math.sin(a*127.1+(b||0)*311.7)*43758.5453;return h-Math.floor(h)}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function F(px,w){return (w||900)+' '+Math.round(px)+'px '+FONT}
function T(s,x,y,f,col,al,dir){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction=dir||'rtl';X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(s).width;X.restore();return w}
function fitP(s,px,maxw,wt){while(px>26&&TW(s,F(px,wt))>maxw)px-=2;return px}
function fitF(s,px,maxw,wt){return F(fitP(s,px,maxw,wt),wt)}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=cl(k,0,1);fn();X.restore();}
function sh(b,o,a){X.shadowColor=rgba(mix(NAV,'#000000',0.4),a);X.shadowBlur=b;X.shadowOffsetY=o}
function nsh(){X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0}
function pill(cx,cy,txt,px,bg,fg,h,maxw){var f=fitF(txt,px,(maxw||940)-60),w=TW(txt,f)+60;h=h||px*1.75;X.save();sh(22,8,0.2);X.fillStyle=bg;rr(cx-w/2,cy-h/2,w,h,h/2);X.fill();nsh();X.restore();T(txt,cx,cy+px*0.08,f,fg);return w}
function pop(t,a,b,cx,cy,fn){var k=back(pr(t,a-0.08,a+0.3)),o=b?1-pr(t,b-0.22,b):1;if(k<=0||o<=0)return;X.save();X.globalAlpha*=cl(o,0,1);X.translate(cx,cy);X.scale(k,k);fn();X.restore();}
function mark(x,y,r,ok){X.save();X.translate(x,y);X.fillStyle=ok?GRN:RED;X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();X.strokeStyle='#fff';X.lineWidth=r*0.24;X.lineCap='round';X.lineJoin='round';X.beginPath();
  if(ok){X.moveTo(-r*0.45,0);X.lineTo(-r*0.1,r*0.34);X.lineTo(r*0.48,-r*0.34);}else{X.moveTo(-r*0.36,-r*0.36);X.lineTo(r*0.36,r*0.36);X.moveTo(r*0.36,-r*0.36);X.lineTo(-r*0.36,r*0.36);}X.stroke();X.restore();}
function person(x,y,r){X.beginPath();X.arc(x,y-r*0.55,r*0.58,0,6.2832);X.fill();X.beginPath();X.moveTo(x-r,y+r);X.quadraticCurveTo(x-r,y+r*0.02,x,y+r*0.02);X.quadraticCurveTo(x+r,y+r*0.02,x+r,y+r);X.closePath();X.fill();}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}

/* ══════ هندسة العالم: الخندق والأنبوب يُحسبان من عدد الثغرات ══════ */
var GW=null, V=330, GAP=0.2;
function GEO(){if(GW)return GW;
  var N=STYLE.spots.length,PY=748,BY=1932,GX=170,m=N<2?N:N-2,B=Math.max(520,m>0?GX*(m-1)+260:520),xR=1270,xL=xR-B,xRt=xR+178,xLt=xL-192;
  var PIPE=[[xRt+172,PY],[xRt,PY],[xR,BY],[xL,BY],[xLt,PY],[xLt-178,PY]],SEG=[],LEN=0,i;
  for(i=0;i<PIPE.length-1;i++){var a=PIPE[i],b=PIPE[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]);SEG.push({a:a,b:b,s:LEN,d:d,ang:Math.atan2(b[1]-a[1],b[0]-a[0])});LEN+=d;}
  function mk(n,seg,k,kind,inw){var g=SEG[seg];return {n:n,s:g.s+g.d*k,x:lerp(g.a[0],g.b[0],k),y:lerp(g.a[1],g.b[1],k),ang:g.ang,kind:kind,inw:inw};}
  var LK=[],xc=(xR+xL)/2;
  if(N>=2){LK.push(mk(0,1,0.45,'slope',-1));for(i=0;i<m;i++)LK.push(mk(i+1,2,(xR-(xc+((m-1)/2-i)*GX))/B,'bottom',0));LK.push(mk(N-1,3,0.55,'slope',1));}
  else LK.push(mk(0,2,0.5,'bottom',0));
  var left=PIPE[5][0]-140,right=PIPE[0][0]+174;
  GW={PIPE:PIPE,SEG:SEG,LEN:LEN,LK:LK,xR:xR,xL:xL,xRt:xRt,xLt:xLt,left:left,right:right,cx:(left+right)/2,zw:Math.min(0.6,1060/(right-left)),
    TP:[[left-1400,810],[xLt-52,810],[xL-62,1995],[xR+68,1995],[xRt+52,810],[right+1400,810]]};
  return GW;}
function atS(s){var g=GEO(),S_=g.SEG;for(var i=0;i<S_.length;i++){var q=S_[i];if(s<=q.s+q.d||i===S_.length-1){var k=cl((s-q.s)/q.d,0,1);return [lerp(q.a[0],q.b[0],k),lerp(q.a[1],q.b[1],k),q.ang];}}}
function groundY(x){var P=GEO().TP;if(x<=P[0][0])return P[0][1];for(var i=1;i<P.length;i++){if(x<=P[i][0])return lerp(P[i-1][1],P[i][1],(x-P[i-1][0])/(P[i][0]-P[i-1][0]));}return P[P.length-1][1];}

/* ══════ الخط الزمني من STYLE ══════ */
var _TL=null;
function TL(){if(_TL)return _TL;var S_=STYLE,g=GEO(),L={};
  L.start=Q(S_.startAt);L.warn=(S_.warnAt===undefined||S_.warnAt===null)?L.start:Q(S_.warnAt);
  L.save=Q(S_.save.at)-0.15;
  L.sp=S_.spots.map(function(s,i){var at=Q(s.at);return {kind:'spot',i:i,s:s,at:at,fix:Q(s.fixAt)+0.1,cam:at-(i?0.45:0.35),a:at-0.5,k:g.LK[i]};});
  L.as=(S_.asides||[]).map(function(d,j){return {kind:'aside',j:j,s:d,a:Q(d.from)-0.1,wide:d.cam==='wide'};});
  var ST=L.sp.concat(L.as).sort(function(p,q){return p.a-q.a});
  ST.forEach(function(s,i){var nx=ST[i+1];s.b=nx?nx.a:L.save-0.1;if(s.kind==='aside'&&s.s.to!==undefined&&s.s.to!==null)s.b=Math.min(s.b,Q(s.s.to));});
  L.st=ST;
  /* السطور والعناصر لكل مشهد */
  ST.forEach(function(st){var d=st.s;
    st.lines=(d.lines||[]).map(function(l){return {a:Q(l.at),u:(l.until===undefined||l.until===null)?null:Q(l.until)-0.05,text:l.text,px:l.px||68,tone:l.tone};}).sort(function(p,q){return p.a-q.a});
    st.lines.forEach(function(l,i){var nx=st.lines[i+1];if(l.u===null)l.u=nx?nx.a-0.03:st.b;});
    st.items=(d.items||[]).map(function(it){var o={};for(var k in it)o[k]=it[k];
      if(o.type==='flow'){o.nodes=it.nodes.map(function(n,i){var q={};for(var k2 in n)q[k2]=n[k2];q.a=Q(n.at);q.u=(n.until===undefined||n.until===null)?null:Q(n.until)-0.05;return q;});
        o.a=Math.min.apply(null,o.nodes.map(function(n){return n.a}));o.nodes.forEach(function(n,i){if(n.u===null)n.u=st.b;});}
      else o.a=Q(it.at);
      o.u=(it.until===undefined||it.until===null)?st.b:Q(it.until)-0.05;
      o.h={msg:96,bubble:152,swap:200,speech:250,chip:(it.size||44)*1.75,flow:210,gears:270}[o.type]||100;
      return o;}).sort(function(p,q){return p.a-q.a});
    var placed=[];st.items.forEach(function(it){if(it.y!==undefined){placed.push(it);return;}
      var y=440+it.h/2,again=true,guard=0;while(again&&guard++<40){again=false;placed.forEach(function(p){if(p.a<it.u-0.01&&it.a<p.u-0.01&&Math.abs(p.y-y)<(p.h+it.h)/2+16){y=p.y+(p.h+it.h)/2+16;again=true;}});}
      it.y=y;placed.push(it);
      if(y+it.h/2>1050)console.log('⚠ عناصر كثيرة في مشهد واحد: «'+(it.text||it.type)+'» تنزل إلى '+Math.round(y)+' — قصّر أو أخّر الظهور');});
  });
  /* فحص: عنصر يظهر خارج مشهده يعني أن الكلمة تكررت في الكابشن فوُجد ظهورها الأول؛ استعمل ['كلمة','بعد'] */
  ST.forEach(function(st){st.lines.forEach(function(l){if(l.a<st.a-0.3||l.a>st.b)console.log('⚠ سطر «'+l.text+'» خارج مشهده: الكلمة تكررت؟ استعمل [كلمة, بعد]');});
    st.items.forEach(function(it){if(it.a<st.a-0.3||it.a>st.b)console.log('⚠ عنصر «'+(it.text||it.type)+'» خارج مشهده: الكلمة تكررت؟ استعمل [كلمة, بعد]');});});
  L.draw=S_.draw?{text:S_.draw.text,a:(S_.draw.at===undefined?L.start:Q(S_.draw.at)),b:(S_.draw.until===undefined?null:Q(S_.draw.until))}:null;
  /* مفاتيح الكاميرا [الزمن, x, y, تقريب, ارتفاع الشاشة] */
  var K=[[0,g.cx,1290,g.zw,920,'w']];
  L.sp.forEach(function(sp){var P=sp.k,c=P.kind==='bottom'?[P.x,1900,1.45,1090]:[P.x+P.inw*30,P.y,1.3,sp.s.recover?900:1000];K.push([sp.cam].concat(c).concat(['s']));});
  L.as.forEach(function(as){if(as.wide)K.push([as.a+0.1,g.cx,1290,g.zw,915,'w']);});
  K.push([L.save-0.05,g.cx,1340,g.zw*0.83,1064+Math.max(0,rowsOf().length-5)*34,'v']);
  K.sort(function(p,q){return p[0]-q[0]});L.cam=K;
  if(L.draw&&L.draw.b===null)L.draw.b=K[1][0];
  /* نوافذ المشهد العام: تظهر فيها علامات التحذير المرقّمة للثغرات غير المسدودة */
  L.wins=[];if(L.warn<K[1][0]-0.3)L.wins.push({a:L.warn,b:K[1][0],stag:0.13,lead:0});
  K.forEach(function(c,i){if(i>0&&c[5]==='w'&&K[i+1])L.wins.push({a:c[0]+0.2,b:K[i+1][0],stag:0.35,lead:0.35});});
  L.night=S_.night?{a:Q(S_.night.from)+0.2,b:Q(S_.night.back)-1.2}:null;
  _TL=L;return L;}
function FIX(){if(window.__COVER)return GEO().LK.map(function(){return 999});return TL().sp.map(function(s){return s.fix});}

/* ══════ الكاميرا ══════ */
function camAt(t){var K=TL().cam,c=K[0].slice(1,5);for(var i=1;i<K.length;i++){var k=ease(pr(t,K[i][0]-0.25,K[i][0]+0.75));if(k<=0)break;c=c.map(function(v,j){return lerp(v,K[i][j+1],k)});}
  return {x:c[0]+Math.sin(t*0.37)*5,y:c[1]+Math.cos(t*0.29)*4,z:c[2]*(1+0.006*Math.sin(t*0.5)),ay:c[3]};}
var CAM=null;
function S(wx,wy){return [(wx-CAM.x)*CAM.z+540,(wy-CAM.y)*CAM.z+CAM.ay]}

/* ══════ السماء (ثابتة على الشاشة) والليل ══════ */
function night(t){var n=TL().night;if(!n||window.__COVER)return 0;return ease(pr(t,n.a,n.a+0.9))*(1-ease(pr(t,n.b,n.b+1.0)));}
function sky(t){
  var n=night(t),g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(SKYT,NIGHT0,n));g.addColorStop(0.6,mix(SKYB,NIGHT1,n));g.addColorStop(1,mix(SKYB,NIGHT1,n));
  X.fillStyle=g;X.fillRect(0,0,W_,H);
  if(n>0.05){for(var i=0;i<70;i++){var sx=hsh(i,1)*W_,sy=hsh(i,2)*900;A(n*(0.35+0.65*Math.abs(Math.sin(t*2+i))),function(){X.fillStyle='#fff';X.beginPath();X.arc(sx,sy,2+2*hsh(i,3),0,6.2832);X.fill();});}}
  var sx=146,sy=148+n*40;
  A(1-n,function(){var r=X.createRadialGradient(sx,sy,20,sx,sy,190);r.addColorStop(0,'rgba(255,214,102,0.55)');r.addColorStop(1,'rgba(255,214,102,0)');X.fillStyle=r;X.fillRect(sx-190,sy-190,380,380);
    X.fillStyle='#FFD45E';X.beginPath();X.arc(sx,sy,62,0,6.2832);X.fill();X.strokeStyle='#F4B93A';X.lineWidth=6;X.lineCap='round';X.setLineDash([2,20]);X.lineDashOffset=-t*14;X.beginPath();X.arc(sx,sy,88,0,6.2832);X.stroke();X.setLineDash([]);});
  A(n,function(){X.fillStyle='#F4F1DE';X.beginPath();X.arc(sx,sy,58,0,6.2832);X.fill();X.fillStyle=mix(SKYT,NIGHT0,n);X.beginPath();X.arc(sx+28,sy-14,50,0,6.2832);X.fill();});
  (window.NOCLOUD?[]:[[0.12,1180,1.0,13],[0.55,120,0.75,9],[0.83,520,0.62,7]]).forEach(function(c,i){var cx=((c[0]*1500+t*c[3])%1500)-200,cy=[200,640,118][i];
    X.save();X.globalAlpha=lerp(0.95,0.16,n);X.translate(cx,cy);X.scale(c[2],c[2]);X.fillStyle='#fff';rr(-90,-8,190,58,29);X.fill();X.beginPath();X.arc(-28,-6,40,0,6.2832);X.arc(30,-16,52,0,6.2832);X.fill();X.restore();});
}

/* ══════ الأرض والمصدر والهدف (إحداثيات العالم) ══════ */
function terrain(){var g=GEO(),P=g.TP,i;
  X.beginPath();P.forEach(function(p,i){i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1])});X.lineTo(P[5][0],4600);X.lineTo(P[0][0],4600);X.closePath();
  var gr=X.createLinearGradient(0,800,0,3200);gr.addColorStop(0,mix(EARTH,'#FFFFFF',0.14));gr.addColorStop(0.45,EARTH);gr.addColorStop(1,mix(EARTH,NAV,0.4));X.fillStyle=gr;X.fill();
  X.save();X.clip();var x0=P[0][0]+700,wd=P[5][0]-P[0][0]-1400;for(i=0;i<420;i++){var x=x0+hsh(i,5)*wd,y=830+hsh(i,6)*2300;X.fillStyle=i%3?rgba(mix(EARTH,NAV,0.55),0.2):'rgba(255,240,215,0.22)';X.beginPath();X.arc(x,y,5+hsh(i,7)*13,0,6.2832);X.fill();}X.restore();
  X.lineJoin='round';X.lineCap='round';X.strokeStyle=GRASS;X.lineWidth=26;X.beginPath();P.forEach(function(p,i){i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1])});X.stroke();
  [[g.right+106,800,1],[g.left-70,800,0.9],[g.right+46,800,0.65]].forEach(function(b){X.save();X.translate(b[0],b[1]);X.scale(b[2],b[2]);X.fillStyle=mix(EARTH,NAV,0.45);X.fillRect(-9,-70,18,70);X.fillStyle=mix(GRASS,NAV,0.12);X.beginPath();X.arc(0,-100,52,0,6.2832);X.arc(-36,-72,34,0,6.2832);X.arc(38,-74,36,0,6.2832);X.fill();X.restore();});
}
function sourceIcon(t){var g=GEO(),ic=(STYLE.source||{}).icon||'tank';X.save();X.translate(g.PIPE[0][0]-1620,0);
  if(ic==='phone'){X.fillStyle=CASE;X.fillRect(1640,780,22,30);X.fillRect(1748,780,22,30);X.fillStyle=NAV;rr(1630,560,150,232,26);X.fill();X.fillStyle='#fff';rr(1642,582,126,178,14);X.fill();X.fillStyle=ACC;rr(1652,592,106,56,10);X.fill();X.fillStyle=rgba(NAV,0.18);rr(1652,662,106,12,6);X.fill();rr(1652,686,80,12,6);X.fill();X.fillStyle=PPL;for(var j=0;j<3;j++)person(1672+j*34,736+Math.sin(t*3+j)*3,9);}
  else{X.fillStyle=CASE;X.fillRect(1640,780,22,30);X.fillRect(1748,780,22,30);
    X.fillStyle=mix(WATER,'#FFFFFF',0.88);rr(1618,612,176,172,18);X.fill();X.save();rr(1618,612,176,172,18);X.clip();X.fillStyle=WATER;var wy=648+Math.sin(t*2)*4;X.fillRect(1618,wy,176,160);X.restore();
    X.strokeStyle=CASE;X.lineWidth=10;rr(1618,612,176,172,18);X.stroke();
    X.fillStyle=PPL;for(var i=0;i<7;i++)person(1644+((i*53)%128),680+((i*37)%78)+Math.sin(t*3+i)*5,11);}
  X.restore();}
function targetIcon(t){var g=GEO(),ic=(STYLE.target||{}).icon||'house';X.save();X.translate(g.PIPE[5][0]-170,0);
  if(ic==='shop'){X.fillStyle=PAP;rr(36,668,138,140,14);X.fill();X.strokeStyle=NAV;X.lineWidth=8;rr(36,668,138,140,14);X.stroke();
    X.fillStyle=NAV;rr(84,730,42,78,8);X.fill();X.fillStyle=mix(ACC,'#FFFFFF',0.3);rr(138,700,24,26,6);X.fill();
    for(var i=0;i<5;i++){X.fillStyle=i%2?PAP:ACC;X.beginPath();X.moveTo(20+i*34,616);X.lineTo(54+i*34,616);X.lineTo(60+i*34,672);X.lineTo(14+i*34,672);X.closePath();X.fill();}
    X.strokeStyle=NAV;X.lineWidth=7;X.lineJoin='round';X.beginPath();X.moveTo(20,616);X.lineTo(190,616);X.lineTo(200,672);X.lineTo(10,672);X.closePath();X.stroke();
    X.strokeStyle=GRN;X.lineWidth=11;X.lineCap='round';X.beginPath();X.moveTo(150,600);X.lineTo(166,584);X.lineTo(192,614);X.stroke();}
  else{X.fillStyle=PAP;rr(30,648,150,160,16);X.fill();X.strokeStyle=NAV;X.lineWidth=8;rr(30,648,150,160,16);X.stroke();
    X.fillStyle=ACC;X.beginPath();X.moveTo(14,660);X.lineTo(105,580);X.lineTo(196,660);X.closePath();X.fill();
    X.strokeStyle=NAV;X.lineWidth=7;X.beginPath();X.moveTo(105,586);X.lineTo(105,508);X.stroke();X.fillStyle=GRN;var f=Math.sin(t*4)*6;X.beginPath();X.moveTo(105,508);X.quadraticCurveTo(140,500+f,176,522);X.quadraticCurveTo(140,534-f,105,546);X.closePath();X.fill();
    X.strokeStyle=GRN;X.lineWidth=13;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(70,730);X.lineTo(96,756);X.lineTo(142,700);X.stroke();}
  X.restore();}
function pipePath(){var P=GEO().PIPE;X.beginPath();X.moveTo(P[0][0],P[0][1]);for(var i=1;i<P.length-1;i++){var p=P[i],n=P[i+1];X.arcTo(p[0],p[1],n[0],n[1],46);}var l=P[P.length-1];X.lineTo(l[0],l[1]);}
function pipe(){X.save();X.lineJoin='round';X.lineCap='butt';pipePath();X.strokeStyle=CASE;X.lineWidth=62;X.stroke();pipePath();X.strokeStyle=mix(WATER,'#FFFFFF',0.82);X.lineWidth=49;X.stroke();pipePath();X.strokeStyle=mix(WATER,'#FFFFFF',0.25);X.lineWidth=34;X.stroke();X.restore();}

/* ══════ الناس: يجرون في الأنبوب ويتسرّبون من الثغرات المفتوحة ══════ */
function people(t){var g=GEO(),fx=FIX(),LK=g.LK,PRE=g.LEN/V+1.5,i0=Math.max(0,Math.floor((t+PRE-g.LEN/V-2.2)/GAP));
  for(var i=i0;;i++){var sp=-PRE+i*GAP;if(sp>t)break;var s=V*(t-sp),lost=null,tau=0;
    for(var k=0;k<LK.length;k++){var L=LK[k];if(s<L.s)break;var tk=sp+L.s/V;if(tk<fx[k]&&hsh(i,k+11)<0.27){lost=L;tau=t-tk;break;}}
    if(!lost){if(s>=g.LEN)continue;var p=atS(s);X.fillStyle=PPL;person(p[0],p[1],14);continue;}
    if(tau>2.0)continue;
    var side=hsh(i,3)<0.5?-1:1,vx=side*(50+hsh(i,4)*130)+(lost.kind==='slope'?lost.inw*100:0),vy=-(300+hsh(i,5)*170),gv=900;
    var x=lost.x+vx*tau,y=lost.y-26+vy*tau+gv*tau*tau/2,gy=groundY(x)-24;
    if(y>gy&&tau>0.25)y=gy;
    A(1-pr(tau,1.35,2.0),function(){X.fillStyle=RED;person(x,y,15);});}
}
function spray(t){var fx=FIX();
  GEO().LK.forEach(function(L,k){var open=1-pr(t,fx[k]-0.12,fx[k]+0.12);if(open<=0)return;
    X.fillStyle=mix(WATER,NAV,0.12);
    for(var j=0;j<16;j++){var ph=(t*1.25+j/16)%1,tau=ph*0.8,vx=(hsh(j,k)-0.5)*230+(L.kind==='slope'?L.inw*80:0),vy=-(230+hsh(j,k+7)*180);
      var x=L.x+vx*tau,y=L.y-28+vy*tau+780*tau*tau/2;if(y>groundY(x)-12)continue;
      A(open*(1-ph*0.55),function(){X.beginPath();X.moveTo(x,y-12);X.quadraticCurveTo(x+9,y,x,y+8);X.quadraticCurveTo(x-9,y,x,y-12);X.fill();});}
    A(open,function(){X.save();X.translate(L.x,L.y);X.rotate(L.ang);X.strokeStyle=NAV;X.lineWidth=5;X.lineJoin='round';X.beginPath();X.moveTo(-18,-31);X.lineTo(-6,-20);X.lineTo(2,-30);X.lineTo(10,-16);X.lineTo(19,-31);X.stroke();X.restore();});
    if(L.kind==='bottom'){A(open*0.6,function(){X.fillStyle=mix(WATER,'#FFFFFF',0.2);X.beginPath();X.ellipse(L.x,1990,62+4*Math.sin(t*3+k),11,0,0,6.2832);X.fill();});}
  });}
function clamps(t){var fx=FIX();
  GEO().LK.forEach(function(L,k){var q=pr(t,fx[k]-0.4,fx[k]+0.05);if(q<=0)return;
    var drop=(1-eo(q))*170,bounce=1+0.18*Math.sin(Math.min(1,pr(t,fx[k]+0.05,fx[k]+0.4))*Math.PI);
    X.save();X.translate(L.x,L.y);X.rotate(L.ang+(Math.abs(L.ang)>Math.PI/2?Math.PI:0));X.translate(0,-drop);X.scale(bounce,bounce);X.globalAlpha=cl(q*2,0,1);
    X.fillStyle=ACC;rr(-42,-45,84,90,16);X.fill();X.strokeStyle=NAV;X.lineWidth=6;rr(-42,-45,84,90,16);X.stroke();
    X.fillStyle=NAV;[[-25,-28],[25,-28],[-25,28],[25,28]].forEach(function(b){X.beginPath();X.arc(b[0],b[1],6,0,6.2832);X.fill();});
    X.restore();});}
/* أنبوب يرجّع المتسرّبين: لثغرة على الجدار فقط (recover:{at}) */
function recoverPipes(t){if(window.__COVER)return;
  TL().sp.forEach(function(sp){var r=sp.s.recover,P=sp.k;if(!r||P.kind!=='slope')return;var a=Q(r.at)-0.1,k=ease(pr(t,a,a+1.1));if(k<=0)return;
    var s=P.inw;function pt(dx,dy){return [P.x+s*dx,P.y+dy];}
    var P0=pt(134,279),P1=pt(286,109),P2=pt(126,-131),P3=pt(-20,-121);
    function bez(u){var v=1-u;return [v*v*v*P0[0]+3*v*v*u*P1[0]+3*v*u*u*P2[0]+u*u*u*P3[0],v*v*v*P0[1]+3*v*v*u*P1[1]+3*v*u*u*P2[1]+u*u*u*P3[1]];}
    function path(){X.beginPath();for(var i=0;i<=40;i++){var p=bez(i/40*k);i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]);}}
    X.save();X.lineCap='round';path();X.strokeStyle=NAV;X.lineWidth=44;X.stroke();path();X.strokeStyle=ACC;X.lineWidth=34;X.stroke();path();X.strokeStyle=mix(ACC,'#FFFFFF',0.75);X.lineWidth=20;X.stroke();
    var f=[pt(74,234),pt(196,234),pt(156,294),pt(114,294)];X.fillStyle=ACC;X.strokeStyle=NAV;X.lineWidth=6;X.beginPath();f.forEach(function(p,i){i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1])});X.closePath();X.fill();X.stroke();
    if(k>0.98){X.fillStyle=PPL;for(var j=0;j<5;j++){var p=bez((t*0.55+j/5)%1);person(p[0],p[1],11);}}
    X.restore();});}
/* «ارسم معي»: خط متقطع بلون الهوية يرسم المسار بقلم */
function trace(t){var L=TL();if(!L.draw||window.__COVER)return;var a=L.start-0.05,b=L.draw.b,k=ease(pr(t,a,b)),fade=1-pr(t,b+0.15,b+0.55);if(k<=0||fade<=0)return;
  var g=GEO(),s=g.LEN*k;X.save();X.globalAlpha=fade;X.strokeStyle=ACC;X.lineWidth=16;X.lineCap='round';X.lineJoin='round';X.setLineDash([34,24]);X.beginPath();
  for(var d=0;d<=s;d+=22){var p=atS(d);d?X.lineTo(p[0],p[1]-58):X.moveTo(p[0],p[1]-58);}X.stroke();X.setLineDash([]);
  var q=atS(s);X.translate(q[0],q[1]-58);X.rotate(-0.7);X.fillStyle=YEL;X.fillRect(-14,-150,28,112);X.fillStyle='#F1C9A0';X.beginPath();X.moveTo(-14,-38);X.lineTo(14,-38);X.lineTo(0,0);X.closePath();X.fill();X.fillStyle=NAV;X.beginPath();X.moveTo(-5,-13);X.lineTo(5,-13);X.lineTo(0,0);X.closePath();X.fill();X.fillStyle=RED;X.fillRect(-14,-170,28,22);X.restore();}
function drawWorld(t){
  X.save();X.translate(540,CAM.ay);X.scale(CAM.z,CAM.z);X.translate(-CAM.x,-CAM.y);
  terrain();sourceIcon(t);targetIcon(t);pipe();trace(t);people(t);spray(t);clamps(t);recoverPipes(t);
  X.restore();
  var n=night(t);if(n>0.02){X.fillStyle=rgba(mix(NAV,'#000000',0.4),0.3*n);var gy=S(0,810)[1];X.fillRect(0,Math.max(0,gy-20),W_,H-gy+20);}
}
function scrim(){var a=cl((CAM.z-0.75)/0.4,0,1);if(a<=0)return;var g=X.createLinearGradient(0,0,0,830);g.addColorStop(0,rgba(SKYT,0.96*a));g.addColorStop(0.76,rgba(SKYT,0.94*a));g.addColorStop(1,rgba(SKYT,0));X.fillStyle=g;X.fillRect(0,0,W_,830);}

/* ══════ علامات الثغرات وتسميات الطرفين ══════ */
function tri(x,y,s,lab){X.save();X.translate(x,y);X.scale(s,s);sh(16,6,0.25);X.fillStyle=YEL;X.strokeStyle=NAV;X.lineWidth=5;X.lineJoin='round';X.beginPath();X.moveTo(0,-34);X.lineTo(36,28);X.lineTo(-36,28);X.closePath();X.fill();nsh();X.stroke();T(lab||'!',0,8,F(34),NAV,'center','ltr');X.restore();}
function marks(t){var L=TL(),fx=FIX(),LK=GEO().LK,win=null;
  L.wins.forEach(function(w){if(t>=w.a&&t<w.b)win=w;});
  var rank=0;
  LK.forEach(function(P,k){var p=S(P.x,P.y),off=P.kind==='slope'?[-P.inw*62,-70]:[0,-88],z=cl(CAM.z/1.2,0.75,1.05),x=p[0]+off[0],y=p[1]+off[1],done=t>=fx[k]+0.05,sp=L.sp[k];
    if(CAM.z>0.95&&p[1]<900)return;
    if(done){var q=back(pr(t,fx[k]+0.05,fx[k]+0.45)),yy=p[1]+(P.kind==='slope'?-70:-92)*(CAM.z<0.8?0.82:1);
      X.save();X.translate(x,yy);X.scale(q*z,q*z);sh(14,5,0.3);X.fillStyle=NAV;X.beginPath();X.arc(0,0,34,0,6.2832);X.fill();nsh();T(String(k+1),0,3,F(38),'#fff','center','ltr');mark(28,-26,17,true);X.restore();return;}
    var show=0,lab='!';
    if(win){show=back(pr(t,win.a+win.lead*0.4+rank*win.stag,win.a+win.lead*0.4+rank*win.stag+0.35));lab=String(k+1);rank++;}
    else if(t>=sp.at-0.1&&t<sp.b)show=back(pr(t,sp.at,sp.at+0.4));
    if(show>0){var beat=1+0.08*Math.sin(t*7+k);tri(x,y,show*beat*(CAM.z<0.8?0.82:1.15),lab);}
  });}
function worldLabel(wx,wy,dx,dy,txt,k){if(k<=0||!txt)return;var p=S(wx,wy);if(p[0]<-60||p[0]>W_+60||p[1]<0||p[1]>H)return;var f=F(38),w=TW(txt,f)+44;
  var x=cl(p[0]+dx,w/2+18,W_-w/2-18),y=p[1]+dy;A(k,function(){X.strokeStyle=NAV;X.lineWidth=3;X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(x,y);X.stroke();X.fillStyle=NAV;X.beginPath();X.arc(p[0],p[1],6,0,6.2832);X.fill();pill(x,y,txt,38,'#fff',NAV,64);});}
function labels(t){var g=GEO(),k=window.__COVER?1:cl((0.85-CAM.z)/0.12,0,1);if(k<=0)return;
  worldLabel(g.PIPE[0][0]+86,800,-40,74,(STYLE.source||{}).label,k);worldLabel(g.PIPE[5][0]-65,830,52,80,(STYLE.target||{}).label,k);}

/* ══════ المشاهد (شاشة) ══════ */
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
function SC(id,t,a,b,fn,cy){if(t<a-0.05||t>b+0.05)return;var g=GO(id);cy=cy||520;X.save();X.translate(540+g[0],cy+g[1]);X.scale(g[2],g[2]);X.translate(-540,-cy);fn(t);X.restore();}
function line(t,a,b,txt,y,px,col){var k=eo(pr(t,a-0.1,a+0.25)),o=b?1-pr(t,b-0.22,b):1;if(k<=0||o<=0)return;X.save();X.globalAlpha*=k*cl(o,0,1);X.translate(0,(1-k)*28);
  var wrap=txt.length>22&&fitP(txt,px,980)<px*0.8,rows=[txt],fp=fitP(txt,px,980);
  if(wrap){var ws=txt.split(' '),best=1,bd=1e9,i;for(i=1;i<ws.length;i++){var d=Math.abs(ws.slice(0,i).join(' ').length-ws.slice(i).join(' ').length);if(d<bd){bd=d;best=i;}}rows=[ws.slice(0,best).join(' '),ws.slice(best).join(' ')];fp=Math.min(fitP(rows[0],px*0.9,980),fitP(rows[1],px*0.9,980));}
  X.lineJoin='round';X.font=F(fp);X.direction='rtl';X.textAlign='center';X.textBaseline='middle';X.strokeStyle='rgba(255,255,255,0.9)';X.lineWidth=10;X.fillStyle=col;
  rows.forEach(function(r,i){var yy=y+(rows.length>1?(i-0.5)*fp*1.15:0);X.strokeText(r,540,yy);X.fillText(r,540,yy);});X.restore();}
function chip(t,a,b,txt,cx,cy,bg,fg,px){pop(t,a,b,cx,cy,function(){pill(0,0,txt,px||44,bg||'#fff',fg||NAV);});}
function badge(t,a,b,n){var u=STYLE.unit;if(!u)return;pop(t,a,b,540,236,function(){var f1=fitF(u[0],50,170),f2=fitF(u[1]+' '+STYLE.spots.length,42,120,800);X.save();sh(24,8,0.25);X.fillStyle=NAV;rr(-215,-46,430,92,46);X.fill();nsh();X.restore();
  T(u[0],112,6,f1,PAP);X.fillStyle=ACC;X.beginPath();X.arc(0,0,38,0,6.2832);X.fill();T(String(n),0,4,F(52),'#fff','center','ltr');T(u[1]+' '+STYLE.spots.length,-112,6,f2,mix(PAP,NAV,0.4));});}
function gear(x,y,r,rot,col){X.save();X.translate(x,y);X.rotate(rot);X.fillStyle=col;X.beginPath();for(var i=0;i<24;i++){var an=i/24*6.2832,q=(i%4<2)?r:r*0.76;X.lineTo(Math.cos(an)*q,Math.sin(an)*q);}X.closePath();X.fill();X.fillStyle='#fff';X.beginPath();X.arc(0,0,r*0.32,0,6.2832);X.fill();X.restore();}
function glyph(ic,x,y,col){X.save();X.translate(x,y);X.strokeStyle=col;X.fillStyle=col;X.lineWidth=5;X.lineJoin='round';X.lineCap='round';
  if(ic==='bell'){X.beginPath();X.moveTo(-16,10);X.quadraticCurveTo(-12,6,-12,-4);X.quadraticCurveTo(-12,-18,0,-18);X.quadraticCurveTo(12,-18,12,-4);X.quadraticCurveTo(12,6,16,10);X.closePath();X.stroke();X.beginPath();X.arc(0,17,4,0,6.2832);X.stroke();}
  else if(ic==='chat'){rr(-17,-15,34,24,7);X.stroke();X.beginPath();X.moveTo(-5,9);X.lineTo(-9,19);X.lineTo(4,9);X.stroke();}
  else if(ic==='doc'){rr(-13,-18,26,36,4);X.stroke();X.beginPath();X.moveTo(-6,-6);X.lineTo(6,-6);X.moveTo(-6,2);X.lineTo(6,2);X.moveTo(-6,10);X.lineTo(2,10);X.stroke();}
  else{rr(-18,-13,36,26,4);X.stroke();X.beginPath();X.moveTo(-16,-11);X.lineTo(0,2);X.lineTo(16,-11);X.stroke();}
  X.restore();}
function drawItem(t,it,st){var a=it.a,b=it.u,y=it.y,x=it.x===undefined?540:it.x;
  if(it.type==='msg')pop(t,a,b,x,y,function(){X.save();sh(26,9,0.22);X.fillStyle='#fff';rr(-420,-48,840,96,30);X.fill();nsh();X.restore();
    X.fillStyle=ACC;X.beginPath();X.arc(340,0,34,0,6.2832);X.fill();glyph(it.icon||'mail',340,0,'#fff');T(it.text,54,4,fitF(it.text,48,560),NAV);mark(-358,0,28,true);});
  else if(it.type==='bubble')pop(t,a,b,x,y,function(){X.save();sh(28,10,0.22);X.fillStyle='#fff';rr(-395,-76,790,152,40);X.fill();nsh();X.restore();
    var ok=it.ok!==false;T(it.text,50,it.sub?-20:4,fitF(it.text,54,620),NAV);if(it.sub)T(it.sub,50,38,fitF(it.sub,34,620,800),ok?GRN:RED);mark(-318,0,36,ok);});
  else if(it.type==='swap')pop(t,a,b,x,y,function(){var S_=Q(it.swapAt),flip=1-Math.abs(Math.sin(pr(t,S_-0.35,S_)*Math.PI)),done=t>=S_-0.175,txt=done?it.right:it.wrong;
    X.scale(1,Math.max(0.05,flip));X.save();sh(34,12,0.22);X.fillStyle='#fff';rr(-420,-100,840,200,32);X.fill();nsh();X.restore();X.strokeStyle=done?GRN:RED;X.lineWidth=6;rr(-420,-100,840,200,32);X.stroke();
    if(it.label)T(it.label,40,-50,fitF(it.label,32,640,800),mix(NAV,'#FFFFFF',0.55));
    T(txt[0],40,12,fitF(txt[0],60,640),NAV);if(txt[1])T(txt[1],40,70,fitF(txt[1],36,640,800),done?GRN:RED);mark(-330,0,44,done);});
  else if(it.type==='speech')pop(t,a,b,x,y,function(){var f=fitF(it.text,72,780),w=Math.max(360,TW(it.text,f)+110);X.save();sh(28,10,0.22);X.fillStyle='#fff';rr(-w/2,-90,w,180,60);X.fill();X.beginPath();X.moveTo(-w*0.2,80);X.lineTo(-w*0.2-45,150);X.lineTo(-w*0.2+80,86);X.closePath();X.fill();nsh();X.restore();T(it.text,0,6,f,NAV);});
  else if(it.type==='chip'){var tone=it.tone||'light',bg=tone==='acc'?ACC:tone==='navy'?NAV:'#fff',fg=tone==='acc'?'#fff':tone==='navy'?PAP:NAV;chip(t,a,b,it.text,x,y,bg,fg,it.size||44);}
  else if(it.type==='gears')pop(t,a,b,x,y,function(){gear(0,0,118,t*1.5,ACC);gear(150,-72,64,-t*2.7,NAV);gear(-146,66,56,-t*2.9,NAV);});
  else if(it.type==='flow'){var sl=it.nodes.map(function(nd,i){return nd.slot===undefined?i:nd.slot}),n=Math.max.apply(null,sl)+1,xs=n>=3?[860,540,220]:n===2?[760,320]:[540];
    it.nodes.forEach(function(nd,i){var s=sl[i],cx=xs[Math.min(s,xs.length-1)],bg=nd.tone==='acc'?ACC:nd.tone==='navy'?NAV:'#fff',fg=nd.tone==='acc'?'#fff':nd.tone==='navy'?PAP:NAV;
      if(s>0&&!nd.dashed)A(eo(pr(t,nd.a,nd.a+0.3))*(1-pr(t,nd.u-0.22,nd.u)),function(){var ax=(xs[s-1]+cx)/2;X.strokeStyle=NAV;X.lineWidth=10;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(ax+22,y);X.lineTo(ax-20,y);X.moveTo(ax-2,y-20);X.lineTo(ax-24,y);X.lineTo(ax-2,y+20);X.stroke();});
      pop(t,nd.a,nd.u,cx,y,function(){
        if(nd.dashed){X.setLineDash([18,14]);X.strokeStyle=RED;X.lineWidth=7;rr(-135,-105,270,210,36);X.stroke();X.setLineDash([]);T(nd.text,0,6,fitF(nd.text,50,230),RED);return;}
        X.save();sh(24,9,0.22);X.fillStyle=bg;rr(-135,-105,270,210,36);X.fill();nsh();X.restore();
        X.strokeStyle=fg;X.fillStyle=fg;X.lineWidth=7;X.lineJoin='round';X.lineCap='round';
        if(nd.icon==='book'){X.beginPath();X.moveTo(0,-62);X.quadraticCurveTo(-26,-76,-52,-66);X.lineTo(-52,-12);X.quadraticCurveTo(-26,-22,0,-8);X.quadraticCurveTo(26,-22,52,-12);X.lineTo(52,-66);X.quadraticCurveTo(26,-76,0,-62);X.lineTo(0,-8);X.stroke();}
        else if(nd.icon==='step'){X.beginPath();X.moveTo(-55,-8);X.lineTo(-18,-8);X.lineTo(-18,-38);X.lineTo(19,-38);X.lineTo(19,-68);X.lineTo(56,-68);X.stroke();}
        else if(nd.icon==='person')person(0,-34,34);
        else if(nd.icon==='check'){X.lineWidth=12;X.beginPath();X.moveTo(-40,-34);X.lineTo(-12,-8);X.lineTo(42,-66);X.stroke();}
        else{X.beginPath();X.moveTo(-42,-4);X.lineTo(-42,-74);X.lineTo(46,-56);X.lineTo(-42,-36);X.closePath();X.fill();X.stroke();}
        T(nd.text,0,52,fitF(nd.text,44,240),fg);});});}
}
function sHook(t){var L=TL(),b=L.start-0.02,o=1-pr(t,b-0.22,b),h=STYLE.hook;if(o<=0)return;X.save();X.globalAlpha*=o;
  var s=1+0.03*Math.exp(-t*5)*Math.sin(t*20);X.translate(540,370);X.scale(s,s);
  var f1=fitF(h[0],94,880),w=TW(h[0],f1)+90;X.save();sh(30,10,0.22);X.fillStyle=ACC;rr(-w/2,-128,w,150,34);X.fill();nsh();X.restore();T(h[0],0,-46,f1,'#fff');
  var f2=fitF(h[1],92,960);X.font=f2;X.direction='rtl';X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';X.strokeStyle='#fff';X.lineWidth=14;X.strokeText(h[1],0,100);X.fillStyle=NAV;X.fillText(h[1],0,100);X.restore();}
function sDraw(t){var L=TL();chip(t,L.draw.a,L.draw.b,L.draw.text,540,360,NAV,PAP,62);}
function sStage(st){return function(t){
  if(st.kind==='spot')badge(t,st.at-0.15,st.b,st.i+1);
  st.lines.forEach(function(l){var col=l.tone==='acc'?ACC:l.tone==='red'?RED:l.tone==='green'?GRN:NAV;line(t,l.a,l.u,l.text,350,l.px,col);});
  st.items.forEach(function(it){drawItem(t,it,st);});};}
function rowsOf(){var S_=STYLE.save,sp=STYLE.spots;return (S_.rows&&S_.rows.length)?S_.rows:sp.map(function(s,i){return s.fix||s.name||('');});}
function sSave(t){var L=TL(),S_=STYLE.save,a=L.save,k=eo(pr(t,a,a+0.4));if(k<=0)return;var rows=rowsOf().slice(0,8),rh=57,h=108+rows.length*rh+40;
  X.save();X.globalAlpha*=k;X.translate(0,(1-k)*-50);
  X.save();sh(40,14,0.25);X.fillStyle='#fff';rr(70,205,940,h,40);X.fill();nsh();X.restore();
  X.save();rr(70,205,940,h,40);X.clip();X.fillStyle=NAV;X.fillRect(70,205,940,108);X.restore();
  var q=S_.altAt?ease(pr(t,Q(S_.altAt)-0.05,Q(S_.altAt)+0.25)):0;
  A(1-q,function(){T(S_.title,540,264,fitF(S_.title,62,860),PAP);});A(q,function(){T(S_.alt||'',540,264,fitF(S_.alt||'',54,860),ACC2);});
  rows.forEach(function(x,i){var y=345+i*rh,e=eo(pr(t,a+0.15+i*0.09,a+0.45+i*0.09));if(e<=0)return;
    X.save();X.globalAlpha*=e;X.translate((1-e)*-60,0);X.fillStyle=ACC;X.beginPath();X.arc(935,y,26,0,6.2832);X.fill();T(String(i+1),935,y+3,F(32),'#fff','center','ltr');
    T(x,885,y+3,fitF(x,45,700),NAV,'right');mark(135,y,18,true);X.restore();});
  X.restore();}

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],P=function(t,ty,low){if(t!==null&&t!==undefined)E.push({t:+Math.max(0,t).toFixed(3),ty:ty,low:low||0});};
  P(0.03,'thud');if(L.warn<L.cam[1][0]-0.3)P(L.warn,'pop',1);if(L.draw)P(L.start,'tick',1);
  L.sp.forEach(function(sp,i){P(sp.cam-0.2,'whoosh');P(sp.fix,'ding');
    sp.items.forEach(function(it){if(it.a>sp.a+0.5)P(it.a,it.type==='bubble'||it.type==='swap'?'tap':'pop',2);});
    if(sp.s.recover)P(Q(sp.s.recover.at),'whoosh',1);});
  L.as.forEach(function(as){if(as.wide)P(as.a+0.1-0.15,'whoosh');as.items.forEach(function(it){if(it.type==='gears')P(it.a,'coin',1);else if(it.a>as.a+0.5)P(it.a,'pop',2);});});
  if(L.night)P(L.night.a,'whoosh',1);
  P(L.save-0.15,'whoosh');if(STYLE.save.altAt)P(Q(STYLE.save.altAt),'ding',1);
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1);});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}});};

var TBL=null;
function tbl(){if(TBL)return TBL;var L=TL(),R=[['hook','الهوك',sHook,0,L.start]];
  if(L.draw)R.push(['draw','ارسم معي',sDraw,L.draw.a-0.1,L.draw.b]);
  L.st.forEach(function(st){if(st.kind==='spot')R.push(['s'+(st.i+1),((STYLE.unit?STYLE.unit[0]:'ثغرة')+' '+(st.i+1)+(st.s.name?': '+st.s.name:'')),sStage(st),st.a,st.b]);
    else R.push(['a'+(st.j+1),'مشهد جانبي '+(st.j+1),sStage(st),st.a,st.b]);});
  R.push(['save','لقطة الحفظ',sSave,L.save,9999]);
  R.sort(function(a,b){return a[3]-b[3]});
  TBL=R.map(function(e,i){return [e[0],(i+1)+' · '+e[1],e[2],e[3],e[4]];});
  window.GFXLIST=TBL.map(function(e){return {id:e[0],label:'مشهد '+e[1],a:e[3],b:Math.min(e[4],TOTAL)};});
  window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});return TBL;}

/* ══════ الكابشن: أبيض عريض بحدّ كحلي، الكلمة الآن بلون الهوية، والساخنة بشريحة ══════ */
function capLines(words,fs,maxW){X.font=F(fs);var gap=fs*0.30,wds=words.map(function(w){return TW(w.t,F(fs))}),lines=[],cur=[],cw=0;
  for(var i=0;i<wds.length;i++){var add=(cur.length?gap:0)+wds[i];if(cw+add>maxW&&cur.length){lines.push(cur);cur=[];cw=0;add=wds[i];}cur.push({w:words[i],wd:wds[i]});cw+=add;}
  if(cur.length)lines.push(cur);if(lines.length===2&&lines[1].length===1&&lines[0].length>2)lines[1].unshift(lines[0].pop());
  lines.forEach(function(L){var tot=L.reduce(function(a,b){return a+b.wd},0)+gap*(L.length-1),x=tot/2;L.forEach(function(o){o.x=x-o.wd/2;x-=o.wd+gap});});return lines;}
function caption(t){
  if(CLEAN||!CAPS||t>=BODY_END+0.2)return;var card=null;
  for(var i=CAPS.length-1;i>=0;i--){var c=CAPS[i];if(t>=c.s-0.08&&t<=c.e+0.14){card=c;break;}}if(!card)return;
  var fs=66+(CAPOFF.fs||0),lh=Math.round(fs*1.36),lines=capLines(card.w,fs,840+(CAPOFF.mw||0)),y0=1480-(lines.length-1)*lh/2+(CAPOFF.dy||0),cx=540+(CAPOFF.dx||0);
  X.save();var sc=t<0.12?1:lerp(0.95,1,back(pr(t,card.s-0.08,card.s+0.14)));X.translate(cx,y0);X.scale(sc,sc);X.translate(-cx,-y0);
  lines.forEach(function(L,li){var y=y0+li*lh;L.forEach(function(o){var live=t>=o.w.s-0.02&&t<=o.w.e+0.05,said=t>o.w.e,boxed=o.w.hot&&(live||said);
    if(boxed){var k=ease(cl((t-o.w.s)/0.18,0,1)),w=(o.wd+22)*k;X.fillStyle=ACC;rr(cx+o.x+o.wd/2+11-w,y-lh*0.47,w,lh*0.92,18);X.fill();}
    X.save();X.font=F(fs);X.direction='rtl';X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';
    if(!boxed){X.strokeStyle=NAV;X.lineWidth=13;X.shadowColor=rgba(NAV,0.35);X.shadowBlur=10;X.shadowOffsetY=5;X.strokeText(o.w.t,cx+o.x,y);X.shadowColor='transparent';}
    X.fillStyle=boxed?'#fff':(live?ACC2:'#fff');X.fillText(o.w.t,cx+o.x,y);X.restore();});});
  X.restore();}

window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;GW=null;TBL=null;tbl();return Promise.resolve();};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(){return Promise.resolve();};
window.draw=function(t){CAM=camAt(t);sky(t);drawWorld(t);scrim();labels(t);marks(t);tbl().forEach(function(e){SC(e[0],t,e[3],e[4],e[2]);});caption(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 (المهم داخل القص الأوسط) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var c=STYLE.cover,g=GEO(),t=14;window.__COVER=true;
  CAM={x:g.cx,y:1290,z:g.zw,ay:1130};window.NOCLOUD=true;sky(t);window.NOCLOUD=false;drawWorld(t);
  labels(t);
  g.LK.forEach(function(P,k){var p=S(P.x,P.y);tri(p[0]+(P.kind==='slope'?-P.inw*54:0),p[1]+(P.kind==='slope'?-58:-76),1.05,String(k+1));});
  var f1=fitF(c.title[0],168,820),w=TW(c.title[0],f1)+110;X.save();sh(34,12,0.25);X.fillStyle=ACC;rr(540-w/2,340,w,232,48);X.fill();nsh();X.restore();T(c.title[0],540,462,f1,'#fff');
  var f2=fitF(c.title[1],104,960);X.font=f2;X.direction='rtl';X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';X.strokeStyle='#fff';X.lineWidth=18;X.strokeText(c.title[1],540,680);X.fillStyle=NAV;X.fillText(c.title[1],540,680);
  if(c.pill)pill(540,1200,c.pill,40,NAV,PAP);
  window.__COVER=false;return C.toDataURL('image/jpeg',0.92);};

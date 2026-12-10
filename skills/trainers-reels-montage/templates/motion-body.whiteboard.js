/* ستايل «السبورة البيضاء» لريل الموشن من الصوت — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   سبورة بيضاء لامعة كبيرة، كل فكرة في منطقة منها تُكتب بالقلم مع الكلام. الكاميرا تنتقل بين المناطق على خط يرسمه القلم،
   وفي الآخر تبتعد فترى السبورة كلها صورة واحدة تُحفظ. لا يد ولا مؤشر: القلم يطفو بظله.
   الدليل: references/whiteboard-style.md.
   التوقيت من الكلام: كل «at» كلمة من الكابشن، أو ['كلمة', بعد-كلمة-أخرى]، أو رقم بالثواني. */
var STYLE = {
  hook: ['صفحة تسجيلك', 'تحتاج 4 أشياء'],       // مكتوب من الفريم الأول: سطر بالحبر ثم سطر بلون الهوية تحته خط
  startAt: 'أول',                              // الكلمة التي تغادر عندها الكاميرا الهوك إلى المنطقة الأولى
  regions: [                                   // منطقة لكل فكرة، بالترتيب. الأنواع: list · chain · compare · big · note
    { at: 'أول', title: 'الترتيب', kind: 'list', items: [
      { text: 'المشكلة', at: 'المشكلة' }, { text: 'النتيجة', at: 'النتيجة' }, { text: 'الدليل', at: 'الدليل' }, { text: 'الزر', at: 'الزر' } ] },
    { at: 'كيف', title: 'مسار الزائر', kind: 'chain', nodes: [
      { text: 'إعلان', at: 'إعلان' }, { text: 'صفحة', at: 'صفحة' }, { text: 'رسالة', at: 'رسالة' }, { text: 'تسجيل', at: 'تسجيل' } ],
      magnet: { text: 'زائر', at: 'يمشي', until: 'يسجل+' } },
    { at: 'الخطأ', title: '', kind: 'compare',
      before: { title: 'بلا ترتيب', items: [{ text: 'كلام كثير', at: 'كلام' }, { text: 'زر في الآخر', at: 'زر' }] },
      after: { title: 'بترتيب', items: [{ text: 'وعد واحد', at: 'وعد' }, { text: 'زر واضح', at: 'واضح' }] }, strikeAt: 'بدل' },
    { at: 'ابدأ', title: '', kind: 'note', text: ['ابدأ بالمشكلة', 'لا بالسعر'], hl: 'بالمشكلة', circleAt: 'بالمشكلة' }
    /* list: items:[{text, at}] (حتى 5)
       chain: nodes:[{text, at}] (حتى 5)، و magnet اختياري: {text, at, until} شارة تنزلق من أول صندوق إلى آخره
       compare: before و after: {title, items:[{text, at}]}، و strikeAt يشطب عمود before
       big: value:'3', unit:'خطوات', label:'…', valueAt (اختياري)
       note: text: 'سطر' أو ['سطر','سطر'] و hl كلمة بلون الهوية، و circleAt تُحاط فيه بدائرة،
             و wipeAt تمسح الممحاة المنطقة (يبقى أثرها)، و fix: {text, at} يُكتب مكانها بعد المسح
       لكل منطقة title اختياري يُكتب أعلاها عند at. */
  ],
  save: { at: 'احفظ', title: ['احفظ السبورة', 'وارجع لها قبل صفحتك'] },   // تبتعد الكاميرا فتظهر السبورة كلها
  cover: { title: ['صفحة تسجيلك', 'تحتاج 4 أشياء'], pill: 'الترتيب كاملاً في سبورة واحدة' }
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
/* ثلاثة ألوان للأقلام بمعنى ثابت: الحبر للأشياء، والإشارة للأسهم والأرقام، ولون الهوية لما يهم */
var INK=_T.ink&&lum(_T.ink)<0.4?_T.ink:(_T.bg&&lum(_T.bg)<0.35?mix(_T.bg,'#000000',0.25):'#1F2633'),
    ACC=_T.acc||'#E8610A', SIG=_T.sig||'#2A5CB3', BOARD=_T.board||'#F4F2EE', RED='#C8363A';
var CAPS=null, TOTAL=30, BODY_END=29;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function hand(k){k=cl(k,0,1);return k*k*(3-2*k)*0.85+k*0.15}          /* بطيء ثم سريع ثم بطيء، كيد تكتب */
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rnd(s){var x=Math.sin(s*12.9898+78.233)*43758.5453;return x-Math.floor(x)}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function F(px,w){return (w||800)+' '+Math.round(px)+'px '+FONT}
function T(s,x,y,f,col,al){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction='rtl';X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(s).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>24&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=cl(k,0,1);fn();X.restore();}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}

/* ══════ المناطق على السبورة: ثعبان بعمودين، كل منطقة بحجم الشاشة ══════ */
var SX=1240, SY=1640;
function cell(i){var row=Math.floor(i/2),col=row%2===0?i%2:1-i%2;return {x:540+col*SX,y:960+row*SY};}
var _TL=null;
function TL(){if(_TL)return _TL;var S=STYLE,L={};
  L.start=Q(S.startAt);L.save=Q(S.save.at)-0.12;
  L.reg=[{kind:'hook',a:-9,c:cell(0),i:0}];
  (S.regions||[]).forEach(function(r,j){var a=Q(r.at),o={src:r,kind:r.kind,a:a,c:cell(j+1),i:j+1};
    function at(v,min){var q=Q(v);return q===null?min:Math.max(q,min);}
    o.tA=a;var tw=r.title?wd(r.title,0.7):0;var c0=a+(r.title?tw*0.6:0);
    if(r.kind==='list')o.items=(r.items||[]).slice(0,5).map(function(it){return {text:it.text,a:at(it.at,c0)};});
    if(r.kind==='chain'){o.items=(r.nodes||[]).slice(0,5).map(function(it){return {text:it.text,a:at(it.at,c0)};});
      if(r.magnet)o.mag={text:r.magnet.text,a:at(r.magnet.at,c0),u:Q(r.magnet.until)};}
    if(r.kind==='compare'){var b=r.before||{items:[]},f=r.after||{items:[]};
      o.bt={text:b.title,a:c0};o.bi=(b.items||[]).slice(0,4).map(function(it){return {text:it.text,a:at(it.at,c0+0.3)};});
      var fa=f.items&&f.items.length?at(f.items[0].at,c0):c0+1.5;o.ft={text:f.title,a:Math.max(c0+0.4,fa-0.6)};
      o.fi=(f.items||[]).slice(0,4).map(function(it){return {text:it.text,a:at(it.at,o.ft.a+0.3)};});o.st=Q(r.strikeAt);}
    if(r.kind==='big')o.v=at(r.valueAt,c0);
    if(r.kind==='note'){o.lines=typeof r.text==='string'?[r.text]:(r.text||[]);o.circ=Q(r.circleAt);o.wipe=Q(r.wipeAt);
      o.fix=r.fix?{text:r.fix.text,a:at(r.fix.at,(o.wipe||a)+0.6)}:null;}
    L.reg.push(o);});
  for(var i=1;i<L.reg.length;i++)L.reg[i].b=i+1<L.reg.length?L.reg[i+1].a:L.save;
  L.reg[0].b=L.reg.length>1?L.reg[1].a:L.save;
  _TL=L;return L;}
function wd(s,base){return cl(0.16+String(s).length*0.045,base||0.3,1.15)}   /* مدة كتابة نص */

/* ══════ الكاميرا ══════ */
var _KF=null;
function overview(){var L=TL(),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;L.reg.forEach(function(r){x0=Math.min(x0,r.c.x-520);x1=Math.max(x1,r.c.x+520);y0=Math.min(y0,r.c.y-700);y1=Math.max(y1,r.c.y+560);});
  var z=Math.min(1000/(x1-x0),1240/(y1-y0));return {x:(x0+x1)/2,y:(y0+y1)/2-(330/z)*0.5,z:z};}
function KF(){if(_KF)return _KF;var L=TL(),K=[[0,0.01,540,960,1]];
  for(var i=1;i<L.reg.length;i++){var r=L.reg[i],m=Math.min(0.95,Math.max(0.55,(r.a-L.reg[i-1].a)*0.4));K.push([r.a-m,m,r.c.x,r.c.y,1]);}
  var o=overview();K.push([L.save,1.3,o.x,o.y,o.z]);_KF=K;return K;}
function cam(t){var K=KF(),c=K[0].slice(2);for(var i=1;i<K.length;i++){if(t<K[i][0])break;var k=ease(pr(t,K[i][0],K[i][0]+K[i][1]));
    /* التقريب يُستوفى بمقلوبه فتبدو الحركة كعربة تقترب */
    var z=1/lerp(1/c[2],1/K[i][4],k);c=[lerp(c[0],K[i][2],k),lerp(c[1],K[i][3],k),z];}
  return {x:c[0],y:c[1],z:c[2]};}

/* ══════ الحبر: خطوط مرتعشة قليلاً تُرسم بالتدريج، والقلم عند رأسها ══════ */
var PEN=null, LAST=null;
function pen(t,x,y,col,a,b){if(t<a)return;if(t<=b){PEN={x:x,y:y,col:col,lift:0};return;}if(!LAST||b>LAST.b)LAST={x:x,y:y,col:col,b:b};}
function lp(x1,y1,x2,y2){var L=Math.hypot(x2-x1,y2-y1),n=Math.max(2,Math.ceil(L/9)),a=[];for(var i=0;i<=n;i++){var u=i/n;a.push([x1+(x2-x1)*u,y1+(y2-y1)*u]);}return a;}
function qp(x1,y1,cx,cy,x2,y2){var L=Math.hypot(x2-x1,y2-y1)+Math.hypot(cx-x1,cy-y1)*0.4,n=Math.max(4,Math.ceil(L/9)),a=[];for(var i=0;i<=n;i++){var u=i/n,v=1-u;a.push([v*v*x1+2*v*u*cx+u*u*x2,v*v*y1+2*v*u*cy+u*u*y2]);}return a;}
function ep(cx,cy,rx,ry,a0,turn){var n=Math.ceil((rx+ry)*turn/7),a=[];for(var i=0;i<=n;i++){var u=i/n,an=a0+u*turn*6.2832,rf=1+0.035*Math.sin(u*7.3+a0);a.push([cx+Math.cos(an)*rx*rf,cy+Math.sin(an)*ry*rf]);}return a;}
function wob(p,seed,amp){var n=p.length,o=[];for(var i=0;i<n;i++){var u=i/(n-1),q=p[Math.min(n-1,i+1)],r=p[Math.max(0,i-1)],dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1;
  var off=amp*(Math.sin(u*3.4+seed*5.1)*0.7+Math.sin(u*11.3+seed*2.7)*0.3);o.push([p[i][0]-dy/l*off,p[i][1]+dx/l*off]);}return o;}
function ink(p,k,col,w){if(k<=0||p.length<2)return null;var m=Math.max(1,Math.round((p.length-1)*cl(k,0,1)));
  X.save();X.globalCompositeOperation='multiply';X.globalAlpha*=0.94;X.strokeStyle=col;X.lineWidth=w;X.lineCap='round';X.lineJoin='round';
  X.beginPath();X.moveTo(p[0][0],p[0][1]);for(var i=1;i<=m;i++)X.lineTo(p[i][0],p[i][1]);X.stroke();
  X.globalAlpha*=0.5;X.lineWidth=w*0.42;X.strokeStyle=mix(col,'#000000',0.25);X.beginPath();X.moveTo(p[0][0],p[0][1]);for(i=1;i<=m;i++)X.lineTo(p[i][0]+0.8,p[i][1]+0.6);X.stroke();
  X.restore();return p[m];}
/* شكل يُرسم بين a وa+d: يعيد رأس القلم */
function shape(t,p,a,d,col,w){var k=hand(pr(t,a,a+d)),tip=ink(p,k,col,w);if(tip)pen(t,tip[0],tip[1],col,a,a+d);return tip;}
function arrow(t,p,a,d,col,w){var tip=shape(t,p,a,d,col,w),n=p.length;if(n<3)return;var e=p[n-1],s=p[Math.max(0,n-6)],an=Math.atan2(e[1]-s[1],e[0]-s[0]),hl=w*4.2;
  var k=pr(t,a+d,a+d+0.18);[0.5,-0.5].forEach(function(o,j){var h=lp(e[0],e[1],e[0]-Math.cos(an+o)*hl,e[1]-Math.sin(an+o)*hl);shape(t,h,a+d+j*0.08,0.1,col,w);});}
/* نص يُكتب من اليمين إلى اليسار: قناع ينكشف والقلم عند حافته. hl كلمة بلون آخر */
function write(t,s,cx,y,px,col,a,d,o){o=o||{};if(t<a||!s)return 0;var f=o.f||fitF(s,px,o.maxw||900,o.wt||800),w=TW(s,f),xr=o.right!==undefined?o.right:cx+w/2,k=hand(pr(t,a,a+d));
  var rot=(rnd(a*7.1+s.length)-0.5)*0.022;X.save();X.translate(xr-w/2,y);X.rotate(rot);X.translate(-(xr-w/2),-y);
  X.save();X.beginPath();X.rect(xr-w*k-6,y-px*1.1,w*k+12,px*2.2);X.clip();X.globalCompositeOperation='multiply';X.globalAlpha*=0.95;
  if(o.hl&&s.indexOf(o.hl)>=0){var i=s.indexOf(o.hl),pre=s.slice(0,i).trim(),post=s.slice(i+o.hl.length).trim(),sp=parseFloat(f.split(' ')[1])*0.32,wp=pre?TW(pre,f)+sp:0,wh=TW(o.hl,f);
    if(pre)T(pre,xr,y,f,col,'right');T(o.hl,xr-wp,y,f,o.hlCol||ACC,'right');if(post)T(post,xr-wp-wh-sp,y,f,col,'right');o.box=[xr-wp-wh,xr-wp];}
  else T(s,xr,y,f,col,'right');
  X.restore();X.restore();pen(t,xr-w*k,y+px*0.28,col,a,a+d);return w;}

/* ══════ السبورة ══════ */
function boardBg(c){var g=X.createLinearGradient(0,0,W_,H);g.addColorStop(0,mix(BOARD,'#FFFFFF',0.5));g.addColorStop(1,mix(BOARD,'#C9C6BF',0.18));X.fillStyle=g;X.fillRect(0,0,W_,H);
  /* لمعة نافذة قطرية تتحرك أبطأ من الكاميرا */
  var off=((c.x+c.y)*0.35*c.z)%2600;X.save();X.translate(-off,0);X.rotate(-0.5);for(var j=-1;j<3;j++){var x0=j*2600-300;var s=X.createLinearGradient(x0,0,x0+520,0);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(0.5,'rgba(255,255,255,0.32)');s.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=s;X.fillRect(x0,-1500,520,5200);}X.restore();
  var v=X.createRadialGradient(540,960,600,540,960,1350);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(60,55,45,0.10)');X.fillStyle=v;X.fillRect(0,0,W_,H);}
var GH=null;
function ghosts(){if(GH)return GH;GH=[];var L=TL(),n=L.reg.length*7;for(var i=0;i<n;i++){var r=L.reg[Math.floor(rnd(i*3.3)*L.reg.length)].c,x=r.x+(rnd(i*5.7)-0.5)*1150,y=r.y+(rnd(i*9.1)-0.5)*1700,tp=[0,0,2,3,1][Math.floor(rnd(i*1.9)*5)];
  GH.push({tp:tp,x:x,y:y,s:60+rnd(i*4.4)*160,col:rnd(i*2.2)>0.6?SIG:INK,seed:i});}return GH;}
function drawGhosts(){X.save();X.globalAlpha=0.05;ghosts().forEach(function(g){var p;if(g.tp===0)p=wob(lp(g.x,g.y,g.x+g.s*2,g.y+g.s*0.2),g.seed,4);else if(g.tp===1)p=wob(ep(g.x,g.y,g.s*0.6,g.s*0.45,g.seed,1.05),g.seed,3);
  else if(g.tp===2)p=wob(qp(g.x,g.y,g.x+g.s,g.y-g.s,g.x+g.s*2,g.y),g.seed,3);else p=wob(lp(g.x,g.y,g.x+g.s*1.4,g.y+g.s*0.9),g.seed,3);ink(p,1,g.col,7);});X.restore();}

/* ══════ القلم والمغناطيس والممحاة ══════ */
function drawPen(x,y,col,lift,z){X.save();X.translate(x,y);var s=1/Math.max(0.45,z);X.scale(s,s);
  X.save();X.translate(14+lift*1.4,20+lift*2);X.rotate(-0.68);X.fillStyle='rgba(40,35,30,'+(0.2-lift*0.002)+')';X.filter='blur('+(6+lift*0.3)+'px)';rr(0,-17,250,34,17);X.fill();X.restore();
  X.translate(0,-lift);X.rotate(-0.68);X.fillStyle=col;X.beginPath();X.moveTo(0,0);X.lineTo(30,-9);X.lineTo(30,9);X.closePath();X.fill();
  var g=X.createLinearGradient(0,-17,0,17);g.addColorStop(0,'#FFFFFF');g.addColorStop(0.55,'#F1F1F1');g.addColorStop(1,'#C9CBD0');X.fillStyle=g;rr(28,-17,190,34,8);X.fill();
  X.fillStyle=col;X.fillRect(140,-17,30,34);rr(196,-19,64,38,10);X.fill();X.fillStyle='rgba(255,255,255,0.35)';rr(204,-13,46,7,3);X.fill();X.restore();}
function magnet(x,y,r,col){X.save();X.fillStyle='rgba(30,25,20,0.22)';X.filter='blur(8px)';X.beginPath();X.arc(x+8,y+12,r,0,6.2832);X.fill();X.restore();
  var g=X.createRadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r);g.addColorStop(0,mix(col,'#FFFFFF',0.55));g.addColorStop(0.5,col);g.addColorStop(1,mix(col,'#000000',0.3));X.fillStyle=g;X.beginPath();X.arc(x,y,r,0,6.2832);X.fill();
  X.fillStyle='rgba(255,255,255,0.55)';X.beginPath();X.ellipse(x-r*0.3,y-r*0.42,r*0.32,r*0.16,-0.5,0,6.2832);X.fill();}

/* ══════ رسم المناطق (إحداثيات محلية: مركز المنطقة = 540,960) ══════ */
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
var HOOKW=600;
function regionHook(t){var keep=LAST,h=STYLE.hook,b=write(-1,h[0],540,770,112,INK,-3,0.1,{wt:900,maxw:960});
  var w=write(-1,h[1],540,950,132,ACC,-3,0.1,{wt:900,maxw:960});var wl=wob(lp(540+w/2,1050,540-w/2,1062),3,5);ink(wl,1,INK,9);
  ink(wob(lp(540+w/2-30,1082,540-w/2+90,1094),5,4),1,INK,7);HOOKW=w;LAST=keep;}
function title(t,r){if(!r.src.title)return;var w=write(t,r.src.title,540,330,92,INK,r.tA,wd(r.src.title,0.7),{wt:900});
  if(w)shape(t,wob(lp(540+w/2,402,540-w/2,410),r.i,4),r.tA+wd(r.src.title,0.7),0.3,ACC,8);}
function regList(t,r){var n=r.items.length,gap=Math.min(215,950/Math.max(n,1)),y0=620+(5-n)*gap*0.5;
  r.items.forEach(function(it,j){var y=y0+j*gap,a=it.a-0.25;if(t<a)return;
    shape(t,wob(ep(915,y,52,50,-2.2+j,1.08),j+r.i,2.5),a,0.32,SIG,7);write(t,String(j+1),915,y+4,62,SIG,a+0.12,0.2,{wt:800});
    write(t,it.text,0,y+2,78,INK,it.a,wd(it.text),{f:fitF(it.text,78,720,800),right:830});});}
function regChain(t,r){var n=r.items.length,gap=Math.min(250,960/Math.max(n,1)),y0=560+(5-n)*gap*0.22,bw=560,bh=128;
  r.items.forEach(function(it,j){var y=y0+j*gap,a=it.a-0.3;if(t<a)return;
    if(j)arrow(t,wob(lp(540,y-gap+bh/2+14,540,y-bh/2-16),j*3,3),a-0.32,0.28,SIG,7);
    var x0=540-bw/2,x1=540+bw/2,y1=y-bh/2,y2=y+bh/2,o=9,s=r.i*10+j;
    shape(t,wob(lp(x1+o,y1,x0-o,y1+2),s,3),a,0.14,INK,7);shape(t,wob(lp(x0,y1-o,x0+2,y2+o),s+1,3),a+0.12,0.1,INK,7);
    shape(t,wob(lp(x0-o,y2,x1+o,y2-2),s+2,3),a+0.2,0.14,INK,7);shape(t,wob(lp(x1,y2+o,x1-2,y1-o),s+3,3),a+0.32,0.1,INK,7);
    write(t,it.text,540,y+4,64,INK,it.a+0.05,wd(it.text),{f:fitF(it.text,64,bw-60)});});
  if(r.mag&&t>=r.mag.a){var u=r.mag.u!==null?r.mag.u:r.b-0.2,k=ease(pr(t,r.mag.a+0.35,Math.max(r.mag.a+0.9,u))),seg=k*(n-1),j=Math.min(n-2,Math.floor(seg)),f=seg-j;
    if(n<2){j=0;f=0;}var y=y0+(j+f)*gap,drop=eo(pr(t,r.mag.a,r.mag.a+0.3)),lift=Math.sin(Math.PI*cl(f,0,1))*10*(k<1?1:0);
    A(drop,function(){var x=540+bw/2+80;magnet(x-lift*0.4,y-(1-drop)*60-lift,42,ACC);T(r.mag.text,x,y+78,F(36,800),INK);});}}
function regCompare(t,r){var a=r.bt.a;shape(t,wob(lp(540,500,540,1400),r.i,4),a-0.2,0.5,INK,6);
  if(r.bt.text){var w=write(t,r.bt.text,790,580,66,INK,a,wd(r.bt.text),{wt:900,maxw:430});}
  r.bi.forEach(function(it,j){write(t,it.text,790,780+j*170,60,INK,it.a,wd(it.text),{maxw:420});});
  if(r.ft.text){var w2=write(t,r.ft.text,290,580,66,ACC,r.ft.a,wd(r.ft.text),{wt:900,maxw:430});if(w2)shape(t,wob(ep(290,582,w2/2+44,62,-2.8,1.07),r.i+4,3),r.ft.a+wd(r.ft.text),0.4,ACC,7);}
  r.fi.forEach(function(it,j){write(t,it.text,290,780+j*170,60,INK,it.a,wd(it.text),{maxw:420});});
  if(r.st!==null){var nb=Math.max(1,r.bi.length);shape(t,wob(lp(1000,700,580,720+nb*170),r.i+9,6),r.st,0.32,RED,10);shape(t,wob(lp(580,700,1000,720+nb*170),r.i+11,6),r.st+0.3,0.32,RED,10);}}
function regBig(t,r){var s=r.src,a=r.v,w=write(t,String(s.value),540,860,300,ACC,a,0.6,{wt:900,maxw:860});
  if(w){shape(t,wob(lp(540+w/2,1040,540-w/2,1050),r.i,5),a+0.6,0.22,INK,10);shape(t,wob(lp(540+w/2-20,1074,540-w/2+40,1082),r.i+2,4),a+0.8,0.2,INK,8);}
  if(s.unit)write(t,s.unit,540,640,74,INK,a+0.35,wd(s.unit),{wt:900});
  if(s.label)write(t,s.label,540,1210,62,INK,a+1,wd(s.label),{maxw:900});}
function regNote(t,r){var s=r.src,ls=r.lines,n=ls.length,y0=860-(n-1)*80,o={},gone=r.wipe!==null?pr(t,r.wipe,r.wipe+0.9):0;
  X.save();X.globalAlpha*=1-gone*0.9;
  ls.forEach(function(l,j){var a=r.a+(r.src.title?0.6:0)+j*(wd(ls[j-1]||'',0.3)),op={wt:900,maxw:960};if(s.hl&&l.indexOf(s.hl)>=0)op.hl=s.hl;
    write(t,l,540,y0+j*160,104,INK,a,wd(l,0.5),op);if(op.box)o={y:y0+j*160,x0:op.box[0],x1:op.box[1]};});
  if(r.circ!==null&&o.x0!==undefined)shape(t,wob(ep((o.x0+o.x1)/2-10,o.y+4,(o.x1-o.x0)/2+30,82,-2.6,1.08),r.i,3),r.circ,0.45,ACC,8);
  X.restore();
  if(r.wipe!==null&&t>=r.wipe&&t<r.wipe+1){var k=pr(t,r.wipe,r.wipe+0.9),zig=Math.sin(k*Math.PI*7)*120;X.save();X.translate(540+zig,lerp(y0-120,y0+n*160+40,k));
    X.fillStyle='rgba(30,25,20,0.2)';X.filter='blur(8px)';rr(-150,-40,300,100,16);X.fill();X.filter='none';X.fillStyle='#3A4150';rr(-160,-50,320,70,14);X.fill();X.fillStyle='#D9D4C7';rr(-160,14,320,26,8);X.fill();X.restore();}
  if(r.fix)write(t,r.fix.text,540,1060,96,ACC,r.fix.a,wd(r.fix.text,0.5),{wt:900,maxw:960});}
var DRAW={list:regList,chain:regChain,compare:regCompare,big:regBig,note:regNote};
function region(t,r){var g=GO('r'+r.i);X.save();X.translate(r.c.x-540,r.c.y-960);X.translate(540+g[0],960+g[1]);X.scale(g[2],g[2]);X.translate(-540,-960);
  if(r.kind==='hook')regionHook(t);else{title(t,r);(DRAW[r.kind]||regNote)(t,r);}X.restore();}
/* الخط الذي يقود الكاميرا من منطقة إلى التي بعدها */
function link(t,i){var L=TL(),p=L.reg[i-1].c,q=L.reg[i].c,K=KF()[i],a=K[0],d=K[1];if(t<a)return;
  var dir=q.x>p.x?1:-1,x1=p.x,y1=p.y+500,x2=q.x,y2=q.y-720,cx=(x1+x2)/2+(i%2?150:-150),cy=(y1+y2)/2;
  if(q.y===p.y){x1=p.x+dir*360;y1=p.y+(i===1?260:520);x2=q.x-dir*400;y2=q.y-560;cx=(x1+x2)/2;cy=Math.min(y1,y2)-160;}
  var pts=wob(qp(x1,y1,cx,cy,x2,y2),i*7,5);arrow(t,pts,a,d*0.9,SIG,8);}

/* ══════ الكابشن: بطاقة بيضاء أسفل السبورة، الكلمة المنطوقة بلون الهوية ══════ */
function capLayout(words,fs,maxW){var gap=15,items=words.map(function(w){var f=F(fs,w.hot?900:800),wd=TW(w.t,f);return {w:w,f:f,wd:wd};});
  var lines=[],cur=[],cw=0;items.forEach(function(it){var add=(cur.length?gap:0)+it.wd;if(cw+add>maxW&&cur.length){lines.push(cur);cur=[];cw=0;add=it.wd;}cur.push(it);cw+=add;});if(cur.length)lines.push(cur);
  var mw=0;lines.forEach(function(L){var tot=L.reduce(function(a,o){return a+o.wd},0)+gap*(L.length-1),x=tot/2;mw=Math.max(mw,tot);L.forEach(function(o){o.x=x-o.wd;x-=o.wd+gap;});});
  return {lines:lines,w:mw};}
function caption(t){if(CLEAN||!CAPS||t>=TL().save)return;var card=null;for(var i=CAPS.length-1;i>=0;i--){if(t>=CAPS[i].s-0.1){card=CAPS[i];break;}}
  if(!card||t>card.e+0.45)return;var fs=56+(CAPOFF.fs||0),L=capLayout(card.w,fs,860+(CAPOFF.mw||0)),lh=fs*1.42,h=L.lines.length*lh+44,cx=540+(CAPOFF.dx||0),cy=1640+(CAPOFF.dy||0),w=L.w+110;
  var k=card===CAPS[0]?1:eo(pr(t,card.s-0.12,card.s+0.1)),o=1-pr(t,card.e+0.25,card.e+0.45);
  A(Math.min(k,o),function(){X.save();X.translate(0,(1-k)*18);X.shadowColor='rgba(40,35,25,0.18)';X.shadowBlur=26;X.shadowOffsetY=8;X.fillStyle='rgba(255,255,255,0.93)';rr(cx-w/2,cy-h/2,w,h,28);X.fill();X.restore();
    ink(wob(lp(cx+w/2-26,cy-h/2+24,cx+w/2-26,cy+h/2-24),2,1.5),1,ACC,7);
    L.lines.forEach(function(line,li){line.forEach(function(o){var y=cy-h/2+22+lh*(li+0.5)+3,kk=card===CAPS[0]?1:eo(pr(t,o.w.s-0.09,o.w.s+0.12));if(kk<=0)return;
      var live=t>=o.w.s-0.02&&t<=o.w.e+0.04;A(kk,function(){T(o.w.t,cx+o.x+o.wd,y,o.f,(o.w.hot||live)?ACC:INK,'right');});});});});}

/* ══════ لقطة الحفظ: السبورة كاملة وعنوان أعلاها ══════ */
function sSave(t){var L=TL(),k=eo(pr(t,L.save+0.9,L.save+1.4));if(k<=0)return;var s=STYLE.save.title||[];
  A(k,function(){X.save();X.shadowColor='rgba(40,35,25,0.16)';X.shadowBlur=30;X.shadowOffsetY=10;X.fillStyle='rgba(255,255,255,0.95)';rr(60,120,960,300,36);X.fill();X.restore();
    if(s[0])T(s[0],540,215,fitF(s[0],84,880,900),INK);if(s[1]){var f=fitF(s[1],72,880,900),w=TW(s[1],f);T(s[1],540,325,f,ACC);ink(wob(lp(540+w/2,375,540-w/2,382),4,3),pr(t,L.save+1.2,L.save+1.6),INK,7);}});}

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],P=function(t,ty,low){if(t!==null&&t>=0)E.push({t:+t.toFixed(3),ty:ty,low:low||0});};
  KF().slice(1).forEach(function(k,i){P(k[0],'whoosh',i===KF().length-2?0:1);});
  L.reg.slice(1).forEach(function(r){if(r.src.title)P(r.tA,'scribble',2);(r.items||[]).forEach(function(it){P(it.a,'scribble',2);});
    if(r.mag)P(r.mag.a,'pop');if(r.kind==='big')P(r.v+0.55,'thud');if(r.kind==='compare'&&r.st!==null)P(r.st,'thud',1);
    if(r.circ!==null&&r.circ!==undefined)P(r.circ+0.4,'ding',1);if(r.wipe)P(r.wipe,'whoosh',1);});
  P(L.save+1.5,'coin',1);
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1);});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}});};

var TBL=null;
function tbl(){if(TBL)return TBL;var L=TL();TBL=L.reg.map(function(r,i){return {id:'r'+i,label:'مشهد '+(i+1)+' · '+(i?(r.src.title||r.kind):'الهوك'),a:i?r.a:0,b:Math.min(r.b,TOTAL)};});
  TBL.push({id:'save',label:'مشهد '+(L.reg.length+1)+' · الحفظ',a:L.save,b:TOTAL});
  window.GFXLIST=TBL;TBL.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});return TBL;}

window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;_KF=null;TBL=null;GH=null;tbl();return Promise.resolve();};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(){return Promise.resolve();};
window.draw=function(t){var L=TL(),c=cam(t);PEN=null;LAST=null;boardBg(c);
  X.save();X.translate(540,960);X.scale(c.z,c.z);X.translate(-c.x,-c.y);drawGhosts();
  for(var i=1;i<L.reg.length;i++)link(t,i);
  L.reg.forEach(function(r){if(r.i===0||t>=r.a-1.2)region(t,r);});
  var P=PEN;if(!P&&LAST&&t-LAST.b<0.6){P={x:LAST.x,y:LAST.y,col:LAST.col,lift:eo(pr(t,LAST.b,LAST.b+0.5))*40};}
  if(!P&&t<(L.reg[1]?L.reg[1].a-0.6:L.save))P={x:540+HOOKW/2+24,y:1052,col:INK,lift:4};
  if(P&&t<L.save+0.6)A(1-pr(t,LAST&&!PEN?LAST.b+0.35:99,LAST&&!PEN?LAST.b+0.6:100),function(){drawPen(P.x,P.y,P.col,P.lift,c.z);});
  X.restore();var g=GO('save');X.save();X.translate(g[0],g[1]);sSave(t);X.restore();caption(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 (المهم داخل القص الأوسط) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var c=STYLE.cover,L=TL();boardBg({x:0,y:0,z:1});X.save();drawGhosts();X.restore();
  var w0=write(99,c.title[0],540,420,118,INK,0,0.1,{wt:900,maxw:960});
  var f=fitF(c.title[1],140,960,900),w=TW(c.title[1],f);write(99,c.title[1],540,600,140,ACC,0,0.1,{f:f});
  ink(wob(lp(540+w/2,700,540-w/2,712),3,5),1,INK,10);
  var r=L.reg.filter(function(x){return x.kind==='list'||x.kind==='chain'})[0];
  if(r){X.save();X.translate(540,1130);X.scale(0.62,0.62);X.translate(-540,-960);X.translate(0,-80);(DRAW[r.kind])(999,r);X.restore();}
  else{ink(wob(ep(540,1100,260,170,-2.4,1.08),2,4),1,SIG,9);}
  if(c.pill){var pf=fitF(c.pill,48,880,800),pw=TW(c.pill,pf)+90;X.save();X.shadowColor='rgba(40,35,25,0.18)';X.shadowBlur=26;X.shadowOffsetY=8;X.fillStyle='#fff';rr(540-pw/2,1490,pw,100,50);X.fill();X.restore();T(c.pill,540,1542,pf,INK);}
  return C.toDataURL('image/jpeg',0.92);};

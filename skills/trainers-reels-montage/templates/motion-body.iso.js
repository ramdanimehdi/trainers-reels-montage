/* ستايل «المخطط المجسّم» لريل الموشن من الصوت — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   نظامك مجسّماً على لوح عائم: محطات مكعّبة بثلاث درجات لكل لون، يصلها طريق متقطع، وعلى كل محطة دبوس باسمها ورقمها.
   الكاميرا تقترب من كل محطة حين تُذكر، والزوار يمشون على الطريق، والأرقام تُرسم بأيقونات تُعدّ، وفي الآخر تبتعد لترى النظام كله.
   الدليل: references/iso-style.md.
   التوقيت من الكلام: كل «at» كلمة من الكابشن، أو ['كلمة', بعد-كلمة-أخرى]، أو رقم بالثواني. */
var STYLE = {
  hook: ['نظام البيع عندك', 'في 4 محطات'],     // هوك الشاشة فوق اللوح من الفريم الأول: سطر عادي ثم سطر داخل شريحة
  stations: [                                   // بالترتيب على الطريق (2 إلى 6). kind: screen · phone · building · house · box · crowd
    { name: 'الإعلان', at: 'الإعلان', kind: 'phone' },
    { name: 'الصفحة', at: 'الصفحة', kind: 'screen' },
    { name: 'الرسائل', at: 'الرسائل', kind: 'building' },
    { name: 'البيع', at: 'البيع', kind: 'box', hero: true }
    /* اختياري لكل محطة: value:'3', unit:'أيام', valueAt:'كلمة' (رقم يظهر تحت الاسم — من كلام صاحب الريل فقط)
       hero:true تأخذ لون الهوية، والبقية ألوان هادئة */
  ],
  flow: { from: 'يمشي', until: null, drop: true },   // زوار يمشون على الطريق؛ drop:true يتناقصون من محطة إلى أخرى (شكل فقط، بلا أرقام)
  count: null,          // أيقونات تُعدّ: {at, until, n:3, of:100, label:'من كل 100 زائر', unit:'يشترون'} — الأرقام من كلام صاحب الريل فقط
  focus: null,          // {at, until, station:3} تبهت كل المحطات إلا واحدة
  inset: null,          // دائرة تكبير على محطة: {at, until, station:2, title:'داخل الرسائل', items:['ترحيب','قصة','عرض']}
  save: { at: 'احفظ', title: ['احفظ المخطط', 'وابنِ محطة كل أسبوع'] },
  cover: { title: ['نظام البيع عندك', 'في 4 محطات'], pill: 'المخطط كاملاً في صورة واحدة' }
};

/* ══════ المحرك — لا تحتاج تعديله ══════ */
var OVER=!!window.__OVERLAY__, CLEAN=!!window.__CLEAN__;
var C=document.getElementById('c'), X=C.getContext('2d');
var W_=1080,H=1920;
var _T=window.THEME||{}, FONT=window.FXFONT||_T.font||'Cairo';
function rgb(c){c=String(c).replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
function hex(a){return '#'+a.map(function(v){return ('0'+Math.round(cl(v,0,255)).toString(16)).slice(-2)}).join('')}
function mix(a,b,k){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v+(y[i]-v)*k}))}
function rgba(c,a){return 'rgba('+rgb(c).join(',')+','+a+')'}
function lum(c){var v=rgb(c);return (0.299*v[0]+0.587*v[1]+0.114*v[2])/255}
var INK=_T.bg&&lum(_T.bg)<0.35?mix(_T.bg,'#000000',0.2):'#2A2432', ACC=_T.acc||'#E8610A', GROUND=_T.paper||'#F3ECDF', GREY='#B9B2A6', COOL='#231A2C';
var HUES=['#5B8FC9','#5FA86E','#E0B24A','#9A80C9','#4DB0A6','#E07E70'];
var CAPS=null, TOTAL=30, BODY_END=29;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function back(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rnd(s){var x=Math.sin(s*12.9898+78.233)*43758.5453;return x-Math.floor(x)}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function F(px,w){return (w||800)+' '+Math.round(px)+'px '+FONT}
function T(s,x,y,f,col,al){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction='rtl';X.fillText(s,x,y);X.restore()}
function TH(s,x,y,f,col,al,halo){X.save();X.font=f;X.textAlign=al||'center';X.textBaseline='middle';X.direction='rtl';X.lineJoin='round';X.strokeStyle=halo||GROUND;X.lineWidth=12;X.strokeText(s,x,y);X.fillStyle=col;X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(s).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>22&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=cl(k,0,1);fn();X.restore();}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}

/* ══════ الطريق والمحطات على لوح 12×12 ══════ */
var PATH=[[2.3,2.3],[9.7,2.3],[9.7,6],[2.3,6],[2.3,9.7],[9.7,9.7]];
var SEGL=PATH.slice(1).map(function(p,i){return Math.hypot(p[0]-PATH[i][0],p[1]-PATH[i][1])}),PLEN=SEGL.reduce(function(a,b){return a+b},0);
function along(d){d=cl(d,0,PLEN);for(var i=0;i<SEGL.length;i++){if(d<=SEGL[i]||i===SEGL.length-1){var k=d/SEGL[i];return [lerp(PATH[i][0],PATH[i+1][0],k),lerp(PATH[i][1],PATH[i+1][1],k)];}d-=SEGL[i];}}
var _TL=null;
function TL(){if(_TL)return _TL;var S=STYLE,L={},n=S.stations.length;
  L.save=Q(S.save.at)-0.1;var hi=0;
  L.st=S.stations.map(function(s,i){var d=0.6+i*((PLEN-1.2)/Math.max(1,n-1)),p=along(d),a=Q(s.at);var col=s.hero?ACC:HUES[(hi++)%HUES.length];
    return {i:i,src:s,d:d,x:p[0],y:p[1],a:a,v:s.value!==undefined?(Q(s.valueAt)!==null?Q(s.valueAt):a+0.5):null,col:col,kind:s.kind||'box'};});
  var f=S.flow;L.flow=f?{a:Q(f.from),u:f.until?Q(f.until):L.save+3,drop:f.drop!==false}:null;
  var c=S.count;L.count=c?{a:Q(c.at),u:c.until?Q(c.until):null,n:c.n,of:c.of||100,label:c.label||'',unit:c.unit||''}:null;
  if(L.count&&L.count.u===null)L.count.u=Math.min(L.count.a+4.5,L.save);
  var fo=S.focus;L.focus=fo?{a:Q(fo.at),u:fo.until?Q(fo.until):L.save,s:fo.station}:null;
  var ins=S.inset;L.inset=ins?{a:Q(ins.at),u:ins.until?Q(ins.until):null,s:ins.station||0,title:ins.title||'',items:ins.items||[]}:null;
  if(L.inset&&L.inset.u===null)L.inset.u=Math.min(L.inset.a+4,L.save);
  _TL=L;return L;}

/* ══════ الكاميرا: مركز في العالم + تقريب يُستوفى لوغاريتمياً، والإسقاط لا يدور أبداً ══════ */
var CX=6,CY=6,CK=48,AY=1010,KW=48,KN=104;
var _KF=null;
function KF(){if(_KF)return _KF;var L=TL(),K=[[0,0.01,6,6,KW,1010]];
  L.st.forEach(function(s,i){var m=i?0.75:0.9;K.push([s.a-m*0.7,m,s.x,s.y,KN,900]);});
  if(L.count)K.push([L.count.a-0.3,0.8,6,6,KW*1.05,1180]);
  if(L.inset){var s=L.st[cl(L.inset.s,0,L.st.length-1)];K.push([L.inset.a-0.3,0.8,s.x,s.y,KN*0.82,1230]);}
  K.sort(function(a,b){return a[0]-b[0]});
  /* بعد العدّ أو التكبير تعود الكاميرا إلى المحطة التالية تلقائياً عند ذكرها */
  K.push([L.save,1.25,6,6,KW,1060]);_KF=K;return K;}
function camAt(t){var K=KF(),c=K[0].slice(2);for(var i=1;i<K.length;i++){if(t<K[i][0])break;var k=ease(pr(t,K[i][0],K[i][0]+K[i][1]));
  c=[lerp(c[0],K[i][2],k),lerp(c[1],K[i][3],k),Math.exp(lerp(Math.log(c[2]),Math.log(K[i][4]),k)),lerp(c[3],K[i][5],k)];}
  CX=c[0];CY=c[1];CK=c[2];AY=c[3];}
function P(x,y,z){return [540+((x-y)-(CX-CY))*0.866*CK, AY+(((x+y)-(CX+CY))*0.5-(z||0))*CK];}
function poly(pts,fill,stroke){X.beginPath();pts.forEach(function(p,i){var q=P(p[0],p[1],p[2]);i?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1]);});X.closePath();if(fill){X.fillStyle=fill;X.fill();}if(stroke){X.strokeStyle=stroke;X.stroke();}}
function tones(c){return {top:mix(c,'#FFF8EC',0.22),l:c,r:mix(c,COOL,0.24)};}

/* صندوق بثلاث درجات: الأعلى فاتح، والوجه الأيسر (+y) متوسط، والأيمن (+x) داكن */
function box(x,y,z,w,d,h,c){var o=tones(c);
  poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],o.l);
  poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],o.r);
  poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],o.top);}
function windows(x,y,z,w,d,h,c,rows,cols){var lit=mix(c,'#FFFFFF',0.55),dk=mix(c,COOL,0.42);
  for(var r=0;r<rows;r++)for(var k=0;k<cols;k++){var zz=z+h*(0.14+r*(0.78/rows)),hh=h*0.5/rows;
    var u=w*(0.12+k*(0.8/cols)),ww=w*0.46/cols;poly([[x+u,y+d+0.001,zz],[x+u+ww,y+d+0.001,zz],[x+u+ww,y+d+0.001,zz+hh],[x+u,y+d+0.001,zz+hh]],(r+k)%3?lit:mix(lit,ACC,0.25));
    var v=d*(0.12+k*(0.8/cols)),vv=d*0.46/cols;poly([[x+w+0.001,y+v,zz],[x+w+0.001,y+v+vv,zz],[x+w+0.001,y+v+vv,zz+hh],[x+w+0.001,y+v,zz+hh]],dk);}}
function screenFace(x,y,z,w,h,glow){var a=0.08;poly([[x+a,y,z+a],[x+w-a,y,z+a],[x+w-a,y,z+h-a],[x+a,y,z+h-a]],'#1E2A3C');
  var rows=[[0.7,0.62],[0.48,0.9],[0.3,0.75]];rows.forEach(function(r,i){var zz=z+h*r[0];poly([[x+w*0.16,y-0.001,zz],[x+w*(0.16+0.68*r[1]),y-0.001,zz],[x+w*(0.16+0.68*r[1]),y-0.001,zz+h*0.07],[x+w*0.16,y-0.001,zz+h*0.07]],i===1?glow:'#5D6B82');});}
function person(sx,sy,s,col){X.fillStyle=col;X.beginPath();X.arc(sx,sy-s*1.55,s*0.42,0,6.2832);X.fill();X.beginPath();X.moveTo(sx-s*0.55,sy);X.quadraticCurveTo(sx-s*0.62,sy-s*1.05,sx,sy-s*1.12);X.quadraticCurveTo(sx+s*0.62,sy-s*1.05,sx+s*0.55,sy);X.closePath();X.fill();
  X.fillStyle=mix(col,COOL,0.25);X.beginPath();X.moveTo(sx,sy);X.lineTo(sx+s*0.55,sy);X.quadraticCurveTo(sx+s*0.62,sy-s*1.05,sx,sy-s*1.12);X.closePath();X.fill();}
/* المحطة: footprint حول (x,y)، تنبثق من اللوح بارتداد صغير */
function station(s,t,dim){var c=dim>0?mix(s.col,GREY,0.78*dim):s.col,k=back(pr(t,s.a-0.18,s.a+0.42)),sq=1+0.18*Math.sin(Math.PI*pr(t,s.a+0.22,s.a+0.5));if(k<=0)return;
  var x=s.x,y=s.y,hs=k/sq;X.save();
  if(s.kind==='building'){box(x-0.8,y-0.8,0,1.6,1.6,2.7*hs,c);if(k>0.9)windows(x-0.8,y-0.8,0,1.6,1.6,2.7*hs,c,4,2);box(x-0.35,y-0.35,2.7*hs,0.7,0.7,0.25*hs,mix(c,COOL,0.1));}
  else if(s.kind==='house'){box(x-0.9,y-0.75,0,1.8,1.5,1.1*hs,c);var zh=1.1*hs,rh=0.75*hs,rc=mix(ACC,'#7A3B1A',0.35);if(dim>0)rc=mix(rc,GREY,0.7*dim);
    poly([[x-0.95,y-0.8,zh],[x+0.95,y-0.8,zh],[x+0.95,y,zh+rh],[x-0.95,y,zh+rh]],mix(rc,'#FFF8EC',0.2));poly([[x-0.95,y,zh+rh],[x+0.95,y,zh+rh],[x+0.95,y+0.8,zh],[x-0.95,y+0.8,zh]],rc);
    poly([[x+0.9,y-0.75,zh],[x+0.9,y+0.75,zh],[x+0.9,y,zh+rh]],mix(c,COOL,0.24));box(x+0.25,y+0.75,0,0.45,0.02,0.7*hs,mix(c,COOL,0.45));}
  else if(s.kind==='screen'){box(x-0.18,y-0.12,0,0.36,0.24,0.62*hs,'#6B7585');box(x-0.6,y-0.45,0,1.2,0.9,0.08,'#7C8696');box(x-1.15,y-0.13,0.62*hs,2.3,0.26,1.45*hs,c);if(k>0.9)screenFace(x-1.15,y+0.13,0.62,2.3,1.45,s.src.hero?ACC:mix(c,'#FFFFFF',0.35));}
  else if(s.kind==='phone'){box(x-0.45,y-0.1,0,0.9,0.2,1.75*hs,c);if(k>0.9){screenFace(x-0.45,y+0.1,0.05,0.9,1.65,s.src.hero?ACC:mix(c,'#FFFFFF',0.35));}}
  else if(s.kind==='crowd'){for(var j=0;j<9;j++){var px=x-0.9+(j%3)*0.85+(rnd(j)-0.5)*0.3,py=y-0.9+Math.floor(j/3)*0.85+(rnd(j*3)-0.5)*0.3,q=P(px,py,0);person(q[0],q[1],0.42*CK*0.42*k,j%4?c:mix(c,COOL,0.2));}}
  else{box(x-0.7,y-0.7,0,1.4,1.4,1.2*hs,c);var tp=mix(c,'#FFF8EC',0.55);if(k>0.9){poly([[x-0.12,y-0.7,1.2*hs+0.002],[x+0.12,y-0.7,1.2*hs+0.002],[x+0.12,y+0.7,1.2*hs+0.002],[x-0.12,y+0.7,1.2*hs+0.002]],tp);poly([[x-0.12,y+0.701,0],[x+0.12,y+0.701,0],[x+0.12,y+0.701,1.2*hs],[x-0.12,y+0.701,1.2*hs]],mix(tp,c,0.3));}}
  X.restore();}
function topOf(s){var h={building:3.0,house:1.9,screen:2.1,phone:1.8,crowd:0.9,box:1.25}[s.kind]||1.3;return P(s.x,s.y,h);}

/* ══════ اللوح العائم والأرض ══════ */
function ground(){X.fillStyle=GROUND;X.fillRect(0,0,W_,H);X.fillStyle=rgba(INK,0.07);var st=CK<70?2:1;
  for(var i=-14;i<=26;i+=st)for(var j=-14;j<=26;j+=st){var q=P(i,j,-1.6);if(q[0]<-10||q[0]>1090||q[1]<-10||q[1]>1930)continue;X.beginPath();X.arc(q[0],q[1],Math.max(1.4,CK*0.035),0,6.2832);X.fill();}
  var g=X.createRadialGradient(540,900,300,540,960,1300);g.addColorStop(0,'rgba(255,255,255,0.45)');g.addColorStop(1,rgba(mix(GROUND,INK,0.2),0.25));X.fillStyle=g;X.fillRect(0,0,W_,H);}
function plinth(){var th=1.4,a=P(0,12,0),b=P(12,12,0),c=P(12,0,0);
  X.save();X.filter='blur('+Math.round(CK*0.5)+'px)';X.fillStyle=rgba(INK,0.18);poly([[0.6,12.8,-th-0.8],[12.8,12.8,-th-0.8],[12.8,0.6,-th-0.8],[0.6,0.6,-th-0.8]]);X.fill();X.restore();
  var bands=[[0,0.16,'#8FB07A'],[0.16,0.62,'#B98B5E'],[0.62,1.05,'#9C7049'],[1.05,1.4,'#7D6858']];
  bands.forEach(function(b){poly([[0,12,-b[0]],[12,12,-b[0]],[12,12,-b[1]],[0,12,-b[1]]],b[2]);poly([[12,0,-b[0]],[12,12,-b[0]],[12,12,-b[1]],[12,0,-b[1]]],mix(b[2],COOL,0.22));});
  poly([[0,0,0],[12,0,0],[12,12,0],[0,12,0]],'#DCE9D2');
  X.save();X.strokeStyle=rgba('#7FA36D',0.22);X.lineWidth=Math.max(1,CK*0.02);for(var i=1;i<12;i++){var p1=P(i,0,0),p2=P(i,12,0),p3=P(0,i,0),p4=P(12,i,0);X.beginPath();X.moveTo(p1[0],p1[1]);X.lineTo(p2[0],p2[1]);X.moveTo(p3[0],p3[1]);X.lineTo(p4[0],p4[1]);X.stroke();}X.restore();
  for(var j=0;j<22;j++){var tx=0.6+rnd(j*2.3)*10.8,ty=0.6+rnd(j*5.1)*10.8,near=TL().st.some(function(s){return Math.abs(s.x-tx)<1.5&&Math.abs(s.y-ty)<1.5})||PATH.some(function(p,i){if(!i)return false;var q=PATH[i-1];return Math.abs((q[1]===p[1]?ty-p[1]:tx-p[0]))<0.7&&tx>=Math.min(p[0],q[0])-0.7&&tx<=Math.max(p[0],q[0])+0.7&&ty>=Math.min(p[1],q[1])-0.7&&ty<=Math.max(p[1],q[1])+0.7;});
    if(!near){box(tx-0.08,ty-0.08,0,0.16,0.16,0.35,'#8A6F55');var cr=P(tx,ty,0.75);X.fillStyle=j%3?'#6FA55F':'#7DB56B';X.beginPath();X.arc(cr[0],cr[1],CK*0.36,0,6.2832);X.fill();X.fillStyle=rgba('#FFFFFF',0.18);X.beginPath();X.arc(cr[0]-CK*0.1,cr[1]-CK*0.12,CK*0.14,0,6.2832);X.fill();}}}
/* الطريق يُرسم متقطعاً قبل المحطة بقليل، كخط يقود ما بعده */
function route(t){var L=TL(),n=L.st.length;X.save();X.lineCap='round';
  for(var i=1;i<n;i++){var a=L.st[i].a-0.75,k=ease(pr(t,a,a+0.6));if(k<=0)continue;var d0=L.st[i-1].d,d1=lerp(d0,L.st[i].d,k);
    var pts=[];for(var d=d0;d<=d1+0.001;d+=0.12)pts.push(P.apply(null,along(d).concat([0.01])));
    X.strokeStyle='#F7F3EA';X.lineWidth=CK*0.34;X.beginPath();pts.forEach(function(p,j){j?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]);});X.stroke();
    X.strokeStyle=INK;X.lineWidth=Math.max(1.6,CK*0.045);X.setLineDash([CK*0.18,CK*0.14]);X.stroke();X.setLineDash([]);}
  L.st.forEach(function(s){if(t>=s.a-0.18)return;var r=0.95;X.setLineDash([CK*0.14,CK*0.12]);X.lineWidth=Math.max(1.5,CK*0.03);poly([[s.x-r,s.y-r,0.01],[s.x+r,s.y-r,0.01],[s.x+r,s.y+r,0.01],[s.x-r,s.y+r,0.01]],'rgba(255,255,255,0.55)',rgba(INK,0.45));X.setLineDash([]);});
  X.restore();}

/* ══════ الزوار على الطريق: يزدادون كلما مرّ الوقت، ويتناقصون من محطة إلى أخرى ══════ */
function people(t,draws){var L=TL(),f=L.flow;if(!f||t<f.a)return;var n=L.st.length,sp=2.6;
  for(var j=0;j<90;j++){var s=f.a+Math.pow(j,0.82)*0.42;if(s>t||s>f.u)break;var d=L.st[0].d+(t-s)*sp,stop=L.st[n-1].d;
    if(f.drop){var lv=0;while(lv<n-1&&rnd(j*7.7+lv*1.3)<0.58)lv++;stop=L.st[lv].d+0.3;}
    var fade=pr(t,s+(stop-L.st[0].d)/sp,s+(stop-L.st[0].d)/sp+0.35);if(fade>=1)continue;d=Math.min(d,stop);
    var p=along(d),side=(rnd(j*3.1)-0.5)*0.36,x=p[0]+side,y=p[1]-side,step=Math.floor((t-s)*12)%2;
    (function(x,y,fade,j,step){draws.push({z:x+y+0.1,f:function(){var q=P(x,y,0),sc=CK*0.27;A(1-fade,function(){X.fillStyle=rgba(INK,0.18);X.beginPath();X.ellipse(q[0],q[1],sc*0.6,sc*0.25,0,0,6.2832);X.fill();
      person(q[0],q[1]-step*sc*0.06,sc,[ '#5B8FC9','#E0B24A','#9A80C9','#4DB0A6','#E07E70'][j%5]);});}});})(x,y,fade,j,step);}}

/* ══════ الدبابيس: نقطة ← خط عمودي ← خط أفقي ← النص ══════ */
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
function labels(t){var L=TL(),zoom=cl((CK-KW)/(KN-KW),0,1),sc=lerp(0.62,1,zoom);
  L.st.forEach(function(s,i){var k=eo(pr(t,s.a+0.05,s.a+0.45));if(k<=0)return;var g=GO('st'+i),p=topOf(s),side=i%2?-1:1,lh=lerp(70,150,zoom)*k,lw=lerp(70,170,zoom)*k;
    var x0=p[0],y0=p[1]-8,x1=x0,y1=y0-lh,x2=x1+side*lw;X.save();X.translate(g[0],g[1]);
    X.strokeStyle=INK;X.lineWidth=2.4;X.beginPath();X.moveTo(x0,y0);X.lineTo(x1,y1);X.lineTo(x2,y1);X.stroke();
    X.fillStyle='#FFFDF8';X.beginPath();X.arc(x0,y0,8,0,6.2832);X.fill();X.lineWidth=3;X.stroke();
    var fa=fitF(s.src.name,58*sc,420,900);A(pr(t,s.a+0.25,s.a+0.5),function(){var al=side>0?'left':'right',tx=x2+side*14;TH(s.src.name,tx,y1-4,fa,s.src.hero?mix(ACC,COOL,0.1):INK,side>0?'left':'right');
      if(s.v!==null){var kv=eo(pr(t,s.v,s.v+0.35));A(kv,function(){var fv=F(86*sc,900),vw=TW(String(s.src.value),fv);TH(String(s.src.value),tx,y1+76*sc,fv,INK,al);
        if(s.src.unit)TH(s.src.unit,tx+side*(vw+14),y1+86*sc,F(40*sc,800),INK,al);});}});
    X.restore();});}

/* ══════ الأيقونات تُعدّ (Isotype) ══════ */
function sCount(t){var c=TL().count;if(!c||t<c.a-0.1||t>c.u)return;var k=eo(pr(t,c.a-0.1,c.a+0.3)),o=1-pr(t,c.u-0.3,c.u);
  A(Math.min(k,o),function(){var cy=670,w=900,h=900;X.save();X.translate(0,(1-k)*40);X.save();X.shadowColor=rgba(INK,0.2);X.shadowBlur=36;X.shadowOffsetY=12;X.fillStyle='#FFFDF8';rr(90,cy-h/2,w,h,22);X.fill();X.restore();
    X.strokeStyle=INK;X.lineWidth=3;rr(90,cy-h/2,w,h,22);X.stroke();
    TH(c.label,540,cy-h/2+70,fitF(c.label,46,820,800),INK,'center','#FFFDF8');
    var per=c.of>100?Math.ceil(c.of/100):1,tot=Math.min(100,Math.ceil(c.of/per)),hit=Math.ceil(c.n/per),cols=10,gx=78,gy=60,x0=540+gx*4.5,y0=cy-h/2+170;
    for(var i=0;i<tot;i++){var pk=back(pr(t,c.a+0.2+i*0.012,c.a+0.45+i*0.012));if(pk<=0)continue;var col=i<hit?ACC:'#CFC8BC',x=x0-(i%cols)*gx,y=y0+Math.floor(i/cols)*gy;
      X.save();X.translate(x,y);X.scale(pk,pk);person(0,24,24,col);X.restore();}
    var cn=Math.round(c.n*eo(pr(t,c.a+0.5,c.a+1.6))),by=cy+h/2-95,nf=F(130,900),uf=F(58,800),nw=TW(String(c.n),nf),uw=c.unit?TW(c.unit,uf)+24:0,xr=540+(nw+uw)/2;
    T(String(cn),xr,by,nf,ACC,'right');if(c.unit)T(c.unit,xr-nw-24,by+8,uf,INK,'right');
    if(per>1)T('كل أيقونة = '+per,540,cy+h/2+40,F(34,700),INK);X.restore();});}
/* ══════ دائرة التكبير على محطة ══════ */
function sInset(t){var I=TL().inset;if(!I||t<I.a||t>I.u)return;var s=TL().st[cl(I.s,0,TL().st.length-1)],k=back(pr(t,I.a,I.a+0.45)),o=1-pr(t,I.u-0.3,I.u),cx=540,cy=560,r=300;
  A(o,function(){var p=topOf(s);X.strokeStyle=INK;X.lineWidth=2.5;X.setLineDash([10,8]);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(cx,cy+r*k);X.stroke();X.setLineDash([]);
    X.save();X.translate(cx,cy);X.scale(k,k);X.save();X.shadowColor=rgba(INK,0.22);X.shadowBlur=34;X.shadowOffsetY=12;X.fillStyle='#FFFDF8';X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();X.restore();
    X.strokeStyle=INK;X.lineWidth=3;X.beginPath();X.arc(0,0,r,0,6.2832);X.stroke();
    T(I.title,0,-r*0.6,fitF(I.title,46,r*1.5,900),INK);var n=I.items.length;
    I.items.forEach(function(it,j){var y=-r*0.3+j*(r*1.05/Math.max(n,1)),e=eo(pr(t,I.a+0.3+j*0.35,I.a+0.6+j*0.35));A(e,function(){var col=j===n-1?ACC:HUES[j%HUES.length],f=fitF(it,44,r*1.3,800),w=TW(it,f);
      X.fillStyle=col;rr(w/2-6,y-15,30,30,6);X.fill();T(it,-18,y+2,f,INK);});});X.restore();});}

/* ══════ الكابشن: بطاقة خريطة بإطار حبر ومكعب صغير ══════ */
function capLayout(words,fs,maxW){var gap=14,items=words.map(function(w){var f=F(fs,w.hot?900:800),wd=TW(w.t,f);return {w:w,f:f,wd:wd};});
  var lines=[],cur=[],cw=0;items.forEach(function(it){var add=(cur.length?gap:0)+it.wd;if(cw+add>maxW&&cur.length){lines.push(cur);cur=[];cw=0;add=it.wd;}cur.push(it);cw+=add;});if(cur.length)lines.push(cur);
  var mw=0;lines.forEach(function(L){var tot=L.reduce(function(a,o){return a+o.wd},0)+gap*(L.length-1),x=tot/2;mw=Math.max(mw,tot);L.forEach(function(o){o.x=x-o.wd;x-=o.wd+gap;});});return {lines:lines,w:mw};}
function caption(t){var L=TL();if(CLEAN||!CAPS||t>=L.save)return;if(L.count&&t>L.count.a+0.2&&t<L.count.u-0.1)return;var card=null;for(var i=CAPS.length-1;i>=0;i--){if(t>=CAPS[i].s-0.1){card=CAPS[i];break;}}
  if(!card||t>card.e+0.45)return;var fs=50+(CAPOFF.fs||0),Ly=capLayout(card.w,fs,820+(CAPOFF.mw||0)),lh=fs*1.42,h=Ly.lines.length*lh+40,cx=540+(CAPOFF.dx||0)-26,cy=1655+(CAPOFF.dy||0),w=Ly.w+90;
  var k=card===CAPS[0]?1:pr(t,card.s-0.12,card.s+0.12),o=1-pr(t,card.e+0.25,card.e+0.45);if(Math.min(k,o)<=0)return;
  X.save();X.globalAlpha*=o;X.fillStyle='rgba(255,253,248,0.95)';rr(cx-w/2,cy-h/2,w+52,h,14);X.fill();
  var per=2*(w+52+h),len=per*eo(k);X.setLineDash([len,per]);X.strokeStyle=INK;X.lineWidth=2.5;rr(cx-w/2,cy-h/2,w+52,h,14);X.stroke();X.setLineDash([]);
  var bx=cx+w/2+4,by=cy;X.save();X.translate(bx,by);var s=13;X.fillStyle=mix(ACC,'#FFF8EC',0.25);X.beginPath();X.moveTo(0,-s);X.lineTo(s*0.87,-s/2);X.lineTo(0,0);X.lineTo(-s*0.87,-s/2);X.closePath();X.fill();
  X.fillStyle=ACC;X.beginPath();X.moveTo(-s*0.87,-s/2);X.lineTo(0,0);X.lineTo(0,s);X.lineTo(-s*0.87,s/2);X.closePath();X.fill();X.fillStyle=mix(ACC,COOL,0.25);X.beginPath();X.moveTo(0,0);X.lineTo(s*0.87,-s/2);X.lineTo(s*0.87,s/2);X.lineTo(0,s);X.closePath();X.fill();X.restore();
  X.save();X.beginPath();var wipe=eo(pr(t,card.s-0.05,card.s+0.3));X.rect(cx+w/2-(w+20)*(card===CAPS[0]?1:wipe),cy-h/2,w+20,h);X.clip();
  Ly.lines.forEach(function(line,li){line.forEach(function(o){var y=cy-h/2+20+lh*(li+0.5)+3,live=t>=o.w.s-0.02&&t<=o.w.e+0.04;T(o.w.t,cx+o.x+o.wd,y,o.f,(o.w.hot||live)?mix(ACC,COOL,0.08):INK,'right');});});
  X.restore();X.restore();}

/* ══════ الهوك والحفظ ══════ */
function sHook(t){var L=TL(),end=L.st.length?L.st[0].a-0.5:L.save,o=1-pr(t,end-0.1,end+0.25),h=STYLE.hook;if(o<=0)return;
  A(o,function(){X.save();X.translate(0,-(1-o)*30);TH(h[0],540,330,fitF(h[0],100,960,900),INK);
    var f=fitF(h[1],128,880,900),w=TW(h[1],f)+70;X.save();X.shadowColor=rgba(INK,0.2);X.shadowBlur=26;X.shadowOffsetY=10;X.fillStyle=ACC;rr(540-w/2,410,w,162,36);X.fill();X.restore();T(h[1],540,496,f,'#fff');X.restore();});}
function sSave(t){var L=TL(),k=eo(pr(t,L.save+0.7,L.save+1.2));if(k<=0)return;var s=STYLE.save.title||[];
  A(k,function(){X.save();X.translate(0,(1-k)*30);if(s[0])TH(s[0],540,300,fitF(s[0],92,960,900),INK);
    if(s[1]){var f=fitF(s[1],62,900,800),w=TW(s[1],f)+60;X.fillStyle=ACC;rr(540-w/2,360,w,96,28);X.fill();T(s[1],540,410,f,'#fff');}
    var n=L.st.length,cols=n>3?2:1,rw=cols===2?440:600,y0=1500;
    X.fillStyle='rgba(255,253,248,0.94)';rr(70,y0-60,940,Math.ceil(n/cols)*82+70,20);X.fill();X.strokeStyle=INK;X.lineWidth=2.5;rr(70,y0-60,940,Math.ceil(n/cols)*82+70,20);X.stroke();
    L.st.forEach(function(st,i){var c=i%cols,r=Math.floor(i/cols),x=cols===2?(c?520:990):(540+rw/2),y=y0+r*82+8;X.fillStyle=st.col;rr(x-38,y-19,38,38,8);X.fill();
      T((i+1)+'. '+st.src.name,x-56,y+2,fitF((i+1)+'. '+st.src.name,46,rw-80,800),INK,'right');});X.restore();});}

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],Pp=function(t,ty,low){if(t!==null&&t>=0)E.push({t:+t.toFixed(3),ty:ty,low:low||0});};
  KF().slice(1).forEach(function(k){Pp(k[0],'whoosh',1);});
  L.st.forEach(function(s,i){Pp(s.a+0.2,i?'pop':'thud');if(s.v!==null)Pp(s.v,'tick',1);});
  if(L.flow)Pp(L.flow.a,'tap',2);if(L.count){Pp(L.count.a,'whoosh');Pp(L.count.a+1.6,'ding');}if(L.inset)Pp(L.inset.a,'pop',1);
  Pp(L.save,'whoosh');Pp(L.save+1.3,'coin',1);
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1);});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}});};
var TBL=null;
function tbl(){if(TBL)return TBL;var L=TL(),R=[{id:'hook',label:'الهوك',a:0,b:L.st.length?L.st[0].a:L.save}];
  L.st.forEach(function(s,i){R.push({id:'st'+i,label:'دبوس '+s.src.name,a:s.a,b:L.save});});
  if(L.count)R.push({id:'count',label:'الأيقونات',a:L.count.a,b:L.count.u});if(L.inset)R.push({id:'inset',label:'التكبير',a:L.inset.a,b:L.inset.u});
  R.push({id:'save',label:'الحفظ',a:L.save,b:TOTAL});R.sort(function(a,b){return a.a-b.a});
  TBL=R.map(function(e,i){return {id:e.id,label:'مشهد '+(i+1)+' · '+e.label,a:e.a,b:Math.min(e.b,TOTAL)};});
  window.GFXLIST=TBL;TBL.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});return TBL;}
function SC(id,t,fn,cy){var g=GO(id);cy=cy||900;X.save();X.translate(540+g[0],cy+g[1]);X.scale(g[2],g[2]);X.translate(-540,-cy);fn(t);X.restore();}

window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;_KF=null;TBL=null;tbl();return Promise.resolve();};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(){return Promise.resolve();};
function world(t){var L=TL(),fo=L.focus,dim=fo&&t>=fo.a&&t<fo.u?eo(pr(t,fo.a,fo.a+0.4))*(1-pr(t,fo.u-0.3,fo.u)):0;
  ground();plinth();route(t);var D=[];
  L.st.forEach(function(s,i){D.push({z:s.x+s.y,f:function(){station(s,t,dim&&i!==fo.s?dim:0);}});});
  people(t,D);D.sort(function(a,b){return a.z-b.z});D.forEach(function(d){d.f();});}
window.draw=function(t){camAt(t);world(t);labels(t);SC('hook',t,sHook,400);SC('count',t,sCount,640);SC('inset',t,sInset,560);SC('save',t,sSave,700);caption(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 (المهم داخل القص الأوسط) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var c=STYLE.cover,L=TL();CX=6;CY=6;CK=50;AY=1130;ground();plinth();route(999);var D=[];L.st.forEach(function(s){D.push({z:s.x+s.y,f:function(){station(s,999,0);}});});
  D.sort(function(a,b){return a.z-b.z});D.forEach(function(d){d.f();});
  L.st.forEach(function(s,i){var p=topOf(s),side=i%2?-1:1;X.strokeStyle=INK;X.lineWidth=2.4;X.beginPath();X.moveTo(p[0],p[1]-8);X.lineTo(p[0],p[1]-70);X.lineTo(p[0]+side*60,p[1]-70);X.stroke();X.fillStyle='#FFFDF8';X.beginPath();X.arc(p[0],p[1]-8,7,0,6.2832);X.fill();X.stroke();
    TH(s.src.name,p[0]+side*72,p[1]-74,F(40,900),INK,side>0?'left':'right');});
  TH(c.title[0],540,390,fitF(c.title[0],110,960,900),INK);var f=fitF(c.title[1],136,900,900),w=TW(c.title[1],f)+76;X.save();X.shadowColor=rgba(INK,0.22);X.shadowBlur=30;X.shadowOffsetY=12;X.fillStyle=ACC;rr(540-w/2,470,w,172,40);X.fill();X.restore();T(c.title[1],540,560,f,'#fff');
  if(c.pill){var pf=fitF(c.pill,46,880,800),pw=TW(c.pill,pf)+90;X.fillStyle='#FFFDF8';rr(540-pw/2,1500,pw,96,48);X.fill();X.strokeStyle=INK;X.lineWidth=2.5;rr(540-pw/2,1500,pw,96,48);X.stroke();T(c.pill,540,1550,pf,INK);}
  return C.toDataURL('image/jpeg',0.92);};

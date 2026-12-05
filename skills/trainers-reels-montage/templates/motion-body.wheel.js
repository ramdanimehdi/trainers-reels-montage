/* ستايل «العجلة» لريل الموشن من الصوت — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   شكل كحلي ثابت بأذرع (3 إلى 8) يدور ويقترب من كل ذراع، وكابشن حركي في الأعلى، وشاشات كحلية لفتح الفضول،
   ولقطة أخيرة يصوّرها المشاهد. الدليل: references/wheel-style.md.
   التوقيت من الكلام: كل «at» كلمة من الكابشن، أو ['كلمة', بعد-كلمة-أخرى]، أو رقم بالثواني. */
var STYLE = {
  hook: ['صفحة تسجيلك في', '6 أجزاء'],          // هوك الشاشة: سطر عادي ثم سطر داخل شريحة (6 كلمات أو أقل)
  center: ['صفحة', 'التسجيل'],                   // داخل القرص
  spinAt: 'جيب',                                 // الكلمة التي ينتهي عندها الهوك وتدور العجلة
  chat: [],                                      // اختياري: {at, text, side:'right'|'left', row:0|1} و{at, until, typing:true} لفقاعة «يكتب» (صفّان: 0 أعلى و1 أسفل)
  branches: [                                    // بترتيب الدوران (مع عقارب الساعة من الأعلى)
    { name: 'العنوان', at: 'العنوان', turnAt: ['العنوان', 'استنى'] },
    { name: 'المشكلة', at: 'المشكلة', turnAt: ['المشكلة', 'استنى'] },
    { name: 'النتيجة', at: 'النتيجة', turnAt: ['النتيجة', 'استنى'] },
    { name: 'المحاور', at: 'المحاور', turnAt: ['المحاور', 'استنى'] },
    { name: 'الدليل', at: 'الدليل', turnAt: ['الدليل', 'استنى'] },
    { name: 'الزر', at: 'الزر', turnAt: ['الزر', 'استنى'] }
    /* turnAt = المرور الثاني على الذراع (احذفه إن لم يكن). للقيم أضف: value: 'نص' أو [['كلمة','نص'], ['كلمة','نص أطول']] و valueAt: 'كلمة' */
  ],
  tag: null,                                     // شارة ثابتة أعلى المشهد: {text, icon:'dumbbell', from, to}
  dark: [                                        // شاشات كحلية: {from, to, items:[…]}
    { from: 'استنى', to: ['العنوان', 'استنى'], items: [{ type: 'icon', icon: 'pause', at: 'استنى', y: 1040 }] }
    /* العناصر: {type:'icon', icon:'pause'|'dumbbell'|'reader', at, until, y, qAt} · {type:'pill', text, at, y} · {type:'card', text, at, strikeAt, y} */
  ],
  compare: null,                                 // قبل وبعد: {from, to, wrong:'…', right:['سطر', 'سطر مميز', 'سطر']}
  outcomes: null,                                // اختبار بنتيجتين: {from, cards:[{at, verdictAt, title, verdict, ok:true}]}
  save: { at: 'احفظ', title: ['احفظ الرسمة', 'قبل صفحتك القادمة'], header: '', rows: [] },   // rows (6 كحد أعلى): [['أنا أساعد','…'], …]
  cover: { title: ['صفحة تسجيلك في', '6 أجزاء'], pill: 'احفظها قبل صفحتك القادمة' }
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
var NAV=_T.navy||(_T.bg&&lum(_T.bg)<0.35?_T.bg:'#1A2A4A'), ACC=_T.acc||'#E8610A', ACC2=mix(ACC,'#FFFFFF',0.18), PAP='#F8F7F4', PAPER=_T.paper||'#F6F4EF', TINT=mix(ACC,'#FFFFFF',0.85), RED='#E5484D', GRN='#1F9D61', GRY='#8A93A8';
var CAPS=null, TOTAL=30, BODY_END=29;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function back(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.70158;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function F(px,w){return (w||900)+' '+Math.round(px)+'px '+FONT}
function T(s,x,y,f,col,al,dir){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction=dir||'rtl';X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(s).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>26&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=cl(k,0,1);fn();X.restore();}
function sh(b,o,a){X.shadowColor=rgba(mix(NAV,'#000000',0.4),a);X.shadowBlur=b;X.shadowOffsetY=o}
function nsh(){X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0}
function pill(cx,cy,txt,px,bg,fg,h,maxw){var f=fitF(txt,px,(maxw||940)-64),w=TW(txt,f)+64;h=h||px*1.75;X.save();sh(24,9,0.18);X.fillStyle=bg;rr(cx-w/2,cy-h/2,w,h,h/2);X.fill();nsh();X.restore();T(txt,cx,cy+px*0.08,f,fg);return w;}
function pop(t,a,b,cx,cy,fn){var k=back(pr(t,a-0.08,a+0.3)),o=b?1-pr(t,b-0.16,b):1;if(k<=0||o<=0)return;X.save();X.globalAlpha*=cl(o,0,1)*cl(k*1.6,0,1);X.translate(cx,cy);X.scale(k,k);fn();X.restore();}
function mark(x,y,r,ok){X.save();X.translate(x,y);X.fillStyle=ok?GRN:RED;X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();X.strokeStyle='#fff';X.lineWidth=r*0.24;X.lineCap='round';X.lineJoin='round';X.beginPath();
  if(ok){X.moveTo(-r*0.45,0);X.lineTo(-r*0.1,r*0.34);X.lineTo(r*0.48,-r*0.34);}else{X.moveTo(-r*0.36,-r*0.36);X.lineTo(r*0.36,r*0.36);X.moveTo(r*0.36,-r*0.36);X.lineTo(-r*0.36,r*0.36);}X.stroke();X.restore();}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);

/* ══════ الخط الزمني من STYLE ══════ */
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}
var _TL=null;
function TL(){if(_TL)return _TL;var S=STYLE,L={};
  L.spin=Q(S.spinAt)-0.1;
  L.chat=(S.chat||[]).map(function(m,i){return {a:Q(m.at),u:Q(m.until),text:m.text,side:m.side||'right',row:m.row===undefined?(i?1:0):m.row,typing:!!m.typing};});
  L.dark=(S.dark||[]).map(function(d){return {a:Q(d.from)-0.08,b:d.to===undefined?TOTAL:Q(d.to)-0.08,items:(d.items||[]).map(function(it){var o={};for(var k in it)o[k]=it[k];o.a=Q(it.at);o.u=Q(it.until);o.s=Q(it.strikeAt);o.q=Q(it.qAt);return o;})};});
  L.cmp=S.compare?{a:Q(S.compare.from)-0.1,b:S.compare.to===undefined?null:Q(S.compare.to)-0.08}:null;
  L.out=S.outcomes?{a:Q(S.outcomes.from)-0.08,cards:S.outcomes.cards.map(function(c){return {a:Q(c.at),v:Q(c.verdictAt),title:c.title,verdict:c.verdict,ok:c.ok!==false};})}:null;
  L.save=Q(S.save.at)-0.15;
  if(L.cmp&&L.cmp.b===null){var n=L.dark.map(function(d){return d.a}).filter(function(a){return a>L.cmp.a});L.cmp.b=n.length?Math.min.apply(null,n):(L.out?L.out.a:L.save);}
  L.br=S.branches.map(function(b){var at=Q(b.at),turn=Q(b.turnAt);var va=Q(b.valueAt);if(va===null)va=(turn!==null?turn:at)+0.35;
    var vals=!b.value?null:(typeof b.value==='string'?[[va,b.value]]:b.value.map(function(p){return [Q(p[0]),p[1]];}));
    return {name:b.name,at:at,turn:turn,fill:at!==null?at:(turn!==null?turn+0.15:0),vals:vals};});
  var turns=L.br.filter(function(b){return b.turn!==null}).map(function(b){return b.turn});
  L.val0=turns.length?Math.min.apply(null,turns)-0.1:null;
  L.tag=S.tag?{a:Q(S.tag.from),b:S.tag.to===undefined?L.save:Q(S.tag.to)-0.1,text:S.tag.text,icon:S.tag.icon}:null;
  _TL=L;return L;}
function hiddenWin(t){var L=TL(),i;for(i=0;i<L.dark.length;i++)if(t>=L.dark[i].a&&t<L.dark[i].b)return L.dark[i];if(L.cmp&&t>=L.cmp.a&&t<L.cmp.b)return L.cmp;return null;}
function darkAt(t){return TL().dark.some(function(d){return t>=d.a&&t<d.b});}

/* ══════ الخلفية ══════ */
function bg(t,dark){
  X.fillStyle=dark?NAV:PAPER;X.fillRect(0,0,W_,H);
  X.fillStyle=dark?rgba(PAP,0.07):rgba(NAV,0.085);
  var off=(t*6)%46;
  for(var y=-46;y<H+46;y+=46)for(var x=23;x<W_;x+=46){X.beginPath();X.arc(x,y+off,2.1,0,6.2832);X.fill();}
  var g=X.createRadialGradient(540,860,200,540,960,1250);
  if(dark){g.addColorStop(0,rgba(mix(NAV,'#5577C0',0.32),0.55));g.addColorStop(1,rgba(mix(NAV,'#000000',0.55),0.75));}
  else{g.addColorStop(0,'rgba(255,255,255,0.75)');g.addColorStop(1,rgba(mix(PAPER,NAV,0.15),0.42));}
  X.fillStyle=g;X.fillRect(0,0,W_,H);
}

/* ══════ العجلة ══════ */
var _KF=null;
function KF(){if(_KF)return _KF;var L=TL(),N=L.br.length,step=360/N,rot=0;
  /* [الزمن, المدة, cx, cy, R, rs, rot] */
  var K=[[0,0.01,540,885,176,276,0],[0.02,0.55,540,885,190,300,0]];
  if(L.chat.length)K.push([L.chat[0].a-0.15,0.55,540,800,138,214,0]);
  K.push([L.spin,1.35,540,975,205,325,360]);
  var first=true;
  L.br.forEach(function(b,i){if(b.at===null)return;rot=360-step*i;K.push([b.at-(first?0.38:0.28),first?0.62:0.45,540,1500,430,600,rot]);first=false;});
  L.br.forEach(function(b,i){if(b.turn===null)return;var t=b.turn-0.2,h=hiddenWin(t)||hiddenWin(t-0.25);rot=-step*i;
    if(h)K.push([h.b-0.02,0.01,540,1500,430,600,rot]);else K.push([t,first?0.62:0.5,540,1500,430,600,rot]);first=false;});
  if(L.out)K.push([L.out.a-0.02,0.01,540,STYLE.outcomes.cards.length>2?2300:1770,262,408,-360]);
  var rows=(STYLE.save.rows||[]).length;
  var sv=rows>4?[765,132,205]:rows?[788,146,230]:[1020,215,340];
  K.push([L.save,0.85,540,sv[0],sv[1],sv[2],-720]);
  K.sort(function(a,b){return a[0]-b[0]});_KF=K;return K;}
function wheelAt(t){var K=KF(),c=K[0].slice(2);for(var i=1;i<K.length;i++){if(t<K[i][0])break;var k=ease(pr(t,K[i][0],K[i][0]+K[i][1]));c=c.map(function(v,j){return lerp(v,K[i][2+j],k)});}
  var s={cx:c[0],cy:c[1],R:c[2],rs:c[3],rot:c[4]},L=TL();
  if(L.out&&t>L.out.a&&t<L.save)s.rot+=(t-L.out.a)*5;
  return s;}
function poly(cx,cy,R,rot,n){X.beginPath();for(var i=0;i<n;i++){var a=(-90-180/n+360/n*i+rot)*Math.PI/180,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;i?X.lineTo(x,y):X.moveTo(x,y);}X.closePath();}
function wheel(t,st,br,showVals){
  var cx=st.cx,cy=st.cy,R=st.R,rs=st.rs,N=br.length,step=360/N,deco=cy>=1650,z=deco?0:cl((R-205)/225,0,1),sides=N===3?6:N===4?8:N===5?10:N;
  X.save();X.lineCap='round';
  if(N<=4)for(var d=0;d<N;d++){var a=(-90+step/2+step*d+st.rot)*Math.PI/180,r2=lerp(R,rs,0.62);A(0.45,function(){X.strokeStyle=ACC;X.lineWidth=2.5;X.beginPath();X.moveTo(cx+Math.cos(a)*R*1.02,cy+Math.sin(a)*R*1.02);X.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);X.stroke();X.fillStyle=ACC;X.beginPath();X.arc(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2,5,0,6.2832);X.fill();});}
  var P=[];
  for(var i=0;i<N;i++){var an=(-90+step*i+st.rot)*Math.PI/180,ux=Math.cos(an),uy=Math.sin(an);
    var grow=eo(pr(t,-0.2+i*0.05,0.3+i*0.05)),r=lerp(R,rs,grow);
    X.strokeStyle=ACC;X.lineWidth=lerp(3.5,5,z);X.beginPath();X.moveTo(cx+ux*R*1.01,cy+uy*R*1.01);X.lineTo(cx+ux*r,cy+uy*r);X.stroke();
    X.fillStyle=ACC;X.beginPath();X.arc(cx+ux*r,cy+uy*r,lerp(9,15,z),0,6.2832);X.fill();
    P.push({i:i,ux:ux,uy:uy,x:cx+ux*rs,y:cy+uy*rs});}
  X.save();sh(60,22,0.28);X.fillStyle=NAV;poly(cx,cy,R,st.rot,sides);X.fill();nsh();X.restore();
  X.strokeStyle=rgba(ACC,0.65);X.lineWidth=3;poly(cx,cy,R*1.09,st.rot,sides);X.stroke();
  X.strokeStyle=rgba(PAP,0.16);X.lineWidth=2;poly(cx,cy,R*0.9,st.rot,sides);X.stroke();
  var oy=lerp(0,-R*0.27,z);
  T(STYLE.center[0],cx,cy-R*0.2+oy,fitF(STYLE.center[0],R*0.2,R*1.4,800),ACC2);T(STYLE.center[1],cx,cy+R*0.13+oy,fitF(STYLE.center[1],R*0.35,R*1.55),PAP);
  if(!deco)P.forEach(function(p){
    var b=br[p.i],k=pr(t,b.fill,b.fill+0.38),fs=lerp(44,70,z),lx,ly;
    if(p.uy<-0.72){lx=p.x;ly=p.y-lerp(48,208,z);}
    else if(p.uy>0.72){lx=p.x;ly=p.y+lerp(50,90,z);}
    else{lx=p.x+(p.ux>0?1:-1)*lerp(102,180,z);ly=p.y;}
    var f=z<0.5?fitF(b.name,fs,cl(2*Math.min(lx,W_-lx)-28,150,520)):F(fs),bw=lerp(104,190,z),bh=lerp(17,32,z);
    /* عند الاقتراب لا يُرسم اسم مقصوص على حافة الشاشة: يظهر تدريجياً حين يدخل كاملاً */
    var lw=k<=0?bw:TW(b.name,f),vis=z>0.05?cl(Math.min(lx-lw/2,W_-(lx+lw/2),1860-ly)/50,0,1):1;
    A(vis,function(){
      if(k<=0){var pul=1+0.07*Math.sin(t*5+p.i*1.6);X.fillStyle=ACC;rr(lx-bw*pul/2,ly-bh/2,bw*pul,bh,6);X.fill();}
      else{var s=b.name.substr(0,Math.ceil(b.name.length*cl(k,0,1)));T(s,lx,ly+4,f,NAV);
        if(k<1){X.fillStyle=ACC;X.fillRect(lx-TW(s,f)/2-18,ly-fs*0.4,9,fs*0.8);}}});
    if(showVals&&b.vals&&z>0.8&&p.uy<-0.96&&t>=b.vals[0][0]-0.1){var txt=b.vals[0][1];b.vals.forEach(function(v){if(t>=v[0])txt=v[1];});
      pop(t,b.vals[0][0],0,lx,p.y-98,function(){pill(0,0,txt,52,ACC,'#fff',92,960);});}
  });
  X.restore();
}

/* ══════ الأيقونات ══════ */
function person(x,y,r,col){X.fillStyle=col;X.beginPath();X.arc(x,y-r*0.62,r*0.5,0,6.2832);X.fill();X.beginPath();X.moveTo(x-r,y+r*0.9);X.quadraticCurveTo(x-r,y,x,y);X.quadraticCurveTo(x+r,y,x+r,y+r*0.9);X.closePath();X.fill();}
function dumbbell(x,y,s,col){X.save();X.translate(x,y);X.scale(s,s);X.rotate(-0.28);X.fillStyle=col;rr(-72,-9,144,18,9);X.fill();rr(-92,-52,30,104,12);X.fill();rr(62,-52,30,104,12);X.fill();rr(-124,-33,26,66,10);X.fill();rr(98,-33,26,66,10);X.fill();X.restore();}
function icon(t,it){
  if(it.icon==='dumbbell')dumbbell(0,0,1.1,ACC);
  else if(it.icon==='reader'){person(-250,0,120,ACC);var k=ease(pr(t,it.a+0.25,it.a+1.1));X.save();X.translate(lerp(300,30,k),-10);X.rotate(lerp(0.12,-0.05,k));sh(24,9,0.3);X.fillStyle=PAP;rr(-95,-120,190,240,18);X.fill();nsh();X.fillStyle=NAV;for(var i=0;i<5;i++){rr(-66+(i===4?50:0),-78+i*38,132-(i===4?50:0),13,6);X.fill();}X.restore();
    if(it.q!==null)pop(t,it.q,0,-250,-185,function(){X.fillStyle='#fff';X.beginPath();X.arc(0,0,46,0,6.2832);X.fill();T('؟',0,6,F(62),NAV);});}
  else{X.fillStyle=ACC;X.beginPath();X.arc(0,0,128,0,6.2832);X.fill();X.fillStyle='#fff';rr(-52,-62,34,124,10);X.fill();rr(18,-62,34,124,10);X.fill();}
}

/* ══════ المشاهد ══════ */
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
function SC(id,t,a,b,fn,cy){if(t<a-0.001||t>=b)return;var g=GO(id);cy=cy||700;X.save();X.translate(540+g[0],cy+g[1]);X.scale(g[2],g[2]);X.translate(-540,-cy);fn(t);X.restore();}
function sHook(t){var L=TL(),o=1-pr(t,L.spin-0.05,L.spin+0.15),h=STYLE.hook;if(o<=0)return;X.save();X.globalAlpha*=o;
  var s=1+0.035*Math.exp(-t*4)*Math.sin(t*18);X.translate(540,345);X.scale(s,s);
  T(h[0],0,-72,fitF(h[0],104,960),NAV);
  var f=fitF(h[1],138,880),w=TW(h[1],f)+70;X.save();sh(30,11,0.2);X.fillStyle=ACC;rr(-w/2,-4,w,168,40);X.fill();nsh();X.restore();T(h[1],0,86,f,'#fff');X.restore();}
function bubble(t,a,b,cy,left,txt){pop(t,a,b,540,cy,function(){var f=fitF(txt,50,820),w=TW(txt,f)+90,x=left?-470:470-w;
  X.save();sh(26,9,0.16);X.fillStyle='#fff';rr(x,-52,w,104,40);X.fill();nsh();X.restore();T(txt,x+w/2,5,f,NAV);});}
function sChat(t){var L=TL(),end=L.spin+0.05;
  L.chat.forEach(function(m){var cy=m.row?1236:1128,b=m.u!==null?m.u-0.02:end;
    if(m.typing)pop(t,m.a,b,540,cy,function(){X.save();sh(26,9,0.16);X.fillStyle=NAV;rr(-470,-56,560,112,40);X.fill();nsh();X.restore();
      for(var i=0;i<3;i++){var k=pr(t,m.a+i*0.55,m.a+i*0.55+0.7),len=[470,430,300][i];if(k>0){X.fillStyle=rgba(PAP,0.6);rr(45-len*k,-36+i*29,len*k,13,6);X.fill();}}});
    else bubble(t,m.a,b,cy,m.side==='left',m.text);});}
function sDark(i){return function(t){var d=TL().dark[i];d.items.forEach(function(it){var b=it.u!==null?it.u-0.05:d.b,y=it.y||(it.type==='icon'?950:it.type==='pill'?1150:1250);
  if(it.type==='icon')pop(t,it.a,b,540,y,function(){icon(t,it);});
  else if(it.type==='pill')pop(t,it.a,b,540,y,function(){pill(0,0,it.text,60,PAP,NAV,110,980);});
  else pop(t,it.a,b,540,y,function(){X.save();sh(30,10,0.35);X.fillStyle='#fff';rr(-430,-86,860,172,34);X.fill();nsh();X.restore();T(it.text,0,6,fitF(it.text,52,780),NAV);
    if(it.s!==null){var k=eo(pr(t,it.s,it.s+0.35));if(k>0){X.strokeStyle=RED;X.lineWidth=11;X.lineCap='round';X.beginPath();X.moveTo(390,8);X.lineTo(390-780*k,8);X.stroke();}if(k>0.6)mark(-390,-84,44*back((k-0.6)/0.4),false);}});
});};}
function sTag(t){var g=TL().tag;pop(t,g.a+0.05,g.b,540,262,function(){var w=pill(0,0,g.text,40,NAV,PAP,76,820);if(g.icon==='dumbbell')dumbbell(w/2+52,0,0.34,ACC);});}
function sCmp(t){var c=TL().cmp,S=STYLE.compare;
  pop(t,c.a+0.12,c.b,540,780,function(){X.save();sh(26,9,0.14);X.fillStyle='#fff';rr(-440,-80,880,160,34);X.fill();nsh();X.restore();
    var f=fitF(S.wrong,50,640),w=TW(S.wrong,f);T(S.wrong,40,5,f,GRY);X.strokeStyle=RED;X.lineWidth=7;X.beginPath();X.moveTo(40+w/2,8);X.lineTo(40-w/2,8);X.stroke();mark(-370,0,36,false);});
  pop(t,c.a+0.3,c.b,540,1090,function(){var n=S.right.length;X.save();sh(34,13,0.2);X.fillStyle=NAV;rr(-440,-180,880,360,40);X.fill();nsh();X.restore();
    S.right.forEach(function(r,i){T(r,0,(i-(n-1)/2)*100,fitF(r,i===1?56:58,800),i===1?ACC2:PAP);});mark(-400,-178,46,true);});}
function sOut(t){var L=TL();L.out.cards.forEach(function(c,i){pop(t,c.a,L.save+0.05,540,760+i*320,function(){var on=c.v!==null&&t>=c.v;
  X.save();sh(30,11,0.17);X.fillStyle='#fff';rr(-450,-132,900,264,40);X.fill();nsh();X.restore();
  X.strokeStyle=on?(c.ok?GRN:RED):rgba(NAV,0.12);X.lineWidth=7;rr(-450,-132,900,264,40);X.stroke();
  T(c.title,60,-52,fitF(c.title,56,690),NAV);
  if(on){pop(t,c.v,0,60,52,function(){T(c.verdict,0,0,fitF(c.verdict,72,690),c.ok?GRN:RED);});pop(t,c.v,0,-362,0,function(){mark(0,0,54,c.ok);});}
  else{X.fillStyle=rgba(NAV,0.12);rr(-150,36,420,30,15);X.fill();}});});}
function sSave(t){var L=TL(),S=STYLE.save,a=L.save,k=eo(pr(t,a+0.15,a+0.55));if(k<=0)return;
  A(k,function(){X.save();X.translate(0,(1-k)*-40);T(S.title[0],540,248,fitF(S.title[0],94,960),NAV);
    if(S.title[1]){var f=fitF(S.title[1],104,880),w=TW(S.title[1],f)+64;X.save();sh(28,10,0.2);X.fillStyle=ACC;rr(540-w/2,310,w,128,34);X.fill();nsh();X.restore();T(S.title[1],540,380,f,'#fff');}X.restore();});
  var rows=S.rows||[];if(!rows.length)return;var c=eo(pr(t,a+0.45,a+0.85));if(c<=0)return;
  var top=rows.length>4?1055:1108,hh=S.header?76:0,rowH=Math.min(77,(1516-top-hh-24)/rows.length),h=hh+rows.length*rowH+24;
  A(c,function(){X.save();X.translate(0,(1-c)*60);
    X.save();sh(36,13,0.2);X.fillStyle='#fff';rr(54,top,972,h,36);X.fill();nsh();X.restore();
    if(hh){X.save();rr(54,top,972,h,36);X.clip();X.fillStyle=NAV;X.fillRect(54,top,972,hh);X.restore();T(S.header,540,top+42,fitF(S.header,40,900),PAP);}
    rows.forEach(function(r,i){var y=top+hh+12+rowH*(i+0.5),e=eo(pr(t,a+0.6+i*0.13,a+0.95+i*0.13));if(e<=0)return;
      A(e,function(){var lf=fitF(r[0],Math.min(36,rowH*0.6),280,800),lw=TW(r[0],lf);T(r[0],990,y+3,lf,GRY,'right');
        var vx=990-lw-22,vf=fitF(r[1],Math.min(42,rowH*0.68),vx-110),vw=TW(r[1],vf)+36,bh=rowH*0.82;X.fillStyle=TINT;rr(vx-vw,y-bh/2,vw,bh,14);X.fill();T(r[1],vx-18,y+3,vf,NAV,'right');});});
    X.restore();});}

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],P=function(t,ty,low){if(t!==null)E.push({t:+Math.max(0,t).toFixed(3),ty:ty,low:low||0});};
  P(0.03,'thud');L.chat.forEach(function(m){P(m.a,m.typing?'tap':'pop',m.typing?2:0)});
  P(L.spin,'whoosh');var f=true;L.br.forEach(function(b){if(b.at!==null){P(f?b.at-0.38:b.at-0.1,f?'whoosh':'tick',f?0:2);f=false;}});
  L.dark.forEach(function(d){P(d.a,'whoosh');d.items.forEach(function(it){if(it.a>d.a+0.5)P(it.a,'pop',1);if(it.s!==null)P(it.s+0.1,'thud');});if(d.b<TOTAL)P(d.b,'whoosh',1);});
  L.br.forEach(function(b){if(b.vals)P(b.vals[0][0],'pop',1);});
  if(L.cmp)P(L.cmp.a,'ding');
  if(L.out){P(L.out.a,'whoosh');L.out.cards.forEach(function(c){P(c.v,c.ok?'ding':'thud');});}
  P(L.save,'whoosh');P(L.save+1.6,'coin',1);
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1);});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}});};

var TBL=null;
function tbl(){if(TBL)return TBL;var L=TL(),R=[['hook','الهوك',sHook,0,L.spin+0.15,345]];
  if(L.chat.length)R.push(['chat','المحادثة',sChat,L.chat[0].a-0.1,L.spin+0.05,1140]);
  L.dark.forEach(function(d,i){R.push(['dark'+i,'شاشة كحلية '+(i+1),sDark(i),d.a,d.b,1060]);});
  if(L.tag)R.push(['tag','الشارة',sTag,L.tag.a,L.tag.b,262]);
  if(L.cmp)R.push(['cmp','قبل وبعد',sCmp,L.cmp.a,L.cmp.b,960]);
  if(L.out)R.push(['out','النتيجتان',sOut,L.out.a,L.save+0.05,920]);
  R.push(['save','لقطة الحفظ',sSave,L.save,9999,900]);
  R.sort(function(a,b){return a[3]-b[3]});
  TBL=R.map(function(e,i){return [e[0],(i+1)+' · '+e[1],e[2],e[3],e[4],e[5]];});
  window.GFXLIST=TBL.map(function(e){return {id:e[0],label:'مشهد '+e[1],a:e[3],b:Math.min(e[4],TOTAL)};});
  window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});return TBL;}

/* ══════ الكابشن الحركي: كلمات صغيرة، والكلمة الساخنة كبيرة بلون الهوية، تظهر مع النطق ══════ */
function capY(t){var L=TL();if(t<L.spin)return 1412;if(darkAt(t))return 580;return 455;}
function capLayout(words,fs,maxW){var gap=17,items=words.map(function(w){var s=w.hot?fs*1.66:fs,f=F(s,w.hot?900:800),wd=TW(w.t,f);if(wd>maxW){s=s*maxW/wd;f=F(s,w.hot?900:800);wd=TW(w.t,f);}return {w:w,s:s,f:f,wd:wd};});
  var lines=[],cur=[],cw=0;items.forEach(function(it){var add=(cur.length?gap:0)+it.wd;if(cw+add>maxW&&cur.length){lines.push(cur);cur=[];cw=0;add=it.wd;}cur.push(it);cw+=add;});if(cur.length)lines.push(cur);
  var y=0;lines.forEach(function(L){var big=Math.max.apply(null,L.map(function(o){return o.s})),tot=L.reduce(function(a,o){return a+o.wd},0)+gap*(L.length-1),x=tot/2;
    var h=big*1.34;L.forEach(function(o){o.x=x-o.wd;x-=o.wd+gap;o.y=y+h*0.68;});y+=h;});
  return {lines:lines,h:y};}
function caption(t){
  if(CLEAN||!CAPS||t>=TL().save)return;var card=null;
  for(var i=CAPS.length-1;i>=0;i--){if(t>=CAPS[i].s-0.1){card=CAPS[i];break;}}
  if(!card||t>card.e+0.45)return;
  var dark=darkAt(t),fs=60+(CAPOFF.fs||0),L=capLayout(card.w,fs,900+(CAPOFF.mw||0)),y0=capY(t)+(CAPOFF.dy||0)-L.h/2,cx=540+(CAPOFF.dx||0);
  L.lines.forEach(function(line){line.forEach(function(o){var k=card===CAPS[0]?1:eo(pr(t,o.w.s-0.09,o.w.s+0.13));if(k<=0)return;
    var live=t>=o.w.s-0.02&&t<=o.w.e+0.04,col=(o.w.hot||live)?(dark?ACC2:ACC):(dark?PAP:NAV);
    /* الحدّ والتعبئة بالمحاذاة نفسها، وإلا ظهرت نسخة مزاحة من الكلمة */
    X.save();X.globalAlpha*=k;X.font=o.f;X.direction='rtl';X.textAlign='right';X.textBaseline='alphabetic';X.lineJoin='round';
    var x=cx+o.x+o.wd,y=y0+o.y+(1-k)*20;
    if(!dark){X.strokeStyle=rgba(PAPER,0.92);X.lineWidth=10;X.strokeText(o.w.t,x,y);}
    X.fillStyle=col;X.fillText(o.w.t,x,y);X.restore();});});
}

window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;_KF=null;TBL=null;tbl();return Promise.resolve();};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(){return Promise.resolve();};
window.draw=function(t){var L=TL();bg(t,darkAt(t));
  if(!hiddenWin(t))wheel(t,wheelAt(t),L.br,L.val0!==null?t>=L.val0&&t<L.save:t<L.save);
  tbl().forEach(function(e){SC(e[0],t,e[3],e[4],e[2],e[5]);});
  caption(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 (المهم داخل القص الأوسط) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var c=STYLE.cover;
  bg(0,false);
  wheel(99,{cx:540,cy:1030,R:178,rs:272,rot:0},STYLE.branches.map(function(b){return {name:b.name,fill:0,vals:null};}),false);
  T(c.title[0],540,350,fitF(c.title[0],120,960),NAV);
  var f=fitF(c.title[1],146,880),w=TW(c.title[1],f)+72;X.save();sh(34,13,0.22);X.fillStyle=ACC;rr(540-w/2,430,w,184,44);X.fill();nsh();X.restore();T(c.title[1],540,528,f,'#fff');
  if(c.pill)pill(540,1434,c.pill,46,NAV,PAP,86,940);
  return C.toDataURL('image/jpeg',0.92);};

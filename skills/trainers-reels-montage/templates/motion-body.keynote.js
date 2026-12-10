/* ستايل «العرض التقني الداكن» لريل الموشن من الصوت — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   مسرح شبه أسود بشبكة رفيعة وضوء بارد، وواجهات مرسومة بالكود (إشعارات، نافذة، مسار، رقم كبير، زر) تتحرك بدقة وترتد قليلاً.
   لون الهوية محجوز لما يفعله نظامك، والأحمر للمشكلة فقط ولا يعود بعد الحل. كل انتقال واجهة تتمدد إلى الشاشة.
   الدليل: references/keynote-style.md.
   التوقيت من الكلام: كل «at» كلمة من الكابشن، أو ['كلمة', بعد-كلمة-أخرى]، أو رقم بالثواني. */
var STYLE = {
  hook: ['متابعوك يسألون', 'ولا أحد يرد'],     // الفريم الأول: سطر أبيض ثم سطر بلون الهوية
  scenes: [                                   // بالترتيب، كل مشهد حتى المشهد الذي بعده. type: title · storm · window · flow · number · press · tiles
    { at: 'رسائل', type: 'storm', items: ['كم السعر؟', 'هل ما زال متاحاً؟', 'أرسل التفاصيل', 'ردّ عليّ من فضلك'], label: 'رسالة بلا رد' },
    { at: 'النظام', type: 'title', text: 'نظام يرد بدلك', hl: 'يرد' },
    { at: 'أول', type: 'window', title: 'المتابعة الآلية', rows: [
      { text: 'رسالة ترحيب', at: 'ترحيب' }, { text: 'رابط الصفحة', at: 'رابط' }, { text: 'تذكير بعد يوم', at: 'تذكير' } ] },
    { at: 'المسار', type: 'flow', nodes: [
      { text: 'تعليق', at: 'تعليق' }, { text: 'رسالة', at: 'رسالة' }, { text: 'صفحة', at: 'صفحة' }, { text: 'تسجيل', at: 'تسجيل' } ] },
    { at: 'يخدم', type: 'number', value: 24, unit: 'ساعة', label: 'في اليوم' }
    /* title: {text, hl, sub}
       storm: {items:[…], label} بطاقات إشعارات تتكدس مع عدّاد أحمر (المشكلة)
       window: {title, rows:[{text, at}]} نافذة تُضاف صفوفها مع الكلام وعلامة صح بلون الهوية
       flow: {nodes:[{text, at}]} (حتى 5) مسار يمر فيه ضوء من خطوة إلى خطوة
       number: {value, unit, label, from} رقم كبير يعدّ (من كلام صاحب الريل فقط) ولا كابشن فوقه
       press: {button, toast, at} مؤشر يضغط زراً ثم إشعار تأكيد
       tiles: {n, label} مربعات صغيرة تمتلئ بسرعة متزايدة (تراكم) */
  ],
  cta: { at: 'علّق', title: ['علّق بكلمة', 'نظام'], sub: 'وأرسل لك الخريطة' },   // البطاقة الأخيرة (أو null)
  cover: { title: ['متابعوك يسألون', 'ولا أحد يرد'], pill: 'نظام يرد بدلك' }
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
var ACC=_T.acc||'#E8610A', STAGE=_T.stage||'#07090D', S1=mix(STAGE,'#8EA0C0',0.08), S2=mix(STAGE,'#8EA0C0',0.12), S3=mix(STAGE,'#8EA0C0',0.17), TX='#F2F4F8', TX2='#A3ACBB', TX3='#6B7586', RED='#E5484D';
var CAPS=null, TOTAL=30, BODY_END=29;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function snap(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.3;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}   /* انطلاق سريع وتجاوز صغير ثم ثبات */
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rnd(s){var x=Math.sin(s*12.9898+78.233)*43758.5453;return x-Math.floor(x)}
function rr(x,y,w,h,r){r=Math.min(r,h/2,w/2);X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function F(px,w){return (w||700)+' '+Math.round(px)+'px '+FONT}
function T(s,x,y,f,col,al){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction='rtl';X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(s).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>22&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=cl(k,0,1);fn();X.restore();}
function glow(c,b){X.shadowColor=c;X.shadowBlur=b;X.shadowOffsetY=0}
function nsh(){X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0}
/* سطح مرفوع: حد 1 بكسل وإضاءة داخلية علوية وظل ناعم */
function surface(x,y,w,h,r,fill){X.save();X.shadowColor='rgba(0,0,0,0.55)';X.shadowBlur=40;X.shadowOffsetY=16;X.fillStyle=fill||S2;rr(x,y,w,h,r);X.fill();X.restore();
  X.save();X.strokeStyle='rgba(255,255,255,0.08)';X.lineWidth=1.5;rr(x+0.5,y+0.5,w-1,h-1,r);X.stroke();X.beginPath();X.moveTo(x+r,y+1.5);X.lineTo(x+w-r,y+1.5);X.strokeStyle='rgba(255,255,255,0.10)';X.stroke();X.restore();}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}

var _TL=null;
function TL(){if(_TL)return _TL;var S=STYLE,L={};
  L.sc=[{type:'hook',a:-1,i:0}];
  (S.scenes||[]).forEach(function(s,j){var o={src:s,type:s.type,a:Q(s.at),i:j+1};
    function at(v,min){var q=Q(v);return q===null?min:Math.max(q,min);}
    if(s.rows)o.rows=s.rows.map(function(r,k){return {text:r.text,a:at(r.at,o.a+0.35+k*0.3)};});
    if(s.nodes)o.nodes=s.nodes.slice(0,5).map(function(r,k){return {text:r.text,a:at(r.at,o.a+0.3+k*0.4)};});
    if(s.type==='press')o.p=at(s.pressAt,o.a+0.9);
    L.sc.push(o);});
  L.cta=S.cta?Q(S.cta.at):null;
  if(L.cta!==null)L.sc.push({type:'cta',a:L.cta,i:L.sc.length});
  for(var i=0;i<L.sc.length;i++)L.sc[i].b=i+1<L.sc.length?L.sc[i+1].a:TOTAL+1;
  L.end=L.cta!==null?L.cta:TOTAL;_TL=L;return L;}
function sceneAt(t){var L=TL(),i=0;for(var j=0;j<L.sc.length;j++)if(t>=L.sc[j].a)i=j;return i;}

/* ══════ المسرح ══════ */
function stage(t,push){X.fillStyle=STAGE;X.fillRect(0,0,W_,H);
  var g=X.createRadialGradient(540,-200,100,540,200,1500);g.addColorStop(0,'rgba(60,72,96,0.55)');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(0,0,W_,H);
  var c=X.createRadialGradient(860,1300,40,860,1300,900);c.addColorStop(0,'rgba(70,110,190,0.07)');c.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=c;X.fillRect(0,0,W_,H);
  X.save();X.translate(540,960);X.scale(push,push);X.translate(-540,-960);var m=48;
  for(var x=-m*4,i=-4;x<=W_+m*4;x+=m,i++){X.fillStyle=i%4===0?'rgba(255,255,255,0.055)':'rgba(255,255,255,0.028)';X.fillRect(x,-200,1,H+400);}
  for(var y=-m*4,j=-4;y<=H+m*4;y+=m,j++){X.fillStyle=j%4===0?'rgba(255,255,255,0.055)':'rgba(255,255,255,0.028)';X.fillRect(-200,y,W_+400,1);}X.restore();
  var v=X.createRadialGradient(540,960,520,540,960,1300);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,0.55)');X.fillStyle=v;X.fillRect(0,0,W_,H);}

/* ══════ المشاهد (كل واحد يرسم في وقته المحلي) ══════ */
function glyph(x,y,r,col){X.fillStyle=col;rr(x-r,y-r,r*2,r*2,r*0.42);X.fill();X.fillStyle='rgba(255,255,255,0.85)';rr(x-r*0.45,y-r*0.12,r*0.9,r*0.24,r*0.12);X.fill();}
function check(x,y,r,k,col){X.save();X.fillStyle=col||ACC;glow(rgba(col||ACC,0.6),18);X.beginPath();X.arc(x,y,r*snap(k),0,6.2832);X.fill();nsh();
  if(k>0.4){X.strokeStyle='#0B0D12';X.lineWidth=r*0.24;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(x-r*0.42,y);X.lineTo(x-r*0.1,y+r*0.32);X.lineTo(x+r*0.45,y-r*0.32);X.stroke();}X.restore();}
function sweepText(t,a,s,x,y,f,col,hl,instant){var w=TW(s,f),k=instant?1:eo(pr(t,a,a+0.55)),xr=x+w/2;if(k<=0)return;
  X.save();X.beginPath();X.rect(xr-w*k-4,y-200,w*k+8,400);X.clip();
  if(hl&&s.indexOf(hl)>=0){var i=s.indexOf(hl),pre=s.slice(0,i).trim(),post=s.slice(i+hl.length).trim(),sp=parseFloat(f.split(' ')[1])*0.28,wp=pre?TW(pre,f)+sp:0,wh=TW(hl,f);
    if(pre)T(pre,xr,y,f,col,'right');X.save();glow(rgba(ACC,0.75),34);T(hl,xr-wp,y,f,ACC,'right');X.restore();if(post)T(post,xr-wp-wh-sp,y,f,col,'right');}
  else T(s,xr,y,f,col,'right');X.restore();
  if(k<1){var sx=xr-w*k,g=X.createLinearGradient(sx-60,0,sx+60,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,0.55)');g.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(sx-60,y-110,120,220);}}
function sHook(t,o,inst){var h=STYLE.hook;sweepText(t,0,h[0],540,800,fitF(h[0],96,960,800),TX,null,true);sweepText(t,0,h[1],540,950,fitF(h[1],128,980,900),ACC,h[1],true);
  X.fillStyle=TX3;rr(470,1080,140,4,2);X.fill();}
function sTitle(t,o){var s=o.src,f=fitF(s.text,118,960,900);if(s.sub)T(s.sub,540,760,F(40,600),TX2);sweepText(t,o.a+0.12,s.text,540,900,f,TX,s.hl);}
function sStorm(t,o){var s=o.src,items=s.items||['؟'],n=Math.max(8,items.length*2),span=Math.min(2.6,(o.b-o.a)*0.7),dur=o.b-o.a;
  for(var j=0;j<n;j++){var a=o.a+0.1+span*Math.pow(j/n,0.8),k=snap(pr(t,a,a+0.28));if(k<=0)continue;
    var x=540+(rnd(j*3.7)-0.5)*240,y=480+((j*0.618)%1)*900,rot=(rnd(j*5.3)-0.5)*0.16,tr=Math.sin(t*38+j)*2.2*pr(t,o.a+span*0.5,o.a+span);
    X.save();X.translate(x+tr,y-(1-k)*90);X.rotate(rot);X.scale(lerp(0.9,1,k),lerp(0.9,1,k));X.globalAlpha*=cl(k*2,0,1);
    surface(-380,-70,760,140,30,S2);glyph(300,0,34,['#5B6B85','#4E7D6B','#7A5E8C','#856A4E'][j%4]);
    X.fillStyle=RED;X.beginPath();X.arc(326,-26,14,0,6.2832);X.fill();
    var it=items[j%items.length];T(it,248,-12,fitF(it,40,470,700),TX,'right');T('الآن',-330,-12,F(28,500),TX3,'left');
    X.fillStyle='rgba(255,255,255,0.12)';rr(-120,22,368,12,6);X.fill();X.restore();}
  var cnt=Math.round(lerp(0,n*3+2,pr(t,o.a+0.1,o.a+span)));A(pr(t,o.a+0.3,o.a+0.6),function(){X.save();glow(rgba(RED,0.6),30);X.fillStyle=RED;rr(330,240,420,104,52);X.fill();X.restore();
    T(cnt+' '+(s.label||''),540,294,fitF(cnt+' '+(s.label||''),44,380,800),'#fff');});}
function sWindow(t,o){var s=o.src,rows=o.rows||[],k=snap(pr(t,o.a+0.05,o.a+0.4)),h=150+rows.length*132+40,y0=930-h/2;
  X.save();X.translate(540,930);X.scale(lerp(0.9,1,k),lerp(0.9,1,k));X.translate(-540,-930);X.globalAlpha*=cl(k*1.5,0,1);
  surface(90,y0,900,h,36,S1);X.fillStyle=S2;rr(90,y0,900,104,36);X.fill();X.fillStyle=S1;X.fillRect(90,y0+70,900,34);X.fillStyle='rgba(255,255,255,0.07)';X.fillRect(90,y0+104,900,1.5);
  glyph(930,y0+52,24,ACC);T(s.title,890,y0+54,fitF(s.title,46,700,800),TX,'right');
  rows.forEach(function(r,j){var e=snap(pr(t,r.a-0.1,r.a+0.22));if(e<=0)return;var y=y0+150+j*132;
    A(cl(e*1.6,0,1),function(){X.save();X.translate((1-e)*-40,0);X.fillStyle=S2;rr(130,y-48,820,104,22);X.fill();
      T(r.text,880,y+4,fitF(r.text,52,620,700),TX,'right');check(190,y+4,30,pr(t,r.a+0.25,r.a+0.5));X.restore();});});X.restore();}
function sFlow(t,o){var ns=o.nodes||[],n=ns.length,gap=Math.min(240,1040/Math.max(n,1)),y0=930-(n-1)*gap/2;
  ns.forEach(function(nd,j){var y=y0+j*gap,k=snap(pr(t,nd.a-0.15,nd.a+0.2));if(k<=0)return;var last=j===n-1,lit=pr(t,nd.a,nd.a+0.3);
    if(j){var py=y-gap+70,qy=y-70,pk=eo(pr(t,ns[j-1].a,nd.a));X.fillStyle='rgba(255,255,255,0.14)';X.fillRect(539,py,2,qy-py);
      X.save();glow(rgba(ACC,0.9),22);X.fillStyle=ACC;X.beginPath();X.arc(540,lerp(py,qy,pk),9*(pk<1?1:0),0,6.2832);X.fill();X.restore();}
    X.save();X.translate(540,y);X.scale(lerp(0.85,1,k),lerp(0.85,1,k));X.globalAlpha*=cl(k*1.6,0,1);surface(-340,-70,680,140,32,S2);
    if(last&&lit>0){X.save();glow(rgba(ACC,0.7*lit),36);X.strokeStyle=rgba(ACC,lit);X.lineWidth=3;rr(-340,-70,680,140,32);X.stroke();X.restore();}
    glyph(262,0,30,last&&lit>0.5?ACC:'#4A5568');T(nd.text,208,3,fitF(nd.text,54,470,700),TX,'right');T(String(j+1),-285,3,F(40,600),TX3);X.restore();});}
function sNumber(t,o){var s=o.src,v=+s.value||0,from=+(s.from||0),k=eo(pr(t,o.a+0.15,o.a+1.3)),cur=Math.round(lerp(from,v,k)),land=snap(pr(t,o.a+1.15,o.a+1.45));
  if(s.label)T(s.label,540,640,F(42,600),TX2);X.save();X.translate(540,900);var sc=1+0.04*(1-land)*(k>=1?1:0);X.scale(sc,sc);glow(rgba(ACC,0.5),60);T(String(cur),0,0,F(380,900),ACC);X.restore();
  if(s.unit)A(pr(t,o.a+0.9,o.a+1.3),function(){T(s.unit,540,1180,F(86,800),TX);});}
function cursor(x,y,s){X.save();X.translate(x,y);X.scale(s,s);X.fillStyle='#fff';X.strokeStyle='#0B0D12';X.lineWidth=3;X.beginPath();X.moveTo(0,0);X.lineTo(0,58);X.lineTo(15,45);X.lineTo(26,70);X.lineTo(36,66);X.lineTo(25,41);X.lineTo(44,41);X.closePath();X.fill();X.stroke();X.restore();}
function sPress(t,o){var s=o.src,p=o.p,k=snap(pr(t,o.a+0.05,o.a+0.35)),dn=pr(t,p-0.06,p)-pr(t,p+0.06,p+0.18),sq=1-0.06*dn;
  X.save();X.translate(540,980);X.scale(lerp(0.9,1,k)*sq,lerp(0.9,1,k)*sq);X.globalAlpha*=cl(k*1.5,0,1);X.save();glow(rgba(ACC,0.55),40);X.fillStyle=ACC;rr(-280,-75,560,150,75);X.fill();X.restore();
  T(s.button||'ابدأ',0,4,fitF(s.button||'ابدأ',58,460,800),'#0B0D12');X.restore();
  var rp=pr(t,p,p+0.6);if(rp>0&&rp<1){X.strokeStyle=rgba(ACC,1-rp);X.lineWidth=4;rr(540-280-rp*80,980-75-rp*80,560+rp*160,150+rp*160,75+rp*80);X.stroke();}
  var ck=ease(pr(t,o.a+0.2,p-0.05)),cx=lerp(900,600,ck),cy=lerp(1500,1000,ck)-Math.sin(Math.PI*ck)*90;cursor(cx,cy,1-0.08*dn);
  if(s.toast)A(pr(t,p+0.25,p+0.45),function(){var e=snap(pr(t,p+0.25,p+0.55));X.save();X.translate(0,(1-e)*-60);surface(170,400,740,128,64,S2);check(830,464,30,pr(t,p+0.35,p+0.6));T(s.toast,780,466,fitF(s.toast,44,560,700),TX,'right');X.restore();});}
function sTiles(t,o){var s=o.src,n=Math.min(60,s.n||40),cols=6,sz=110,g=18,x0=540+(cols*(sz+g)-g)/2-sz,y0=520;if(s.label)T(s.label,540,420,fitF(s.label,48,940,700),TX2);
  var span=Math.min(3,(o.b-o.a)*0.7);for(var j=0;j<n;j++){var a=o.a+0.2+span*Math.pow(j/n,0.55),k=snap(pr(t,a,a+0.22));if(k<=0)continue;var x=x0-(j%cols)*(sz+g),y=y0+Math.floor(j/cols)*(sz+g);
    X.save();X.translate(x+sz/2,y+sz/2);X.scale(k,k);X.fillStyle=j===n-1?ACC:S3;rr(-sz/2,-sz/2,sz,sz,20);X.fill();X.strokeStyle='rgba(255,255,255,0.08)';X.stroke();X.restore();}}
function sCta(t,o){var c=STYLE.cta,k=snap(pr(t,o.a+0.05,o.a+0.4));X.save();X.translate(540,900);X.scale(lerp(0.9,1,k),lerp(0.9,1,k));X.globalAlpha*=cl(k*1.5,0,1);
  surface(-450,-330,900,660,44,S1);T(c.title[0],0,-170,fitF(c.title[0],72,800,800),TX);X.save();glow(rgba(ACC,0.7),40);T(c.title[1],0,10,fitF(c.title[1],170,800,900),ACC);X.restore();
  if(c.sub)T(c.sub,0,200,fitF(c.sub,46,780,600),TX2);X.restore();}
var DRAW={hook:sHook,title:sTitle,storm:sStorm,window:sWindow,flow:sFlow,number:sNumber,press:sPress,tiles:sTiles,cta:sCta};
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
function scene(t,o){var g=GO('s'+o.i);X.save();X.translate(540+g[0],930+g[1]);X.scale(g[2],g[2]);X.translate(-540,-930);(DRAW[o.type]||sTitle)(t,o);X.restore();}

/* ══════ الكابشن: إشعار صغير أسفل المسرح بنقطة «يتكلم» بلون الهوية ══════ */
function capLayout(words,fs,maxW){var gap=13,items=words.map(function(w){var f=F(fs,w.hot?800:600),wd=TW(w.t,f);return {w:w,f:f,wd:wd};});
  var lines=[],cur=[],cw=0;items.forEach(function(it){var add=(cur.length?gap:0)+it.wd;if(cw+add>maxW&&cur.length){lines.push(cur);cur=[];cw=0;add=it.wd;}cur.push(it);cw+=add;});if(cur.length)lines.push(cur);
  var mw=0;lines.forEach(function(L){var tot=L.reduce(function(a,o){return a+o.wd},0)+gap*(L.length-1),x=tot/2;mw=Math.max(mw,tot);L.forEach(function(o){o.x=x-o.wd;x-=o.wd+gap;});});return {lines:lines,w:mw};}
function caption(t){var L=TL();if(CLEAN||!CAPS||t>=L.end)return;var cs=L.sc[sceneAt(t)];if(cs.type==='number'&&t<cs.b-0.2)return;
  var card=null;for(var i=CAPS.length-1;i>=0;i--){if(t>=CAPS[i].s-0.1){card=CAPS[i];break;}}if(!card||t>card.e+0.4)return;
  var fs=46+(CAPOFF.fs||0),Ly=capLayout(card.w,fs,820+(CAPOFF.mw||0)),lh=fs*1.45,h=Ly.lines.length*lh+42,cx=540+(CAPOFF.dx||0)-24,cy=1640+(CAPOFF.dy||0),w=Ly.w+84;
  var k=card===CAPS[0]?1:eo(pr(t,card.s-0.12,card.s+0.04)),o=1-pr(t,card.e+0.22,card.e+0.4);
  A(Math.min(k,o),function(){X.save();X.translate(0,(1-k)*16);X.save();X.shadowColor='rgba(0,0,0,0.6)';X.shadowBlur=30;X.shadowOffsetY=10;X.fillStyle='rgba(22,26,34,0.86)';rr(cx-w/2,cy-h/2,w+48,h,h/2>60?30:h/2);X.fill();X.restore();
    X.strokeStyle='rgba(255,255,255,0.14)';X.lineWidth=1.5;rr(cx-w/2,cy-h/2,w+48,h,h/2>60?30:h/2);X.stroke();
    var pulse=0.75+0.25*Math.sin(t*9);X.save();glow(rgba(ACC,0.8),14);X.fillStyle=ACC;X.beginPath();X.arc(cx+w/2+8,cy,9*pulse,0,6.2832);X.fill();X.restore();
    Ly.lines.forEach(function(line,li){line.forEach(function(o){var y=cy-h/2+21+lh*(li+0.5)+3,live=t>=o.w.s-0.02&&t<=o.w.e+0.04,kk=card===CAPS[0]?1:pr(t,o.w.s-0.1,o.w.s+0.06);
      A(0.35+0.65*kk,function(){T(o.w.t,cx+o.x+o.wd-20,y,o.f,(o.w.hot||live)?ACC:TX,'right');});});});X.restore();});}

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var L=TL(),E=[],P=function(t,ty,low){if(t!==null&&t>=0)E.push({t:+t.toFixed(3),ty:ty,low:low||0});};
  L.sc.slice(1).forEach(function(o){P(o.a,'whoosh',o.type==='cta'?0:1);
    if(o.type==='storm')for(var j=0;j<6;j++)P(o.a+0.1+j*0.35,'pop',2);
    (o.rows||[]).forEach(function(r){P(r.a,'tick',1);P(r.a+0.3,'ding',2);});(o.nodes||[]).forEach(function(r){P(r.a,'tick',1);});
    if(o.type==='number')P(o.a+1.2,'thud');if(o.type==='press'){P(o.p,'tap');if(o.src.toast)P(o.p+0.3,'ding');}if(o.type==='tiles')P(o.a+0.2,'pop',2);});
  P(L.end+0.6,'coin',1);
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1);});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}});};
var TBL=null;
function tbl(){if(TBL)return TBL;var L=TL(),names={hook:'الهوك',title:'عنوان',storm:'الإشعارات',window:'النافذة',flow:'المسار',number:'الرقم',press:'الزر',tiles:'المربعات',cta:'الدعوة'};
  TBL=L.sc.map(function(o,i){return {id:'s'+o.i,label:'مشهد '+(i+1)+' · '+(names[o.type]||o.type),a:Math.max(0,o.a),b:Math.min(o.b,TOTAL)};});
  window.GFXLIST=TBL;TBL.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});return TBL;}

window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;TBL=null;tbl();return Promise.resolve();};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(){return Promise.resolve();};
/* الانتقال: المشهد الجديد ينفتح من شريحة صغيرة إلى الشاشة كاملة، والقديم يتراجع خلفه */
window.draw=function(t){var L=TL(),i=sceneAt(t),o=L.sc[i],push=1+0.03*pr(t,Math.max(0,o.a),o.b);stage(t,push);
  var k=i?ease(pr(t,o.a,o.a+0.36)):1;
  if(k<1){var p=L.sc[i-1];A(1-k,function(){X.save();X.translate(540,930);var s=lerp(1,0.9,k);X.scale(s,s);X.translate(-540,-930);scene(t,p);X.restore();});}
  X.save();if(k<1){var w=lerp(260,1180,k),h=lerp(84,2100,k);rr(540-w/2,930-h/2,w,h,lerp(42,0,k));X.clip();if(k<0.6){X.fillStyle=rgba(S2,1-k/0.6);X.fillRect(0,0,W_,H);}}
  X.save();X.translate(540,930);X.scale(push,push);X.translate(-540,-930);scene(t,o);X.restore();X.restore();caption(t);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ الغلاف 1080×1920 (المهم داخل القص الأوسط) — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var c=STYLE.cover;stage(0,1);T(c.title[0],540,420,fitF(c.title[0],104,960,800),TX);X.save();glow(rgba(ACC,0.7),40);T(c.title[1],540,580,fitF(c.title[1],136,980,900),ACC);X.restore();
  var w=TL().sc.filter(function(o){return o.type==='window'})[0];
  if(w){X.save();X.translate(540,1110);X.scale(0.78,0.78);X.translate(-540,-930);sWindow(999,w);X.restore();}
  else{X.save();X.translate(540,1110);X.scale(0.8,0.8);X.translate(-540,-980);sPress(999,{src:{button:c.pill||'ابدأ'},a:0,p:0.9});X.restore();}
  if(c.pill){var f=fitF(c.pill,46,860,700),pw=TW(c.pill,f)+110;surface(540-pw/2,1470,pw,104,52,S2);X.save();glow(rgba(ACC,0.8),14);X.fillStyle=ACC;X.beginPath();X.arc(540+pw/2-38,1522,9,0,6.2832);X.fill();X.restore();T(c.pill,540-12,1524,f,TX);}
  return C.toDataURL('image/jpeg',0.92);};

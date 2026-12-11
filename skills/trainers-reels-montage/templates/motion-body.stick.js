/* ستايل «الرجل الخطّي» لريل الموشن من الصوت — انسخه إلى <work>/body.js وعدّل كائن STYLE فقط.
   حكاية برسوم خطية: شخصية بخطوط بسيطة على خط أرض، وأدوات تظهر مع الكلام (حزام، صناديق تتكدس، عدّاد، لوحة مهام…)،
   وكلام كبير في الأعلى يُكتب كلمةً كلمة، وعنوان صغير ثابت فوقه. الحكاية تمر بثلاثة «عوالم»
   (ورق مربعات ← مخطط أزرق ← ليل بخطوط ذهبية) وكل انتقال دائرة تتسع من رأس الشخصية.
   الدليل: references/stick-style.md.
   التوقيت من الكلام: كل «at» كلمة من الكابشن، أو ['كلمة', بعد-كلمة-أخرى]، أو رقم بالثواني. */
var STYLE = {
  hook: ['هل تعمل كل يوم', 'ولا شيء يتحرك؟'],   // الفريم الأول: سطران كبيران على شريط داكن، ثم يصيران العنوان الصغير الثابت
  hookSub: 'اسمع للآخر',                         // سطر صغير ملوّن تحت الهوك (أو '')
  hookUntil: null,                               // متى يختفي شريط الهوك (افتراضياً نهاية أول جملة)
  header: 'هل تعمل كل يوم ولا شيء يتحرك؟',       // العنوان الصغير الثابت أعلى الشاشة طوال الريل (أو '')
  worlds: [                                      // paper · blueprint · night — بالترتيب الذي تريده (1 إلى 3)
    { at: 0, world: 'paper' },
    { at: 'النظام', world: 'blueprint' },
    { at: 'الفرق', world: 'night' }
  ],
  beats: [                                       // مشهد لكل فكرة، بالترتيب. كل مشهد يبقى حتى الذي بعده
    { at: 'كل', prop: 'belt', x: 0.72, pose: 'walk', face: 'flat' },
    { at: 'تزيد', prop: 'stack', x: 0.74, face: 'wow', items: [
      { icon: 'mail', at: 'رسائل' }, { icon: 'phone', at: 'مكالمات' }, { icon: 'coin', at: 'فواتير' } ] },
    { at: 'تعبت', prop: 'gauge', from: 0.3, to: 0.95, x: 0.8, pose: 'sad', face: 'sad' },
    { at: 'النظام', prop: 'checklist', x: 0.8, pose: 'point', face: 'smile', rows: [
      { icon: 'mail', at: 'يرد' }, { icon: 'chart', at: 'يتابع' }, { icon: 'cart', at: 'يبيع' } ] },
    { at: 'الفرق', prop: 'spot', obj: 'laptop', x: 0.78, pose: 'think', face: 'smile', think: 'bulb' }
    /* الأدوات (prop) وحقولها:
       belt {items:[icons]} حزام وتروس والعلب تمر عليه — الروتين
       press {pressAt} مكبس ينزل ويترك علامة صح — القبول، التأكيد
       stack {items:[{icon, at}], climb} صناديق تسقط وتتكدس (حتى 5)، و climb:'كلمة' تصعد الشخصية فوقها (يكتفي بأول 3) — التراكم
       gauge {from, to} عدّاد بإبرة (0 إلى 1)، فوق 0.85 ترتجف — الضغط
       jar {fill} وعاء يمتلئ بمكعبات (0 إلى 1) — الامتلاء
       sign {text} لوحة على عمود بعلامة ? أو كلمة قصيرة وأشعة — السؤال
       easels {n, cards:[icons], pick, pickAt} حوامل لوحات وواحدة تُختار — المقارنة
       cards {items:[{icon, at}]} بطاقات على حبل غسيل — الأمثلة
       checklist {title, rows:[{icon, at}]} لوحة مهام وعلامة صح لكل سطر — النظام
       scale {left, right, tip, tipAt} ميزان يميل (-1 يسار، 1 يمين) — الموازنة
       spot {obj: laptop · book · trophy · phone} ضوء من فوق على شيء — الحل، الكشف
       post {labels:[3 كلمات]} عمود اتجاهات — الاختيار
       ladder {h} سلم يطول — الصعود
       table {sit:true} مكتب وحاسوب — العمل
       crowd {n, pass, handsAt} شخصيات رمادية صغيرة؛ pass:true تمرّ ولا تلتفت، handsAt:'كلمة' ترفع أيديها — الآخرون، القبول
       seats {n, web, fill} شاشة ومقاعد فارغة (web:true خيوط عنكبوت)، و fill:'كلمة' تمتلئ واحداً واحداً — الجمهور
       camera {clapAt} كاميرا على حامل بضوء REC، و clapAt:'كلمة' لوح تصوير يُضرب 3 مرات — التصوير، إعادة اللقطة
       calendar {} تقويم تتطاير أوراقه — الوقت يمضي
       wind {items:[icons]} صناديق تطير مع الريح — ضياع الجهد
       order {cards:[{text, icon, at}], start:[ترتيب البداية], fixAt} بطاقات مرقّمة بترتيب خاطئ تتبادل أماكنها عند fixAt ثم تُعلَّم — الترتيب الصحيح
       none: لا أداة (الشخصية وحدها)
       لكل مشهد: x مكان الشخصية (0 يسار، 1 يمين)، pose: stand · walk · think · cheer · sad · point · shrug · sit،
       face: smile · wow · sad · flat، think:'icon' فقاعة تفكير، keep:true يبقي أداة المشهد السابق معه، dx/dy يزيح أداة المشهد بالبكسل (لأداتين معاً).
       الأيقونات: key house coin mail phone chart heart star check q clock user cart gift bulb play dots */
  ],
  end: { at: 'علّق', word: 'نظام', title: 'علّق بكلمة «نظام»', sub: 'وأرسل لك الخريطة', button: 'علّق الآن' },  // البطاقة الأخيرة (أو null)
  cover: { title: ['هل تعمل كل يوم', 'ولا شيء يتحرك؟'], pill: 'الحل في 3 خطوات' }
};

/* ══════ المحرك — لا تحتاج تعديله ══════ */
var OVER=!!window.__OVERLAY__, CLEAN=!!window.__CLEAN__;
var C=document.getElementById('c'), X=C.getContext('2d');
var W_=1080,H=1920;
var _T=window.THEME||{}, FONT=window.FXFONT||_T.font||'Cairo';
function rgb(c){c=String(c).replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
function hex(a){return '#'+a.map(function(v){return ('0'+Math.round(Math.max(0,Math.min(255,v))).toString(16)).slice(-2)}).join('')}
function mix(a,b,k){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v+(y[i]-v)*k}))}
function rgba(c,a){return 'rgba('+rgb(c).join(',')+','+a+')'}
var ACC=_T.acc||'#E8610A';
var CAPS=null, TOTAL=30, BODY_END=29;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function snap(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.5;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function rnd(s){var x=Math.sin(s*12.9898+78.233)*43758.5453;return x-Math.floor(x)}
function rr(x,y,w,h,r){r=Math.min(r,h/2,w/2);X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function F(px,w){return (w||700)+' '+Math.round(px)+'px '+FONT}
function T(s,x,y,f,col,al){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction='rtl';X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;X.direction='rtl';var w=X.measureText(s).width;X.restore();return w}
function fitF(s,px,maxw,wt){while(px>22&&TW(s,F(px,wt))>maxw)px-=2;return F(px,wt)}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=cl(k,0,1);fn();X.restore();}
function L(pts,col,w){X.beginPath();X.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)X.lineTo(pts[i],pts[i+1]);X.strokeStyle=col;X.lineWidth=w;X.lineCap='round';X.lineJoin='round';X.stroke();}
function circ(x,y,r){X.beginPath();X.arc(x,y,r,0,6.2832);}

/* ══════ العوالم الثلاثة ══════ */
var WORLD={
  paper:{bg:_T.paper||'#ECE5D3',grid:'rgba(90,70,40,0.075)',stroke:'#2B3A30',fig:_T.figure||'#2F6B45',text:_T.ink||'#232A33',
    fills:['#3F7F57','#5A86C0','#B23A4E','#A97A4C'],soft:'#F6F0E2',ground:'#2B3A30',line2:'#B7313F',deco:'#D8CCB0',hot:[ACC,'#B7313F','#2F8F5B'],
    header:_T.acc||'#B7313F',shadow:'rgba(40,30,10,0.20)'},
  blueprint:{bg:_T.blue||'#1F4E9A',grid:'rgba(255,255,255,0.10)',stroke:'rgba(255,255,255,0.95)',fig:'#FFFFFF',text:'#FFFFFF',
    fills:null,soft:null,ground:'#FFFFFF',line2:null,deco:'rgba(255,255,255,0.10)',hot:[ACC,'#7FE0B0','#FFD27A'],header:ACC,shadow:'rgba(0,10,40,0.35)'},
  night:{bg:_T.night||'#141A33',grid:null,stroke:_T.gold||'#E8C27A',fig:'#F3E2B8',text:'#FFFFFF',
    fills:null,soft:null,ground:_T.gold||'#E8C27A',line2:null,deco:'rgba(232,194,122,0.10)',hot:[ACC,'#8FE3A8','#F2C46B'],header:ACC,shadow:'rgba(0,0,0,0.45)'}};
(function(){var b=WORLD.blueprint;b.fills=[mix(b.bg,'#FFFFFF',0.30),mix(b.bg,'#FFFFFF',0.18),mix(b.bg,'#9FD0FF',0.35),mix(b.bg,'#FFFFFF',0.45)];b.soft=mix(b.bg,'#FFFFFF',0.12);
  var n=WORLD.night;n.fills=[mix(n.bg,n.stroke,0.22),mix(n.bg,n.stroke,0.12),mix(n.bg,'#8FA8E8',0.22),mix(n.bg,n.stroke,0.32)];n.soft=mix(n.bg,n.stroke,0.08);})();
var P=WORLD.paper,FX=700,COVERZ=null;
function GY(x){return 1500-(x-540)*0.035;}

/*@@WORDAT@@*/
_norm=(function(f){return function(x){return f((x||'').replace(/…/g,''))}})(_norm);
function Q(c){if(c===undefined||c===null)return null;if(typeof c==='number')return c;if(typeof c==='string')return W(c);return W(c[0],Q(c[1]));}

var _TL=null;
function TL(){if(_TL)return _TL;var S=STYLE,R={};
  R.end=S.end?Q(S.end.at):null;var END=R.end!==null?R.end:TOTAL+1;
  R.hookEnd=S.hookUntil!=null?Q(S.hookUntil):(CAPS&&CAPS.length?CAPS[0].e+0.15:1.5);
  R.worlds=(S.worlds&&S.worlds.length?S.worlds:[{at:0,world:'paper'}]).map(function(w){return {a:Math.max(0,Q(w.at)||0),w:WORLD[w.world]?w.world:'paper'};});
  var px=0.72,lift=0;
  R.beats=(S.beats||[]).map(function(b,i){var o={src:b,i:i,a:Q(b.at),prop:b.prop||'none'};
    if(o.a!==null&&o.a<=0.05)o.a=-1.5; // مشهد الفريم الأول يظهر كاملاً من الثانية 0
    function at(v,min){var q=Q(v);return q===null?min:Math.max(q,min);}
    o.x0=px;o.x=b.x!=null?b.x:px;px=o.x;
    if(b.items)o.items=b.items.map(function(it,k){return typeof it==='string'?{icon:it,a:o.a+0.2+k*0.3}:{icon:it.icon,dots:it.dots,a:at(it.at,o.a+0.2+k*0.35)};});
    if(b.rows)o.rows=b.rows.map(function(r,k){return {icon:r.icon,text:r.text,a:at(r.at,o.a+0.3+k*0.4)};});
    if(b.prop==='press')o.p=at(b.pressAt,o.a+0.9);
    if(b.prop==='easels')o.pk=at(b.pickAt,o.a+1.2);
    if(b.prop==='scale')o.tp=at(b.tipAt,o.a+0.8);
    if(b.prop==='crowd')o.ha=b.handsAt!=null?at(b.handsAt,o.a):null;
    if(b.prop==='seats')o.fl=b.fill!=null?at(b.fill,o.a):null;
    if(b.prop==='camera')o.cl=b.clapAt!=null?at(b.clapAt,o.a):null;
    if(b.prop==='order'){o.fx=at(b.fixAt,o.a+1);o.cards=(b.cards||[]).map(function(c,k){return {text:c.text,icon:c.icon,a:at(c.at,o.fx+0.9+k*0.4)};});}
    if(b.prop==='stack'&&b.climb){o.climb=at(b.climb,o.a+1);if(o.items&&o.items.length>3)o.items=o.items.slice(0,3);}
    return o;});
  for(var i=0;i<R.beats.length;i++){var o=R.beats[i];o.b=i+1<R.beats.length?R.beats[i+1].a:END;o.until=END;
    for(var j=i+1;j<R.beats.length;j++)if(!R.beats[j].src.keep){o.until=R.beats[j].a;break;}}
  _TL=R;return R;}
function beatAt(t){var B=TL().beats,i=-1;for(var j=0;j<B.length;j++)if(t>=B[j].a)i=j;return i;}

/* ══════ الأيقونات ══════ */
function icon(n,x,y,s,col){X.save();X.translate(x,y);X.scale(s/40,s/40);X.strokeStyle=col;X.fillStyle=col;X.lineWidth=4;X.lineCap='round';X.lineJoin='round';
  if(n==='key'){circ(-10,0,9);X.stroke();L([-1,0,18,0,18,7],col,4);L([11,0,11,6],col,4);}
  else if(n==='house'){L([-16,-2,0,-16,16,-2],col,4);X.strokeRect(-11,-3,22,17);X.fillRect(-3,5,6,9);}
  else if(n==='coin'){circ(0,0,15);X.stroke();X.font='900 20px '+FONT;X.textAlign='center';X.textBaseline='middle';X.fillText('$',0,1);}
  else if(n==='mail'){X.strokeRect(-17,-11,34,22);L([-17,-11,0,3,17,-11],col,4);}
  else if(n==='phone'){rr(-10,-17,20,34,4);X.stroke();L([-3,11,3,11],col,4);}
  else if(n==='chart'){L([-16,14,16,14],col,4);X.fillRect(-12,2,6,12);X.fillRect(-3,-6,6,20);X.fillRect(6,-14,6,28);}
  else if(n==='heart'){X.beginPath();X.moveTo(0,14);X.bezierCurveTo(-24,-2,-10,-20,0,-7);X.bezierCurveTo(10,-20,24,-2,0,14);X.fill();}
  else if(n==='star'){X.beginPath();for(var i=0;i<10;i++){var r=i%2?7:17,a=-Math.PI/2+i*Math.PI/5;X.lineTo(Math.cos(a)*r,Math.sin(a)*r);}X.closePath();X.fill();}
  else if(n==='check'){L([-13,0,-4,10,14,-11],col,6);}
  else if(n==='q'){X.font='900 34px '+FONT;X.textAlign='center';X.textBaseline='middle';X.fillText('?',0,2);}
  else if(n==='clock'){circ(0,0,16);X.stroke();L([0,-9,0,0,7,5],col,4);}
  else if(n==='user'){circ(0,-7,7);X.stroke();L([-13,14,-13,10,-6,4,6,4,13,10,13,14],col,4);}
  else if(n==='cart'){L([-18,-12,-12,-12,-7,8,13,8,17,-6,-10,-6],col,4);circ(-5,14,3);X.fill();circ(11,14,3);X.fill();}
  else if(n==='gift'){X.strokeRect(-14,-4,28,18);X.strokeRect(-16,-10,32,6);L([0,-10,0,14],col,4);L([0,-10,-8,-17,-11,-12,0,-10,8,-17,11,-12,0,-10],col,3);}
  else if(n==='bulb'){circ(0,-4,12);X.stroke();L([-5,9,5,9],col,4);L([-4,15,4,15],col,4);}
  else if(n==='play'){X.beginPath();X.moveTo(-10,-15);X.lineTo(16,0);X.lineTo(-10,15);X.closePath();X.fill();}
  else if(n==='dots'){circ(-9,0,6);X.fill();circ(9,0,6);X.fill();}
  else {circ(0,0,6);X.fill();}
  X.restore();}

/* ══════ الشخصية الخطية ══════ */
var POSE={stand:{a:[[0.18,0.12],[-0.18,-0.1]],l:[[0.12,0],[-0.12,0]],lean:0},
  walk:{a:[[0,0],[0,0]],l:[[0,0],[0,0]],lean:0.05},
  think:{a:[[0.55,-2.55],[-0.15,-0.05]],l:[[0.1,0],[-0.1,0]],lean:0},
  cheer:{a:[[2.65,0.2],[-2.65,-0.2]],l:[[0.16,0],[-0.16,0]],lean:-0.05},
  sad:{a:[[0.06,0.05],[-0.04,0]],l:[[0.08,0],[-0.08,0]],lean:0.28},
  point:{a:[[1.55,0.05],[-0.2,-0.1]],l:[[0.14,0],[-0.12,0]],lean:0},
  shrug:{a:[[0.8,-1.9],[-0.8,1.9]],l:[[0.12,0],[-0.12,0]],lean:0},
  sit:{a:[[0.9,-0.6],[0.7,-0.5]],l:[[1.55,-1.55],[1.4,-1.45]],lean:-0.05}};
function seg(x,y,a,len,dir){return [x+Math.sin(a)*len*dir,y+Math.cos(a)*len];}
function figure(t,x,y,pose,face,col,dir,walk,sc){var p=POSE[pose]||POSE.stand,s=sc||1;X.save();X.translate(x,y);X.scale(s,s);
  var ph=t*8.5,sw=walk?Math.sin(ph):0,bob=walk?Math.abs(Math.cos(ph))*-6:Math.sin(t*2.2)*1.5,sitY=pose==='sit'?70:0;
  var hip=[0,-160+sitY+bob],lean=p.lean,neck=[Math.sin(lean)*150*dir,hip[1]-Math.cos(lean)*150],w=7;
  var legs=walk?[[0.45*sw,-0.25*Math.max(0,sw)],[-0.45*sw,-0.25*Math.max(0,-sw)]]:p.l;
  legs.forEach(function(g){var k=seg(hip[0],hip[1],g[0],80,dir),f=seg(k[0],k[1],g[0]+g[1],80,dir);L([hip[0],hip[1],k[0],k[1],f[0],f[1]],col,w);});
  L([hip[0],hip[1],neck[0],neck[1]],col,w);
  var arms=walk?[[-0.4*sw,-0.3],[0.4*sw,-0.3]]:p.a,sh=[neck[0]+Math.sin(lean)*-12*dir,neck[1]+14];
  arms.forEach(function(g){var e=seg(sh[0],sh[1],g[0]+lean,68,dir),h=seg(e[0],e[1],g[0]+g[1]+lean,62,dir);L([sh[0],sh[1],e[0],e[1],h[0],h[1]],col,w);});
  var hx=neck[0]+Math.sin(lean)*46*dir,hy=neck[1]-42+(pose==='sad'?6:0);
  circ(hx,hy,40);X.fillStyle=P.soft;X.fill();X.strokeStyle=col;X.lineWidth=w;X.stroke();
  var ex=hx+10*dir,ey=hy-6+(pose==='sad'?5:0),blink=(t%3.7)<0.12;X.fillStyle=col;
  if(blink){L([ex-15,ey,ex-7,ey],col,4);L([ex+7,ey,ex+15,ey],col,4);}else{circ(ex-11,ey,5);X.fill();circ(ex+11,ey,5);X.fill();}
  var my=ey+20;if(face==='wow'){circ(ex,my+2,7);X.stroke();}else if(face==='sad'){X.beginPath();X.arc(ex,my+12,12,-2.6,-0.5);X.stroke();}
  else if(face==='flat'){L([ex-9,my,ex+9,my],col,4.5);}else{X.beginPath();X.arc(ex,my-6,13,0.5,2.65);X.lineWidth=4.5;X.stroke();}
  X.restore();return [x+hx*s,y+hy*s];}

/* ══════ الأدوات ══════ */
function box3(x,y,w,h,fill,ic){X.save();X.fillStyle='rgba(0,0,0,0.10)';X.fillRect(x+6,y+8,w,h);X.fillStyle=fill;X.fillRect(x,y,w,h);X.strokeStyle=P.stroke;X.lineWidth=5;X.strokeRect(x,y,w,h);
  X.fillStyle='rgba(255,255,255,0.12)';X.fillRect(x,y,w,h*0.22);if(ic)icon(ic,x+w/2,y+h/2+4,Math.min(w,h)*0.42,P===WORLD.paper?'#FFFFFF':P.stroke);X.restore();}
function gear(x,y,r,rot,col){X.save();X.translate(x,y);X.rotate(rot);X.fillStyle=col;X.beginPath();for(var i=0;i<16;i++){var a=i/16*6.2832,rr2=i%2?r:r*1.18;X.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2);}X.closePath();X.fill();
  circ(0,0,r*0.35);X.fillStyle=P.bg;X.fill();X.restore();}
var PROP={
  none:function(){},
  belt:function(t,o,x,y){var x0=x-330,x1=x+170,by=y-190;gear(x-120,by-60,70,t*1.3,P.deco);gear(x+40,by-90,48,-t*1.9,P.deco);
    L([x0+30,by+20,x0+10,y],P.stroke,6);L([x1-30,by+20,x1-10,y-6],P.stroke,6);
    X.fillStyle=P.soft;rr(x0,by-22,x1-x0,44,22);X.fill();X.strokeStyle=P.stroke;X.lineWidth=6;X.stroke();
    for(var i=0;i<9;i++){var rx=x0+28+i*(x1-x0-56)/8;circ(rx,by,9);X.fillStyle=P.stroke;X.fill();}
    var its=o.src.items||['mail','coin','phone'];for(var k=0;k<4;k++){var u=((t*0.28+k/4)%1),bx=lerp(x0+10,x1-90,u);A(Math.min(1,pr(u,0,0.08),1-pr(u,0.9,1)),function(){box3(bx,by-102,80,80,P.fills[k%4],its[k%its.length]);});}},
  press:function(t,o,x,y){var top=y-560,hw=150;L([x-hw,y,x-hw,top],P.stroke,9);L([x+hw,y,x+hw,top],P.stroke,9);L([x-hw-30,top,x+hw+30,top],P.stroke,12);
    var d=pr(t,o.p-0.25,o.p)-pr(t,o.p+0.15,o.p+0.6),hy=lerp(top+60,y-150,ease(d));L([x,top,x,hy],P.stroke,10);X.fillStyle=P.fills[3];X.fillRect(x-110,hy,220,46);X.strokeStyle=P.stroke;X.lineWidth=6;X.strokeRect(x-110,hy,220,46);
    var ok=snap(pr(t,o.p+0.02,o.p+0.3));X.fillStyle=P.fills[0];X.fillRect(x-100,y-100,200,96);X.strokeRect(x-100,y-100,200,96);
    if(ok>0){X.save();X.translate(x,y-52);X.scale(ok,ok);icon('check',0,0,70,'#FFFFFF');X.restore();}},
  stack:function(t,o,x,y){var its=o.items||[],h=0;its.forEach(function(it,k){var w=k%2?190:210,bh=112,off=[0,-14,12,-6,8][k%5],tx=x-w/2+off,ty=y-h-bh;
      var e=pr(t,it.a-0.05,it.a+0.4);if(e>0){var drop=(1-snap(e))*-260;A(cl(e*4,0,1),function(){box3(tx,ty+drop,w,bh,P.fills[k%4],it.icon);});}h+=bh;});
    o._h=0;its.forEach(function(it){if(t>=it.a+0.3)o._h+=112;});},
  gauge:function(t,o,x,y){var cy=y-430,r=150,f=lerp(o.src.from||0,o.src.to!=null?o.src.to:0.8,ease(pr(t,o.a+0.3,o.a+1.6)));if(f>0.85)f+=Math.sin(t*40)*0.015;
    L([x,cy+r,x,y],P.stroke,8);circ(x,cy,r);X.fillStyle=P.soft;X.fill();X.strokeStyle=P.stroke;X.lineWidth=8;X.stroke();
    X.beginPath();X.arc(x,cy,r-26,Math.PI*0.75+Math.PI*1.5*0.8,Math.PI*2.25);X.strokeStyle=P.fills[2];X.lineWidth=14;X.stroke();
    for(var i=0;i<=10;i++){var a=Math.PI*0.75+Math.PI*1.5*i/10;L([x+Math.cos(a)*(r-18),cy+Math.sin(a)*(r-18),x+Math.cos(a)*(r-40),cy+Math.sin(a)*(r-40)],P.stroke,4);}
    var a=Math.PI*0.75+Math.PI*1.5*cl(f,0,1);L([x,cy,x+Math.cos(a)*(r-50),cy+Math.sin(a)*(r-50)],P.fills[2],9);circ(x,cy,14);X.fillStyle=P.stroke;X.fill();},
  jar:function(t,o,x,y){var w=250,h=460,fl=cl(o.src.fill!=null?o.src.fill:0.7,0,1),k=pr(t,o.a+0.3,o.b-0.4),n=Math.floor(28*fl*ease(k));
    for(var i=0;i<n;i++){var c=i%4,r=Math.floor(i/4),bx=x-w/2+16+c*55+(r%2)*10,byy=y-30-r*56-50;box3(bx,byy,48,48,P.fills[(i*7)%4],null);}
    X.fillStyle=rgba('#FFFFFF',0.10);X.fillRect(x-w/2,y-h,w,h);X.strokeStyle=P.stroke;X.lineWidth=7;L([x-w/2,y-h,x-w/2,y,x+w/2,y,x+w/2,y-h],P.stroke,7);L([x-w/2-14,y-h,x+w/2+14,y-h],P.stroke,9);
    for(var j=1;j<6;j++)L([x+w/2-30,y-j*76,x+w/2-6,y-j*76],P.stroke,4);},
  sign:function(t,o,x,y){var sw2=o.src.text?cl(TW(o.src.text,F(84,900))+80,300,560):300,bx=x+(sw2-300)*0.35,by=y-470,s=snap(pr(t,o.a,o.a+0.4));L([bx,GY(bx),bx,by+140],P.stroke,9);
    X.save();X.translate(bx,by);X.scale(s,s);var pulse=1+0.06*Math.sin(t*5);
    for(var i=0;i<12;i++){var a=i/12*6.2832;L([Math.cos(a)*90*pulse,Math.sin(a)*90*pulse,Math.cos(a)*120*pulse,Math.sin(a)*120*pulse],P.fills[2],6);}
    var tc=P===WORLD.paper?P.fills[2]:ACC;X.fillStyle=P===WORLD.paper?'#FFF3B8':P.soft;X.fillRect(-sw2/2,-140,sw2,280);X.strokeStyle=P.stroke;X.lineWidth=7;X.strokeRect(-sw2/2,-140,sw2,280);
    if(o.src.text)T(o.src.text,0,6,fitF(o.src.text,84,sw2-60,900),tc);else icon('q',0,6,150,P.fills[2]);X.restore();},
  easels:function(t,o,x,y){var n=Math.min(4,o.src.n||3),gap=n>3?180:215,x0=x+40-(n-1)*gap/2,cards=o.src.cards||[];for(var i=0;i<n;i++){var ex=x0+i*gap,e=snap(pr(t,o.a+i*0.15,o.a+i*0.15+0.35));if(e<=0)continue;
      X.save();X.translate(ex,y);X.scale(e,e);L([-60,0,0,-260,60,0],P.stroke,6);L([0,-260,0,0],P.stroke,5);
      var pick=o.src.pick!=null&&i===o.src.pick&&t>=o.pk,lift=pick?-30*snap(pr(t,o.pk,o.pk+0.4)):0;
      X.fillStyle=pick?(P===WORLD.paper?'#FFF3B8':P.fills[3]):P.soft;X.fillRect(-90,-340+lift,180,150);X.strokeStyle=pick?ACC:P.stroke;X.lineWidth=pick?9:6;X.strokeRect(-90,-340+lift,180,150);
      icon(cards[i]||'dots',0,-265+lift,70,P.fills[2]);if(pick)icon('check',60,-360+lift,46,ACC);X.restore();}},
  cards:function(t,o,x,y){var its=o.items||[],x0=x-180,x1=x+260,ty=y-600;L([x1,y,x1,ty-30],P.stroke,8);X.beginPath();X.moveTo(x0-90,ty-10);X.quadraticCurveTo((x0+x1)/2,ty+40,x1,ty-20);X.strokeStyle=P.stroke;X.lineWidth=4;X.stroke();
    its.forEach(function(it,k){var cx=x0+40+k*Math.min(175,(x1-x0-40)/Math.max(1,its.length)),e=snap(pr(t,it.a,it.a+0.4));if(e<=0)return;var sw=Math.sin(t*2+k)*0.04;
      X.save();X.translate(cx,ty+16);X.rotate(sw);X.scale(e,e);X.fillStyle=P.stroke;X.fillRect(-8,-14,16,24);X.fillStyle=P===WORLD.paper?'#FFF7DC':P.soft;X.fillRect(-75,6,150,150);X.strokeStyle=P.stroke;X.lineWidth=6;X.strokeRect(-75,6,150,150);
      icon(it.icon||'dots',0,82,72,P.fills[2]);X.restore();});},
  checklist:function(t,o,x,y){var rows=o.rows||[],bh=140+rows.length*96,bx=x-210,by=y-220-bh,e=snap(pr(t,o.a,o.a+0.4));X.save();X.translate(x,y);X.scale(1,e);X.translate(-x,-y);
    L([x-110,y,x,by+bh-10,x+110,y],P.stroke,7);X.fillStyle=P===WORLD.paper?'#FBF8EE':P.soft;X.fillRect(bx,by,420,bh);X.strokeStyle=P.stroke;X.lineWidth=7;X.strokeRect(bx,by,420,bh);
    X.fillStyle=P.stroke;X.fillRect(x-60,by-16,120,30);if(o.src.title)T(o.src.title,x,by+60,fitF(o.src.title,44,360,800),P.stroke);
    rows.forEach(function(r,k){var ry=by+(o.src.title?122:74)+k*96,v=pr(t,r.a-0.1,r.a+0.25);if(v<=0)return;A(v,function(){box3(bx+300,ry-38,84,76,P.fills[k%4],r.icon);
      if(r.text)T(r.text,bx+280,ry,fitF(r.text,40,200,700),P.stroke,'right');else L([bx+130,ry,bx+270,ry],P.stroke,6);
      var c=snap(pr(t,r.a+0.25,r.a+0.5));if(c>0){X.save();X.translate(bx+70,ry);X.scale(c,c);icon('check',0,0,64,P===WORLD.paper?'#2F8F5B':'#7FE0B0');X.restore();}});});X.restore();},
  scale:function(t,o,x,y){var tip=-(o.src.tip!=null?o.src.tip:1)*0.32*ease(pr(t,o.tp,o.tp+0.7)),top=y-430;L([x,y,x,top],P.stroke,9);L([x-80,y,x+80,y],P.stroke,9);
    var dx=Math.cos(tip)*185,dy=Math.sin(tip)*185;L([x-dx,top+dy,x+dx,top-dy],P.stroke,9);circ(x,top,14);X.fillStyle=P.stroke;X.fill();
    [[-1,o.src.left||'coin'],[1,o.src.right||'clock']].forEach(function(s2){var px2=x+s2[0]*dx,py2=top-s2[0]*dy;L([px2,py2,px2-60,py2+120],P.stroke,4);L([px2,py2,px2+60,py2+120],P.stroke,4);
      X.beginPath();X.ellipse(px2,py2+124,82,20,0,0,Math.PI);X.fillStyle=P.fills[1];X.fill();X.strokeStyle=P.stroke;X.lineWidth=6;X.stroke();box3(px2-40,py2+40,80,80,P.fills[s2[0]<0?3:2],s2[1]);});},
  spot:function(t,o,x,y){var k=pr(t,o.a,o.a+0.6),g=X.createLinearGradient(0,0,0,y);g.addColorStop(0,rgba('#FFF2C8',0.0));g.addColorStop(1,rgba('#FFF2C8',0.30*k));
    X.beginPath();X.moveTo(x-70,0);X.lineTo(x+70,0);X.lineTo(x+260,y);X.lineTo(x-260,y);X.closePath();X.fillStyle=g;X.fill();
    var gl=X.createRadialGradient(x,y-170,10,x,y-170,260);gl.addColorStop(0,rgba('#FFE6A0',0.55*k));gl.addColorStop(1,rgba('#FFE6A0',0));X.fillStyle=gl;X.fillRect(x-300,y-450,600,450);
    L([x-90,y,x+90,y-170],P.stroke,7);L([x+90,y,x-90,y-170],P.stroke,7);var ob=o.src.obj||'laptop',e=snap(pr(t,o.a+0.2,o.a+0.6));X.save();X.translate(x,y-175);X.scale(e,e);
    if(ob==='laptop'){X.fillStyle=P.soft;X.fillRect(-120,-150,240,150);X.strokeStyle=P.stroke;X.lineWidth=7;X.strokeRect(-120,-150,240,150);L([-150,4,150,4],P.stroke,10);icon('chart',0,-74,80,ACC);}
    else if(ob==='book'){X.fillStyle=P.soft;X.beginPath();X.moveTo(0,-10);X.quadraticCurveTo(-80,-50,-160,-20);X.lineTo(-160,10);X.quadraticCurveTo(-80,-20,0,20);X.quadraticCurveTo(80,-20,160,10);X.lineTo(160,-20);X.quadraticCurveTo(80,-50,0,-10);X.fill();X.strokeStyle=P.stroke;X.lineWidth=6;X.stroke();}
    else if(ob==='trophy'){X.fillStyle=P.fills[3];X.beginPath();X.moveTo(-70,-200);X.lineTo(70,-200);X.quadraticCurveTo(70,-90,0,-80);X.quadraticCurveTo(-70,-90,-70,-200);X.fill();X.strokeStyle=P.stroke;X.lineWidth=6;X.stroke();X.fillRect(-12,-80,24,50);X.fillRect(-60,-30,120,26);}
    else {rr(-60,-230,120,220,18);X.fillStyle=P.soft;X.fill();X.strokeStyle=P.stroke;X.lineWidth=7;X.stroke();icon('mail',0,-120,60,ACC);}
    X.restore();for(var i=0;i<14;i++){var px2=x+(rnd(i)-0.5)*300,py2=y-((t*30+rnd(i+3)*500)%500);circ(px2,py2,2.5);X.fillStyle=rgba('#FFF2C8',0.5*k);X.fill();}},
  post:function(t,o,x,y){var lb=o.src.labels||['أ','ب','ج'];L([x,y,x,y-560],P.stroke,10);lb.slice(0,3).forEach(function(s,k){var e=snap(pr(t,o.a+0.15*k,o.a+0.15*k+0.4)),dir=k%2?1:-1,yy=y-500+k*110;if(e<=0)return;
      X.save();X.translate(x,yy);X.scale(e*dir,e);X.beginPath();X.moveTo(0,-36);X.lineTo(200,-36);X.lineTo(240,0);X.lineTo(200,36);X.lineTo(0,36);X.closePath();X.fillStyle=P.fills[k%4];X.fill();X.strokeStyle=P.stroke;X.lineWidth=6;X.stroke();X.restore();
      T(s,x+dir*110,yy+3,fitF(s,40,170,800),'#FFFFFF');});},
  ladder:function(t,o,x,y){var h=(o.src.h||620)*ease(pr(t,o.a,o.a+0.9)),w=110;L([x-w/2,y,x-w/2,y-h],P.stroke,8);L([x+w/2,y,x+w/2,y-h],P.stroke,8);for(var r=60;r<h;r+=72)L([x-w/2,y-r,x+w/2,y-r],P.stroke,6);},
  table:function(t,o,x,y){X.fillStyle=P.soft;X.fillRect(x-200,y-190,400,24);X.strokeStyle=P.stroke;X.lineWidth=7;X.strokeRect(x-200,y-190,400,24);L([x-170,y-166,x-170,y],P.stroke,7);L([x+170,y-166,x+170,y],P.stroke,7);
    X.fillStyle=P.soft;X.fillRect(x-90,y-320,170,120);X.strokeRect(x-90,y-320,170,120);L([x-110,y-195,x+100,y-195],P.stroke,9);icon('chart',x-5,y-260,60,ACC);
    if(o.src.sit){var cx=FX,cy=GY(cx);L([cx-45,cy-84,cx+50,cy-84],P.stroke,7);L([cx-40,cy-84,cx-40,cy],P.stroke,6);L([cx+42,cy-84,cx+42,cy],P.stroke,6);L([cx+50,cy-84,cx+50,cy-250],P.stroke,6);}},
  crowd:function(t,o,x,y){var n=Math.min(6,o.src.n||4),col=mix(P.stroke,P.bg,0.45);
    if(o.src.pass){var span=Math.max(2.5,o.until-o.a+0.6);for(var i=0;i<n;i++){var u=(t-o.a)/span-i*0.16;if(u<0||u>1)continue;var xi=lerp(x+560,x-640,u);
      figure(t+i*0.3,xi,GY(xi),'walk','flat',col,-1,true,0.62);}return;}
    for(var i=0;i<n;i++){var e=pr(t,o.a+i*0.1,o.a+i*0.1+0.3);if(e<=0)continue;var up=o.ha!=null&&t>=o.ha+i*0.08;
      A(e*0.75,function(){figure(t+i,x-260+i*110,GY(x-260+i*110),up?'cheer':(i%3?'stand':'walk'),up?'smile':(i%2?'flat':'smile'),col,1,!up&&i%3===0,0.62);});}},
  seats:function(t,o,x,y){var n=Math.min(7,o.src.n||5),e=snap(pr(t,o.a,o.a+0.4)),sx=x-140;
    A(e,function(){L([sx,GY(sx),sx,GY(sx)-330],P.stroke,8);X.fillStyle=P===WORLD.paper?'#FBF8EE':P.soft;X.fillRect(sx-100,GY(sx)-500,200,160);X.strokeStyle=P.stroke;X.lineWidth=7;X.strokeRect(sx-100,GY(sx)-500,200,160);
      icon('play',sx,GY(sx)-420,80,P.fills[2]);});
    for(var i=0;i<n;i++){var cx=x+10+i*86,cy=GY(cx),ce=snap(pr(t,o.a+0.1+i*0.06,o.a+0.4+i*0.06));if(ce<=0)continue;
      X.save();X.translate(cx,cy);X.scale(ce*1.35,ce*1.35);L([-26,-52,22,-52],P.stroke,6);L([22,-52,26,-120],P.stroke,6);L([-22,-52,-22,0],P.stroke,5);L([18,-52,18,0],P.stroke,5);X.restore();
      if(o.fl!=null){var f=snap(pr(t,o.fl+i*0.12,o.fl+i*0.12+0.35));if(f>0){X.save();X.translate(cx,cy);X.scale(f,f);figure(t+i*0.7,0,0,'sit','smile',P.fig,-1,false,0.68);X.restore();}}}
    if(o.src.web&&o.fl==null){var w=pr(t,o.a+0.6,o.a+1.8);A(w,function(){var wx=x+10+35,wy=GY(wx)-162;for(var r=0;r<7;r++){var a=Math.PI*0.5+r*Math.PI/12;L([wx,wy,wx+Math.cos(a)*-70*w,wy+Math.sin(a)*70*w],rgba(P.stroke,0.45),2);}
      for(var q=1;q<4;q++){X.beginPath();X.arc(wx,wy,q*20*w,Math.PI*0.5,Math.PI);X.strokeStyle=rgba(P.stroke,0.45);X.lineWidth=2;X.stroke();}});}},
  camera:function(t,o,x,y){var e=snap(pr(t,o.a,o.a+0.4));X.save();X.translate(x,y);X.scale(e,e);
    L([-90,0,0,-290,90,0],P.stroke,7);L([0,0,0,-290],P.stroke,6);X.fillStyle=P.fills[1];rr(-130,-430,210,140,16);X.fill();X.strokeStyle=P.stroke;X.lineWidth=7;X.stroke();
    X.fillStyle=P.soft;rr(80,-405,70,90,10);X.fill();X.stroke();circ(-20,-360,40);X.fillStyle=P.soft;X.fill();X.stroke();circ(-20,-360,16);X.fillStyle=P.stroke;X.fill();
    if((t%1)<0.62){circ(-100,-460,13);X.fillStyle='#E0413A';X.fill();}T('REC',-45,-458,'800 30px '+FONT,P.stroke);
    if(o.cl!=null&&t>=o.cl-0.3){var ph=t-o.cl,ang=0;if(ph>=0&&ph<1.65){var lc=(ph%0.55)/0.55;ang=lc<0.55?0.6*ease(lc/0.55):0.6*(1-eo((lc-0.55)/0.45));}
      X.save();X.translate(-15,-600);X.fillStyle=P.stroke;X.fillRect(-80,0,160,90);X.fillStyle=P.soft;X.fillRect(-70,40,140,6);X.fillRect(-70,62,140,6);
      X.rotate(-ang);X.fillStyle=P.stroke;X.fillRect(-80,-26,160,24);X.fillStyle=P.soft;for(var j=0;j<4;j++){X.save();X.translate(-62+j*40,-14);X.rotate(-0.5);X.fillRect(-6,-12,12,24);X.restore();}X.restore();}
    X.restore();},
  calendar:function(t,o,x,y){var cx=x,top=y-540,e=snap(pr(t,o.a,o.a+0.4));L([cx,y,cx,top+260],P.stroke,9);X.save();X.translate(cx,top);X.scale(e,e);
    function page(){X.fillStyle=P===WORLD.paper?'#FBF8EE':P.soft;X.fillRect(-110,-10,220,230);X.strokeStyle=P.stroke;X.lineWidth=6;X.strokeRect(-110,-10,220,230);
      for(var r=0;r<4;r++)for(var c=0;c<4;c++){X.fillStyle=rgba(P.stroke,0.22);X.fillRect(-85+c*46,34+r*46,30,30);}}
    page();var st=o.a+0.5,per=0.34;if(t>st&&t<o.until+0.2){var f=((t-st)%per)/per;X.save();X.translate(-110+f*60,-10+f*f*420);X.rotate(f*0.9);X.globalAlpha*=1-f;X.translate(110,10);page();X.restore();}
    X.fillStyle=ACC;X.fillRect(-110,-70,220,62);X.strokeStyle=P.stroke;X.lineWidth=6;X.strokeRect(-110,-70,220,62);[-60,0,60].forEach(function(r){L([r,-90,r,-50],P.stroke,8);});X.restore();},
  wind:function(t,o,x,y){var its=o.src.items||['play','play','play'],k=pr(t,o.a+0.25,o.a+1.7);
    its.slice(0,4).forEach(function(ic,i){var kk=ease(cl((k-i*0.1)*1.2,0,1)),dx=-kk*(900+i*120),dy=-kk*(260+i*110)+kk*kk*160,al=1-cl((kk-0.55)/0.45,0,1);if(al<=0)return;
      A(al,function(){X.save();X.translate(x+dx,y-56-i*112+dy);X.rotate(-kk*(1.6+i*0.6));box3(-100,-56,200,112,P.fills[i%4],ic);X.restore();});});
    var ws=1-pr(t,o.a+2.2,o.a+2.8);if(ws>0)for(var j=0;j<8;j++){var xs=x+600-((t*1300+rnd(j)*1300)%1500),ys=y-140-rnd(j+2)*520;
      X.beginPath();X.moveTo(xs,ys);X.quadraticCurveTo(xs+90,ys-26,xs+190,ys);X.strokeStyle=rgba(P.stroke,0.35*ws);X.lineWidth=5;X.lineCap='round';X.stroke();}},
  order:function(t,o,x,y){var cs=o.cards||[],n=cs.length,th=92,gp=12,tw=420,cx=x-40,top=y-170-n*(th+gp),st=o.src.start||cs.map(function(c,k){return k;}),u=ease(pr(t,o.fx,o.fx+0.9)),e=snap(pr(t,o.a,o.a+0.4));
    X.save();X.translate(x,y);X.scale(1,e);X.translate(-x,-y);L([cx-120,y,cx,top+n*(th+gp),cx+120,y],P.stroke,7);
    for(var s2=0;s2<n;s2++){var by=top+s2*(th+gp)+th/2;circ(cx+tw/2+46,by,30);X.fillStyle=ACC;X.fill();T(String(s2+1),cx+tw/2+46,by+3,'900 34px '+FONT,'#FFFFFF');}
    cs.forEach(function(c,k){var s0=st.indexOf(k);if(s0<0)s0=k;var yy=lerp(top+s0*(th+gp),top+k*(th+gp),u),xo=s0!==k?Math.sin(u*Math.PI)*(s0>k?110:-110):0,lit=t>=c.a;
      X.save();X.translate(cx+xo,yy+th/2);X.rotate((1-u)*(s0!==k?(k%2?0.05:-0.05):0));
      X.fillStyle=lit?(P===WORLD.paper?'#FFF3B8':mix(P.soft,ACC,0.25)):(P===WORLD.paper?'#FBF8EE':P.soft);rr(-tw/2,-th/2,tw,th,18);X.fill();X.strokeStyle=lit?ACC:P.stroke;X.lineWidth=lit?9:6;X.stroke();
      if(c.icon)icon(c.icon,tw/2-50,0,50,P.fills[2]);if(c.text)T(c.text,tw/2-95,3,fitF(c.text,48,250,800),P.stroke,'right');
      var ck=snap(pr(t,c.a,c.a+0.3));if(ck>0){X.save();X.translate(-tw/2+50,0);X.scale(ck,ck);icon('check',0,0,56,P===WORLD.paper?'#2F8F5B':'#7FE0B0');X.restore();}X.restore();});X.restore();}
};

/* ══════ المشهد ══════ */
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
function figState(t){var R=TL(),i=beatAt(t);if(i<0)return {x:R.beats.length?R.beats[0].x0:0.72,pose:'stand',face:'smile',walk:false,lift:0,dir:-1};
  var o=R.beats[i],k=ease(pr(t,o.a,o.a+0.9)),fx=lerp(o.x0,o.x,k),mv=Math.abs(o.x-o.x0)>0.02&&k>0&&k<1,pose=o.src.pose||'stand',walk=pose==='walk'||mv;
  var lift=0;if(o.prop==='stack'&&o.climb!=null){var u=ease(pr(t,o.climb,o.climb+0.6)),hh=0;(o.items||[]).forEach(function(it){hh+=112;});lift=hh*u;fx=lerp(fx,(410+((GFXOFF['b'+o.i]||{}).dx||0))/W_,u);}
  return {x:fx,pose:walk&&pose!=='walk'&&mv?'walk':pose,face:o.src.face||'smile',walk:walk&&(mv||pose==='walk'),lift:lift,dir:o.x<o.x0-0.02?-1:(o.x>o.x0+0.02&&mv?1:-1),beat:o};}
function backdrop(t,Pw){X.fillStyle=Pw.bg;X.fillRect(0,0,W_,H);var i,j;
  if(Pw===WORLD.paper){for(i=0;i<W_;i+=46)X.fillStyle=Pw.grid,X.fillRect(i,0,2,H);for(j=0;j<H;j+=46)X.fillRect(0,j,W_,2);
    var v=X.createRadialGradient(540,900,300,540,900,1300);v.addColorStop(0,'rgba(255,250,235,0.35)');v.addColorStop(1,'rgba(120,95,50,0.18)');X.fillStyle=v;X.fillRect(0,0,W_,H);
    X.fillStyle=Pw.deco;[[60,1180,110,260],[210,1250,80,190],[780,1210,90,240],[900,1150,120,300]].forEach(function(b){X.fillRect(b[0],b[1],b[2],GY(b[0])-b[1]);X.fillRect(b[0]+b[2]*0.3,b[1]-90,b[2]*0.25,90);});
    gear(950,1050,70,t*0.4,rgba('#BFAE88',0.35));gear(130,980,52,-t*0.5,rgba('#BFAE88',0.30));}
  else if(Pw===WORLD.blueprint){for(i=0;i<W_;i+=40)X.fillStyle=i%160?'rgba(255,255,255,0.06)':'rgba(255,255,255,0.13)',X.fillRect(i,0,1.5,H);for(j=0;j<H;j+=40)X.fillStyle=j%160?'rgba(255,255,255,0.06)':'rgba(255,255,255,0.13)',X.fillRect(0,j,W_,1.5);
    X.strokeStyle='rgba(255,255,255,0.16)';X.lineWidth=3;[[40,1120,120,1500],[190,1220,90,1500],[740,1180,110,1500],[880,1060,150,1500]].forEach(function(b){X.strokeRect(b[0],b[1],b[2],GY(b[0])-b[1]);for(var r=b[1]+30;r<GY(b[0])-40;r+=60)X.strokeRect(b[0]+20,r,24,30);});}
  else {var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(Pw.bg,'#000',0.35));g.addColorStop(1,mix(Pw.bg,'#2A3A6A',0.35));X.fillStyle=g;X.fillRect(0,0,W_,H);
    for(i=0;i<90;i++){var sx=rnd(i*1.3)*W_,sy=rnd(i*2.7)*1350,tw=0.35+0.65*Math.abs(Math.sin(t*1.5+i));circ(sx,sy,rnd(i)*2+0.8);X.fillStyle='rgba(255,255,255,'+(0.55*tw)+')';X.fill();}
    X.fillStyle=mix(Pw.bg,'#000',0.25);[[30,1300,130],[200,1340,100],[760,1320,120],[920,1280,140]].forEach(function(b){X.beginPath();X.moveTo(b[0],GY(b[0]));X.lineTo(b[0],b[1]);X.lineTo(b[0]+b[2]/2,b[1]-60);X.lineTo(b[0]+b[2],b[1]);X.lineTo(b[0]+b[2],GY(b[0]));X.fill();});}
  X.beginPath();X.moveTo(-20,GY(-20));X.lineTo(1100,GY(1100));X.lineTo(1100,H);X.lineTo(-20,H);X.closePath();X.fillStyle=mix(Pw.bg,Pw===WORLD.paper?'#FFFFFF':'#000000',Pw===WORLD.paper?0.25:0.18);X.fill();
  if(Pw===WORLD.night){X.save();X.shadowColor=Pw.ground;X.shadowBlur=24;L([-20,GY(-20),1100,GY(1100)],Pw.ground,5);X.restore();}else L([-20,GY(-20),1100,GY(1100)],Pw.ground,Pw===WORLD.paper?6:4);
  if(Pw.line2)L([-20,GY(-20)+36,1100,GY(1100)+36],Pw.line2,4);
  if(Pw===WORLD.paper){X.setLineDash([36,40]);L([-20,GY(-20)+120,1100,GY(1100)+120],'rgba(60,50,30,0.22)',4);X.setLineDash([]);}}
function foreground(t,Pw){X.save();X.filter='blur(14px)';
  if(Pw===WORLD.paper){X.translate(860,1790);X.rotate(-0.55);X.fillStyle='#E8B64A';X.fillRect(-300,-28,520,56);X.fillStyle='#F3D9B0';X.beginPath();X.moveTo(220,-28);X.lineTo(300,0);X.lineTo(220,28);X.fill();X.setTransform(1,0,0,1,0,0);
    X.fillStyle='#D9667A';X.fillRect(60,1760,170,120);X.fillStyle='#6B8FD0';X.fillRect(-30,1760,90,120);}
  else if(Pw===WORLD.blueprint){X.fillStyle='rgba(180,210,255,0.25)';X.beginPath();X.moveTo(620,1980);X.lineTo(1120,1980);X.lineTo(1120,1560);X.closePath();X.fill();}
  else {for(var i=0;i<6;i++){circ(rnd(i*3)*W_,1700+rnd(i*5)*220,30+rnd(i)*40);X.fillStyle=rgba(Pw.stroke,0.10+0.06*Math.sin(t+i));X.fill();}}
  X.restore();}
function scene(t,Pw){var prev=P;P=Pw;backdrop(t,Pw);var R=TL(),fs=figState(t);FX=fs.x*W_;var z=COVERZ||1.3+0.03*pr(t,fs.beat?fs.beat.a:0,fs.beat?fs.beat.b:1)-0.27*cl(fs.lift/336,0,1);
  X.save();X.translate(540,1500);X.scale(z,z);X.translate(-540,-1500);
  R.beats.forEach(function(o){if(t<o.a-0.05||t>o.until+0.35||!PROP[o.prop])return;var out=1-pr(t,o.until,o.until+0.3),g=GO('b'+o.i),px=410+g[0]+(o.src.dx||0),py=GY(px)+g[1]+(o.src.dy||0);
    A(out,function(){X.save();X.translate(px,py);var s=g[2]*lerp(0.85,1,out);X.scale(s,s);X.translate(-px,-py);PROP[o.prop](t,o,px,py);X.restore();});});
  var fx=fs.x*W_,fy=GY(fx)-fs.lift,col=P.fig;
  if(fs.walk&&fs.beat&&Math.abs(fs.beat.x-fs.beat.x0)>0.02){for(var gI=3;gI>=1;gI--){var tt=t-gI*0.06,s2=figState(tt);A(0.14/gI,function(){figure(tt,s2.x*W_,GY(s2.x*W_)-s2.lift,'walk',s2.face,col,s2.dir,true);});}}
  X.save();X.fillStyle='rgba(0,0,0,0.13)';X.beginPath();X.ellipse(fx,GY(fx)+4,70,12,0,0,6.2832);X.fill();X.restore();
  var head=figure(t,fx,fy,fs.walk?'walk':fs.pose,fs.face,col,fs.dir,fs.walk,1);window.__HEAD=head;
  if(fs.beat&&fs.beat.src.think){var k=snap(pr(t,fs.beat.a+0.3,fs.beat.a+0.7));if(k>0){var bx=head[0]-150,by=head[1]-170;X.save();X.translate(bx,by);X.scale(k,k);
    [[60,80,10],[85,52,15]].forEach(function(c){circ(c[0],c[1],c[2]);X.fillStyle=P.soft;X.fill();X.strokeStyle=P.stroke;X.lineWidth=4;X.stroke();});
    X.beginPath();for(var i=0;i<8;i++){var a=i/8*6.2832;X.arc(Math.cos(a)*62,Math.sin(a)*38,30,a-1.3,a+1.3);}X.closePath();X.fillStyle=P.soft;X.fill();X.strokeStyle=P.stroke;X.lineWidth=5;X.stroke();
    icon(fs.beat.src.think,0,0,64,P.fills[2]);X.restore();}}
  X.restore();foreground(t,Pw);P=prev;}
function worldAt(t){var ws=TL().worlds,i=0;for(var j=0;j<ws.length;j++)if(t>=ws[j].a)i=j;return i;}

/* ══════ الكلام الكبير في الأعلى ══════ */
function capLayout(words,fs,maxW){var gap=fs*0.28,items=words.map(function(w){var f=F(fs,900),wd=TW(w.t,f);return {w:w,f:f,wd:wd};});
  var lines=[],cur=[],cw=0;items.forEach(function(it){var add=(cur.length?gap:0)+it.wd;if(cw+add>maxW&&cur.length){lines.push(cur);cur=[];cw=0;add=it.wd;}cur.push(it);cw+=add;});if(cur.length)lines.push(cur);
  lines.forEach(function(Ln){var x=0;Ln.forEach(function(o){o.x=x;x+=o.wd+gap;});});return lines;}
function drawCard(t,card,ci,Pw,exit){var fs=106+(CAPOFF.fs||0),lines=capLayout(card.w,fs,880+(CAPOFF.mw||0)),xr=985+(CAPOFF.dx||0),y0=440+(CAPOFF.dy||0),hi=0;
  lines.forEach(function(Ln,li){Ln.forEach(function(o){var w=o.w,k=ci===0?1:eo(pr(t,w.s-0.1,w.s+0.12)),col=Pw.text;if(w.hot){col=Pw.hot[(ci+hi)%Pw.hot.length];hi++;}if(k<=0)return;
      var y=y0+li*fs*1.2-(1-k)*22-exit*70;X.save();X.globalAlpha*=k*(1-exit);if(exit>0)X.filter='blur('+(exit*12).toFixed(1)+'px)';
      X.font=o.f;X.textAlign='right';X.textBaseline='middle';X.direction='rtl';X.fillStyle=Pw.shadow;X.fillText(w.t,xr-o.x+4,y+5);X.fillStyle=col;X.fillText(w.t,xr-o.x,y);X.restore();});});}
function caption(t,Pw){var R=TL();if(CLEAN||!CAPS||t<R.hookEnd-0.05)return;if(R.end!==null&&t>=R.end)return;
  var ci=-1;for(var i=0;i<CAPS.length;i++)if(t>=CAPS[i].s-0.15)ci=i;if(ci<0)return;var cur=CAPS[ci];
  if(ci>0&&t<cur.s+0.1)drawCard(t,CAPS[ci-1],ci-1,Pw,pr(t,cur.s-0.15,cur.s+0.1));
  if(t>cur.e+2.5)return;if(CAPS[0]&&ci===0&&R.hookEnd>CAPS[0].e)return;drawCard(t,cur,ci,Pw,0);}
function header(t,Pw){var R=TL(),s=STYLE.header;if(!s)return;var k=pr(t,R.hookEnd-0.1,R.hookEnd+0.4);if(R.end!==null)k*=1-pr(t,R.end,R.end+0.3);
  A(k,function(){T(s,540,150,fitF(s,40,860,800),Pw.header);});}
function hookBand(t){var R=TL(),h=STYLE.hook;if(!h)return;var o=1-pr(t,R.hookEnd-0.05,R.hookEnd+0.35);if(o<=0)return;var up=(1-o)*-120;
  A(o,function(){var g=X.createLinearGradient(0,0,0,720);g.addColorStop(0,'rgba(18,22,30,0.92)');g.addColorStop(0.72,'rgba(18,22,30,0.80)');g.addColorStop(1,'rgba(18,22,30,0)');X.fillStyle=g;X.fillRect(0,up,W_,720);
    X.save();X.translate(0,up);var f1=fitF(h[0],112,960,900),f2=fitF(h[1]||'',112,960,900);T(h[0],540,210,f1,'#FFFFFF');if(h[1])T(h[1],540,340,f2,'#FFFFFF');
    if(STYLE.hookSub)T(STYLE.hookSub,540,460,fitF(STYLE.hookSub,62,900,800),ACC);X.restore();});}

/* ══════ البطاقة الأخيرة ══════ */
function endCard(t,Pw){var R=TL(),e=STYLE.end;if(!e||R.end===null||t<R.end)return;var k=ease(pr(t,R.end,R.end+0.6)),pv=P;P=Pw;
  X.save();X.globalAlpha=k;X.fillStyle=mix(Pw===WORLD.paper?'#1B2230':Pw.bg,'#000',0.25);X.fillRect(0,0,W_,H);X.restore();
  var s=snap(pr(t,R.end+0.25,R.end+0.7));if(s>0){X.save();X.translate(470,820);X.scale(s,s);X.beginPath();X.ellipse(0,0,270,170,0,0,6.2832);X.fillStyle='rgba(255,255,255,0.04)';X.fill();X.strokeStyle='#F3E2B8';X.lineWidth=7;X.stroke();
    X.beginPath();X.moveTo(150,130);X.lineTo(250,230);X.lineTo(60,160);X.strokeStyle='#F3E2B8';X.stroke();T(e.word||'',0,8,fitF(e.word||'',130,440,900),ACC);X.restore();}
  A(pr(t,R.end+0.3,R.end+0.6),function(){var pvP=P;P=WORLD.night;figure(t,860,1140,pr(t,R.end+1.2,R.end+1.5)>0&&pr(t,R.end+1.2,R.end+2.4)<1?'cheer':'stand','smile','#F3E2B8',-1,false,0.9);P=pvP;
    X.fillStyle='#F3E2B8';X.fillRect(760,1140,200,5);
    if(e.title)T(e.title,540,1290,fitF(e.title,62,920,900),'#FFFFFF');if(e.sub)T(e.sub,540,1375,fitF(e.sub,42,900,600),'#C9CFDB');});
  if(e.button){var b=pr(t,R.end+1.6,R.end+1.9),bw=Math.max(300,TW(e.button,F(44,800))+120);A(pr(t,R.end+0.6,R.end+0.9),function(){X.save();X.translate(540,1500);var sq=1-0.08*(pr(t,R.end+1.5,R.end+1.6)-pr(t,R.end+1.6,R.end+1.75));X.scale(sq,sq);
    rr(-bw/2,-48,bw,96,48);X.fillStyle=b<1?ACC:'rgba(0,0,0,0)';X.fill();X.strokeStyle=b>0?'#F3E2B8':ACC;X.lineWidth=4;X.stroke();T(b<1?e.button:'✓',0,3,F(44,800),'#FFFFFF');X.restore();});}
  P=pv;}

/* ══════ الرسم ══════ */
window.draw=function(t){var R=TL(),wi=worldAt(t),w=R.worlds[wi],cur=WORLD[w.w],k=wi?ease(pr(t,w.a,w.a+0.8)):1;
  if(k<1){var old=WORLD[R.worlds[wi-1].w];scene(t,old);var hd=window.__HEAD||[700,1100];X.save();var r=lerp(0,2300,k);circ(hd[0],hd[1],r);X.clip();scene(t,cur);X.restore();
    X.save();circ(hd[0],hd[1],r);X.strokeStyle=rgba('#FFFFFF',0.35*(1-k));X.lineWidth=10;X.stroke();X.restore();}
  else scene(t,cur);
  var tp=k>0.5?cur:WORLD[R.worlds[Math.max(0,wi-1)].w];header(t,tp);caption(t,tp);hookBand(t);endCard(t,cur);};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

/* ══════ المؤثرات (30 في الدقيقة كحد أعلى) ══════ */
window.sfxEvents=function(){var R=TL(),E=[],Pp=function(t,ty,low){if(t!==null&&t>=0)E.push({t:+t.toFixed(3),ty:ty,low:low||0});};
  R.worlds.slice(1).forEach(function(w){Pp(w.a,'whoosh');});
  R.beats.forEach(function(o){if(o.prop!=='none')Pp(o.a,'pop',1);(o.items||[]).forEach(function(it){Pp(it.a+0.3,o.prop==='stack'?'thud':'pop',2);});
    (o.rows||[]).forEach(function(r){Pp(r.a+0.3,'tick',2);});if(o.prop==='press'){Pp(o.p,'thud');Pp(o.p+0.15,'ding',1);}
    if(o.prop==='easels'&&o.src.pick!=null)Pp(o.pk,'ding',1);if(o.climb!=null)Pp(o.climb,'whoosh',2);if(o.cl!=null)[0,0.55,1.1].forEach(function(d){Pp(o.cl+d+0.3,'tap',d?2:1);});if(o.prop==='wind')Pp(o.a+0.25,'whoosh');
    if(o.fl!=null)Pp(o.fl,'ding',1);if(o.ha!=null)Pp(o.ha,'pop',1);if(o.prop==='order'){Pp(o.fx,'whoosh',1);o.cards.forEach(function(c){Pp(c.a,'tick',2);});}if(o.src.think)Pp(o.a+0.35,'pop',2);});
  if(R.end!==null){Pp(R.end,'whoosh');Pp(R.end+0.3,'pop',1);if(STYLE.end.button)Pp(R.end+1.6,'tap');Pp(R.end+1.65,'ding',1);}
  var max=Math.floor(TOTAL/2);[2,1].forEach(function(lv){for(var i=E.length-1;i>=0&&E.length>max;i--)if(E[i].low===lv)E.splice(i,1);});
  return E.sort(function(a,b){return a.t-b.t}).map(function(e){return {t:e.t,ty:e.ty}});};
var TBL=null;
function tbl(){if(TBL)return TBL;var R=TL();TBL=R.beats.map(function(o,i){return {id:'b'+o.i,label:'مشهد '+(i+1)+' · '+o.prop,a:Math.max(0,o.a),b:Math.min(o.until,TOTAL)};});
  window.GFXLIST=TBL;TBL.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});return TBL;}
window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};_TL=null;TBL=null;tbl();return Promise.resolve();};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(){return Promise.resolve();};

/* ══════ الغلاف 1080×1920 — node a13_cover.js <work> --engine ══════ */
window.cover=function(){var R=TL(),c=STYLE.cover,pref=['order','checklist','stack','seats','belt','easels','cards','jar'],b=null;pref.forEach(function(p){if(!b)b=R.beats.filter(function(o){return o.prop===p;})[0];});b=b||R.beats[0];
  var tt=b?Math.min(b.until-0.4,b.a+4):2;if(b&&b.climb!=null)tt=Math.min(tt,b.climb-0.1);if(b&&b.cards&&b.cards.length)tt=Math.min(b.until-0.3,Math.max(tt,b.cards[b.cards.length-1].a+0.5));
  if(b&&b.rows&&b.rows.length)tt=Math.min(b.until-0.3,Math.max(tt,b.rows[b.rows.length-1].a+0.7));if(b&&b.items&&b.items.length&&b.climb==null)tt=Math.min(b.until-0.3,Math.max(tt,b.items[b.items.length-1].a+0.7));
  if(c.at!=null){var ca=Q(c.at);if(ca!==null){tt=ca+0.8;}}
  COVERZ=1.0;scene(tt,WORLD[R.worlds[worldAt(tt)].w]);COVERZ=null;var g=X.createLinearGradient(0,0,0,800);g.addColorStop(0,'rgba(18,22,30,0.92)');g.addColorStop(0.72,'rgba(18,22,30,0.82)');g.addColorStop(1,'rgba(18,22,30,0)');X.fillStyle=g;X.fillRect(0,0,W_,800);
  T(c.title[0],540,330,fitF(c.title[0],116,960,900),'#FFFFFF');T(c.title[1]||'',540,470,fitF(c.title[1]||'',124,980,900),ACC);
  if(c.pill){var f=fitF(c.pill,46,860,800),pw=TW(c.pill,f)+90;rr(540-pw/2,560,pw,92,46);X.fillStyle='rgba(255,255,255,0.12)';X.fill();X.strokeStyle='rgba(255,255,255,0.5)';X.lineWidth=3;X.stroke();T(c.pill,540,608,f,'#FFFFFF');}
  return C.toDataURL('image/jpeg',0.92);};

/* ══════════════════════════════════════════════════════════════════
   مثال كامل: ريل «اختبر قبل أن تسجّل» (49.5 ث) — موشن كامل على صوت المدرب (بلا وجه)، 10 مشاهد.
   انسخه إلى <work>/body.js ثم استبدل المشاهد s1…s10 وجدول TBL والمؤثرات بمشاهد ريلك.
   الهيكل الثابت: الخلفية bg · أيقونات · SC(id,…) يغلّف كل مشهد فيحرّكه المحرر ويحجّمه · الكابشن · sfxEvents · init/draw/shot.
   التوقيت دائماً من الكلام: W('كلمة') = بداية الكلمة على الخط المقصوص · W('كلمة',ثانية) = أول ظهور بعد تلك الثانية.
   أدوات 6.11: fx.D (ديزني) · FX.depth (عمق الميدان) · fx.physics (فيزياء) · FXK.HL (خط الشعرة).
   نصّ الشاشة فصحى مبسّطة · الكابشن بما نطقه المتحدث.
   ══════════════════════════════════════════════════════════════════ */
var OVER=!!window.__OVERLAY__, CLEAN=!!window.__CLEAN__;
var C=document.getElementById('c'), X=C.getContext('2d',{alpha:OVER});
var W_=1080,H=1920;
var _T=window.THEME||{};   /* من theme.json عبر a05_build.py */
var BG0=_T.bg||'#0B1428', BG1=_T.bg2||'#18284A', PAP=_T.ink||'#F8F7F4', NAV=_T.navy||'#14213D', ACC=_T.acc||'#E07A2E', RED='#E5484D', GRN='#3DDC84',
    MUT='rgba(248,247,244,0.62)', DIM='rgba(248,247,244,0.18)', GRY=_T.mut||'#9AA6BD', FONT=window.FXFONT||_T.font||'Cairo';
var CAPS=null, TOTAL=49.5, BODY_END=47.1, CX=540;
var GFXOFF={}, CAPOFF={dx:0,dy:0,fs:0,mw:0};
window.GFXSCALE=true;
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function ease(k){k=cl(k,0,1);return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2}
function eo(k){k=cl(k,0,1);return 1-Math.pow(1-k,3)}
function ei(k){k=cl(k,0,1);return k*k*k}
function back(k){k=cl(k,0,1);if(k<=0)return 0;var c=1.70158;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)}
function pr(t,a,b){return cl((t-a)/(b-a),0,1)}
function spring(t,t0,k,w){if(t<t0)return 0;k=k||6;w=w||18;var d=t-t0;return Math.exp(-k*d)*Math.sin(w*d);}
function arcPt(p0,p1,h,k){return [p0[0]+(p1[0]-p0[0])*k, p0[1]+(p1[1]-p0[1])*k-h*4*k*(1-k)];}
function stag(i,step,jit){var h=Math.sin(i*12.9898)*43758.5453;h=h-Math.floor(h);return i*(step||0.12)+(h-0.5)*(jit||0.04);}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function sh(b,o,a,col){X.shadowColor=col||('rgba(0,0,0,'+a+')');X.shadowBlur=b;X.shadowOffsetY=o}
function nsh(){X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0}
function T(s,x,y,f,col,al,dir){X.save();X.font=f;X.fillStyle=col;X.textAlign=al||'center';X.textBaseline='middle';X.direction=dir||'rtl';X.fillText(s,x,y);X.restore()}
function TW(s,f){X.save();X.font=f;var w=X.measureText(s).width;X.restore();return w}
function fitF(s,wt,base,maxw){var fs=base;while(fs>26&&TW(s,wt+' '+fs+'px '+FONT)>maxw)fs-=2;return wt+' '+fs+'px '+FONT}
function A(k,fn){if(k<=0.001)return;X.save();X.globalAlpha*=k;fn();X.restore();}
function fin(t,a,d){return eo(pr(t,a,a+(d||0.35)))}
/* نافذة: تظهر عند a وتختفي عند b */
function win(t,a,b,fi,fo){return eo(pr(t,a,a+(fi||0.3)))*(1-ease(pr(t,b-(fo||0.3),b)))}

/*@@WORDAT@@*/

/* ══════ الخلفية ══════ */
function bg(t){
  var g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,BG1);g.addColorStop(0.55,BG0);g.addColorStop(1,'#080F1F');
  X.fillStyle=g;X.fillRect(0,0,W_,H);
  var hx=540+Math.sin(t*0.23)*180, hy=720+Math.cos(t*0.19)*140;
  var r=X.createRadialGradient(hx,hy,40,hx,hy,780);r.addColorStop(0,'rgba(224,122,46,0.11)');r.addColorStop(1,'rgba(224,122,46,0)');
  X.fillStyle=r;X.fillRect(0,0,W_,H);
  X.save();X.globalAlpha=0.05;X.strokeStyle=PAP;X.lineWidth=1;
  for(var gx=0;gx<=W_;gx+=60){X.beginPath();X.moveTo(gx,0);X.lineTo(gx,H);X.stroke();}
  for(var gy=0;gy<=H;gy+=60){X.beginPath();X.moveTo(0,gy);X.lineTo(W_,gy);X.stroke();}
  X.restore();
}

/* ══════ أيقونات (وحدة ~60) ══════ */
function icon(n,cx,cy,s,col){
  X.save();X.translate(cx,cy);X.scale(s,s);X.strokeStyle=col;X.fillStyle=col;X.lineWidth=4.6;X.lineCap='round';X.lineJoin='round';
  if(n==='gift'){rr(-24,-6,48,32,5);X.stroke();rr(-28,-18,56,13,4);X.stroke();X.beginPath();X.moveTo(0,-18);X.lineTo(0,26);X.stroke();
    X.beginPath();X.moveTo(0,-18);X.bezierCurveTo(-18,-34,-26,-18,0,-18);X.bezierCurveTo(26,-18,18,-34,0,-18);X.stroke();}
  else if(n==='people'){X.beginPath();X.arc(-10,-12,9,0,6.2832);X.fill();X.beginPath();X.moveTo(-26,20);X.quadraticCurveTo(-26,2,-10,2);X.quadraticCurveTo(6,2,6,20);X.closePath();X.fill();
    X.globalAlpha*=0.6;X.beginPath();X.arc(14,-8,8,0,6.2832);X.fill();X.beginPath();X.moveTo(4,22);X.quadraticCurveTo(6,6,16,6);X.quadraticCurveTo(28,6,28,22);X.closePath();X.fill();}
  else if(n==='funnel'){X.beginPath();X.moveTo(-28,-22);X.lineTo(28,-22);X.lineTo(8,4);X.lineTo(8,24);X.lineTo(-8,16);X.lineTo(-8,4);X.closePath();X.stroke();}
  else if(n==='x'){X.lineWidth=6;X.beginPath();X.moveTo(-14,-14);X.lineTo(14,14);X.moveTo(14,-14);X.lineTo(-14,14);X.stroke();}
  else if(n==='bulb'){X.beginPath();X.arc(0,-6,16,0.75*Math.PI,0.25*Math.PI);X.lineTo(7,12);X.lineTo(-7,12);X.closePath();X.stroke();
    X.beginPath();X.moveTo(-6,19);X.lineTo(6,19);X.stroke();}
  else if(n==='star'){X.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?9:22;X.lineTo(q*Math.cos(a),q*Math.sin(a));}X.closePath();X.fill();}
  else if(n==='doc'){rr(-18,-24,36,48,6);X.stroke();for(var j=0;j<3;j++){X.beginPath();X.moveTo(-9,-11+j*11);X.lineTo(9-(j===2?7:0),-11+j*11);X.stroke();}}
  else if(n==='person'){X.beginPath();X.arc(0,-14,11,0,6.2832);X.fill();X.beginPath();X.moveTo(-20,22);X.quadraticCurveTo(-20,2,0,2);X.quadraticCurveTo(20,2,20,22);X.closePath();X.fill();}
  else if(n==='coin'){X.beginPath();X.arc(0,0,22,0,6.2832);X.stroke();X.font='900 26px '+FONT;X.textAlign='center';X.textBaseline='middle';X.fillText('$',0,2);}
  else if(n==='bookmark'){X.beginPath();X.moveTo(-15,-24);X.lineTo(15,-24);X.lineTo(15,24);X.lineTo(0,12);X.lineTo(-15,24);X.closePath();X.fill();}
  X.restore();
}
function vmark(x,y,r,k,col){var e=back(k);if(e<=0)return;X.save();X.translate(x,y);X.scale(e,e);X.fillStyle=col||ACC;X.beginPath();X.arc(0,0,r,0,6.2832);X.fill();
  X.strokeStyle='#fff';X.lineWidth=r*0.22;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(-r*0.42,0);X.lineTo(-r*0.1,r*0.32);X.lineTo(r*0.45,-r*0.33);X.stroke();X.restore();}
function cursorBar(x,y,h,t){if(Math.floor(t*3.2)%2)return;X.fillStyle=ACC;X.fillRect(x-2,y-h/2,4,h);}

/* ══════ مكان كل مشهد في المحرر (سحب/تحجيم/حذف) ══════ */
var CURID='';
function GO(id){var o=GFXOFF[id]||{};return [o.dx||0,o.dy||0,o.s||1];}
function SC(id,t,a,b,fn,cy){ if(t<a-0.05||t>b+0.05)return; var g=GO(id); cy=cy||720;
  X.save();X.translate(540+g[0],cy+g[1]);X.scale(g[2],g[2]);X.translate(-540,-cy);CURID=id;fn(t);X.restore();CURID='';}

var fx=null;   /* سياق حركات المعرض — يُنشأ في init */
/* ══════ أيقونات إضافية ══════ */
function icon2(n,cx,cy,s,col){
  X.save();X.translate(cx,cy);X.scale(s,s);X.strokeStyle=col;X.fillStyle=col;X.lineWidth=4.6;X.lineCap='round';X.lineJoin='round';
  if(n==='bag'){rr(-34,-14,68,46,9);X.stroke();X.beginPath();X.moveTo(-12,-14);X.lineTo(-12,-24);X.quadraticCurveTo(-12,-30,-6,-30);X.lineTo(6,-30);X.quadraticCurveTo(12,-30,12,-24);X.lineTo(12,-14);X.stroke();
    X.beginPath();X.moveTo(-34,4);X.lineTo(34,4);X.stroke();X.fillRect(-5,0,10,9);}
  else if(n==='play'){rr(-28,-20,56,40,8);X.stroke();X.beginPath();X.moveTo(-6,-10);X.lineTo(10,0);X.lineTo(-6,10);X.closePath();X.fill();}
  else if(n==='screen'){rr(-30,-22,60,38,6);X.stroke();X.beginPath();X.moveTo(-10,24);X.lineTo(10,24);X.moveTo(0,16);X.lineTo(0,24);X.stroke();}
  else if(n==='moon'){X.beginPath();X.arc(0,0,22,0.9,5.4,false);X.arc(10,-6,17,5.0,1.3,true);X.closePath();X.fill();}
  else if(n==='cal'){rr(-26,-20,52,44,7);X.stroke();X.fillRect(-26,-20,52,12);X.beginPath();X.moveTo(-14,-27);X.lineTo(-14,-15);X.moveTo(14,-27);X.lineTo(14,-15);X.stroke();}
  else if(n==='chat'){rr(-26,-20,52,36,12);X.stroke();X.beginPath();X.moveTo(-12,16);X.lineTo(-18,27);X.lineTo(-2,16);X.stroke();for(var j=-1;j<=1;j++){X.beginPath();X.arc(j*12,-2,3.6,0,6.2832);X.fill();}}
  else if(n==='lock'||n==='unlock'){var o=n==='unlock'?1:0;X.save();X.translate(o*14,-o*10);X.beginPath();X.moveTo(-14,-4);X.lineTo(-14,-16);X.arc(0,-16,14,Math.PI,0);X.lineTo(14,-4);X.stroke();X.restore();rr(-22,-6,44,34,7);X.fill();}
  else if(n==='pages'){rr(-18,-24,36,46,5);X.stroke();rr(-26,-16,36,46,5);X.globalAlpha*=0.5;X.stroke();}
  else if(n==='gift'){rr(-26,-6,52,32,5);X.stroke();rr(-30,-18,60,13,4);X.stroke();X.beginPath();X.moveTo(0,-18);X.lineTo(0,26);X.stroke();
    X.beginPath();X.moveTo(0,-18);X.bezierCurveTo(-18,-34,-26,-18,0,-18);X.bezierCurveTo(26,-18,18,-34,0,-18);X.stroke();}
  else if(n==='tool'){X.beginPath();X.moveTo(-20,20);X.lineTo(6,-6);X.stroke();X.beginPath();X.arc(12,-12,11,Math.PI*0.75,Math.PI*2.3);X.stroke();}
  else if(n==='flag'){X.beginPath();X.moveTo(-14,26);X.lineTo(-14,-24);X.stroke();X.beginPath();X.moveTo(-14,-24);X.lineTo(20,-14);X.lineTo(-14,-2);X.closePath();X.fill();}
  else if(n==='rocket'){X.beginPath();X.moveTo(0,-28);X.quadraticCurveTo(16,-10,10,16);X.lineTo(-10,16);X.quadraticCurveTo(-16,-10,0,-28);X.closePath();X.stroke();X.beginPath();X.arc(0,-6,5,0,6.2832);X.fill();
    X.beginPath();X.moveTo(-10,10);X.lineTo(-20,22);X.lineTo(-8,18);X.moveTo(10,10);X.lineTo(20,22);X.lineTo(8,18);X.stroke();}
  X.restore();
}
function anyIcon(n,cx,cy,s,col){ if(['gift','people','funnel','x','bulb','star','doc','person','coin','bookmark'].indexOf(n)>=0&&n!=='gift') icon(n,cx,cy,s,col); else icon2(n,cx,cy,s,col); }
function pill(cx,cy,txt,f,bg,fg,padx,h){var w=TW(txt,f)+(padx||56);h=h||70;X.save();X.fillStyle=bg;rr(cx-w/2,cy-h/2,w,h,h/2);X.fill();X.restore();T(txt,cx,cy+2,f,fg);return w;}
function strike(x0,x1,y,k,col){if(k<=0)return;X.save();X.strokeStyle=col||RED;X.lineWidth=12;X.lineCap='round';sh(14,0,0,'rgba(229,72,77,0.55)');X.beginPath();X.moveTo(x0,y+5);X.lineTo(lerp(x0,x1,ease(k)),y-5);X.stroke();X.restore();}
function head(t,a,txt,y,f,col){ A(fin(t,a,0.3),function(){X.save();X.translate(0,(1-fin(t,a,0.3))*24);T(txt,540,y,f,col||PAP);X.restore();}); }
function badge(t,a,n,lab){ var k=back(pr(t,a,a+0.35)); if(k<=0)return;
  X.save();X.translate(780,300);X.scale(k,k);X.fillStyle=ACC;X.beginPath();X.arc(0,0,52,0,6.2832);X.fill();T(String(n),0,5,'900 60px '+FONT,'#fff','center','ltr');X.restore();
  A(fin(t,a+0.1,0.3),function(){T(lab,700,304,'900 56px '+FONT,PAP,'right');});}
function bigCard(t,a,title,sub,y){ var k=pr(t,a,a+0.4); if(k<=0)return; y=y||470;
  X.save();X.globalAlpha*=eo(k);X.translate(0,(1-eo(k))*60);sh(50,18,0.42);X.fillStyle=PAP;rr(110,y-90,860,180,34);X.fill();nsh();
  T(title,540,y-24,fitF(title,'900',64,780),NAV);T(sub,540,y+44,'800 38px '+FONT,ACC);X.restore();}
function checkRow(t,a,txt,y,col){ var k=pr(t,a-0.08,a+0.3); if(k<=0)return;
  X.save();X.globalAlpha*=eo(k);X.translate((1-eo(k))*-60,0);X.fillStyle='rgba(248,247,244,0.08)';rr(150,y-48,780,96,26);X.fill();
  X.strokeStyle='rgba(248,247,244,0.16)';X.lineWidth=2;rr(150,y-48,780,96,26);X.stroke();T(txt,830,y+3,fitF(txt,'900',46,580),PAP,'right');X.restore();
  vmark(880,y,30,pr(t,a+0.1,a+0.4),col||GRN);}

/* ══════ عناصر مشتركة ══════ */
function cam(cx,cy,s,rec,k){ /* كاميرا تسجيل + نقطة REC */
  X.save();X.translate(cx,cy);X.scale(s,s);X.strokeStyle=PAP;X.fillStyle=PAP;X.lineWidth=5;X.lineJoin='round';
  rr(-70,-44,104,88,16);X.stroke();X.beginPath();X.moveTo(34,-18);X.lineTo(72,-38);X.lineTo(72,38);X.lineTo(34,18);X.closePath();X.stroke();
  if(rec){X.fillStyle=RED;X.globalAlpha*=(0.55+0.45*Math.abs(Math.sin(k*4)));X.beginPath();X.arc(-44,-18,10,0,6.2832);X.fill();}
  X.restore();
}
function card(x,y,w,h,r,fill,stroke,lw){X.fillStyle=fill;rr(x,y,w,h,r);X.fill();if(stroke){X.strokeStyle=stroke;X.lineWidth=lw||2;rr(x,y,w,h,r);X.stroke();}}
function skel(x,y,w,n,col){ /* أسطر نص وهمية (بلا كلام مخترع) */ X.fillStyle=col||'rgba(248,247,244,0.22)';for(var i=0;i<n;i++){rr(x,y+i*30,w*(i===n-1?0.6:1),14,7);X.fill();}}
function DM(t,a,o){ return fx&&fx.D?fx.D.move(t,Object.assign({at:a,dur:0.5,feel:'playful'},o||{})):eo(pr(t,a,a+0.5)); }

/* ══════ 1 — الهوك: لا تسجّل قبل الاختبار (أول فريم = هوك الشاشة) ══════ */
function s1(t){
  var k=1-ease(pr(t,3.35,3.6)); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  var p=1+0.025*spring(t,W('شهرين'),6,16);
  X.save();X.translate(540,370);X.scale(p,p);T('لا تسجّل دورتك',0,-58,'900 96px '+FONT,PAP);T('قبل هذا الاختبار',0,58,'900 96px '+FONT,ACC);X.restore();
  /* تقويم: الأيام تضيع */
  var a1=W('شهرين'),a2=W('ثلاثة');
  var n=t<a1?Math.round(lerp(0,30,eo(pr(t,0.05,a1)))):t<a2?Math.round(lerp(30,60,eo(pr(t,a1,a1+0.45)))):Math.round(lerp(60,90,eo(pr(t,a2,a2+0.45))));
  var kc=eo(pr(t,0,0.25));
  X.save();X.translate(540,820);X.scale(lerp(0.9,1,kc),lerp(0.9,1,kc));
  sh(40,16,0.4);card(-230,-210,460,400,40,PAP);nsh();X.fillStyle=ACC;rr(-230,-210,460,96,40);X.fill();X.fillRect(-230,-150,460,36);
  X.fillStyle=NAV;[-120,120].forEach(function(x){rr(x-9,-234,18,48,9);X.fill();});
  T('أيام ضائعة',0,-160,'900 44px '+FONT,'#fff');
  var fl=spring(t,a1+0.45,8,20)+spring(t,a2+0.45,8,20);
  X.save();X.scale(1+0.06*fl,1+0.06*fl);T(String(n),0,40,'900 190px '+FONT,NAV,'center','ltr');X.restore();
  T('يوماً',0,148,'800 44px '+FONT,GRY);
  X.restore();
  /* الكاميرا: «في تسجيل دورة» */
  var ac=W('تسجيل'),kr=back(pr(t,ac-0.1,ac+0.3));
  if(kr>0){X.save();X.translate(540,1130);X.scale(kr,kr);card(-210,-60,420,120,60,'rgba(229,72,77,0.16)','rgba(229,72,77,0.55)',3);cam(110,0,0.78,true,t);T('تسجيل الدورة',-40,4,'900 44px '+FONT,PAP);X.restore();}
  X.restore();
}

/* ══════ 2 — هل سيشترونها منك؟ ميزان نعم/لا ← «كيف؟» ══════ */
function s2(t){
  var a=3.45, kq=W('كيفاه'), k=win(t,a,kq+0.15,0.3,0.25);
  if(k>0){X.save();X.globalAlpha*=k;
    head(t,W('تعرف'),'هل سيشترونها منك؟',340,'900 76px '+FONT,PAP);
    var sw=Math.sin((t-a)*3.1)*0.16*(1-0.5*pr(t,W('ولا',5),W('ولا',5)+0.6))+ (t>W('ولا',5)?0.10*Math.sin((t-W('ولا',5))*9)*Math.exp(-(t-W('ولا',5))*2):0);
    X.save();X.translate(540,690);
    X.strokeStyle=PAP;X.lineWidth=8;X.lineCap='round';X.beginPath();X.moveTo(0,0);X.lineTo(0,330);X.stroke();X.fillStyle=PAP;rr(-110,320,220,26,13);X.fill();
    X.rotate(sw);X.beginPath();X.moveTo(-300,0);X.lineTo(300,0);X.stroke();
    X.fillStyle=ACC;X.beginPath();X.arc(0,0,16,0,6.2832);X.fill();
    [[230,'نعم',GRN],[-230,'لا',RED]].forEach(function(e){var x=e[0];X.save();X.translate(x,0);X.rotate(-sw);
      X.strokeStyle='rgba(248,247,244,0.6)';X.lineWidth=3;X.beginPath();X.moveTo(0,0);X.lineTo(-60,150);X.moveTo(0,0);X.lineTo(60,150);X.stroke();
      X.fillStyle='rgba(248,247,244,0.1)';X.beginPath();X.ellipse(0,160,96,26,0,0,6.2832);X.fill();X.strokeStyle=e[2];X.lineWidth=5;X.stroke();
      T(e[1],0,105,'900 64px '+FONT,e[2]);X.restore();});
    X.restore();X.restore();}
  /* «كيف؟» */
  var kk=pr(t,kq-0.05,kq+0.3), ko=1-ease(pr(t,7.25,7.5));
  if(kk>0&&ko>0){X.save();X.globalAlpha*=ko;X.translate(540,760);var s=back(kk);X.scale(s,s);
    X.fillStyle=ACC;X.beginPath();X.arc(0,0,250,0,6.2832);X.fill();T('كيف؟',0,14,'900 170px '+FONT,'#fff');X.restore();}
}

/* ══════ 3 — اختر مشكلة واحدة ══════ */
function s3(t){
  var a=7.35,b=10.62,k=win(t,a,b,0.25,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  head(t,W('اختار'),'اختر مشكلة واحدة',330,'900 84px '+FONT,PAP);
  var ap=W('واحدة'), sel=4;
  for(var i=0;i<6;i++){var col=i%2, row=Math.floor(i/2), cx=col?345:735, cy=560+row*220;
    var d=fx&&fx.D?fx.D.stagger(i,6,{feel:'playful'}):i*0.05, m=DM(t,a+0.1+d,{dur:0.45});
    if(m<=0)continue; var on=i===sel, ks=on?DM(t,ap,{dur:0.5,feel:'energetic'}):0, dim=on?0:ease(pr(t,ap,ap+0.4));
    X.save();X.globalAlpha*=cl(m,0,1)*(1-0.7*dim);X.translate(cx,cy+(1-m)*70);var sc=1+0.12*ks;X.scale(sc,sc);
    if(on&&ks>0){sh(36,0,0,'rgba(224,122,46,0.6)');}
    card(-175,-85,350,170,28,on&&ks>0.05?'rgba(224,122,46,0.18)':'rgba(248,247,244,0.08)',on&&ks>0.05?ACC:'rgba(248,247,244,0.2)',on&&ks>0.05?5:2);nsh();
    icon('bulb',120,-20,1.0,on&&ks>0.05?ACC:GRY);skel(-140,-38,200,3,on&&ks>0.05?'rgba(248,247,244,0.55)':null);
    X.restore();
    if(on) vmark(cx-150,cy-70,30,pr(t,ap+0.15,ap+0.45),ACC);}
  A(fin(t,W('تعالجها'),0.3),function(){T('من مشاكل دورتك',540,1255,'800 44px '+FONT,GRY);});
  X.restore();
}

/* ══════ 4 — ورشة مجانية ══════ */
function s4(t){
  var a=10.5,b=13.32,k=win(t,a,b,0.25,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  var ks=DM(t,a+0.05,{dur:0.5});
  X.save();X.translate(0,(1-cl(ks,0,1.2))*80);
  card(120,420,840,640,34,'#0F1C38','rgba(248,247,244,0.18)',2);
  X.fillStyle=RED;rr(780,450,140,50,25);X.fill();T('مباشر',850,476,'900 30px '+FONT,'#fff');
  X.fillStyle='#fff';X.beginPath();X.arc(800,475,6*(0.7+0.3*Math.sin(t*8)),0,6.2832);X.fill();
  /* المشكلة المختارة تنتقل إلى الورشة */
  var kc=back(pr(t,a+0.2,a+0.55));X.save();X.translate(330,475);X.scale(kc,kc);card(-170,-30,340,60,30,ACC);T('مشكلة واحدة',0,3,'900 32px '+FONT,'#fff');X.restore();
  var kt=pr(t,W('ورشة')-0.05,W('ورشة')+0.3);A(eo(kt),function(){T('ورشة مجانية',540,600,'900 92px '+FONT,PAP);});
  /* الحضور */
  var fk=ease(pr(t,W('ورشة')+0.1,W('مجانية')+0.9)),N=Math.round(36*fk);
  for(var i=0;i<36;i++){var px=215+(i%9)*81, py=720+Math.floor(i/9)*68;X.save();X.globalAlpha*=i<N?1:0.16;icon('person',px,py,0.75,i<N&&i%5===0?ACC:PAP);X.restore();}
  /* شريط الورشة حتى النهاية */
  var an=W('نهاية'), kb=eo(pr(t,an-0.2,an+0.6));
  X.fillStyle='rgba(248,247,244,0.15)';rr(180,1000,720,16,8);X.fill();
  X.fillStyle=ACC;var bw=720*lerp(0.15,1,kb);rr(900-bw,1000,bw,16,8);X.fill();
  if(t>an-0.2){A(fin(t,an,0.25),function(){pill(240,960,'نهاية الورشة','900 28px '+FONT,PAP,NAV,40,50);});}
  X.restore();X.restore();
}

/* ══════ 5 — اعرض البرنامج: المحتوى · النتيجة · السعر ══════ */
function offerCard(t,a,y,s,rows){ /* بطاقة العرض */
  X.save();X.translate(540,y);X.scale(s,s);
  sh(46,16,0.42);card(-390,-120,780,240,36,PAP);nsh();
  X.fillStyle=ACC;rr(-390,-120,22,240,11);X.fill();
  icon2('play',300,0,1.5,ACC);
  T('البرنامج التدريبي',40,-30,'900 66px '+FONT,NAV);T('الذي تريد بناءه',40,44,'800 40px '+FONT,ACC);
  X.restore();
}
function s5(t){
  var a=13.25,b=18.55,k=win(t,a,b,0.25,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  head(t,a+0.05,'في نهاية الورشة: اعرض',320,'900 62px '+FONT,GRY);
  var ko=DM(t,W('البرنامج')-0.1,{dur:0.5});
  if(ko>0){X.save();X.globalAlpha*=cl(ko,0,1);offerCard(t,a,520,lerp(0.85,1,cl(ko,0,1.15)));X.restore();}
  checkRow(t,W('بالمحتوى'),'المحتوى',760,GRN);
  checkRow(t,W('النتيجة'),'النتيجة',890,GRN);
  checkRow(t,W('والسعر'),'السعر',1020,ACC);
  X.restore();
}

/* ══════ 6 — افتح التسجيل المسبق + موعد البداية ══════ */
function s6(t){
  var a=18.45,b=22.15,k=win(t,a,b,0.25,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  head(t,W('وافتح'),'افتح التسجيل المسبق',330,'900 80px '+FONT,PAP);
  var ap=W('المسبق'), kb=DM(t,ap-0.25,{dur:0.5});
  if(kb>0){X.save();X.globalAlpha*=cl(kb,0,1);X.translate(540,620);var s=lerp(0.8,1,cl(kb,0,1.15))*(1-0.05*spring(t,ap+0.55,9,22));X.scale(s,s);
    var f='900 62px '+FONT,w=TW('سجّل مسبقاً',f)+170;sh(40,12,0,'rgba(224,122,46,0.6)');card(-w/2,-75,w,150,75,ACC);nsh();T('سجّل مسبقاً',-20,4,f,'#fff');
    /* نبضة */
    var pk=((t-ap)%1.2)/1.2;if(t>ap){X.strokeStyle='rgba(224,122,46,'+(0.5*(1-pk))+')';X.lineWidth=6;rr(-w/2-pk*40,-75-pk*40,w+pk*80,150+pk*80,75+pk*40);X.stroke();}
    X.restore();}
  /* مؤشر ينقر */
  var kc=pr(t,ap-0.1,ap+0.45);if(kc>0&&t<b){var px=lerp(900,600,eo(kc)),py=lerp(900,650,eo(kc)),pressed=t>ap+0.45&&t<ap+0.65;
    X.save();X.translate(px,py);X.scale(pressed?0.88:1,pressed?0.88:1);X.fillStyle='#fff';X.strokeStyle=NAV;X.lineWidth=4;X.beginPath();X.moveTo(0,0);X.lineTo(0,62);X.lineTo(16,48);X.lineTo(28,74);X.lineTo(40,68);X.lineTo(28,44);X.lineTo(48,42);X.closePath();X.fill();X.stroke();X.restore();}
  /* موعد بداية البرنامج */
  var am=W('موعد'), km=DM(t,am-0.1,{dur:0.5});
  if(km>0){X.save();X.globalAlpha*=cl(km,0,1);X.translate(540,920+(1-cl(km,0,1))*50);
    card(-330,-80,660,160,32,'rgba(248,247,244,0.08)','rgba(248,247,244,0.25)',2);icon2('cal',250,0,1.3,ACC);
    T('موعد بداية البرنامج',-40,-18,'900 46px '+FONT,PAP);T('واضح من الآن',-40,38,'800 34px '+FONT,GRY);X.restore();}
  X.restore();
}

/* ══════ 7 — الفرق: «تهمّني» ≠ «يدفع» (عمق الميدان) ══════ */
function bubble(Y){ Y.save();Y.translate(540,620);
  Y.fillStyle='rgba(248,247,244,0.95)';rrY(Y,-330,-110,660,200,50);Y.fill();Y.beginPath();Y.moveTo(200,88);Y.lineTo(250,150);Y.lineTo(140,88);Y.closePath();Y.fill();
  TY(Y,'دورتك تهمّني!',0,-8,'900 70px '+FONT,NAV);Y.restore();
  TY(Y,'مهتمّ',540,820,'800 40px '+FONT,GRY);}
function payNote(Y){ Y.save();Y.translate(540,1040);
  Y.shadowColor='rgba(0,0,0,0.4)';Y.shadowBlur=40;Y.shadowOffsetY=14;Y.fillStyle=PAP;rrY(Y,-360,-90,720,180,40);Y.fill();Y.shadowColor='transparent';
  Y.fillStyle=GRN;Y.beginPath();Y.arc(270,0,48,0,6.2832);Y.fill();Y.strokeStyle='#fff';Y.lineWidth=9;Y.lineCap='round';Y.lineJoin='round';Y.beginPath();Y.moveTo(248,0);Y.lineTo(264,16);Y.lineTo(294,-16);Y.stroke();
  TY(Y,'تسجيل مدفوع',20,-22,'900 58px '+FONT,NAV,'center');TY(Y,'مقعد محجوز في البرنامج',20,42,'800 34px '+FONT,ACC,'center');Y.restore();
  TY(Y,'مشترٍ',540,1185,'900 44px '+FONT,ACC);}
function rrY(Y,x,y,w,h,r){Y.beginPath();Y.moveTo(x+r,y);Y.arcTo(x+w,y,x+w,y+h,r);Y.arcTo(x+w,y+h,x,y+h,r);Y.arcTo(x,y+h,x,y,r);Y.arcTo(x,y,x+w,y,r);Y.closePath();}
function TY(Y,s,x,y,f,col,al){Y.save();Y.font=f;Y.fillStyle=col;Y.textAlign=al||'center';Y.textBaseline='middle';Y.direction='rtl';Y.fillText(s,x,y);Y.restore();}
function s7(t){
  var a=22.1,b=30.95,k=win(t,a,b,0.25,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  var ah=W('مهمة');
  /* «حاجة مهمة…» ثم العنوان */
  var kh=back(pr(t,a+0.1,a+0.45)),kx=1-ease(pr(t,W('كاين')-0.1,W('كاين')+0.2));
  if(kh>0&&kx>0){X.save();X.globalAlpha*=kx;X.translate(540,760);X.scale(kh,kh);icon('bulb',0,-150,3.2,ACC);T('اكتشاف مهم',0,60,'900 96px '+FONT,PAP);X.restore();}
  var a2=W('كاين');
  if(t>a2-0.1){
    head(t,a2,'فرق كبير بين',330,'900 70px '+FONT,GRY);
    var kb=DM(t,W('يقولك')-0.05,{dur:0.5}), kp=DM(t,W('يدفع')-0.1,{dur:0.55,feel:'energetic'});
    if(fx&&FX.depth){fx.X=X;
      FX.depth(fx,t,{layers:[
        {z:0.35,name:'b',alpha:cl(kb,0,1),draw:function(Y){Y.save();Y.translate(0,(1-cl(kb,0,1))*60);bubble(Y);Y.restore();}},
        {z:0,name:'p',alpha:cl(kp,0,1),draw:function(Y){Y.save();Y.translate(0,(1-cl(kp,0,1))*80);payNote(Y);Y.restore();}}],
        focus:[[W('يقولك'),'b'],[W('يدفع'),'b'],[W('يدفع')+0.5,'p','expoInOut']],aperture:34,breathe:0});}
    /* ≠ */
    var kn=back(pr(t,W('وواحد')-0.05,W('وواحد')+0.3));if(kn>0){X.save();X.translate(540,885);X.scale(kn,kn);X.fillStyle=ACC;X.beginPath();X.arc(0,0,44,0,6.2832);X.fill();T('≠',0,4,'900 64px '+FONT,'#fff','center','ltr');X.restore();}
  }
  X.restore();
}

/* ══════ 8 — تسجيلات مدفوعة تتكدّس ← «العرض مطلوب» ══════ */
var PH=null;
function gauge(t,a,v){ /* عدّاد نصف دائري */
  X.save();X.translate(540,560);
  X.lineCap='round';X.lineWidth=34;X.strokeStyle='rgba(248,247,244,0.12)';X.beginPath();X.arc(0,0,230,Math.PI,2*Math.PI);X.stroke();
  X.strokeStyle=ACC;X.beginPath();X.arc(0,0,230,Math.PI,Math.PI+Math.PI*v);X.stroke();
  var ang=Math.PI+Math.PI*v;X.strokeStyle=PAP;X.lineWidth=10;X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(ang)*175,Math.sin(ang)*175);X.stroke();
  X.fillStyle=PAP;X.beginPath();X.arc(0,0,20,0,6.2832);X.fill();
  T('مؤشر حقيقي',0,70,'800 40px '+FONT,GRY);X.restore();}
function s8(t){
  var a=30.85,b=35.95,k=win(t,a,b,0.25,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  if(PH){X.save();PH.draw(X,t);X.restore();}
  var am=W('مؤشر'),kg=eo(pr(t,am-0.15,am+0.25));
  if(kg>0){X.save();X.globalAlpha*=kg;var v=lerp(0.05,0.92,ease(pr(t,am,W('مطلوب')+0.2)))+0.015*Math.sin(t*9)*pr(t,W('مطلوب'),W('مطلوب')+0.3);gauge(t,am,v);X.restore();}
  else head(t,a+0.1,'تسجيلات مدفوعة؟',420,'900 80px '+FONT,PAP);
  var aw=W('مطلوب'),kw=back(pr(t,aw-0.05,aw+0.3));
  if(kw>0){X.save();X.translate(540,330);X.scale(kw,kw);var f='900 66px '+FONT,w=TW('العرض مطلوب',f)+110;card(-w/2,-60,w,120,60,GRN);T('العرض مطلوب',0,4,f,'#0B1428');X.restore();}
  X.restore();
}
var PHP=null;
function physicsSetup(){ if(PHP)return PHP; PHP=_physicsSetup(); return PHP; }
function _physicsSetup(){
  if(!fx||!fx.physics)return Promise.resolve();
  var a=W('تسجيلات'),bodies=[];
  for(var i=0;i<7;i++){var tx=i%3===1?'دفع مسبق':'تسجيل مدفوع',f='900 50px '+FONT,bw=TW(tx,f)+64;
    bodies.push({type:'box',w:bw,h:84,radius:42,tx:tx,f:f,col:i%3===0?ACC:PAP,ink:i%3===0?'#fff':NAV,
      x:330+(i*157)%420,y:-110,angle:(i%2?-1:1)*0.18,spin:(i%2?1.2:-0.9),at:a-0.25+i*0.26,restitution:0.22,squash:0.14,
      draw:function(Y,q){Y.fillStyle=q.col;rrY(Y,-q.w/2,-q.h/2,q.w,q.h,q.h/2);Y.fill();TY(Y,q.tx,0,3,q.f,q.ink);}});}
  return fx.physics({dur:37.5,gravity:[0,2600],floor:1250,walls:[150,930],bodies:bodies}).then(function(p){PH=p;});
}

/* ══════ 9 — ما بعت؟ راجع العرض قبل التسجيل ══════ */
function s9(t){
  var a=35.9,b=41.05,k=win(t,a,b,0.25,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  head(t,a+0.05,'لم تبع؟',330,'900 90px '+FONT,PAP);
  var ar=W('راجع'),ko=DM(t,a+0.25,{dur:0.5});
  if(ko>0){X.save();X.globalAlpha*=cl(ko,0,1);offerCard(t,a,640,0.82);X.restore();}
  /* سهم مراجعة يدور حول البطاقة */
  var kr=pr(t,ar-0.1,ar+0.9);
  if(kr>0){X.save();X.translate(540,640);X.strokeStyle=ACC;X.lineWidth=10;X.lineCap='round';var e0=-Math.PI*0.5,e1=e0-Math.PI*1.75*eo(kr);
    X.beginPath();X.ellipse(0,0,420,190,0,e0,e1,true);X.stroke();
    var ex=Math.cos(e1)*420,ey=Math.sin(e1)*190;X.save();X.translate(ex,ey);X.rotate(e1-Math.PI);X.fillStyle=ACC;X.beginPath();X.moveTo(0,-26);X.lineTo(30,0);X.lineTo(0,26);X.closePath();X.fill();X.restore();X.restore();
    A(fin(t,ar,0.3),function(){pill(540,415,'راجع العرض','900 44px '+FONT,ACC,'#fff',70,84);});}
  /* الكاميرا متوقفة */
  var ac=W('تستثمر'),kc=back(pr(t,ac-0.1,ac+0.3));
  if(kc>0){X.save();X.translate(540,1010);X.scale(kc,kc);card(-300,-80,600,160,40,'rgba(248,247,244,0.07)','rgba(248,247,244,0.2)',2);
    var off=t>W('تسجيل',37)?1:0;cam(185,0,0.95,!off,t);if(off){X.strokeStyle=RED;X.lineWidth=9;X.lineCap='round';X.beginPath();X.moveTo(120,-55);X.lineTo(250,55);X.stroke();}
    T('لا تسجّل بعد',-60,-14,'900 48px '+FONT,PAP);T('وفّر وقتك',-60,40,'800 34px '+FONT,GRY);X.restore();}
  X.restore();
}

/* ══════ 10 — القاعدة: ① اختبر البيع ← ② اصنع المنتج (خط الشعرة) ══════ */
function s10(t){
  var a=40.95,k=win(t,a,TOTAL+1,0.3,0.3); if(k<=0)return;
  X.save();X.globalAlpha*=k;
  head(t,a+0.1,'القاعدة',300,'900 60px '+FONT,GRY);
  var H_=FXK.HL, P=H_.iso({x:540,y:860,scale:1.05}), a1=W('اختبر'), a2=W('استثمر',a1);
  /* الخطوة 1 أسفل، الخطوة 2 فوقها */
  var k1=H_.settle(pr(t,a1-0.15,a1-0.15+H_.DUR)), k2=H_.settle(pr(t,a2-0.15,a2-0.15+H_.DUR));
  if(k1>0)H_.solid(X,P,{x0:-200,y0:-200,x1:200,y1:200,z0:(1-k1)*120,z1:60+(1-k1)*120,r:28},{k:k1,hi:'top',lw:4.2},fx);
  if(k2>0)H_.solid(X,P,{x0:-150,y0:-150,x1:150,y1:150,z0:70+(1-k2)*160,z1:130+(1-k2)*160,r:24},{k:k2,hi:false,lw:4.2},fx);
  /* التسميات */
  var q1=P(200,0,30), q2=P(150,0,100);
  A(fin(t,a1+0.1,0.3),function(){T('اختبر البيع أولاً',540,1110,'900 72px '+FONT,ACC);});
  A(fin(t,a2+0.1,0.3),function(){T('ثم اصنع المنتج',540,445,'900 72px '+FONT,PAP);});
  X.restore();
}

/* ══════ المؤثرات ══════ */
window.sfxEvents=function(){
  var E=[],P=function(t,ty){E.push({t:+t.toFixed(3),ty:ty});};
  P(0.02,'thud');P(W('ثلاثة')+0.45,'tick');P(W('تسجيل')-0.05,'pop');
  P(3.45,'whoosh');P(W('ولا',5)+0.05,'tap');P(W('كيفاه')-0.03,'pop');
  P(7.35,'whoosh');P(W('واحدة'),'ding');
  P(10.5,'whoosh');P(W('ورشة'),'pop');
  P(13.25,'whoosh');P(W('والسعر'),'coin');
  P(18.45,'whoosh');P(W('المسبق')+0.45,'tap');
  P(22.1,'whoosh');P(W('يدفع')+0.1,'coin');
  P(30.85,'whoosh');
  if(PH){var last=-9,n=0;PH.hits.filter(function(h){return h.v>=600;}).forEach(function(h){if(h.t-last<0.3||n>=3)return;last=h.t;n++;P(h.t,'thud');});}
  P(W('مطلوب'),'ding');
  P(35.9,'whoosh');P(W('راجع'),'whoosh');
  P(40.95,'whoosh');P(W('اختبر'),'thud');P(W('استثمر',W('اختبر')),'thud');
  return E.sort(function(a,b){return a.t-b.t});
};
var TBL=[['hook','1 · الهوك: لا تسجّل قبل الاختبار',s1,0,3.6],['ask','2 · هل سيشترونها؟ ← كيف؟',s2,3.45,7.5],['pick','3 · اختر مشكلة واحدة',s3,7.35,10.62],
  ['workshop','4 · ورشة مجانية',s4,10.5,13.32],['offer','5 · اعرض البرنامج',s5,13.25,18.55],['prereg','6 · التسجيل المسبق + الموعد',s6,18.45,22.15],
  ['diff','7 · مهتمّ ≠ مشترٍ',s7,22.1,30.95],['paid','8 · تسجيلات مدفوعة ← العرض مطلوب',s8,30.85,35.95],['review','9 · لم تبع؟ راجع العرض',s9,35.9,41.05],
  ['rule','10 · القاعدة: اختبر ثم اصنع',s10,40.95,99]];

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
  if(CLEAN||!CAPS||t>=BODY_END-0.3)return;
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
      X.save();if(!boxed){X.shadowColor='rgba(0,0,0,0.55)';X.shadowBlur=12;X.shadowOffsetY=4;}
      T(o.w.t,cx+o.x,y+2,'900 '+fs+'px '+FONT,col);X.restore();});});
  X.restore();
}



window.GFXLIST=TBL.map(function(e){return {id:e[0],label:'مشهد '+e[1],a:e[3],b:Math.min(e[4],TOTAL)};});
window.GFXLIST.forEach(function(g){if(!GFXOFF[g.id])GFXOFF[g.id]={dx:0,dy:0};});
window.init=function(o){CAPS=o.cards;TOTAL=o.total;if(o.bodyEnd)BODY_END=o.bodyEnd;_WCACHE={};
  if(window.FXK&&!fx){fx=FXK.ctx({theme:'dark',caps:{cards:o.cards},P:(_T.palette||{})});} return physicsSetup();};
window.setOffsets=function(g,c){if(g)GFXOFF=g;if(c)CAPOFF=c;};
window.getOffsets=function(){return {gfx:GFXOFF,cap:CAPOFF}};
window.setFrame=function(src){return Promise.resolve();};
window.draw=function(t){
  if(OVER)X.clearRect(0,0,W_,H); bg(t);
  TBL.forEach(function(e){SC(e[0],t,e[3],e[4],e[2]);});
  caption(t);
};
window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95)};

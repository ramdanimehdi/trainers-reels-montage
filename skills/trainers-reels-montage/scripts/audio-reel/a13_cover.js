/* الخطوة 13: الغلاف — node a13_cover.js <work>
   يقرأ <work>/cover.json (مثال: templates/cover.example.json) و theme.json، ويرسم templates/cover.template.html
   إلى <work>/cover.jpg (1080×1920، JPEG، ≤ 2 م.ب — شروط الغلاف المنفصل في GHL).
   --engine: بدل قالب الغلاف، يرسم window.cover() من compose.html (قوالب مثل motion-body.wheel.js)؛ يلزم a05 قبله ولا يحتاج cover.json.
   --grid: بعد الرسم يفحص المربع الأوسط 1:1 (y من 420 إلى 1500) الذي تقصّه شبكة البروفايل، ويكتب <work>/cover_grid.jpg
           (الغلاف عليه المربع وقصّا 3:4 و4:5، وبجانبه الغلاف بحجم الشبكة على الجوال). يُنبّه على كل نص خارج المربع أو أصغر من 91px.
           يعمل مع القالب ومع --engine. الدليل: references/thumbnails.md
   --grid-only [صورة]: الفحص البصري فقط لغلاف موجود (الافتراضي <work>/cover.jpg) بلا رسم، مثل غلاف أرسله المدرب.
   بديل: إن أرسل المستخدم غلافه 4:5 ضعه وسط إطار 1080×1920 بخلفية منه مموّهة (انظر references/ghl-publishing.md). */
const open=require('./browser');const fs=require('fs');const path=require('path');
const W=path.resolve(process.argv[2]), ROOT=path.resolve(__dirname,'..','..');
const th=fs.existsSync(W+'/theme.json')?JSON.parse(fs.readFileSync(W+'/theme.json','utf8')):{}, F=th.font||'Cairo', key=F.toLowerCase().replace(/ /g,'-');
const GRID=process.argv.includes('--grid'), GONLY=process.argv.includes('--grid-only');
const save=d=>{fs.writeFileSync(W+'/cover.jpg',Buffer.from(d.split(',')[1],'base64'));const mb=fs.statSync(W+'/cover.jpg').size/1048576;
  console.log('✓ cover.jpg '+mb.toFixed(2)+' م.ب'+(mb>2?' ⛔ أكبر من 2 م.ب':''));};
const loadFonts=p=>p.evaluate(F=>Promise.all(['900 100px','800 40px','400 40px'].map(f=>document.fonts.load(f+' "'+F+'"','أبجد هوز 123'))).then(()=>document.fonts.ready),F);

/* ── فحص الشبكة (--grid) ──
   SQ: المربع 1:1 في وسط 1080×1920. نسجّل كل نص يُكتب وكل صورة صغيرة تُرسم على لوحة 1080×1920، ثم نقارنها بالمربع.
   الأحجام: الشبكة تعرض الغلاف بنحو 12% من حجمه، وأصغر خط مقروء على الآيفون 11 نقطة ⇒ 91px حداً أدنى، والعنوان 150px أو أكثر. */
const SQ={y0:420,y1:1500};
const TRACK=()=>{if(window.__boxes)return;window.__boxes=[];const P=CanvasRenderingContext2D.prototype,ft=P.fillText,di=P.drawImage;
  const rec=(c,kind,pts,extra)=>{if(!c.canvas||c.canvas.width!==1080||c.canvas.height!==1920)return;const m=c.getTransform();
    const q=pts.map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
    window.__boxes.push(Object.assign({kind,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),a:c.globalAlpha},extra));};
  P.fillText=function(s,x,y){try{const t=this.measureText(s),l=x-t.actualBoundingBoxLeft,r=x+t.actualBoundingBoxRight,u=y-t.actualBoundingBoxAscent,d=y+t.actualBoundingBoxDescent;
    const m=this.getTransform(),px=parseFloat((this.font.match(/([\d.]+)px/)||[])[1])||0;rec(this,'text',[[l,u],[r,u],[l,d],[r,d]],{s:String(s),px:Math.round(px*Math.hypot(m.a,m.b))});}catch(e){}
    return ft.apply(this,arguments);};
  P.drawImage=function(img){try{const A=arguments;let x,y,w,h;if(A.length===3){x=A[1];y=A[2];w=img.width;h=img.height;}else if(A.length===5){x=A[1];y=A[2];w=A[3];h=A[4];}else{x=A[5];y=A[6];w=A[7];h=A[8];}
    if(w*h<1080*1920*0.6)rec(this,'image',[[x,y],[x+w,y],[x,y+h],[x+w,y+h]],{});}catch(e){}return di.apply(this,arguments);};};
function checkBoxes(boxes){const out=[],seen=new Set();let big=0;
  for(const b of boxes.filter(b=>b.a>0.15)){const k=b.kind==='text'?'t'+b.s:'i'+Math.round(b.x0)+','+Math.round(b.y0);if(seen.has(k))continue;seen.add(k);
    const name=b.kind==='text'?'«'+b.s+'»':'صورة';
    if(b.kind==='text')big=Math.max(big,b.px);
    if(b.y0<SQ.y0-8||b.y1>SQ.y1+8)out.push(name+' خارج المربع الأوسط (y '+Math.round(b.y0)+'–'+Math.round(b.y1)+') — تقصّه شبكة البروفايل');
    else if(b.x0<24||b.x1>1056)out.push(name+' قريب جداً من حافة الغلاف');
    if(b.kind==='text'&&b.px&&b.px<91)out.push(name+' '+b.px+'px أصغر من 91px — لا يُقرأ في الشبكة، فلا تضع فيه معلومة ضرورية');}
  if(big&&big<150)out.push('أكبر نص '+big+'px — العنوان 150px أو أكثر ليُقرأ في الشبكة (يفضّل 170)');
  return out;}
const resize=(p,w,h)=>p.setViewport?p.setViewport({width:w,height:h}):p.setViewportSize({width:w,height:h});
async function grid(b,img,boxes){const {pathToFileURL}=require('url'),u=pathToFileURL(img).href,warn=boxes?checkBoxes(boxes):[];
  const k=0.5,bx=(boxes||[]).filter(x=>x.a>0.15).map(x=>'<div class="bx'+(x.y0<SQ.y0-8||x.y1>SQ.y1+8||(x.px&&x.px<91)?' bad':'')+'" style="left:'+x.x0*k+'px;top:'+x.y0*k+'px;width:'+(x.x1-x.x0)*k+'px;height:'+(x.y1-x.y0)*k+'px"></div>').join('');
  const tile=(w,h,lab)=>'<div class="lb">'+lab+'</div><div class="tl" style="width:'+w+'px;height:'+h+'px"><img src="'+u+'"></div>';
  const cf=['700','900'].map(w=>{const f=ROOT+'/fonts/cairo-arabic-'+w+'-normal.woff2';return fs.existsSync(f)?"@font-face{font-family:'Cairo';font-weight:"+w+";src:url("+pathToFileURL(f).href+")format('woff2')}":'';}).join('');
  const html='<!doctype html><html><head><meta charset="utf-8"><style>'+cf+'body{margin:0;background:#16181d;color:#dfe3ea;font:700 20px "Cairo",sans-serif;direction:rtl}'+
    '.wrap{display:flex;gap:40px;padding:30px;width:max-content}.cv{position:relative;width:540px;height:960px;flex:none}.cv img{width:540px;height:960px;display:block}'+
    '.dim{position:absolute;left:0;right:0;background:rgba(0,0,0,.55)}.sq{position:absolute;left:0;top:210px;width:534px;height:534px;border:3px dashed #ffb020}'+
    '.ln{position:absolute;left:0;right:0;border-top:2px solid rgba(255,255,255,.55)}.ln span{position:absolute;left:6px;top:-24px;font-size:15px;color:#fff;direction:ltr}'+
    '.bx{position:absolute;border:2px solid #4cd08a}.bx.bad{border:3px solid #ff4d4d}.col{display:flex;flex-direction:column;gap:8px}.lb{color:#aab}'+
    '.tl{overflow:hidden;border-radius:4px;background:#000}.tl img{width:100%;height:100%;object-fit:cover;object-position:50% 50%;display:block}'+
    '.w{margin-top:10px;font-size:17px;color:#ffb84d;width:340px;line-height:1.5}.ok{color:#5fd38d}</style></head><body><div class="wrap">'+
    '<div class="cv"><img src="'+u+'"><div class="dim" style="top:0;height:210px"></div><div class="dim" style="top:750px;height:210px"></div>'+bx+
    '<div class="ln" style="top:120px"><span>3:4</span></div><div class="ln" style="top:840px"></div><div class="ln" style="top:142px;border-color:rgba(120,200,255,.6)"><span style="left:60px">4:5</span></div><div class="ln" style="top:817px;border-color:rgba(120,200,255,.6)"></div>'+
    '<div class="sq"></div></div><div class="col">'+tile(292,519,'تبويب الريلز 9:16')+tile(292,389,'شبكة البروفايل 3:4')+tile(292,292,'المربع 1:1')+
    (boxes?(warn.length?'<div class="w">'+warn.map(w=>'⚠️ '+w.replace(/</g,'&lt;')).join('<br>')+'</div>':'<div class="w ok">✓ كل النص داخل المربع وبحجم يُقرأ</div>'):'<div class="w">فحص بصري فقط: كل ما يهم يجب أن يقع داخل المربع المنقّط</div>')+
    '</div></div></body></html>';
  const hp=path.join(W,'cover_grid.html');fs.writeFileSync(hp,html);
  const p=await b.newPage();await resize(p,1030,1340);await p.goto(pathToFileURL(hp).href);
  await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())).then(()=>document.fonts.ready).then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
  const h=await p.evaluate(()=>document.body.scrollHeight);await resize(p,1030,Math.max(1020,h));
  fs.writeFileSync(W+'/cover_grid.jpg',await p.screenshot({type:'jpeg',quality:86}));fs.unlinkSync(hp);
  console.log((warn.length?'⚠️':'✓')+' cover_grid.jpg — المربع 1:1 (y 420–1500)'+(boxes?'':' (فحص بصري فقط)'));warn.forEach(w=>console.log('   ⚠️ '+w));}

if(GONLY)(async()=>{const i=process.argv.indexOf('--grid-only'),a=process.argv[i+1],img=a&&!a.startsWith('--')?path.resolve(a):W+'/cover.jpg';
  if(!fs.existsSync(img)){console.log('⛔ لا أجد '+img);process.exit(1);}const {b}=await open(1030,1340);await grid(b,img,null);await b.close();})();
else if(process.argv.includes('--engine'))(async()=>{const caps=JSON.parse(fs.readFileSync(W+'/caps.json','utf8'));const {b,p}=await open(1080,1920);
  await p.goto('file://'+W+'/compose.html');await loadFonts(p);if(GRID)await p.evaluate(TRACK);
  const d=await p.evaluate(async c=>{await window.init({cards:c.cards,total:c.total,bodyEnd:c.bodyEnd});if(!window.cover)return null;if(window.__boxes)window.__boxes.length=0;return window.cover();},caps);
  if(d){save(d);if(GRID)await grid(b,W+'/cover.jpg',await p.evaluate(()=>window.__boxes||[]));}else console.log('⛔ body.js لا يعرّف window.cover() — استعمل cover.json');await b.close();})();
else{
const cv=JSON.parse(fs.readFileSync(W+'/cover.json','utf8'));
const fdir=fs.existsSync(W+'/fonts')?W+'/fonts':ROOT+'/fonts';
const ff=['400','700','800','900'].flatMap(w=>['arabic','latin'].map(s=>{const f=fdir+'/'+key+'-'+s+'-'+w+'-normal.woff2';return fs.existsSync(f)?"@font-face{font-family:'"+F+"';font-weight:"+w+";src:url(file://"+f+")format('woff2')}":'';})).join('\n');
const html=fs.readFileSync(ROOT+'/templates/cover.template.html','utf8').replace('/*@@FONTFACE@@*/',ff).replace('<script>','<script>window.COVER='+JSON.stringify(cv)+';window.THEME='+JSON.stringify(th)+';\n');
fs.writeFileSync(W+'/cover.html',html);
(async()=>{const {b,p}=await open(1080,1920);
await p.goto('file://'+W+'/cover.html');
await loadFonts(p);
if(GRID)await p.evaluate(TRACK);
await p.evaluate(()=>go());save(await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',0.92)));
if(GRID)await grid(b,W+'/cover.jpg',await p.evaluate(()=>window.__boxes||[]));
await b.close();})();
}

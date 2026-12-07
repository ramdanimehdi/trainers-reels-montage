/* رسم إطارات ستايل «الإعلان: وجه + شاشات موشن» — يضع فريم وجه المتحدث (vfr/%05d.jpg) تحت كل لقطة وجه.
   node ad2_render.js <work> preview t1 t2 …          ← لقطات في <work>/prev/
   node ad2_render.js <work> all [--part k/n]         ← كل الإطارات في <work>/out/%05d.jpg (30 إطاراً/ث)
   node ad2_render.js <work> all --clean [--part k/n] ← <work>/clean_raw/: الوجه وحده بلا رسوم ولا كابشن (معاينة المحرر: a14_editor.py --clean clean_raw)
   node ad2_render.js <work> all --nocaps [--part k/n] ← <work>/nocaps_raw/: الصورة كاملة بالموشن بلا كابشن (لتصدير OpenFilm: openfilm_export.py)
   --vfr <مجلد>  فريمات الوجه (الافتراضي <work>/vfr؛ jpg أو webp بشفافية مثل lfr/ من ad2_lift.py) · فريم الزمن t هو round(t*30)+1 كما في 04_render_frames.js
   يطبع كل سطر «⚠» من الصفحة (مثلاً ⚠ W(): لم أجد…) وينتهي برمز 1 عند أي خطأ صفحة.
   يتطلب puppeteer-core مع Chrome (bash scripts/00_setup.sh --install) أو playwright. */
const path=require('path'),fs=require('fs');const open=require('./browser');
const W=path.resolve(process.argv[2])+path.sep, mode=process.argv[3]||'all', argv=process.argv;
const caps=JSON.parse(fs.readFileSync(W+'caps.json','utf8')), FPS=30, CLEAN=argv.includes('--clean'), NOCAPS=argv.includes('--nocaps');
const th=fs.existsSync(W+'theme.json')?JSON.parse(fs.readFileSync(W+'theme.json','utf8')):{}, FONT=th.font||'Cairo';
const pi=argv.indexOf('--part'), part=pi>0?argv[pi+1].split('/').map(Number):[0,1];
const vi=argv.indexOf('--vfr'), VFR=path.resolve(vi>0?argv[vi+1]:W+'vfr')+path.sep;
const VLS=fs.existsSync(VFR)?fs.readdirSync(VFR):[], VEXT=VLS.some(f=>f.endsWith('.webp'))&&!VLS.some(f=>f.endsWith('.jpg'))?'.webp':'.jpg', NVF=VLS.filter(f=>f.endsWith(VEXT)).length;
(async()=>{
 const {b,p}=await open(1080,1920,CLEAN?(()=>{window.__CLEAN__=true;window.__FACEONLY__=true}):NOCAPS?(()=>{window.__CLEAN__=true}):null);const log=[];let bad=0;
 p.on('pageerror',e=>{bad++;log.push('ERR '+e.message)});p.on('console',m=>{const x=m.text();if(x.includes('⚠'))log.push(x)});
 await p.goto('file://'+W+'compose.html');
 /* ⚠ حمّل الخط بنص عربي، وإلا يُحمَّل المدى اللاتيني فقط فيظهر خط بديل */
 await p.evaluate(F=>Promise.all(['900 100px','800 50px','700 40px','400 40px'].map(f=>document.fonts.load(f+' "'+F+'"','أبجد هوز 123'))).then(()=>document.fonts.ready),FONT);
 await p.evaluate(c=>window.init({cards:c.cards,total:c.total,bodyEnd:c.bodyEnd}),caps);
 if(!NVF)console.log('⚠ لا فريمات وجه في '+VFR+' — ستظهر صورة بديلة بدل المتحدث');
 let last=-1;
 const grab=async(t,f,q)=>{
  const need=await p.evaluate(t=>window.FACEAT(t),t);
  if(need&&NVF){const i=Math.min(NVF,Math.max(1,Math.round(t*FPS)+1));if(i!==last){await p.evaluate(u=>window.setFrame(u),'file://'+encodeURI(VFR+String(i).padStart(5,'0')+VEXT));last=i;}}
  const d=await p.evaluate((t,q)=>{window.draw(t);return window.shot(q)},t,q);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));};
 if(mode==='preview'){fs.mkdirSync(W+'prev',{recursive:true});
  for(const t of argv.slice(4).filter(x=>!x.startsWith('--')&&!/^\d+\/\d+$/.test(x)).map(Number).filter(x=>!isNaN(x)))await grab(t,W+'prev/t'+t.toFixed(2).padStart(6,'0')+'.jpg',0.92);}
 else{const OUT=W+(CLEAN?'clean_raw':NOCAPS?'nocaps_raw':'out');fs.mkdirSync(OUT,{recursive:true});const n=Math.round(caps.total*FPS);
  const [k,m]=part,i0=Math.floor(n*k/m),i1=Math.floor(n*(k+1)/m);
  for(let i=i0;i<i1;i++){await grab(i/FPS,OUT+'/'+String(i).padStart(5,'0')+'.jpg',0.95);if(i%300===0)console.log('frame',i,'/',n);}
  if(NOCAPS){/* موضع كل بطاقة كابشن كما يرسمها المحرك (أسفل فوق الوجه، أعلى فوق الشاشات) ← openfilm_export.py */
   const pos=await p.evaluate(cs=>cs.map(c=>window.FACEAT((c.s+c.e)/2)?'face':'full'),caps.cards);
   const cl=await p.evaluate(()=>window.capLine?window.capLine():{face:65.4,full:11.2});
   fs.writeFileSync(OUT+'/capline.json',JSON.stringify({face:cl.face,full:cl.full,cards:pos}));}
  console.log('done',i0,i1);}
 if(log.length)console.log([...new Set(log)].slice(0,12).join('\n'));
 await b.close();process.exit(bad?1:0);})().catch(e=>{console.error(e.message);process.exit(1)});

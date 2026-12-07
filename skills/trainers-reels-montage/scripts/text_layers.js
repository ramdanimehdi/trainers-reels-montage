/* طبقات نص شفافة (PNG) بخط الهوية — للنص العربي حيث لا يكفي ffmpeg (لا libass ولا drawtext).
   node text_layers.js <spec.json> [--force]
   spec = {w, h, css, family, jobs:[{out, html}]}
   الصفحة ltr عمداً (صفحة rtl تزيح لقطة الشاشة أفقياً)، والاتجاه rtl داخل كل نص.
   يكتبه text_layers.py (يستعمله 46_montage.py للهوك و47_podcast_wide.py للكابشن).
   كل مهمة: html داخل <div id="r"> ثم لقطة شفافة بالمقاس كاملاً. المهمة الموجودة تُتخطّى إلا مع --force. */
const fs=require('fs'), path=require('path');
const open=require(path.join(__dirname,'audio-reel','browser.js'));
(async()=>{
  const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const force=process.argv.includes('--force');
  const todo=spec.jobs.filter(j=>force||!fs.existsSync(j.out));
  if(!todo.length){ console.log('✓ الطبقات جاهزة من قبل ('+spec.jobs.length+')'); process.exit(0); }
  const {b,p}=await open(spec.w,spec.h);
  await p.setContent('<!doctype html><html lang="ar"><head><meta charset="utf-8"><style>html,body{margin:0;background:transparent;overflow:hidden}'
    +'#r{position:relative;width:'+spec.w+'px;height:'+spec.h+'px;overflow:hidden}'+spec.css+'</style></head><body><div id="r"></div></body></html>');
  const ok=await p.evaluate(async f=>{ await Promise.all(['700','800','900'].map(w=>document.fonts.load(w+' 60px "'+f+'"','نص'))); await document.fonts.ready; return document.fonts.check('800 60px "'+f+'"','نص'); },spec.family);
  if(!ok) console.log('⚠️ الخط '+spec.family+' لم يكتمل تحميله: الرسم بخط بديل');
  const t0=Date.now(); let n=0;
  for(const j of todo){
    await p.evaluate(h=>{document.getElementById('r').innerHTML=h;},j.html);
    fs.mkdirSync(path.dirname(j.out),{recursive:true});
    await p.screenshot({path:j.out,omitBackground:true,clip:{x:0,y:0,width:spec.w,height:spec.h}});
    if(++n%500===0) console.log('  '+n+'/'+todo.length);
  }
  console.log('✓ رسمت '+n+' طبقة بـ'+((Date.now()-t0)/1000).toFixed(1)+' ث');
  await Promise.race([b.close(),new Promise(r=>setTimeout(r,8000))]);
  process.exit(0);
})().catch(e=>{ console.error('❌ '+e.message); process.exit(1); });

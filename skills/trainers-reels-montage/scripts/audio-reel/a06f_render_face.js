/* رسم ريل فيه وجه المتحدث: قوالب مثل motion-body.map.js التي ترسم فوق فريمات <work>/vfr (فريم لكل 1/30 ث، vfr/%05d.jpg يبدأ من 00001).
   node a06f_render_face.js <work> preview t1 t2 …            ← لقطات في <work>/prev/ (بكابشن؛ --clean بلا كابشن)
   node a06f_render_face.js <work> all [--part k/n] [--force]  ← <work>/out/%05d.jpg (الريل) و<work>/clean_raw/%05d.jpg (بلا كابشن للمحرر)
   --no-clean: بلا clean_raw. للتسريع شغّل أجزاء بالتوازي: --part 0/3 · 1/3 · 2/3. بلا --force تُتخطّى الفريمات الجاهزة (استئناف).
   بعد الرسم: a07_sfx_events.js ← a08_sfx.py ← a09_mix.py ← a11_encode_fit.sh، ثم a14_editor.py <work> --clean <work>/clean_raw
   للريل بلا وجه (face فارغة في القالب) يكفي a06_render.js. يتطلب: bash scripts/00_setup.sh --install (puppeteer-core مع Chrome). */
const path=require('path'),fs=require('fs');const open=require('./browser');
const W=path.resolve(process.argv[2])+path.sep, mode=process.argv[3]||'all', FPS=30;
const flag=n=>process.argv.includes(n), caps=JSON.parse(fs.readFileSync(W+'caps.json','utf8'));
const th=fs.existsSync(W+'theme.json')?JSON.parse(fs.readFileSync(W+'theme.json','utf8')):{}, FONT=th.font||'Cairo';
const pi=process.argv.indexOf('--part'), part=pi>0?process.argv[pi+1].split('/').map(Number):[0,1];
const nvf=fs.existsSync(W+'vfr')?fs.readdirSync(W+'vfr').filter(f=>/\.jpg$/.test(f)).length:0;
const done=f=>{try{return fs.statSync(f).size>2000;}catch(e){return false;}};
(async()=>{const {b,p}=await open(1080,1920);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/⚠/.test(m.text()))console.log(m.text());});
 await p.goto('file://'+W+'compose.html');
 /* ⚠ حمّل الخط بنص عربي، وإلا يُحمَّل المدى اللاتيني فقط فيظهر خط بديل */
 await p.evaluate(F=>Promise.all(['900 100px','800 50px','700 40px','400 40px'].map(f=>document.fonts.load(f+' "'+F+'"','أبجد هوز 123'))).then(()=>document.fonts.ready),FONT);
 await p.evaluate(c=>window.init({cards:c.cards,total:c.total,bodyEnd:c.bodyEnd}),caps);
 const frameUrl=t=>{const i=Math.min(nvf,Math.max(1,Math.floor(t*FPS+1e-6)+1));return 'file://'+W+'vfr/'+String(i).padStart(5,'0')+'.jpg';};
 const prep=async t=>{const need=await p.evaluate(t=>window.needFace?window.needFace(t):false,t);if(need){if(!nvf)throw new Error('القالب يطلب وجه المتحدث ولا يوجد '+W+'vfr');await p.evaluate(u=>window.setFrame(u),frameUrl(t));}};
 const grab=async(t,q)=>{const d=await p.evaluate((t,q)=>{window.draw(t);return window.shot(q);},t,q);return Buffer.from(d.split(',')[1],'base64');};
 if(mode==='preview'){fs.mkdirSync(W+'prev',{recursive:true});
  if(flag('--clean'))await p.evaluate(()=>{window.__CLEAN__=true;});
  for(const t of process.argv.slice(4).filter(x=>!x.startsWith('--')&&!/^\d+\/\d+$/.test(x)).map(Number)){await prep(t);fs.writeFileSync(W+'prev/t'+t.toFixed(2)+'.jpg',await grab(t,0.92));console.log('معاينة',t);}}
 else{fs.mkdirSync(W+'out',{recursive:true});const wantClean=!flag('--no-clean');if(wantClean)fs.mkdirSync(W+'clean_raw',{recursive:true});
  const n=Math.round(caps.total*FPS),[k,m]=part,i0=Math.floor(n*k/m),i1=Math.floor(n*(k+1)/m),force=flag('--force');let drawn=0,skipped=0;
  for(let i=i0;i<i1;i++){const fo=W+'out/'+String(i).padStart(5,'0')+'.jpg',fc=W+'clean_raw/'+String(i).padStart(5,'0')+'.jpg';
   if(!force&&done(fo)&&(!wantClean||done(fc))){skipped++;continue;}
   const t=i/FPS;await prep(t);
   await p.evaluate(t=>{window.drawScene(t);},t);                       // المشهد بلا كابشن
   if(wantClean){const d=await p.evaluate(()=>window.shot(0.9));fs.writeFileSync(fc,Buffer.from(d.split(',')[1],'base64'));}
   await p.evaluate(t=>{window.drawCaption(t);},t);                     // ثم الكابشن فوقه
   const d=await p.evaluate(()=>window.shot(0.95));fs.writeFileSync(fo,Buffer.from(d.split(',')[1],'base64'));drawn++;
   if(drawn%150===1)console.log('فريم',i,'/',n);}
  if(skipped)console.log('تخطّى',skipped,'فريماً جاهزاً (استئناف) — --force يعيد الكل');
  console.log('تم',drawn,'فريم مرسوم، الجزء',k+'/'+m);
  if(m===1){let miss=0;for(let i=0;i<n;i++)if(!done(W+'out/'+String(i).padStart(5,'0')+'.jpg'))miss++;if(miss)throw new Error('Incomplete export: '+miss+' missing frames');}}
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close();setTimeout(()=>process.exit(0),300);})().catch(e=>{console.error(e.message);process.exit(1);});

/* الخطوة 6: رسم الإطارات من compose.html (متصفح كروم بلا واجهة)
   node a06_render.js <work> preview t1 t2 …      ← لقطات في <work>/prev/
   node a06_render.js <work> all [--part k/n]     ← كل الإطارات في <work>/out/%05d.jpg (30 إطاراً/ث)
   للتسريع شغّل 3 أجزاء بالتوازي في الخلفية: --part 0/3 · 1/3 · 2/3
   يتطلب: playwright، أو puppeteer-core مع Chrome (bash scripts/00_setup.sh --install). */
const path=require('path'),fs=require('fs');const open=require('./browser');
const W=path.resolve(process.argv[2])+path.sep, mode=process.argv[3]||'all';
const caps=JSON.parse(fs.readFileSync(W+'caps.json','utf8')), FPS=30, CLEAN=process.argv.includes('--clean');
const th=fs.existsSync(W+'theme.json')?JSON.parse(fs.readFileSync(W+'theme.json','utf8')):{}, FONT=th.font||'Cairo';
const pi=process.argv.indexOf('--part'), part=pi>0?process.argv[pi+1].split('/').map(Number):[0,1];
(async()=>{const {b,p}=await open(1080,1920,CLEAN?(()=>{window.__CLEAN__=true}):null); const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+W+'compose.html');
 /* ⚠ حمّل الخط بنص عربي، وإلا يُحمَّل المدى اللاتيني فقط فيظهر خط بديل */
 await p.evaluate(F=>Promise.all(['900 100px','800 50px','700 40px','400 40px'].map(f=>document.fonts.load(f+' "'+F+'"','أبجد هوز 123'))).then(()=>document.fonts.ready),FONT);
 await p.evaluate(c=>window.init({cards:c.cards,total:c.total,bodyEnd:c.bodyEnd}),caps);   /* init قد يعيد وعداً (الفيزياء) فيُنتظر */
 const grab=async(t,f)=>{const d=await p.evaluate(t=>{window.draw(t);return window.shot(0.94);},t);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));};
 if(mode==='preview'){fs.mkdirSync(W+'prev',{recursive:true});for(const t of process.argv.slice(4).filter(x=>!x.startsWith('--')&&!/^\d+\/\d+$/.test(x)).map(Number)){await grab(t,W+'prev/t'+t.toFixed(2)+'.jpg');}}
 else{const OUT=W+(CLEAN?'clean_raw':'out');fs.mkdirSync(OUT,{recursive:true});const n=Math.round(caps.total*FPS);
   const [k,m]=part, i0=Math.floor(n*k/m), i1=Math.floor(n*(k+1)/m);
   for(let i=i0;i<i1;i++){await grab(i/FPS,OUT+'/'+String(i).padStart(5,'0')+'.jpg');if(i%300===0)console.log('frame',i,'/',n);}
   console.log('done',i0,i1);}
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close();})();

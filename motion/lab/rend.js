// node rend.js <group> <outdir> [sheet]   — sheet: لقطة واحدة من كل مثال عند 65% من مدته
const {chromium}=require('playwright'); const fs=require('fs');
(async()=>{const [g,out,mode]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({args:['--allow-file-access-from-files']}); const p=await b.newPage({viewport:{width:600,height:1000}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file://'+__dirname+'/lab.html?g='+g); await p.waitForFunction('window.READY'); await p.waitForTimeout(300);
 const grab=async(i,t,name)=>{await p.evaluate(async([i,t])=>{await setFrame(i);draw(t);for(let r=0;r<3&&fx.pending()+fxL.pending()>0;r++){await fx.settle();await fxL.settle();draw(t);}},[i,t]);
   const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',0.93)); fs.writeFileSync(out+'/'+name,Buffer.from(d.split(',')[1],'base64'));};
 if(mode==='sheet'){ const ts=await p.evaluate(()=>{let a=2.0;return LIST.map(d=>{const r=[d.n,a+d.dur*0.62];a+=d.dur;return r;});});
   for(const [n,t] of ts) await grab(Math.round(t*30),t,'s'+String(n).padStart(3,'0')+'.jpg'); }
 else { const N=Math.round(await p.evaluate(()=>TOTAL)*30); for(let i=0;i<N;i++){ await grab(i,i/30,String(i+1).padStart(5,'0')+'.jpg'); if(i%300==0)console.log(g,i,'/',N);} }
 const e2=await p.evaluate(()=>window.ERR||[]); console.log('ERR',JSON.stringify([...new Set(errs.concat(e2))].slice(0,30)));
 await b.close();})();

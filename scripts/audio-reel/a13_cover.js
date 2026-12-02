/* الخطوة 13: الغلاف — node a13_cover.js <work>
   يقرأ <work>/cover.json (مثال: templates/cover.example.json) و theme.json، ويرسم templates/cover.template.html
   إلى <work>/cover.jpg (1080×1920، JPEG، ≤ 2 م.ب — شروط الغلاف المنفصل في GHL).
   بديل: إن أرسل المستخدم غلافه 4:5 ضعه وسط إطار 1080×1920 بخلفية منه مموّهة (انظر references/ghl-publishing.md). */
const open=require('./browser');const fs=require('fs');const path=require('path');
const W=path.resolve(process.argv[2]), ROOT=path.resolve(__dirname,'..','..');
const th=fs.existsSync(W+'/theme.json')?JSON.parse(fs.readFileSync(W+'/theme.json','utf8')):{}, F=th.font||'Cairo', key=F.toLowerCase().replace(/ /g,'-');
const cv=JSON.parse(fs.readFileSync(W+'/cover.json','utf8'));
const fdir=fs.existsSync(W+'/fonts')?W+'/fonts':ROOT+'/fonts';
const ff=['400','700','800','900'].flatMap(w=>['arabic','latin'].map(s=>{const f=fdir+'/'+key+'-'+s+'-'+w+'-normal.woff2';return fs.existsSync(f)?"@font-face{font-family:'"+F+"';font-weight:"+w+";src:url(file://"+f+")format('woff2')}":'';})).join('\n');
const html=fs.readFileSync(ROOT+'/templates/cover.template.html','utf8').replace('/*@@FONTFACE@@*/',ff).replace('<script>','<script>window.COVER='+JSON.stringify(cv)+';window.THEME='+JSON.stringify(th)+';\n');
fs.writeFileSync(W+'/cover.html',html);
(async()=>{const {b,p}=await open(1080,1920);
await p.goto('file://'+W+'/cover.html');
await p.evaluate(F=>Promise.all(['900 100px','800 40px','400 40px'].map(f=>document.fonts.load(f+' "'+F+'"','أبجد هوز 123'))),F);
await p.evaluate(()=>go());const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',0.92));
fs.writeFileSync(W+'/cover.jpg',Buffer.from(d.split(',')[1],'base64'));const mb=fs.statSync(W+'/cover.jpg').size/1048576;
console.log('✓ cover.jpg '+mb.toFixed(2)+' م.ب'+(mb>2?' ⛔ أكبر من 2 م.ب':''));await b.close();})();

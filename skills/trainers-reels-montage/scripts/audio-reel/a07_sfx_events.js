/* الخطوة 7: استخراج المؤثرات الصوتية من المشاهد — node a07_sfx_events.js <work>
   يقرأ window.sfxEvents() من compose.html (بعد init، فيشمل ضربات الفيزياء إن وُجدت) ويكتب <work>/sfx.json [{t,ty}]
   الأنواع المتاحة في a08_sfx.py: pop · tap · tick · thud · whoosh · coin · ding */
const open=require('./browser');const fs=require('fs');const path=require('path');const W=path.resolve(process.argv[2]);
(async()=>{const {b,p}=await open(1080,1920);
await p.goto('file://'+W+'/compose.html');await p.evaluate(()=>document.fonts.ready);
const caps=JSON.parse(fs.readFileSync(W+'/caps.json','utf8'));
await p.evaluate(c=>window.init({cards:c.cards,total:c.total,bodyEnd:c.bodyEnd}),caps);
const e=await p.evaluate(()=>window.sfxEvents?window.sfxEvents():[]);fs.writeFileSync(W+'/sfx.json',JSON.stringify(e));
console.log(e.length,'مؤثراً · '+(e.length/caps.total*60).toFixed(0)+' في الدقيقة');await b.close();})();

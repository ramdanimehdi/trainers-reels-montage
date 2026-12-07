/* الخطوة 19: ثمبنيل يوتيوب — ثلاث أفكار مختلفة من عنوان واحد (الدليل: references/thumbnails.md)
   node a19_thumb.js <work> "سطر أول|*كلمة مميزة*" [خيارات]
     الشخص (واحد منها؛ صورة الشخص نفسه فقط):
       --photo me.png        صورة: إن كانت مفرّغة (شفافة) تُستعمل كما هي، وإلا تُقصّ
       --video reel.mp4      يأخذ فريماً من الفيديو ويقصّه؛ بلا --t يختار الفريم الذي فيه الوجه أكبر (ماك)
       --t 12.5              ثانية الفريم من --video (اختر لحظة انفعال واضح)
       --no-cut              بلا قصّ: الصورة في إطار
     الأفكار:
       --before "بيدك" --after "تلقائياً"   الفكرة B تصير قبل/بعد بعلامتي ✕ و✓ (فقط إن قالها المدرب في الفيديو)
       --num 3               الفكرة C تركّز على رقم (رقم ذكره المدرب فقط؛ وإلا يُؤخذ أول رقم في العنوان)
       --obj shot.png        الفكرة C تركّز على صورة شيء (لقطة شاشة من منصته، منتجه…)
       --only A,C            ارسم بعض الأفكار فقط
     الإخراج:
       --out <dir>           مجلد الإخراج (الافتراضي <work>)
       --4k                  نسخة إضافية 3840×2160 (thumb_A_4k.jpg)
   يكتب: thumb_A.jpg/B/C (1280×720، JPEG < 2 م.ب) + thumb_A_320.jpg… (بحجم الجوال) + thumbs_sheet.jpg (اللوحة) + thumbs.json (التقرير)
   القصّ: personmask.swift (ماك، Vision) ← bodytrack.py (mediapipe) ← بلا قصّ (صورة في إطار).
   الخط والألوان من <work>/theme.json (font, bg, bg2, ink, acc, navy)، والخطوط من <work>/fonts ثم fonts/ في السكيل. */
const open=require('./browser'),fs=require('fs'),path=require('path'),cp=require('child_process'),{pathToFileURL}=require('url');
const ROOT=path.resolve(__dirname,'..','..'),SC=path.resolve(__dirname,'..');
const A=process.argv.slice(2),VAL=new Set(['--photo','--frame','--video','--t','--before','--after','--num','--obj','--only','--out']);
const opt=(n,d)=>{const i=A.indexOf(n);return i>=0&&i+1<A.length?A[i+1]:d},flag=n=>A.includes(n);
const pos=A.filter((a,i)=>!a.startsWith('--')&&!(i>0&&VAL.has(A[i-1])));
if(pos.length<2){console.log(fs.readFileSync(__filename,'utf8').split('*/')[0].replace('/* ',''));process.exit(1);}
const W=path.resolve(pos[0]),OUT=path.resolve(opt('--out',W)),BT=path.join(W,'bt','thumb');
const latin=s=>String(s==null?'':s).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x660).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-0x6F0);
const url=p=>pathToFileURL(p).href,sh=(c,a,o)=>cp.spawnSync(c,a,Object.assign({encoding:'utf8'},o||{}));
const has=c=>sh('/bin/sh',['-c','command -v '+c]).status===0;
fs.mkdirSync(OUT,{recursive:true});fs.mkdirSync(BT,{recursive:true});
const J=p=>p&&(path.isAbsolute(p)?p:path.resolve(process.cwd(),p));

/* ── العنوان: «|» سطر جديد، و*…* الكلمة المميزة ── */
const title=latin(pos[1]).trim();
const lines=title.split('|').map(l=>l.trim()).filter(Boolean).map(l=>l.split(/(\*[^*]+\*)/).filter(s=>s!=='').map(s=>s.startsWith('*')&&s.endsWith('*')&&s.length>2?{t:s.slice(1,-1),hl:true}:{t:s,hl:false}));
const flat=lines.map(L=>L.map(s=>s.t).join('')).join(' ').replace(/\s+/g,' ').trim(),words=flat.split(' ').filter(Boolean).length;
const warn=[];
if(words<2||words>5)warn.push('العنوان '+words+' كلمات — الأفضل من 2 إلى 5');
const theme=fs.existsSync(W+'/theme.json')?JSON.parse(fs.readFileSync(W+'/theme.json','utf8')):{};

/* ── الخط: ملفات woff2 من <work>/fonts ثم fonts/ في السكيل، وإلا Cairo ── */
function fontFace(F){const key=F.toLowerCase().replace(/ /g,'-'),dirs=[W+'/fonts',ROOT+'/fonts'];let css='';
  for(const w of ['400','500','700','800','900'])for(const s of ['arabic','latin']){const f=dirs.map(d=>d+'/'+key+'-'+s+'-'+w+'-normal.woff2').find(p=>fs.existsSync(p));
    if(f)css+="@font-face{font-family:'"+F+"';font-weight:"+w+";src:url("+url(f)+")format('woff2')}\n";}
  return css;}
let F=theme.font||'Cairo',FF=fontFace(F);
if(!FF.includes('arabic')){console.log('⚠️ لا ملفات للخط «'+F+'» في fonts/ — أستعمل Cairo');F='Cairo';FF=fontFace(F);}
theme.font=F;

/* ── الشخص ── */
function ffDur(v){const r=sh('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',v]);return parseFloat(r.stdout)||0;}
function frameAt(v,t,out){const r=sh('ffmpeg',['-v','error','-y','-ss',String(t),'-i',v,'-frames:v','1','-q:v','2',out]);if(r.status||!fs.existsSync(out))throw new Error('تعذّر أخذ فريم من '+v);return out;}
function maskBin(){if(process.platform!=='darwin'||!has('swiftc'))return null;const bin=path.join(W,'bt','personmask');   // نفس مكان 45_office_bg.py
  if(!fs.existsSync(bin)){const r=sh('swiftc',['-O','-o',bin,path.join(SC,'personmask.swift')]);if(r.status){console.log('⚠️ تعذّر بناء أداة القص (xcode-select --install)');return null;}}return bin;}
/* أقنعة لصور مجلد (jpg) بـVision ← {اسم: {mask, face}} */
function maskVision(dir){const bin=maskBin();if(!bin)return null;const out=dir+'_mask';fs.rmSync(out,{recursive:true,force:true});
  const r=sh(bin,[dir,out,'accurate','1.5']);if(r.status||!fs.existsSync(out+'/meta.json'))return null;const res={};
  for(const m of JSON.parse(fs.readFileSync(out+'/meta.json','utf8'))){const p=out+'/'+m.f.replace('.jpg','.png');if(fs.existsSync(p))res[m.f]={mask:p,face:m.face||null};}
  return res;}
/* قناع صورة واحدة بـmediapipe (bodytrack.py يقرأ فيديو، فنصنع فيديو قصيراً من الصورة) */
function maskMediapipe(img){if(sh('python3',['-c','import mediapipe']).status)return null;
  const d=path.join(BT,'mp');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});
  if(sh('ffmpeg',['-v','error','-y','-loop','1','-i',img,'-t','0.2','-r','30','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-pix_fmt','yuv420p',d+'/in.mp4']).status)return null;
  if(sh('python3',[path.join(SC,'bodytrack.py'),d+'/in.mp4',d,'--no-palm'],{stdio:'inherit'}).status)return null;
  if(sh('ffmpeg',['-v','error','-y','-i',d+'/mask.mp4','-frames:v','1',d+'/mask.png']).status)return null;
  let face=null;try{const F=JSON.parse(fs.readFileSync(d+'/face.js','utf8').replace(/^[^=]*=/,'').replace(/;\s*$/,''));const p=(F.pts||[])[0];
    if(p){const s=sh('ffprobe',['-v','error','-show_entries','stream=width,height','-of','csv=p=0',img]).stdout.trim().split(',').map(Number);
      face={x:p[1]*s[0],y:p[2]*s[1],w:p[3]*s[0],h:p[4]*s[1]};}}catch(e){}
  return {mask:d+'/mask.png',face};}
function sidecarFace(p){try{return JSON.parse(fs.readFileSync(p+'.face.json','utf8'));}catch(e){return null;}}

async function getPerson(page){
  let src=J(opt('--photo',opt('--frame',''))),video=J(opt('--video','')),mask=null,face=null,how='';
  if(!src&&!video){warn.push('بلا صورة للشخص — ثمبنيل نصي فقط (أعطِ --photo أو --video)');return null;}
  if(src&&!fs.existsSync(src))throw new Error('لا أجد '+src);
  if(video){if(!fs.existsSync(video))throw new Error('لا أجد '+video);
    const vd=path.join(BT,'vid');fs.rmSync(vd,{recursive:true,force:true});fs.mkdirSync(vd,{recursive:true});
    if(A.includes('--t')){src=frameAt(video,parseFloat(latin(opt('--t','0'))),vd+'/f1.jpg');how='الثانية '+opt('--t');}
    else{const d=ffDur(video),N=8;for(let i=0;i<N;i++)frameAt(video,(d*(0.1+0.8*i/(N-1))).toFixed(2),vd+'/f'+(i+1)+'.jpg');
      const M=flag('--no-cut')?null:maskVision(vd);
      if(M){const best=Object.entries(M).filter(e=>e[1].face).sort((a,b)=>b[1].face.w-a[1].face.w)[0]||Object.entries(M)[0];
        src=vd+'/'+best[0];mask=best[1].mask;face=best[1].face;const i=parseInt(best[0].slice(1));how='الثانية '+(d*(0.1+0.8*(i-1)/(N-1))).toFixed(1)+' (أكبر وجه من '+N+' فريمات)';}
      else{src=vd+'/f3.jpg';how='الثانية '+(d*(0.1+0.8*2/(N-1))).toFixed(1);}}}
  let info=await page.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
    const x=c.getContext('2d');x.drawImage(i,0,0);const a=x.getImageData(0,0,c.width,c.height).data;let t=0,n=0;for(let k=3;k<a.length;k+=4*53){n++;if(a[k]<200)t++;}
    return {w:c.width,h:c.height,alpha:t/n>0.03};},'data:image/'+(/\.png$/i.test(src)?'png':'jpeg')+';base64,'+fs.readFileSync(src).toString('base64'));
  if(info.alpha){face=sidecarFace(src);how='صورة مفرّغة';}
  else if(!mask&&!flag('--no-cut')){
    const vd=path.join(BT,'one');fs.rmSync(vd,{recursive:true,force:true});fs.mkdirSync(vd,{recursive:true});
    const j=vd+'/00001.jpg';if(/\.jpe?g$/i.test(src))fs.copyFileSync(src,j);else sh('ffmpeg',['-v','error','-y','-i',src,'-q:v','2',j]);
    const M=maskVision(vd);if(M&&M['00001.jpg']){mask=M['00001.jpg'].mask;face=M['00001.jpg'].face;how=(how?how+' · ':'')+'قصّ Vision';}
    else{const m=maskMediapipe(j);if(m){mask=m.mask;face=m.face;how=(how?how+' · ':'')+'قصّ mediapipe';}}}
  else if(mask)how+=' · قصّ Vision';
  if(!info.alpha&&!mask){if(!flag('--no-cut'))warn.push('لا أداة قصّ (ماك+swiftc أو mediapipe) — الصورة في إطار');how=(how?how+' · ':'')+'بلا قصّ';}
  const read=p=>'data:image/'+(/\.png$/i.test(p)?'png':'jpeg')+';base64,'+fs.readFileSync(p).toString('base64');
  /* القصّ والتأطير على مستوى الصدر: من أعلى الرأس إلى ≈2.9 من طول الوجه، ويتوقف قبل أن يلمس الجسم حافتي الفريم */
  const r=await page.evaluate(async(src,mask,face,alpha)=>{const ld=u=>{const i=new Image();i.src=u;return i.decode().then(()=>i);};
    const im=await ld(src),W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(im,0,0);
    const D=x.getImageData(0,0,W,H),a=D.data;let cut=alpha;
    if(mask){const m=await ld(mask),c2=document.createElement('canvas');c2.width=W;c2.height=H;const x2=c2.getContext('2d');x2.drawImage(m,0,0,W,H);const M=x2.getImageData(0,0,W,H).data;
      let on=0;for(let i=0;i<a.length;i+=4){a[i+3]=Math.min(a[i+3],M[i]);if(M[i]>128)on++;}cut=on>W*H*0.02;
      if(cut){const s=4,gw=Math.ceil(W/s),gh=Math.ceil(H/s),g=new Int32Array(gw*gh);   // بقع القناع المنفصلة تُحذف: يبقى الجزء الذي فيه الوجه أو الأكبر
        for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++)g[gy*gw+gx]=a[((Math.min(H-1,gy*s+2))*W+Math.min(W-1,gx*s+2))*4+3]>60?-1:0;
        let id=0,best=0,bestN=0;
        for(let k=0;k<g.length;k++)if(g[k]===-1){id++;let n=0;const st=[k];g[k]=id;while(st.length){const q=st.pop();n++;const qx=q%gw,qy=(q/gw)|0;
          for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=qx+dx,ny=qy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;const nk=ny*gw+nx;if(g[nk]===-1){g[nk]=id;st.push(nk);}}}
          if(n>bestN){bestN=n;best=id;}}
        if(face){const fk=Math.min(gh-1,((face.y+face.h/2)/s)|0)*gw+Math.min(gw-1,((face.x+face.w/2)/s)|0);if(g[fk]>0)best=g[fk];}
        const keep=new Uint8Array(gw*gh);for(let k=0;k<g.length;k++)if(g[k]===best){const qx=k%gw,qy=(k/gw)|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const nx=qx+dx,ny=qy+dy;if(nx>=0&&ny>=0&&nx<gw&&ny<gh)keep[ny*gw+nx]=1;}}
        for(let y=0;y<H;y++)for(let k=0;k<W;k++)if(!keep[Math.min(gh-1,(y/s)|0)*gw+Math.min(gw-1,(k/s)|0)])a[(y*W+k)*4+3]=0;
        x.putImageData(D,0,0);}}
    let box;
    if(cut){const A=(px,py)=>a[(py*W+px)*4+3];let top=-1,bot=-1;
      for(let y=0;y<H;y++){let m=0;for(let k=0;k<W;k+=2){const v=A(k,y);if(v>m)m=v;}if(m>40){if(top<0)top=y;bot=y;}}
      let b=face?Math.min(bot,face.y+face.h*2.9):top+(bot-top)*0.55;
      const from=face?Math.round(face.y+face.h*1.25):top+Math.round((bot-top)*0.3);
      for(let y=from;y<b;y++){if(A(0,y)>40||A(1,y)>40||A(W-1,y)>40||A(W-2,y)>40){b=Math.min(b,y+12);break;}}
      let l=W,r=0;for(let y=top;y<b;y+=2)for(let k=0;k<W;k++)if(A(k,y)>40){if(k<l)l=k;if(k>r)r=k;}
      const pad=Math.round((b-top)*0.03),t0=Math.max(0,top-pad);box=[Math.max(0,l-pad),t0,Math.min(W,r+pad+1),Math.round(b)];}
    else{const ch=Math.min(H,Math.round(W*1.2)),t0=face?Math.max(0,Math.min(H-ch,Math.round(face.y+face.h/2-ch*0.42))):Math.round(Math.max(0,(H-ch)*0.6));box=[0,t0,W,t0+ch];}
    const o=document.createElement('canvas');o.width=box[2]-box[0];o.height=box[3]-box[1];o.getContext('2d').drawImage(c,box[0],box[1],o.width,o.height,0,0,o.width,o.height);
    return {png:o.toDataURL('image/png'),w:o.width,h:o.height,cut,face:face&&{x:face.x-box[0],y:face.y-box[1],w:face.w,h:face.h}};
  },read(src),mask&&read(mask),face,info.alpha);
  const png=path.join(OUT,'thumb_person.png');fs.writeFileSync(png,Buffer.from(r.png.split(',')[1],'base64'));
  console.log('👤 الشخص: '+path.relative(process.cwd(),src)+' — '+how+(r.cut?'':' (في إطار)')+(r.face?'':' · لم يُرصد وجه'));
  return {url:url(png),w:r.w,h:r.h,cut:r.cut,face:r.face};}

/* ── تقسيم العنوان للفكرة B وتحديد محور الفكرة C ── */
function splitTitle(){const hi=lines.findIndex(L=>L.some(s=>s.hl));
  if(lines.length>1){const k=hi>0?hi:Math.ceil(lines.length/2);return [lines.slice(0,k),lines.slice(k)];}
  const L=lines[0];if(L.some(s=>s.hl)&&L.some(s=>!s.hl&&s.t.trim())){const i=L.findIndex(s=>s.hl);return i>0?[[L.slice(0,i)],[L.slice(i)]]:[[L.slice(0,1)],[L.slice(1)]];}
  const w=flat.split(' '),m=Math.ceil(w.length/2);return [[[{t:w.slice(0,m).join(' '),hl:false}]],[[{t:w.slice(m).join(' '),hl:false}]]];}
function focusC(){const obj=J(opt('--obj',''));if(obj){if(!fs.existsSync(obj))throw new Error('لا أجد '+obj);return {f:{kind:'obj',url:url(obj)},head:lines};}
  const num=latin(opt('--num',''))||((flat.match(/\d+(?:[.,]\d+)?%?/)||[])[0]||'');
  if(num){let gone=false;const head=lines.map(L=>L.map(s=>{if(gone||!s.t.includes(num))return s;gone=true;return {t:s.t.replace(num,'').replace(/\s+/g,' '),hl:s.hl};}).filter(s=>s.t.trim()))
      .filter(L=>L.length);return {f:{kind:'num',text:num},head:gone&&head.length?head:lines};}   /* الرقم المأخوذ من العنوان لا يتكرر في السطر العلوي */
  let hw=null;const head=lines.map(L=>L.filter(s=>{if(s.hl&&!hw){hw=s.t;return false;}return true;})).filter(L=>L.some(s=>s.t.trim()));
  if(hw)return {f:{kind:'word',text:hw.trim()},head};
  const w=flat.split(' ');return {f:{kind:'word',text:w[w.length-1]},head:[[{t:w.slice(0,-1).join(' '),hl:false}]]};}

const NAME={A:'كلمة كبيرة + وجه',B:(opt('--before')||opt('--after'))?'قبل / بعد':'تباين بين جهتين',C:'تركيز على '+(opt('--obj')?'شيء':'رقم أو كلمة')+' بدائرة وسهم'};
const resize=(p,w,h)=>p.setViewport?p.setViewport({width:w,height:h}):p.setViewportSize({width:w,height:h});
const settle=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,150)))));
async function shot(p,file,w,h){await settle(p);let q=92,buf;for(;;){buf=await p.screenshot({type:'jpeg',quality:q});/* بلا clip: معه تخرج الصفحات الكبيرة فارغة */if(buf.length<1.95*1048576||q<=60)break;q-=8;}
  fs.writeFileSync(file,buf);return buf.length/1048576;}

(async()=>{const {b,p}=await open(1280,720);let code=0;
try{
  await p.goto('about:blank');const P=await getPerson(p),C=focusC(),split=splitTitle();
  const tpl=fs.readFileSync(ROOT+'/templates/thumb.template.html','utf8').replace('/*@@FONTFACE@@*/',FF);
  const V=(opt('--only','A,B,C')).toUpperCase().split(/[ ,]+/).filter(v=>'ABC'.includes(v)&&v);
  const report={title:flat,words,font:F,warn,ideas:{}},made=[];
  for(const v of V){for(const big of flag('--4k')?[1,3]:[1]){
    const cfg={v,lines,theme,person:P,before:latin(opt('--before','')),after:latin(opt('--after','')),split,focus:C.f,head:C.head,scale:big};
    const hp=path.join(BT,'thumb_'+v+'.html');fs.writeFileSync(hp,tpl.replace('<script>','<script>window.THUMB='+JSON.stringify(cfg)+';\n'));
    await resize(p,1280*big,720*big);await p.goto(url(hp));
    await p.evaluate(F=>Promise.all(['900 100px','800 60px','700 40px'].map(f=>document.fonts.load(f+' "'+F+'"','أبجد هوز 123'))).then(()=>document.fonts.ready),F);
    const rep=await p.evaluate(()=>go());
    const file=path.join(OUT,'thumb_'+v+(big>1?'_4k':'')+'.jpg'),mb=await shot(p,file,1280*big,720*big);
    if(big>1){console.log('  4K: '+path.basename(file)+' '+mb.toFixed(2)+' م.ب'+(mb>2?' ⛔ أكبر من 2 م.ب':''));continue;}
    report.ideas[v]={name:NAME[v],file,mb:+mb.toFixed(2),texts:rep.texts.map(t=>({s:t.s,px:t.px,role:t.role})),warn:rep.warn};made.push(v);
    console.log((rep.warn.length?'⚠️ ':'✓ ')+'thumb_'+v+'.jpg — '+NAME[v]+' · '+mb.toFixed(2)+' م.ب · النص: '+rep.texts.filter(t=>t.px).map(t=>t.px+'px').join('، '));
    rep.warn.forEach(w=>console.log('   ⚠️ '+w));}}
  /* معاينة بحجم الجوال 320×180 لكل فكرة، ثم اللوحة */
  await resize(p,320,180);
  for(const v of made){fs.writeFileSync(BT+'/small.html','<html><body style="margin:0;background:#000"><img src="'+url(path.join(OUT,'thumb_'+v+'.jpg'))+'" style="display:block;width:320px;height:180px"></body></html>');
    await p.goto(url(BT+'/small.html'));await p.evaluate(()=>document.images[0].decode());await shot(p,path.join(OUT,'thumb_'+v+'_320.jpg'),320,180);}
  const rows=made.map(v=>{const I=report.ideas[v],u=url(path.join(OUT,'thumb_'+v+'.jpg'));return '<div class="r"><div class="h"><b>'+v+'</b> · '+I.name+(I.warn.length?' <span class="w">⚠️ '+I.warn.length+'</span>':' <span class="ok">✓</span>')+'</div><div class="row"><img class="big" src="'+u+'">'+
    '<div class="col"><div class="l">بحجم الجوال <span dir="ltr">320×180</span></div><div class="ph"><img src="'+u+'" style="width:320px;height:180px"><i>12:34</i></div>'+
    '<div class="l">المقترحات <span dir="ltr">168×94</span></div><div class="ph"><img src="'+u+'" style="width:168px;height:94px"><i class="s">12:34</i></div></div></div></div>';}).join('');
  const SW=1280+400+90,SH=90+made.length*(720+80);
  fs.writeFileSync(BT+'/sheet.html','<!doctype html><html><head><meta charset="utf-8"><style>'+FF+'body{margin:0;background:#16181d;color:#e9ebf0;font-family:"'+F+'",sans-serif;direction:rtl;width:'+SW+'px}'+
    '.t{font:900 40px "'+F+'";padding:26px 40px 10px}.r{padding:10px 40px 20px}.h{font:800 30px "'+F+'";margin-bottom:12px}.h b{color:'+(theme.acc||'#E8610A')+'}.w{color:#ffb84d}.ok{color:#5fd38d}'+
    '.row{display:flex;gap:40px;align-items:flex-start}.big{width:1280px;height:720px;display:block;border-radius:6px}.col{display:flex;flex-direction:column;gap:12px}.l{font:700 24px "'+F+'";color:#aab}'+
    '.ph{position:relative;width:max-content;border-radius:10px;overflow:hidden;line-height:0}.ph i{position:absolute;right:5px;bottom:5px;background:rgba(0,0,0,.85);color:#fff;font:700 13px/1 sans-serif;font-style:normal;padding:3px 5px;border-radius:4px;direction:ltr}.ph i.s{font-size:9px;padding:2px 3px}</style></head><body>'+
    '<div class="t">«'+flat.replace(/</g,'&lt;')+'» — ثلاث أفكار، اختر واحدة</div>'+rows+'</body></html>');
  await resize(p,SW,SH);await p.goto(url(BT+'/sheet.html'));
  await p.evaluate(F=>Promise.all([...document.images].map(i=>i.decode())).then(()=>document.fonts.load('900 40px "'+F+'"','أبجد')).then(()=>document.fonts.ready),F);
  await shot(p,path.join(OUT,'thumbs_sheet.jpg'),SW,SH);
  fs.writeFileSync(path.join(OUT,'thumbs.json'),JSON.stringify(report,null,1));
  warn.forEach(w=>console.log('⚠️ '+w));
  console.log('→ '+made.map(v=>'thumb_'+v+'.jpg').join(' · ')+' + _320 + thumbs_sheet.jpg في '+OUT+'\n  اعرض thumbs_sheet.jpg على المدرب ليختار، ولا ترفع شيئاً قبل موافقته.');
}catch(e){console.log('⛔ '+e.message);code=1;}
await b.close();process.exit(code);})();

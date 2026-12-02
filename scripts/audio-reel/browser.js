/* فتح متصفح للرسم: playwright إن وُجد، وإلا puppeteer-core مع Chrome المثبّت (نفس طريقة 04_render_frames.js).
   const open=require('./browser'); const {b,p}=await open(1080,1920[, initFn]); */
const path=require('path'),fs=require('fs');
const ARGS=['--allow-file-access-from-files','--font-render-hinting=none','--force-color-profile=srgb'];
function resolvePuppeteer(){
  for(const p of [process.env.PUPPETEER_PATH,'puppeteer-core','puppeteer',path.join(__dirname,'..','node_modules/puppeteer-core'),path.join(process.cwd(),'node_modules/puppeteer-core')]){
    if(!p) continue; try{ return require(p); }catch(e){} }
  return null;
}
function resolveChrome(pp){
  const c=[process.env.CHROME_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser',
    '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe','/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe'];
  try{c.push(pp.executablePath());}catch(e){}
  return c.find(p=>p&&fs.existsSync(p));
}
module.exports=async function open(w,h,init){
  let err1='';
  try{ const {chromium}=require('playwright'); const b=await chromium.launch({args:ARGS}); const p=await b.newPage({viewport:{width:w,height:h}});
       if(init) await p.addInitScript(init); return {b,p}; }catch(e){ err1=e.message.split('\n')[0]; }
  const pp=resolvePuppeteer(); const ch=pp&&resolveChrome(pp);
  if(!pp||!ch) throw new Error('لا playwright ولا puppeteer-core مع Chrome — شغّل: bash scripts/00_setup.sh --install (أو npm i playwright). ['+err1+']');
  const b=await pp.launch({executablePath:ch,headless:'new',args:['--no-sandbox',...ARGS]}); const p=await b.newPage(); await p.setViewport({width:w,height:h});
  if(init) await p.evaluateOnNewDocument(init); return {b,p};
};

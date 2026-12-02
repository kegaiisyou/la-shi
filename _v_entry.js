const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,90)));
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(4000);
const src=await p.evaluate(()=>document.getElementById('gameFrame').getAttribute('src'));
const frames=p.frames().length;
// iframe 内是否已加载到 v5 页面
let inner='';
for(const f of p.frames()){ try{ const u=f.url(); if(u.indexOf('tcloudbaseapp')>=0) inner=u; }catch(e){} }
console.log(JSON.stringify({iframeSrc:src,frames,innerUrl:inner.slice(0,90),errs},null,1));
await p.screenshot({path:'ver_entry.png'});
await b.close();})();

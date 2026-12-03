const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.98.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
console.log('bag', await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('ls_save_v1')||'{}').bag}catch(e){return 'err'}}));
const info = await p.evaluate(()=>{
  const ids=['poop','stage','helper','flush','pod','tabbar','foot','score'];
  const o={};
  ids.forEach(id=>{const e=document.getElementById(id); if(!e) return o[id]='MISSING';
    const r=e.getBoundingClientRect(); o[id]=[Math.round(r.top),Math.round(r.height),getComputedStyle(e).opacity];});
  const pc=document.querySelector('.poop, .poop-body, #poopInner');
  if(pc){const r=pc.getBoundingClientRect(); o.inner=[Math.round(r.top),Math.round(r.height)];}
  return o;
});
console.log(JSON.stringify(info,null,1));
await b.close();})();

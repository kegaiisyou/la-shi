const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:12,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="tower"]');if(b)b.click();});
await p.waitForTimeout(400);
for (const rid of ['sewer','temple']) {
  await p.evaluate((id)=>{const el=document.querySelector('[data-rv="'+id+'"]');if(el)el.click();}, rid);
  await p.waitForTimeout(300);
  await p.evaluate(()=>{const el=document.querySelector('[data-rtab="mons"]');if(el)el.click();});
  await p.waitForTimeout(500);
  await p.screenshot({path:'_s183_'+rid+'.png'});
  console.log(rid, await p.evaluate(()=>({cnt:document.querySelectorAll('.rv-mon').length,tag:[...document.querySelectorAll('[data-rtab]')].map(t=>t.textContent.trim())})));
  await p.evaluate(()=>document.querySelector('[data-rback]').click());
  await p.waitForTimeout(300);
}
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();

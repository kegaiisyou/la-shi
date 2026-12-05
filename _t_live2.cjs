const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:20,bag:600,lv:9,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{compress1:true},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="tower"]');if(b)b.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{const el=document.querySelector('[data-rv]');if(el)el.click();});
await p.waitForTimeout(300);
await p.evaluate(()=>{const el=document.querySelector('[data-start]');if(el)el.click();});
await p.waitForTimeout(1500);
await p.evaluate(()=>document.getElementById('menuClose').click());
await p.waitForTimeout(1500);await p.screenshot({path:'_s180_live_ex.png'});
// 小屏
const c2=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:2,hasTouch:true});
const p2=await c2.newPage();
await p2.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p2.evaluate(()=>{localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:20,bag:600,lv:9,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{compress1:true},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true,jobs:[{r:'c_sword',n:1,d:18,t:Date.now()}]}));});
await p2.reload({waitUntil:'domcontentloaded'});await p2.waitForTimeout(1600);
await p2.screenshot({path:'_s180_small.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();

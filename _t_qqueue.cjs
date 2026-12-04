const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:5000,lv:9,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{qslot2:true},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="tower"]');if(b)b.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{const el=document.querySelector('[data-rv="sewer"]');if(el)el.click();});
await p.waitForTimeout(400);
await p.screenshot({path:'_s181_q1.png'});
await p.evaluate(()=>{const el=document.querySelector('[data-start]');if(el)el.click();});
await p.waitForTimeout(600);
// 回列表排第二张图
await p.evaluate(()=>document.querySelector('[data-rback]').click());
await p.waitForTimeout(300);
await p.evaluate(()=>{const el=document.querySelector('[data-rv="marsh"]');if(el)el.click();});
await p.waitForTimeout(300);
await p.evaluate(()=>{const el=document.querySelector('[data-start]');if(el)el.click();});
await p.waitForTimeout(500);
await p.screenshot({path:'_s181_q2.png'});
console.log('queue', await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return s.explore&&s.explore.queue;}));
// 关闭看首页
await p.evaluate(()=>document.getElementById('menuClose').click());
await p.waitForTimeout(1200);await p.screenshot({path:'_s181_live.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();

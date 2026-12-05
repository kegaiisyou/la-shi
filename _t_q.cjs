const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:20,bag:600,lv:9,rawPoop:900,items:{compressed:6,tissue:5,essence:2},acquired:{classic:true,gold:true},tech:{compress1:true,compress2:true,tissue1:true},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="craft"]');if(b)b.click();});
await p.waitForTimeout(500);await p.screenshot({path:'_s180_craft0.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-craft="compressed"][data-n="1"]')][0];if(b)b.click();});
await p.waitForTimeout(300);
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-craft="c_sword"][data-n="1"]')][0];if(b)b.click();});
await p.waitForTimeout(2500);await p.screenshot({path:'_s180_craft1.png'});
// 关闭面板回首页看 live 卡
await p.evaluate(()=>document.getElementById('menuClose').click());
await p.waitForTimeout(1200);await p.screenshot({path:'_s180_live.png'});
console.log('jobs', await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return (s.jobs||[]).map(j=>j.r+':'+j.n);}));
console.log('ERRS',JSON.stringify(errs.slice(0,5)));
await b.close();})();

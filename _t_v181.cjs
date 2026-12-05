const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:600,lv:5,rawPoop:300,items:{},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:0,tutStep:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.screenshot({path:'_s181_tut1.png'});
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="craft"]');if(b)b.click();});
await p.waitForTimeout(400);await p.screenshot({path:'_s181_craft.png'});
console.log('cards', await p.evaluate(()=>[...document.querySelectorAll('.craft-card b')].map(x=>x.textContent)));
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();

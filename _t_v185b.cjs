const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:20,rawPoop:9000,items:{towerkey:5},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="tower"]').click());
await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-tower]').click());
await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-tf="0"]').click());
await p.waitForTimeout(1500);
const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('ls_save_v1')).items.towerkey);
console.log('tickets after',after);
// 背包里能看到门票
await p.evaluate(()=>{document.querySelector('[data-tpRetreat]')?.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="bag"]').click());
await p.waitForTimeout(400);
console.log('bag has',await p.evaluate(()=>!!document.querySelector('[data-item="towerkey"]')));
await p.screenshot({path:'_s185_bag.png'});
// NPC 商店
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="tower"]').click());
await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-rv="sewer"]').click());
await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-rtab="npcs"]').click());
await p.waitForTimeout(400);
console.log('shop',await p.evaluate(()=>document.body.innerText.includes('挑战塔门票')));
console.log('ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();

const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:20,rawPoop:9000,items:{},acquired:{classic:true,gold:true,jade:true,ice:true,grape:true},tech:{},equipped:{},spiritLv:{gold:8,jade:5},team:['gold'],quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="skin"]').click());
await p.waitForTimeout(500);
await p.screenshot({path:'_s187_team.png'});
console.log('cells',await p.evaluate(()=>[...document.querySelectorAll('[data-tslot]')].map(e=>e.textContent.replace(/\s+/g,'')).join('|')));
// 选副将2
await p.evaluate(()=>document.querySelector('[data-tslot="2"]').click());
await p.waitForTimeout(400);
await p.screenshot({path:'_s187_pick.png'});
await p.evaluate(()=>{const c=[...document.querySelectorAll('[data-tpick]')].find(e=>e.getAttribute('data-tpick')==='jade');c.click();});
await p.waitForTimeout(400);
console.log('after',await p.evaluate(()=>[...document.querySelectorAll('[data-tslot]')].map(e=>e.textContent.replace(/\s+/g,'')).join('|')));
await p.screenshot({path:'_s187_team2.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();

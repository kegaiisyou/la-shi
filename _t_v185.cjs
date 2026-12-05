const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:200000,lv:20,rawPoop:9000,items:{compressed:20,diamond:4},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>{localStorage.setItem('ls_save_v1',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('ls_save_v1')),{items:{compressed:20,towerkey:14,shards:9,diamond:4}})));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="tower"]').click());
await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-tower]').click());
await p.waitForTimeout(400);
await p.screenshot({path:'_s185_tower.png'});
console.log('tip',await p.evaluate(()=>document.querySelector('.tw-tip').textContent));
// 制作面板
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="craft"]').click());
await p.waitForTimeout(500);
const craft=await p.evaluate(()=>{const rows=[...document.querySelectorAll('[data-craft]')];return rows.map(r=>r.textContent.replace(/\s+/g,' ').trim()).filter(t=>t.includes('门票'));});
console.log('craft',JSON.stringify(craft));
await p.screenshot({path:'_s185_craft.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();

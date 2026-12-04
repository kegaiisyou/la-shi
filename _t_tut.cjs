const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:900000,lv:13,rawPoop:900000,
  items:{compressed:12,c_sword:1,tissue:10},acquired:{classic:true},tech:{compress1:true,tissue1:true},
  equipped:{weapon:'c_sword'},quests:{},spiritLv:{classic:8},craftTut:0,
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{document.querySelector('#menuRail button[data-panel="craft"]').click();});
await p.waitForTimeout(400);await p.screenshot({path:'_s178_tut_done.png'});
await p.evaluate(()=>{const b=document.querySelector('[data-tut-toggle]');if(b)b.click();});
await p.waitForTimeout(350);await p.screenshot({path:'_s178_tut_open.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();

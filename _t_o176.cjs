const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.176.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();
localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:20,rawPoop:900000,best:30000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20,brilliant:500},acquired:{classic:true,gold:true},
  constel:{classic:4},equipped:{head:'hat',weapon:'sword'},quests:{},spiritLv:{classic:12},equipLv:{hat:3},
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('便灵'));if(b)b.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{const e=document.querySelector('[data-spd="classic"]');if(e)e.click();});await p.waitForTimeout(400);
await p.screenshot({path:'_s176_online.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,6)));
await b.close();})();

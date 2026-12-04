const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:22,rawPoop:900000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20},equipped:{head:'hat',weapon:'sword'},quests:{},spiritLv:{classic:12},equipLv:{hat:3}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1400);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
const rail=async t=>{await p.evaluate(x=>{const b=[...document.querySelectorAll('.menu-rail button')].find(v=>v.textContent.includes(x));if(b)b.click();},t);await p.waitForTimeout(400);};
await rail('任务');await p.screenshot({path:'_s170_task.png'});
await rail('装备');await p.screenshot({path:'_s170_equip.png'});
// 点领取
await rail('任务');
await p.evaluate(()=>{const b=document.querySelector('[data-quest]');if(b)b.click();});await p.waitForTimeout(500);
await p.screenshot({path:'_s170_task2.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,5)));
await b.close();})();

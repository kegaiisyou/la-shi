const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:20,rawPoop:900000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20},equipped:{head:'hat',weapon:'sword'},quests:{},spiritLv:{classic:12},equipLv:{hat:3},
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
const clickRail=async n=>{await p.evaluate(t=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes(t));if(b)b.click();},n);await p.waitForTimeout(400);};
await clickRail('便灵');await p.screenshot({path:'_s170_list.png'});
await p.evaluate(()=>{const c=document.querySelector('[data-spd="classic"]');if(c)c.click();});await p.waitForTimeout(300);
await p.screenshot({path:'_s170_detail.png'});
await clickRail('任务');await p.screenshot({path:'_s170_task.png'});
await clickRail('探索');await p.screenshot({path:'_s170_map.png'});
await p.evaluate(()=>{document.querySelectorAll('[data-rv]')[0].click();});await p.waitForTimeout(300);
await p.screenshot({path:'_s170_region.png'});
await p.evaluate(()=>{document.querySelector('[data-rtab="mons"]').click();});await p.waitForTimeout(250);
await p.screenshot({path:'_s170_mons.png'});
await p.evaluate(()=>{document.querySelector('[data-rtab="npcs"]').click();});await p.waitForTimeout(250);
await p.screenshot({path:'_s170_npc.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,8)));
await b.close();})();

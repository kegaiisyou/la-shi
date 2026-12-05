const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:20,rawPoop:900000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20,crystal:6,flush:3,wishcoin:2,
    halo:1,visor:1,hammer:1,armor:1,aegis:1,claw:1,greaves:1,wings:1,amulet:1,hat:1,sword:1},
  acquired:{classic:true,gold:true},constel:{classic:3,gold:2},
  equipped:{head:'halo',face:'visor',weapon:'hammer',body:'armor',shield:'aegis',hands:'claw',legs:'greaves',feet:'wings',trinket:'amulet'},
  equipLv:{hammer:7},quests:{},spiritLv:{classic:12},explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('装备'));if(b)b.click();});
await p.waitForTimeout(500);await p.screenshot({path:'_s176_equip.png'});
// 背包 → 通便冲剂详情
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('背包'));if(b)b.click();});
await p.waitForTimeout(400);await p.screenshot({path:'_s176_bag.png'});
await p.evaluate(()=>{const s=document.querySelector('[data-item="flush"]');if(s)s.click();});await p.waitForTimeout(300);
await p.screenshot({path:'_s176_use.png'});
// 便灵详情
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('便灵'));if(b)b.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{const e=document.querySelector('[data-spd="classic"]');if(e)e.click();});await p.waitForTimeout(350);
await p.screenshot({path:'_s176_detail.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,6)));
await b.close();})();

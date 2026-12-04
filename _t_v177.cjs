const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:900000,lv:13,rawPoop:900000,
  items:{compressed:60,tissue:40,shards:20,essence:10,diamond:5,moss:10,ore:10},acquired:{classic:true},
  constel:{classic:2},tech:{compress1:true,compress2:true,tissue1:true},
  equipped:{},quests:{},spiritLv:{classic:8},explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show'); if(window.openMenu){} });
await p.evaluate(()=>{const btn=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('科技'));if(btn)btn.click();});
await p.waitForTimeout(500);
// 打开制作
await p.evaluate(()=>{const t=[...document.querySelectorAll('[data-tech-open],.tech-card')].find(x=>x.textContent.includes('制作与稀有'));if(t)t.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{ if(typeof renderCraftPanel==='function'){} });
const has=await p.evaluate(()=>document.querySelector('#craftBody')?document.querySelector('#craftBody').innerHTML.length:0);
console.log('craftBody len',has);
// 直接调制作面板：打开 tech 面板的 craft 卡
await p.evaluate(()=>{const btn=document.querySelector('[data-craft="c_sword"]');if(btn)btn.click();});
await p.waitForTimeout(400);
const wrap=await p.evaluate(()=>{const e=document.querySelector('#craftBody');return e?e.innerHTML.includes('压缩剑'):'none';});
console.log('has c_sword recipe',wrap);
await p.screenshot({path:'_s177_tech.png'});
// 背包看新装备
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('背包'));if(b)b.click();});
await p.waitForTimeout(400);await p.screenshot({path:'_s177_bag.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,6)));
await b.close();})();

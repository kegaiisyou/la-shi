const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.177.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:900000,lv:13,rawPoop:900000,
  items:{compressed:60,tissue:40,shards:20,essence:10,diamond:5,c_sword:1,c_armor:1,c_boots:1,c_shield:1,t_robe:1,t_tome:1,t_helm:1,t_gloves:1},acquired:{classic:true},constel:{classic:2},
  tech:{compress1:true,compress2:true,tissue1:true},equipped:{},quests:{},spiritLv:{classic:8},
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{document.querySelector('#menuRail button[data-panel="craft"]').click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{const cards=[...document.querySelectorAll('.craft-card')];const t=cards.find(x=>x.textContent.includes('面巾纸兜帽'));if(t)t.scrollIntoView({block:'start'});});
await p.waitForTimeout(300);
await p.screenshot({path:'_s177_online.png'});
// 装备栏：看新基础装备是否可穿
await p.evaluate(()=>{document.querySelector('#menuRail button[data-panel="equip"]').click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{const s=document.querySelector('[data-slot="weapon"]');if(s)s.click();});
await p.waitForTimeout(300);
await p.screenshot({path:'_s177_equip.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();

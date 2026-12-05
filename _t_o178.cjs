const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.178.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:900000,lv:13,rawPoop:900000,
  items:{compressed:60,tissue:40,shards:20,essence:10,diamond:5},acquired:{classic:true},constel:{classic:2},
  tech:{compress1:true,compress2:true,tissue1:true},equipped:{},quests:{},spiritLv:{classic:8},
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
const railList=await p.evaluate(()=>[...document.querySelectorAll('#menuRail button')].map(x=>x.getAttribute('data-panel')));
console.log('RAIL',railList.join(','));
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="craft"]');if(b)b.click();});
await p.waitForTimeout(500);
console.log('LEN',await p.evaluate(()=>document.querySelector('#craftBody').innerHTML.length));
await p.screenshot({path:'_s178_online.png'});
// 做一把压缩剑
await p.evaluate(()=>{const btn=document.querySelector('[data-craft="c_sword"]');if(btn)btn.click();});
await p.waitForTimeout(400);
const inv=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return s.items;});
console.log('ITEMS',JSON.stringify(inv));
await p.evaluate(()=>{const s=document.querySelector('[data-item="c_sword"]');if(s)s.click();});
await p.waitForTimeout(300);
await p.screenshot({path:'_s177_craft2.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,5)));
await b.close();})();

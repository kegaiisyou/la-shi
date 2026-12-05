const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860}});
const p=await c.newPage();
p.on('response',r=>{if(r.status()===404)console.log('404',r.url())});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.178.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:900000,lv:13,rawPoop:900000,
  items:{compressed:60,tissue:40,c_sword:1},acquired:{classic:true},tech:{compress1:true,tissue1:true},equipped:{},quests:{},
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{document.querySelector('#menuRail button[data-panel="craft"]').click();});
await p.waitForTimeout(600);
await b.close();})();

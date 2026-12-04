const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.184.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:14,rawPoop:9000,items:{compressed:12},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="tower"]').click());
await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('[data-tower]').click());
await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('[data-tf="0"]').click());
await p.waitForTimeout(12000);
const info=await p.evaluate(()=>({txt:document.body.innerText.match(/第 \d+ 层|已攻克|未开放/g)?.slice(0,4)}));
await p.screenshot({path:'_s184_live.png'});
console.log('INFO',JSON.stringify(info),'ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();

const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.183.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:12,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="tower"]');if(b)b.click();});
await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('[data-rv="marsh"]').click());
await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-rtab="mons"]').click());
await p.waitForTimeout(600);
await p.screenshot({path:'_s183_live.png'});
console.log('VER',await p.evaluate(()=>window.__LS_VER&&window.__LS_VER.v),'CNT',await p.evaluate(()=>document.querySelectorAll('.rv-mon').length),'ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();
